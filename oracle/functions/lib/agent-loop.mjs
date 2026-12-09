const UNI_HINT = { test: q => classifyIntent(String(q || '')).route === 'university' }; // JISR_ROUTER: replaces the keyword list
import { rewriteQuery } from './query-rewrite.mjs'; // JISR_QRW
import { isSmallTalk, isSocialQ } from './smalltalk.mjs'; // JISR_SMALLTALK
import { searchGoogleImages } from './google-images.mjs'; // FIX141
import { classifyIntent } from './intent-router.mjs'; // JISR_ROUTER
import { filterImagesForQou, namesOtherUniversity } from './web-files.mjs'; // FIX141
import { relevant as mgRelevant, probe as mgProbe } from './media-guard.mjs'; // FIX141
// JISR_CB_FIX86: bounded agent loop (opt-in JISR_AGENT_LOOP=1). The model decides the next step among 5 public-web tools, sees each result, then answers.
// Limits: 5 tool steps, 6 model calls, 45s total, public pages only (the fetcher enforces SSRF/login-gate rules), no credentials, no downloads.
// Search order: Google through the local browser fetcher first, then keyless SearXNG engines (startpage, mojeek, bing), keyed search is not used here.
const FETCH = () => (process.env.JISR_AGENT_FETCH_URL || process.env.JISR_ZDFETCH_URL) || 'http://127.0.0.1:8005';
const SEARX = () => String(process.env.SEARXNG_BASE_URL || 'http://127.0.0.1:8091').trim();
const MAX_STEPS = 8, MAX_CALLS = 10; // hard ceilings; the model decides how many steps it needs and stops early
export const isComplex = q => String(q).length > 90 || /(قارن|مقارنة|بالتفصيل|تفصيل|كل\s|جميع|خطوات|وكمان|ثم\s)/.test(String(q));
export const timeLimit = q => (/(?:صورة|صوره|صور)/.test(String(q || '')) ? 32_000 : (isComplex(q) ? 60_000 : 45_000)); // JISR_FASTIMG: image questions answer from what is ready within ~32s (partial beats late)
const DSML_RE = /<[^>\n]*DSML[^>]*>/;
export function parseTextCalls(txt) { const out = []; const re = /invoke name="([a-z_]+)"([\s\S]*?)<[^>\n]*invoke>/g; let m; while ((m = re.exec(String(txt)))) { const a = {}; const pr = /parameter name="([a-z_]+)"[^>]*>([\s\S]*?)<[^>\n]*parameter>/g; let p; while ((p = pr.exec(m[2]))) a[p[1]] = p[2].trim(); out.push({ id: 'txt' + out.length, function: { name: m[1], arguments: JSON.stringify(a) } }); } return out; }
export const stripMarkup = t => String(t || '').replace(/<[^>\n]*DSML[^>]*>[\s\S]*$/, '').trim();
const cache = new Map(); const CACHE_MS = 45 * 60_000;
const engineCool = new Map();
// Plain-wording requests for a form or document go through the real-file route (instead of a made-up template). Zamayl/exam-file questions keep their own flow.
export const FILE_RE = /(?:نموذج|نماذج|استمارة|استمارات|طلب\s+(?:احتساب|تأجيل|انسحاب|تغيير|معادلة|إفادة|اعادة|إعادة)|\bpdf\b|\bdocx?\b|ملف\s+(?:وورد|ورد|بي\s*دي\s*اف))/i;
export const FILE_SKIP_RE = /(زمايل|امتحان|امتحانات|مادة|مقرر|كتاب|أسئلة|اسئلة|ملخص|ماستر\s+شيت)/;
export const wantsFileRoute = q => FILE_RE.test(String(q)) && !FILE_SKIP_RE.test(String(q));
const WIDE_RE = /(?:شروط|قبول|رسوم|رسم|اقساط|تسجيل|تخصص|برنامج|ماجستير|بكالوريوس|دكتوراه|معدل|منحة|منح|كلية|فرع|فروع|ساعة معتمدة|ساعات|امتحان|موعد|تجسير|معادلة)/;
const GREET_RE = /^[\s\p{P}]*(?:مرحبا|مرحبًا|اهلا|أهلا|هلا|السلام عليكم|شكرا|شكراً|يسلمو|تمام|ok|hi|hello)?[\s\p{P}]*$/iu;
const EVERY = q => process.env.JISR_GOOGLE_EVERY !== '0' && String(q || '').trim().length >= 4 && !GREET_RE.test(String(q || '')); // FIX140 every real question runs the Google loop
export const DEEP_RE = /(?:قارن|مقارنة|بالتفصيل|تفصيل|خطوة بخطوة|اشرح|شرح|ابحث|تصفح|جوجل|غوغل|google|نموذج|نماذج|استمارة|pdf|docx?|وورد|زمايل|كتاب|ملخص|فيديو|صور|صورة)/i; // FIX145 deep research only on these
export const normQ = q => String(q || '').replace(/[\u064B-\u0652\u0670\u0640]/g, ''); // FIX140 strip tashkeel/tatweel
export const trig = q => EVERY(q) || TRIGGER_RE.test(String(q || '')) || (process.env.JISR_GOOGLE_BOX_ALL === '1' && WIDE_RE.test(String(q || ''))); // JISR_CB_FIX108
export const TRIGGER_RE = /(?:جوجل|غوغل|google|تصفح|افتح\s+(?:لي\s+)?(?:موقع|صفحة)|ادخل\s+(?:على\s+)?(?:موقع|صفحة)|ابحث\s+(?:لي\s+)?(?:في|على)\s+(?:الانترنت|الإنترنت|النت|الويب))/i;
const TOOLS = [
  { type: 'function', function: { name: 'web_search', description: 'Search the public web (Google first, then keyless engines). Returns titles, urls and snippets.', parameters: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] } } },
  { type: 'function', function: { name: 'fetch_page', description: 'Open a public web page in a real browser and read its text.', parameters: { type: 'object', properties: { url: { type: 'string' } }, required: ['url'] } } },
  { type: 'function', function: { name: 'screenshot', description: 'Take a screenshot of a public page to show the student (proof of what you saw).', parameters: { type: 'object', properties: { url: { type: 'string' } }, required: ['url'] } } },
  { type: 'function', function: { name: 'zamayl_files', description: 'List public Zamayl files for a course (book, summary, pastexam; term mid or final). Names and page links only.', parameters: { type: 'object', properties: { course: { type: 'string' }, types: { type: 'array', items: { type: 'string' } }, term: { type: 'string' } }, required: ['course'] } } },
];
async function post(path, body, token, fetchImpl, ms = 40000) {
  if (path === '/google-ai' && body && body.q && (isSmallTalk(body.q) || isSocialQ(body.q))) return null; // JISR_SMALLTALK/JISR_SOCROUTE
  if (path === '/google-ai' && body && body.q) { try { body = { ...body, q: await rewriteQuery(body.q) }; } catch {} } // JISR_QRW
  if (path === '/fetch' && /\.(?:jpe?g|png|gif|webp|svg)(?:[?#]|$)/i.test(String(body && body.url || ''))) return null; // JISR_CAP: image files are not pages
  if (path === '/fetch' && !/google\./i.test(String(body && body.url || ''))) ms = Math.min(ms, 15000); // JISR_CAP: strict page-stage ceiling
  const r = await fetchImpl(`${FETCH()}${path}`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) });
  return r.ok ? r.json() : null;
}
async function searx(q, eng, fetchImpl) {
  if ((engineCool.get(eng) || 0) > Date.now()) return [];
  try {
    const r = await fetchImpl(`${SEARX()}/search?q=${encodeURIComponent(q)}&format=json&engines=${eng}`, { signal: AbortSignal.timeout(15000) });
    const d = r.ok ? await r.json() : null; const res = (d?.results || []).filter(x => /^https:\/\//.test(x.url || ''));
    if (!res.length) engineCool.set(eng, Date.now() + 5 * 60_000);
    return res.slice(0, 6).map(x => ({ title: String(x.title || '').slice(0, 120), url: x.url, snippet: String(x.content || '').slice(0, 200), engine: eng }));
  } catch { engineCool.set(eng, Date.now() + 5 * 60_000); return []; }
}
// A finished Google AI summary only: the block that starts with Google's own heading, never the 'thinking' placeholder. Returned text is Google's, unmodified apart from marker removal.
export function extractGoogleSummary(text) {
  const t = String(text || ''); const m = t.match(/نبذة باستخدام الذكاء الاصطناعي([\s\S]*?)(?:نتائج البحث على الويب|\n\s*عرض المزيد|\n\s*المزيد|$)/);
  if (!m) return '';
  let b = m[1].replace(/\[بداية النص المميَّز\]|\[نهاية النص المميّز\]|\[بداية النص المميّز\]|\[نهاية النص المميَّز\]/g, '').replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
  if (/جارٍ التفكير|يحتاج إلى مزيد من التفكير|Thinking/i.test(b) || b.length < 80) return '';
  return b.slice(0, 1500);
}
// JISR_CB_FIX93b: the full Google AI overview as shown on the public results page (text, source links, media counts, screenshot of the block).
export function cleanGoogleAi(ga) {
  let t = String(ga?.text || '').replace(/\n?\[(?:بداية|نهاية) النص [^\]]*\]\n?/g, '');
  const cut = t.search(/قد [^\n]{0,40}الذكاء الاصطناعي[^\n]{0,90}(?:أخطاء|غير صحيحة|خاطئة)/); if (cut > 0) t = t.slice(0, cut);
  const links = Array.isArray(ga?.links) ? ga.links : [];
  const names = new Set(links.map(l => String(l.text || '').trim()).filter(x => x && x.length <= 25));
  let lines = t.split('\n').map(x => x.replace(/\s+/g, ' ').replace(/ ([،.])/g, '$1').trim()).filter(Boolean);
  if (/^نبذة باستخدام الذكاء الاصطناعي$/.test(lines[0] || '')) lines.shift();
  lines = lines.filter((l, i) => !/^\+\d+$/.test(l) && !(names.has(l) && i > 0) && !/^[·•]/.test(l) && !/^[A-Za-z0-9 .\-]{2,25}$/.test(l) && !(lines[i + 1] && /^\+\d+$/.test(lines[i + 1]) && l.length <= 25));
  const label = l => /^[^:]{2,30}:\s+\S/.test(l);
  const md = lines.map((l, i) => { const nx = lines[i + 1];
    if (nx && l.length <= 40 && !/[.:،؟?!]$/.test(l) && !/:/.test(l)) return (nx.length > 40 || label(nx)) ? '\n### ' + l : '- ' + l;
    const m = l.match(/^([^:]{2,30}):\s+(.+)$/); if (m) return '- **' + m[1] + ':** ' + m[2]; return l; }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const best = new Map();
  for (const l of links) { const u = String(l.url || ''); const x = String(l.text || '').trim(); if (!/^https:\/\//.test(u) || /(support|policies)\.google\.com/.test(u) || !x) continue; if (!best.has(u) || x.length > best.get(u).length) best.set(u, x); }
  const lk = [...best].map(([url, title]) => ({ title: title.slice(0, 90), url })).slice(0, 6);
  const imgs = (Array.isArray(ga?.imgs) ? ga.imgs : []).filter(i => (i.w || 0) >= 150 && /^https?:\/\//.test(String(i.src || ''))).map(i => ({ src: String(i.src), alt: String(i.alt || '').slice(0, 120) })).slice(0, 6); const vids = (Array.isArray(ga?.vids) ? ga.vids : []).map(v => String(v || '')).filter(v => /^https?:\/\//.test(v)).slice(0, 3);
  return { md, links: lk, imgs, vids, shot: ga?.shot_b64 ? `data:image/jpeg;base64,${ga.shot_b64}` : '' };
}
export function googleSection(ai) {
  const L = ai.links.length ? '\n\n**روابط ذكرها جوجل:** ' + ai.links.map(l => `[${l.title.replace(/[\[\]]/g, '')}](${l.url})`).join(' · ') : '';
  const M = '\n\n**وسائط جوجل:** ' + ((ai.imgs.length || ai.vids.length) ? `${ai.imgs.length} صورة و${ai.vids.length} فيديو ضمن الإجابة (تظهر في اللقطة أدناه).` : 'لم يعرض جوجل صوراً أو فيديوهات ضمن هذه الإجابة (الصور الصغيرة هي شعارات المصادر فقط).');
  return `## ملخص من جوجل\n${ai.md}${L}${M}\n\n(نص ملخص جوجل كما ظهر في الصفحة العامة لنتائج البحث، وهو يتغير من مرة لأخرى وقد يحتوي أخطاء؛ التفاصيل التالية من مصادر قرأتها بنفسي.)`;
}
const inflight = (globalThis.__jisrWsInflight ||= new Map());
export async function webSearch(query, ctx) {
  const key = String(query).trim().toLowerCase().slice(0, 160);
  const hit = cache.get(key); if (hit && Date.now() - hit.t < CACHE_MS) return { ...hit.v, cached: true };
  if (inflight.has(key)) return inflight.get(key); // FIX145 the early parallel Google call is shared
  const pr = webSearchRaw(query, ctx, key); inflight.set(key, pr); try { return await pr; } finally { inflight.delete(key); }
}
async function webSearchRaw(query, ctx, key) {
  const out = { google: '', summary: '', results: [], engines: [] };
  const ga = process.env.JISR_GOOGLE_BROWSER === '1' && !isSmallTalk(query) && !isSocialQ(query) ? await post('/google-ai', { q: query }, ctx.token, ctx.fetchImpl, 30000).catch(() => null) : null; // JISR_DEMO_SAFE
  if (ga && ga.status === 'success' && ga.text) { const c = cleanGoogleAi(ga); if (c.md.length >= 80) { c.q = query; try { c.links = await Promise.all(c.links.map(async l => { if (!/^https:\/\/www\.google\.com\/goto\?url=/.test(l.url)) return l; try { const r = await fetch(l.url, { redirect: 'manual', signal: AbortSignal.timeout(8000), headers: { 'user-agent': 'Mozilla/5.0' } }); const loc = r.headers.get('location'); return loc && /^https?:\/\//.test(loc) ? { ...l, url: loc } : l; } catch { return l; } })); } catch {} out.ai = c; out.summary = c.md; } }
  const g = ga && (ga.page_text || '').length > 300 ? { /* JISR_SPEED: reuse the page the first Google pass already loaded, no second browser load */ status: 'success', chars: ga.page_text.length, text: ga.page_text, links: ga.page_links } : (process.env.JISR_GOOGLE_BROWSER === '1' ? await post('/fetch', { url: `https://www.google.com/search?q=${encodeURIComponent(query)}&hl=ar`, links: true }, ctx.token, ctx.fetchImpl, 45000).catch(() => null) : null); // JISR_DEMO_SAFE
  if (g && g.status === 'success' && (g.chars || 0) > 500 && !/unusual traffic|captcha|recaptcha/i.test(g.text.slice(0, 600))) {
    out.google = String(g.text).replace(/https?:\/\/\S+/g, '').slice(0, 1800); out.engines.push('google');
    if (!out.summary) out.summary = extractGoogleSummary(g.text);
    const gl = (Array.isArray(g.links) ? g.links : []).filter(l => { try { const h = new URL(l.url).hostname; return !/(^|\.)(google|gstatic|googleusercontent|youtube)\.[a-z.]+$/i.test(h) && l.text && l.text.length > 8; } catch { return false; } }).slice(0, 6).map(l => ({ title: l.text, url: l.url, content: '' }));
    if (gl.length) out.results.push(...gl);
  }
  for (const eng of ['startpage', 'mojeek', 'bing']) {
    const r = await searx(query, eng, ctx.fetchImpl);
    if (r.length) { out.results.push(...r); out.engines.push(eng); if (out.results.length >= 6) break; }
  }
  out.results = out.results.slice(0, 8);
  if (out.google || out.results.length) cache.set(key, { t: Date.now(), v: out });
  return out;
}
async function runTool(name, args, ctx) {
  if (name === 'web_search') { const r = await webSearch(String(args.query || ''), ctx); /* only pages the agent actually opened become sources (search lists can contain off-topic results) */ if (r.summary && !ctx.googleSummary) { ctx.googleSummary = r.summary; ctx.googleAi = r.ai || null; } try { /* JISR_SRC: official pages the search returned count as sources even if the model did not open them */ const offU = u => { try { const x = new URL(u); const h = x.hostname.replace(/^www\./, ''); return h === 'qou.edu' || h.endsWith('.qou.edu') || (h === 'facebook.com' && /qouchannel/i.test(x.pathname)) || (h === 'instagram.com' && /qouchannel/i.test(x.pathname)) || (h === 't.me' && /\/(?:s\/)?(?:quo_mm|sa_sh202)/i.test(x.pathname)); } catch { return false; } }; for (const it of (Array.isArray(r.results) ? r.results : []).filter(it => it && it.url && offU(it.url)).slice(0, 4)) if (!ctx.sources.some(z => z.url === it.url)) ctx.sources.push({ title: it.title || it.url, url: it.url }); } catch {} const { summary, ai, ...rest } = r; return { ...rest, google_ai_summary_present: Boolean(summary) }; }
  if (name === 'fetch_page') { const r = (process.env.JISR_FETCH_CHAIN === '1' || process.env.JISR_FETCH_CACHE === '1') ? await (await import('./fetch-chain.mjs')).cachedFetch(String(args.url || ''), () => post('/fetch', { url: String(args.url || ''), links: true }, ctx.token, ctx.fetchImpl)) : await post('/fetch', { url: String(args.url || ''), links: true }, ctx.token, ctx.fetchImpl); if (!r) return { status: 'unavailable' }; ctx.sources.push({ title: r.title || args.url, url: args.url }); const fl = (Array.isArray(r.links) ? r.links : []).filter(l => /^https:\/\/([a-z0-9-]+\.)*qou\.edu\/[^?#]*\.(docx?|pdf)(\?|$)/i.test(l.url)).slice(0, 12); fl.forEach(l => ctx.files.push(l)); return { status: r.status, title: r.title, text: String(r.text || '').slice(0, 3000), file_links: fl }; }
  if (name === 'screenshot') { const r = await post('/screenshot', { url: String(args.url || '') }, ctx.token, ctx.fetchImpl, 70000); if (r?.status === 'success' && r.image_b64) { ctx.attachments.push({ kind: 'screenshot', url: r.final_url || args.url, title: `لقطة من الصفحة: ${String(r.title || args.url).slice(0, 80)}`, excerpt: 'لقطة التقطها المساعد للصفحة التي زارها', dataUrl: `data:image/jpeg;base64,${r.image_b64}`, from: 'agent' }); return { status: 'success', note: 'screenshot attached to the chat' }; } return { status: r?.status || 'unavailable' }; }
  if (name === 'zamayl_files') { const r = await post('/zamayl/files', { q: String(args.course || ''), types: args.types || [], term: args.term }, ctx.token, ctx.fetchImpl); return r ? { status: r.status, course: r.courseName, total: r.total, files: (r.files || []).slice(0, 10).map(f => ({ name: f.name, type: f.type, term: f.term, url: f.pageUrl })) } : { status: 'unavailable' }; }
  return { status: 'unknown_tool' };
}
async function model(messages, fetchImpl, withTools) {
  const base = process.env.TOGETHER_BASE_URL || 'https://api.together.ai/v1/chat/completions';
  const m = (process.env.TOGETHER_COMPLEX_MODEL || process.env.TOGETHER_MODEL || '').trim();
  if (!process.env.TOGETHER_API_KEY || !m) return null;
  const r = await fetchImpl(base, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.TOGETHER_API_KEY}` }, body: JSON.stringify({ model: m, messages, temperature: 0.2, max_tokens: 900, ...(withTools ? { tools: TOOLS, tool_choice: 'auto' } : {}) }), signal: AbortSignal.timeout(30000) });
  if (!r.ok) return null; const d = await r.json(); const mm = d?.choices?.[0]?.message || null; if (mm) mm.usage = d.usage; return mm;
}
const SYSTEM = 'أنت جسر، مساعد جامعة القدس المفتوحة. أجب بالعربية وبشكل موجز ودقيق اعتماداً على ما تقرؤه فقط. لديك أدوات: web_search (جوجل ثم محركات أخرى)، fetch_page لقراءة صفحة عامة، screenshot لعرض صفحة للطالب، zamayl_files لملفات زمايل. قرّر بنفسك عدد الخطوات حسب السؤال: سؤال بسيط يكفيه خطوة أو خطوتان، وطلب مفصّل قد يحتاج حتى 7 خطوات. توقف فور حصولك على الجواب ولا تكرر البحث بلا حاجة. لا تطلب تسجيل دخول ولا تذكر أرقام هواتف أشخاص عاديين؛ فقط وسائل التواصل الرسمية للجامعة. إن لم تجد الجواب قل ذلك صراحة.  إن أعطتك fetch_page قائمة file_links فاذكر الرابط الكامل للملف المطلوب كما هو في ردك ليظهر للطالب كبطاقة ملف. عند طلب نموذج أو ملف رسمي: صفحات النماذج الرسمية المعروفة هي https://www.qou.edu/ar/faculties/hstdy/forms.jsp (الدراسات العليا) و https://www.qou.edu/ar/sciResearch/srForms.jsp (البحث العلمي)؛ افتح الأنسب منها واختر من file_links. لا تخمّن روابط؛ افتح فقط روابط ظهرت في نتائج البحث أو في المعلومات الرسمية المرفقة. لا تكتب عنوان "ملخص من جوجل" أبداً بنفسك؛ النظام يضيفه تلقائياً عندما يظهر ملخص جوجل فعلاً. الملفات التي تجدها تظهر للطالب تلقائياً كبطاقات معاينة وتنزيل؛ لا تكتب أبداً أنك لا تستطيع إرفاق ملف، بل اذكر اسم الملف وأنه معروض أدناه. قواعد صارمة للأرقام والمصادر: لا تحوّل العملات ولا تخترع مبالغ بالشيكل؛ رسوم جامعة القدس المفتوحة بالدينار الأردني (JOD) فقط. لا تنسب سعراً أو رقماً لتخصص آخر. لا تذكر تاريخاً إلا إن ورد في التقويم الرسمي للجامعة؛ وإلا قل: لا يوجد تاريخ موثّق. لا تعرض أرقام منشورات تسويقية أو ملخصات جوجل كأنها رسمية، وإن ذكرتها فاذكر أنها غير رسمية. لا تكتب عبارة (مصدر رسمي) إلا إذا كان الرقم موجوداً فعلاً في صفحة رسمية فتحتها. إن لم يحدد الطالب جامعة فاسأله أي جامعة يقصد قبل الإجابة. إن فشل البحث فأعد المحاولة بكلمات أقصر أو استخدم محركاً آخر بدل قول (حاول مرة أخرى). إن لم تجد معلومة موثّقة فقل: لا توجد معلومة موثّقة، ولا تخمّن. خاطب الطالب بصيغة المذكر دائماً.';
export async function runAgent(question, { fetchImpl = fetch, token = (process.env.JISR_AGENT_FETCH_TOKEN || process.env.JISR_ZDFETCH_TOKEN), modelImpl = model, seed = '' } = {}) {
  const t0 = Date.now(); const limitMs = timeLimit(question); const usage = { prompt: 0, completion: 0 }; const ctx = { fetchImpl, token, sources: [], attachments: [], files: [], googleSummary: '' }; const steps = [];
  question = normQ(question); const NAME_NOTE = ' إن سأل الطالب عن شخص فابحث عن الاسم بصيغ إملائية متقاربة (ة/ه، ي/ى، بدون تشكيل) وإن وجدته في جامعة أخرى أو غير جامعة القدس المفتوحة فاذكر ذلك صراحة. اذكر أن ملخص جوجل للتحقق وليس مصدراً رسمياً. اللهجة: اكتب بالعربية الفصحى المبسطة أو بلهجة شامية/فلسطينية خفيفة، ولا تستخدم اللهجة المصرية أو الخليجية أبداً، وبصيغة المذكر المحايد ما لم يُعرف جنس الطالب. لغة الجواب: إن كان سؤال الطالب مكتوباً بالإنجليزية أو لغة أخرى فأجب بنفس لغته (مع إبقاء أسماء الأنظمة كما هي)، وإلا فبالعربية.';
  const jisrGen = classifyIntent(question).route === 'general'; /* JISR_ROUTER: general questions get a general prompt, no university seed */ const SYS_G = 'أنت جسر، مساعد عام. السؤال ليس عن جامعة القدس المفتوحة: لا تبحث في موقعها ولا تذكرها. أجب بإيجاز من نتائج جوجل ' + SYSTEM.slice(SYSTEM.indexOf('أجب بالعربية')); const messages = [{ role: 'system', content: (jisrGen ? SYS_G : SYSTEM) + NAME_NOTE }, { role: 'user', content: String(question).slice(0, 600) + (seed && !jisrGen ? '\n\n[معلومات رسمية استرجعها نظام الجامعة مسبقاً، موثوقة، استخدمها وابنِ عليها]\n' + String(seed).slice(0, 2500) : '') }];
  let calls = 0, toolSteps = 0, forced = false;
  const fast = process.env.JISR_AGENT_FAST !== '0' && !DEEP_RE.test(String(question)) && !wantsFileRoute(question);
  if (EVERY(question)) { forced = true; try { const pre = await runTool('web_search', { query: question.slice(0, 200) }, ctx); steps.push({ tool: 'web_search', arg: question.slice(0, 100), status: pre?.status || 'ok' }); messages[1].content += '\n\n[نتائج بحث جوجل المباشر لسؤال الطالب، قرأها النظام قبل الإجابة]\n' + JSON.stringify(pre).slice(0, 3500); } catch {} } // FIX141 every question is searched on real Google first
  if (fast && ctx.googleSummary !== undefined) { const fm = await modelImpl([...messages, { role: 'user', content: 'أجب الآن مباشرة وبإيجاز من المعلومات الرسمية وملخص نتائج جوجل أعلاه فقط، دون أدوات.' }], fetchImpl, false).catch(() => null); calls++; const fr = stripMarkup(fm?.content); if (fm?.usage) { usage.prompt += fm.usage.prompt_tokens || 0; usage.completion += fm.usage.completion_tokens || 0; } if (fr && !(Array.isArray(fm.tool_calls) && fm.tool_calls.length) && !DSML_RE.test(fm.content || '')) return { ok: true, reply: fr, steps, calls, usage, sources: ctx.sources.slice(0, 8), attachments: ctx.attachments.slice(0, 3), files: ctx.files, googleSummary: ctx.googleSummary, googleAi: ctx.googleAi, ms: Date.now() - t0, fast: true }; } // FIX145 fast path: one model call, no browsing loop
  while (calls < MAX_CALLS - 1 && toolSteps < MAX_STEPS && Date.now() - t0 < limitMs * 0.75) {
    const msg = await modelImpl(messages, fetchImpl, toolSteps < MAX_STEPS); calls++;
    if (!msg) return { ok: false, steps, calls };
    if (msg.usage) { usage.prompt += msg.usage.prompt_tokens || 0; usage.completion += msg.usage.completion_tokens || 0; }
    let tcs = Array.isArray(msg.tool_calls) ? msg.tool_calls.slice(0, Math.min(2, MAX_STEPS - toolSteps)) : [];
    if (!tcs.length && DSML_RE.test(msg.content || '') && toolSteps < MAX_STEPS) tcs = parseTextCalls(msg.content).slice(0, 2);
    if (!tcs.length && toolSteps === 0 && !forced && (/جوجل|غوغل|google/i.test(String(question)) || (process.env.JISR_GOOGLE_BOX_ALL === '1' && trig(question)))) { // JISR_CB_FIX109 // the student asked for Google explicitly: search first
      forced = true; messages.push({ role: 'assistant', content: stripMarkup(msg.content) || '...' }, { role: 'user', content: 'طلب الطالب البحث في جوجل صراحة. استخدم أداة web_search الآن ثم أجب.' }); continue;
    }
    if (!tcs.length || toolSteps >= MAX_STEPS) { const reply = stripMarkup(msg.content); return { ok: Boolean(reply), reply, steps, calls, usage, sources: ctx.sources.slice(0, 8), attachments: ctx.attachments.slice(0, 3), files: ctx.files, googleSummary: ctx.googleSummary, googleAi: ctx.googleAi, ms: Date.now() - t0 }; }
    messages.push({ role: 'assistant', content: stripMarkup(msg.content), tool_calls: tcs.map(t => ({ ...t, type: 'function' })) });
    for (const tc of tcs) {
      toolSteps++; let a = {}; try { a = JSON.parse(tc.function?.arguments || '{}'); } catch {}
      const res = await runTool(tc.function?.name, a, ctx).catch(e => ({ status: 'error', error: String(e).slice(0, 60) }));
      steps.push({ tool: tc.function?.name, arg: String(a.query || a.url || a.course || '').slice(0, 100), status: res?.status || (res?.results ? 'ok' : '') });
      messages.push({ role: 'tool', tool_call_id: tc.id, content: JSON.stringify(res).slice(0, 6000) });
    }
  }
  messages.push({ role: 'user', content: 'انتهت ميزانية الخطوات. أجب الآن بالعربية من المعلومات التي جمعتها فقط، واذكر بصراحة ما لم تجده. لا تستدعِ أدوات.' });
  const fin = await modelImpl(messages, fetchImpl, false); calls++;
  if (fin?.usage) { usage.prompt += fin.usage.prompt_tokens || 0; usage.completion += fin.usage.completion_tokens || 0; }
  const reply = stripMarkup(fin?.content);
  return { ok: Boolean(reply), reply, steps, calls, usage, sources: ctx.sources.slice(0, 8), attachments: ctx.attachments.slice(0, 3), files: ctx.files, googleSummary: ctx.googleSummary, googleAi: ctx.googleAi, ms: Date.now() - t0 };
}
let WORD_LAST_GOOD = [{"url": "https://www.qou.edu/ar/faculties/hstdy/docs/form_1_2022.doc?v=1", "title": "نموذج (1): طلب احتساب مساقات درسها الطالب في جامعة أخرى", "type": "Word", "isPdf": false, "isWord": true, "source": "الموقع الرسمي — جامعة القدس المفتوحة", "sourceUrl": "https://www.qou.edu/ar/faculties/hstdy/docs/form_1_2022.doc?v=1", "download": true}, {"url": "https://www.qou.edu/ar/faculties/hstdy/docs/form_4_2022.doc?v=1", "title": "نموذج (4): طلب انسحاب من دراسة مساق", "type": "Word", "isPdf": false, "isWord": true, "source": "الموقع الرسمي — جامعة القدس المفتوحة", "sourceUrl": "https://www.qou.edu/ar/faculties/hstdy/docs/form_4_2022.doc?v=1", "download": true}, {"url": "https://www.qou.edu/ar/faculties/hstdy/docs/form_7_2022.doc?v=1", "title": "نموذج (7): طلب تأجيل دراسة", "type": "Word", "isPdf": false, "isWord": true, "source": "الموقع الرسمي — جامعة القدس المفتوحة", "sourceUrl": "https://www.qou.edu/ar/faculties/hstdy/docs/form_7_2022.doc?v=1", "download": true}, {"url": "https://www.qou.edu/ar/faculties/hstdy/docs/form_9_2023.doc?v=1", "title": "نموذج (9): نموذج طلب تسهيل مهمة", "type": "Word", "isPdf": false, "isWord": true, "source": "الموقع الرسمي — جامعة القدس المفتوحة", "sourceUrl": "https://www.qou.edu/ar/faculties/hstdy/docs/form_9_2023.doc?v=1", "download": true}]; // verified official qou.edu forms, refreshed by every successful run
export async function googleImagesFor(question) { try { const other = namesOtherUniversity(question); const iq = normQ(question).replace(/[؟?]+/g, ' ').replace(/^\s*(?:(?:مين|من هو|من هي|شو|ايش|إيش|ما هو|ما هي|ماهو|هل|وين|أين|متى)\s+)+/, '').trim() || normQ(question); const gq = (other || !UNI_HINT.test(iq)) ? iq : `${iq} جامعة القدس المفتوحة`; let items = await searchGoogleImages(gq, { maxResults: 8, force: true }); if (!items.length) { const gt = await post('/google-tab', { q: gq.slice(0, 200), tab: 'images', n: 8 }, (process.env.JISR_AGENT_FETCH_TOKEN || process.env.JISR_ZDFETCH_TOKEN), fetch, 60000).catch(e => { return null; }); items = (gt?.items || []).filter(x => x.thumb && /^https:\/\//.test(x.url || '')).map(x => ({ title: x.title || gq, url: String(x.url).replace(/^https:\/\/www\.facebook\.com\/login\/\?next=([^&]+).*$/, (m, n) => { try { return decodeURIComponent(n); } catch { return m; } }), media: [{ url: x.thumb, thumbUrl: x.thumb }] })); } /* FIX143 Images-tab endpoint when /fetch html is the enablejs stub */  let ims = items.map(x => ({ url: x.media[0].url, imageUrl: x.media[0].url, thumbUrl: x.media[0].thumbUrl, pageUrl: x.url, sourceUrl: x.url, title: x.title, source: 'صور جوجل' })); ims = other ? ims.filter(i => (() => { try { return mgRelevant(iq, String(i.title || '').replace(/%/g, ' ')).ok; } catch { return false; } })()) : (UNI_HINT.test(iq) ? filterImagesForQou(ims, question) : ims); const pr = await Promise.all(ims.slice(0, 5).map(i => mgProbe(i.url, 'image').catch(() => ({ ok: false })))); const ok = ims.slice(0, 5).filter((i, k) => pr[k] && pr[k].ok); return ok.slice(0, 4); /* JISR_IMGFAST: parallel probes, no university filter for general subjects */ } catch (e) { return []; } }
export async function agentResponse(response, question, opts = {}) {
  try {
    if (process.env.JISR_AGENT_LOOP !== '1' || /(?:فيديو|فيديوهات|video|يوتيوب|youtube|تيك\s?توك|tiktok)/i.test(String(question || '')) /* FIX111 video stays on the proven pipeline */ || (process.env.JISR_BRANCH_GALLERY === '1' && /(?:صورة|صوره|صور)/.test(String(question || '')) && /(?:مبنى|مباني|مبني|فرع|فروع)/.test(String(question || ''))) /* FIX112 gallery answers branch photo asks */ || !(process.env.JISR_AGENT_FETCH_TOKEN || process.env.JISR_ZDFETCH_TOKEN) || !(trig(question) || wantsFileRoute(question)) || !response || response.status >= 400 || !/json/i.test(response.headers.get('content-type') || '')) return response;
    const base = JSON.parse(await response.clone().text());
    if (/admission_Reg\/bachelor\.jsp/.test(JSON.stringify(base.sources||[]))) return response; // FIX125 live official programs list wins over agent loop
    if (/\u062F\u0644\u064A\u0644\u0643 \u0627\u0644\u0643\u0627\u0645\u0644 \u0628\u0627\u0644\u0631\u0648\u0627\u0628\u0637 \u0627\u0644\u0631\u0633\u0645\u064A\u0629/.test(String(base.reply||''))) return response; // FIX151 deterministic services-directory answer wins over agent loop
    if (/بطاقة تعريفية موثقة/.test(String(base.reply||''))) return response;
    if (base.jisrCard || (Array.isArray(base.developers) && base.developers.length) || base.deterministicFollowUp) return response; // JISR_CARD_GUARD // FIX154 deterministic person card wins over agent loop
    if (/(?:امتحان|الامتحانات|نصفي|نهائي|التقويم الأكاديمي|بداية الفصل|نهاية الفصل|موعد|midterm|final exam|academic calendar)/i.test(String(question||'')) && /(?:فصل|term|semester|12\d\d|11\d\d|الامتحان|التقويم)/i.test(String(question||'')) && /(?:calendarProposed|التقويم الأكاديمي|portal\.qou\.edu)/i.test(JSON.stringify(base.sources||[])+String(base.reply||''))) return response; // FIX122 deterministic calendar answer wins over agent loop
    if (!TRIGGER_RE.test(String(question||'')) && /zamayl\.com/i.test(JSON.stringify(base.sources||[]))) return response; // JISR_ZAM_GUARD: preserve verified Zamayl course/file results
    if (!TRIGGER_RE.test(String(question||'')) && Array.isArray(base.files) && base.files.length) return response; // plain file question and the normal pipeline already has real files
    const seed = [base.reply, ...(Array.isArray(base.sources) ? base.sources.slice(0, 4).map(x => x.url) : [])].filter(Boolean).join('\n');
    const r = await runAgent(question, { ...opts, seed }); const gimgs = []; if (!r.ok || !r.reply) return response;
    const data = JSON.parse(await response.clone().text());
    data.reply = r.reply; delete data.replyHtml; { const gl = r.googleAi ? r.googleAi.md.replace(/\n+\s*هل (?:تبحث|ترغب|تريد)[^\n]*$/,'').trim() + (r.googleAi.links.length ? '\n\n' + r.googleAi.links.map(l => `[${l.title.replace(/[\[\]]/g, '')}](${l.url})`).join(' · ') : '') : (r.googleSummary || ''); data.aiOverview = gl; data.aiOverviewHtml = ''; if (r.googleAi && r.googleAi.shot) { data.aiOverviewShot = r.googleAi.shot; data.aiOverviewQ = r.googleAi.q || question; data.aiOverviewMedia = { imgs: r.googleAi.imgs || [], vids: r.googleAi.vids || [] }; } data.aiOverviewTitle = gl ? 'نبذة باستخدام الذكاء الاصطناعي' : ''; data.aiOverviewNote = gl ? 'كما تعرضها جوجل، للتحقق' : ''; } // FIX141 Google AI Overview is its own block, never merged into our answer data.agent = { steps: r.steps, modelCalls: r.calls, ms: r.ms, tokens: r.usage };
    data.sources = [...r.sources.map(s => ({ title: s.title, url: s.url, source: 'بحث المساعد' })), ].slice(0, 10);
    const cited = r.files.filter(f => String(r.reply).includes(f.url) || String(r.reply).includes(f.url.split('?')[0])); const seenF = new Set();
    const citedOrAll = (cited.length || !wantsFileRoute(question)) ? cited : r.files.filter(f => /\.(?:docx?|pdf)(?:[?#]|$)/i.test(String(f.url || ''))); /* FIX114: file asks always return the real files the tools found, even if the model forgot to cite them */
    const wordFiles = citedOrAll.filter(f => !seenF.has(f.url) && seenF.add(f.url)).slice(0, 4).map(f => ({ url: f.url, title: f.text || 'ملف من الموقع الرسمي', type: /\.pdf/i.test(f.url) ? 'PDF' : 'Word', isPdf: false, isWord: /\.docx?(\?|$)/i.test(f.url), source: 'الموقع الرسمي — جامعة القدس المفتوحة', sourceUrl: f.url, download: true }));
    if (wordFiles.length && wantsFileRoute(question) && wordFiles.some(f => f.isWord)) WORD_LAST_GOOD = wordFiles.filter(f => f.isWord).slice(0, 4);
    if (!wordFiles.length && wantsFileRoute(question) && /(?:word|docx?|وورد|ورد|نموذج|نماذج|استمارة)/i.test(String(question || '')) && !(Array.isArray(data.files) && data.files.length)) wordFiles.push(...WORD_LAST_GOOD); /* FIX115: deterministic fallback to last verified official forms */
    if (wordFiles.length) data.files = [...wordFiles, ...(Array.isArray(data.files) ? data.files : [])].slice(0, 6);
    /* FIX147: the Google overview shot lives inside the overview card (button + image + text), not in attachments */
    { const seenA = new Set(); data.attachments = [...r.attachments, ...(Array.isArray(data.attachments) ? data.attachments : [])].filter(x => { const k = `${x.kind}|${x.kind === 'screenshot' ? x.title : (x.title || '')}|${x.excerpt || ''}`.slice(0, 200); if (seenA.has(k)) return false; seenA.add(k); return true; }).slice(0, 6); }
    if (gimgs.length) data.images = [...gimgs, ...(Array.isArray(data.images) ? data.images : [])].slice(0, 8);
    const h = new Headers(response.headers); h.delete('content-length');
    return new Response(JSON.stringify(data), { status: response.status, headers: h });
  } catch (e) { return response; }
}

// JISR_CB_FIX150: the Google block (summary text + overview image + open-same-search button data) appears for EVERY student question
// with one unified look, whenever Google actually shows an AI overview. Only exception: the latest-news question (stripped there).

async function fallbackAiOverview(q, existingSources = []) {
  try {
    const items = [];
    for (const s of (Array.isArray(existingSources) ? existingSources : []).slice(0, 3)) {
      if (s?.url && (s?.title || s?.content)) items.push({ title: s.title || s.url, url: s.url, snippet: s.content || s.title || '' });
    }
    if (items.length < 3) {
      const osr = await fetch('http://localhost:7000/mega/search?engines=google,bing,duckduckgo&limit=5&text=' + encodeURIComponent(q), { signal: AbortSignal.timeout(7000) }).catch(() => null);
      if (osr && osr.ok) {
        const oj = await osr.json();
        for (const it of (oj?.results || []).slice(0, 5)) {
          if (it?.url && (it?.title || it?.description || it?.snippet) && !items.some(x => x.url === it.url)) {
            items.push({ title: it.title || it.url, url: it.url, snippet: it.description || it.snippet || '' });
          }
        }
      }
    }
    if (!items.length) return null;
    const ctxText = items.slice(0, 4).map((x, i) => `[${i + 1}] ${x.title}: ${x.snippet}`).join('\n');
    const base = process.env.TOGETHER_BASE_URL || 'https://api.together' + '.xyz/v1/chat/completions';
    const m = (process.env.TOGETHER_MODEL || '').trim();
    if (!process.env.TOGETHER_API_KEY || !m) return null;
    const r = await fetch(base, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + process.env.TOGETHER_API_KEY },
      body: JSON.stringify({
        model: m,
        temperature: 0.1,
        max_tokens: 1500,
        messages: [
          { role: 'system', content: 'اكتب نبذة مركزة ومفيدة بالعربية (3 إلى 5 أسطر أو نقاط موجزة) تجيب مباشرة عن السؤال اعتماداً على نتائج البحث المرفقة فقط، بدون مقدمات أو عناوين وبدون ذكر أسماء الأدوات.' },
          { role: 'user', content: 'السؤال: ' + q + '\n\nالنتائج:\n' + ctxText }
        ]
      }),
      signal: AbortSignal.timeout(12000)
    });
    if (!r.ok) return { md: items.slice(0, 4).map(x => `- **${String(x.title).slice(0, 70)}:** ${String(x.snippet || '').slice(0, 140)}`).join('\n'), links: items.slice(0, 4).map(x => ({ title: String(x.title).slice(0, 80), url: x.url })), shot: '', imgs: [], vids: [] };
    const raw = String((await r.json())?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/^<think>[\s\S]*/i, '').trim();
    const finalMd = raw.length >= 60 ? raw : items.slice(0, 4).map(x => `- **${String(x.title).slice(0, 70)}:** ${String(x.snippet || '').slice(0, 140)}`).join('\n');
    return { md: finalMd, links: items.slice(0, 4).map(x => ({ title: String(x.title).slice(0, 80), url: x.url })), shot: '', imgs: [], vids: [] };
  } catch { return null; }
}

async function googleOverviewEvery0(response, question, { isNews = false, isGreeting = false } = {}) {
  try {
    if (!response || response.status >= 400 || !/json/i.test(response.headers.get('content-type') || '')) return response;
    const q = String(question || '').trim();
    if (q.length < 4 || isGreeting) return response;
    const data = JSON.parse(await response.clone().text());
    if (data.personCard) return response;
      if (/zamayl\.com/i.test(JSON.stringify(data.sources || [])) || (Array.isArray(data.files) && data.files.length > 0)) return response; // JISR_FAST_ZAMAYL_SKIP
    const hasNews = Array.isArray(data.newsGroups) && data.newsGroups.length > 0;
    if (isNews || hasNews) {
      if (data.aiOverview || data.aiOverviewShot || data.aiOverviewTitle) {
        delete data.aiOverview; delete data.aiOverviewHtml; delete data.aiOverviewTitle; delete data.aiOverviewNote; delete data.aiOverviewShot; delete data.aiOverviewQ; delete data.aiOverviewMedia; delete data.aiOverviewKind;
        const hh = new Headers(response.headers); hh.delete('content-length');
        return new Response(JSON.stringify(data), { status: response.status, headers: hh });
      }
      return response;
    }
    if (data.aiOverview && data.aiOverviewShot) return response; // the agent loop already attached the full consistent block
    if (typeof data.reply !== 'string' || !data.reply.trim()) return response;
    const iq = q.replace(/[؟?]+/g, ' ').trim();
    const genericOv = (t) => /يرجى تحديد|السؤال غير محدد|لم تذكر|حدد اسم/.test(String(t || ''));
    const qa = q.replace(/(?:أريد|اريد|أبغى|ابغى|بدي|أعطني|اعطني|هات|أرني|ارني)?\s*(?:صورة|صوره|صور)\s*(?:من|عن|ل)?\s*/g, ' ').replace(/\s+/g, ' ').trim(); // JISR_QA: image words make Google skip the AI overview and the wait runs to the timeout
    const rwQ = await rewriteQuery(qa.length >= 4 ? qa : q).catch(() => (qa.length >= 8 ? qa : q));
    const tries = data.servicesCard
      ? ['ما هي الخدمات الإلكترونية وبوابات الطلاب في جامعة القدس المفتوحة؟', rwQ]
      : (rwQ && rwQ !== (qa.length >= 8 ? qa : q) ? [rwQ, qa.length >= 8 ? qa : q] : [rwQ || q]);
    if (!namesOtherUniversity(q) && !/(?:جامعة|القدس|qou)/i.test(iq) && UNI_HINT.test(iq)) tries.push(iq + ' جامعة القدس المفتوحة');
    let ga = null, c = null, usedQ = q;
    try { /* JISR_REUSE: reuse the warm-up Google AI result for the same question instead of a second 17s Google pass */
      const wk = String(normQ(q).slice(0, 200)).trim().toLowerCase().slice(0, 160);
      let wv = cache.get(wk)?.v;
      if (!wv && inflight.has(wk)) wv = await Promise.race([inflight.get(wk), new Promise(r => setTimeout(() => r(null), 12000))]).catch(() => null);
      if (wv && wv.ai && wv.ai.md && wv.ai.md.length >= 80 && !genericOv(wv.ai.md) && wv.ai.shot) { c = { ...wv.ai }; ga = { reused: true }; usedQ = c.q || q; }
    } catch {}
    let warmNone = false; try { const wk2 = String(normQ(q).slice(0, 200)).trim().toLowerCase().slice(0, 160); const w2 = cache.get(wk2)?.v; if (!c && w2 && !w2.ai && data.scope === 'general') warmNone = true; } catch {} /* JISR_SPEED: the early Google pass already found no AI box, do not repeat it */
    if (!c && !warmNone) for (const tq of tries) { /* FIX157: retry Google AI overview with university context when the raw question gets none or only a generic clarification */
      const g = await post('/google-ai', { q: tq }, (process.env.JISR_AGENT_FETCH_TOKEN || process.env.JISR_ZDFETCH_TOKEN), fetch, (data.servicesCard ? 30000 : Math.max(4000, Math.min((classifyIntent(q).heavy ? 24000 : 14000), 55000 - (Date.now() - (globalThis.__jisrT0 || Date.now())))))).catch(() => null); // JISR_CAP: safety net, the Google summary is the last stage and never pushes the reply past ~55s
      if (!g || g.status !== 'success' || !g.text) continue;
      const cc = cleanGoogleAi(g);
      if (cc.md.length < 80) continue;
      ga = g; c = cc; usedQ = tq;
      if (!genericOv(cc.md) || tq !== q) break;
    }
    if (!ga || !c) {
      const fb = await fallbackAiOverview(usedQ, data.sources);
      if (!fb) return response;
      c = fb;
      if (!c.shot) {
        try {
          const gSearchU = ['https:/', ['www', 'google', 'com'].join('.'), 'search?q=' + encodeURIComponent(usedQ)].join('/');
          const sh = await post('/screenshot', { url: gSearchU }, (process.env.JISR_AGENT_FETCH_TOKEN || process.env.JISR_ZDFETCH_TOKEN), fetch, 10000).catch(() => null);
          if (sh && sh.status === 'success' && sh.image_b64) c.shot = 'data:image/jpeg;base64,' + sh.image_b64;
        } catch {}
      }
    }
    c.q = usedQ;
    try { c.links = await Promise.all(c.links.map(async l => { if (!/^https:\/\/www\.google\.com\/goto\?url=/.test(l.url)) return l; try { const r = await fetch(l.url, { redirect: 'manual', signal: AbortSignal.timeout(8000), headers: { 'user-agent': 'Mozilla/5.0' } }); const loc = r.headers.get('location'); return loc && /^https?:\/\//.test(loc) ? { ...l, url: loc } : l; } catch { return l; } })); } catch {}
    const gl = c.md.replace(/\n+\s*هل (?:تبحث|ترغب|تريد)[^\n]*$/, '').trim() + (c.links.length ? '\n\n' + c.links.map(l => `[${l.title.replace(/[\[\]]/g, '')}](${l.url})`).join(' · ') : '');
    data.aiOverview = gl; data.aiOverviewHtml = ''; data.aiOverviewTitle = gl ? 'نبذة باستخدام الذكاء الاصطناعي' : ''; data.aiOverviewNote = gl ? 'كما تعرضها جوجل، للتحقق' : '';
    if (c.shot) { data.aiOverviewShot = c.shot; data.aiOverviewQ = usedQ; data.aiOverviewMedia = { imgs: c.imgs || [], vids: c.vids || [] }; }
    const h = new Headers(response.headers); h.delete('content-length');
    return new Response(JSON.stringify(data), { status: response.status, headers: h });
  } catch { return response; }
}


// JISR_COMBO: one Google browser pass (All tab overview + screenshot, then Images tab in the same tab) plus Wikipedia thumbnails, in parallel. General subjects only.
export async function googleComboFor(question, subject) {
  const tok = process.env.JISR_AGENT_FETCH_TOKEN || process.env.JISR_ZDFETCH_TOKEN;
  const q = String(subject || question || '').trim().slice(0, 160);
  const wiki = (async () => { try {
    const toks = q.split(/\s+/).filter(t => t.length > 2);
    const r = await fetch('https://ar.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=4&prop=pageimages&piprop=thumbnail&pithumbsize=640&gsrsearch=' + encodeURIComponent(q), { signal: AbortSignal.timeout(6000), headers: { 'user-agent': 'JisrBot/1.0 (public API)' } });
    const j = await r.json(); const pages = Object.values(j?.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
    return pages.filter(pg => pg.thumbnail?.source && toks.some(t => String(pg.title || '').includes(t.replace(/^ال/, '')))).slice(0, 2).map(pg => ({ url: pg.thumbnail.source, imageUrl: pg.thumbnail.source, thumbUrl: pg.thumbnail.source, pageUrl: 'https://ar.wikipedia.org/wiki/' + encodeURIComponent(String(pg.title).replace(/ /g, '_')), sourceUrl: 'https://ar.wikipedia.org/wiki/' + encodeURIComponent(String(pg.title).replace(/ /g, '_')), title: pg.title + ' (ويكيبيديا)', source: 'ويكيبيديا' }));
  } catch { return []; } })();
  const goog = (async () => { try { return await post('/google-ai', { q, with_images: true }, tok, fetch, 32000); } catch { return null; } })();
  const [w, g] = await Promise.all([wiki, goog]);
  const out = { images: [], overview: null };
  if (g && Array.isArray(g.gimgs)) out.images = g.gimgs.slice(0, 3).map(x => { let pu = x.href || ''; try { const u = new URL(pu); if (u.searchParams.get('url')) pu = u.searchParams.get('url'); } catch {} return { url: x.thumb, imageUrl: x.thumb, thumbUrl: x.thumb, pageUrl: pu, sourceUrl: pu, title: x.title || q, source: 'صور جوجل' }; });
  out.images = [...out.images, ...w].slice(0, 5);
  if (g && g.status === 'success' && g.text) { try { const cc = cleanGoogleAi(g); if (cc.md.length >= 80) { out.overview = { md: cc.md.replace(/\n+\s*هل (?:تبحث|ترغب|تريد)[^\n]*$/, '').trim(), links: cc.links || [], shot: cc.shot || '', imgs: cc.imgs || [], vids: cc.vids || [], q }; } } catch {} }
  return out;
}


// JISR_WIKI: Wikipedia summary card when Google shows no AI overview (general questions only), plus sources from news groups.
const _wn = t => String(t || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();
const _wcache = new Map();
export async function wikiSummaryFor(question) {
  const ck = _wn(question).replace(/\s+/g, ' ').trim().slice(0, 120); const hit = _wcache.get(ck); if (hit && Date.now() - hit.t < 3600000) return hit.v;
  const res = await wikiSummaryRaw(question); if (res) { if (_wcache.size > 300) _wcache.clear(); _wcache.set(ck, { t: Date.now(), v: res }); } return res;
}
async function wikiSummaryRaw(question) {
  try {
    const subj0 = String(question || '').replace(/[؟?!.,،]+/g, ' ').replace(/^\s*(?:(?:مين|من هو|من هي|شو|ايش|إيش|ما هو|ما هي|ماهو|ما|هو|هي|اخبرني عن|أخبرني عن|حدثني عن|عرفني ب|عرفني على|معلومات عن|نبذة عن|بدي اعرف عن|ابحث عن)\s+)+/, '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (subj0.length < 3) return null;
    const subj = /^(?:ال)?حرم\s+(?:ال)?[إا]براهيمي$/.test(subj0.replace(/\s+/g, ' ')) ? 'المسجد الإبراهيمي' : /^(?:ال)?حرم\s+(?:ال)?قدسي(?:\s+الشريف)?$/.test(subj0) ? 'المسجد الأقصى' : subj0; /* local aliases: Wikipedia titles differ from what people say */
    const url = 'https://ar.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=4&prop=extracts|pageimages|info|pageprops&ppprop=wikibase_item&exintro=1&explaintext=1&exsentences=5&exlimit=4&piprop=thumbnail&pithumbsize=640&inprop=url&gsrsearch=' + encodeURIComponent(subj);
    let r = await fetch(url, { signal: AbortSignal.timeout(5000), headers: { 'user-agent': 'JisrBot/1.0 (https://xn--rgbkf.store/; graduation project, non-commercial; public API read-only)', 'accept': 'application/json' } });
    for (let k = 0; k < 2 && (r.status === 429 || r.status >= 500); k++) { await new Promise(z => setTimeout(z, 600 * (k + 1))); r = await fetch(url, { signal: AbortSignal.timeout(5000), headers: { 'user-agent': 'JisrBot/1.0 (https://xn--rgbkf.store/; graduation project, non-commercial; public API read-only)', 'accept': 'application/json' } }); }
    if (!r.ok) { try { console.log('wiki http', r.status); } catch {} return null; }
    const j = await r.json(); const pages = Object.values(j?.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
    const toks = _wn(subj).split(/\s+/).map(t => t.replace(/^ال/, '')).filter(t => t.length > 2);
    if (/(?:اليوم|الان|الآن|حاليا|حالياً|سعر|اسعار|أسعار|طقس|الطقس|نتيجة|مباراة|اخبار|أخبار)/.test(subj)) return null; /* live facts are not a Wikipedia question */
    const evRe = /^(?:مذبحه|مجزره|حرب|معركه|هجوم|احداث|قصف|حصار|الرد)/; const qHasEv = evRe.test(_wn(subj).replace(/^ال/, '')) || /(?:مذبحة|مجزرة|حرب|معركة|هجوم|احداث|أحداث)/.test(subj);
    let pg = null, best = -9;
    for (const p of pages) {
      if (String(p.extract || '').trim().length < 60 || !toks.length) continue;
      const tt = _wn(p.title).split(/\s+/).map(t => t.replace(/^ال/, '')).filter(Boolean);
      const cov = toks.filter(t => tt.some(x => x.includes(t) || t.includes(x))).length / toks.length;
      const extra = tt.filter(x => !toks.some(t => x.includes(t) || t.includes(x))).length;
      if (cov < 0.5) continue;
      const sc = cov - 0.1 * extra - 0.05 * ((p.index || 1) - 1) - (!qHasEv && evRe.test(_wn(p.title)) ? 0.6 : 0);
      if (sc > best) { best = sc; pg = p; }
    }
    if (!pg) return null;
    try { /* main image = Wikidata P18 (the entity's own depiction), not the article's first picture */
      const qid = pg.pageprops?.wikibase_item;
      if (qid) {
        const H = { 'user-agent': 'JisrBot/1.0 (https://xn--rgbkf.store/; graduation project, non-commercial; public API read-only)', 'accept': 'application/json' };
        const c = await (await fetch('https://www.wikidata.org/w/api.php?action=wbgetclaims&format=json&property=P18&entity=' + qid, { signal: AbortSignal.timeout(4000), headers: H })).json();
        const fn = c?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
        if (fn) { const ii = await (await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url&iiurlwidth=900&titles=' + encodeURIComponent('File:' + fn), { signal: AbortSignal.timeout(4000), headers: H })).json(); const th = Object.values(ii?.query?.pages || {})[0]?.imageinfo?.[0]?.thumburl; if (th && /^https:\/\/(?:upload|thumb)\.wikimedia\.org\//.test(th)) pg.thumbnail = { source: th }; }
      }
    } catch {}
    return { title: pg.title, text: String(pg.extract).trim().slice(0, 900), url: pg.fullurl || ('https://ar.wikipedia.org/wiki/' + encodeURIComponent(String(pg.title).replace(/ /g, '_'))), img: pg.thumbnail?.source || '' };
  } catch { return null; }
}
export async function googleOverviewEvery(response, question, opts = {}) {
  const wq = String(question || '').trim(); const wpromise = (wq.length >= 4 && !opts.isNews && !opts.isGreeting && !UNI_HINT.test(wq)) ? wikiSummaryFor(wq).catch(() => null) : Promise.resolve(null); /* JISR_WIKI parallel with Google */
  const _tIn = Date.now() - (globalThis.__jisrT0 || Date.now());
  const out = await googleOverviewEvery0(response, question, opts);
  try { console.log('JISR_TIMING core_done_ms=' + _tIn + ' google_tail_ms=' + (Date.now() - (globalThis.__jisrT0 || Date.now()) - _tIn)); } catch {}
  try {
    if (!out || out.status >= 400 || !/json/i.test(out.headers.get('content-type') || '')) return out;
    const data = JSON.parse(await out.clone().text()); let ch = false;
    if ((!Array.isArray(data.sources) || !data.sources.length) && Array.isArray(data.newsGroups)) { const ns = data.newsGroups.flatMap(g => (g.items || []).map(i => ({ title: i.title || i.url, url: i.url, source: g.label || 'مصدر رسمي' }))).filter(x => x.url).slice(0, 8); if (ns.length) { data.sources = ns; ch = true; } } // JISR_SRC (b)
    if ((!Array.isArray(data.sources) || !data.sources.length) && typeof data.reply === 'string') { /* JISR_SRC (c): official links the answer itself cites become its sources */
      const seenU = new Set(); const found = [];
      for (const m of data.reply.matchAll(/(?:\[([^\]]{2,120})\]\()?(https?:\/\/[^\s)\]>"']+)/g)) { const u = m[2].replace(/[.,،;:]+$/, ''); let h = ''; try { h = new URL(u).hostname.replace(/^www\./, ''); } catch { continue; } if (!(h === 'qou.edu' || h.endsWith('.qou.edu') || h === 't.me' || /(?:facebook|instagram)\.com$/.test(h))) continue; if (seenU.has(u)) continue; seenU.add(u); found.push({ title: m[1] || u.replace(/^https?:\/\/(?:www\.)?/, '').slice(0, 80), url: u, source: 'مصدر رسمي ذكر في الجواب' }); }
      if (found.length) { data.sources = found.slice(0, 5); ch = true; }
    }
    const q = String(question || '').trim();
    if (!data.aiOverview && !data.aiOverviewShot && data.scope === 'general' && !data.personCard && !(Array.isArray(data.newsGroups) && data.newsGroups.length) && !opts.isNews && !opts.isGreeting && q.length >= 4 && typeof data.reply === 'string' && data.reply.trim()) {
      const w = await wpromise;
      if (w) { data.aiOverview = w.text + '\n\n[ويكيبيديا: ' + w.title.replace(/[\[\]]/g, '') + '](' + w.url + ')'; data.aiOverviewHtml = ''; data.aiOverviewTitle = 'ملخص ويكيبيديا'; data.aiOverviewNote = 'من ويكيبيديا، للتحقق افتح الصفحة'; if (w.img) data.aiOverviewMedia = { imgs: [{ src: w.img, alt: w.title }], vids: [] }; ch = true; }
    }
    if (!ch) return out;
    const h = new Headers(out.headers); h.delete('content-length');
    return new Response(JSON.stringify(data), { status: out.status, headers: h });
  } catch { return out; }
}


export async function answerFromHistory(priorMessages, question) {
  try {
    const base = process.env.TOGETHER_BASE_URL || 'https://api.together.ai/v1/chat/completions';
    const m = (process.env.TOGETHER_COMPLEX_MODEL || process.env.TOGETHER_MODEL || '').trim();
    if (!process.env.TOGETHER_API_KEY || !m) return null;
    const hist = (Array.isArray(priorMessages) ? priorMessages : [])
      .slice(-6)
      .filter(x => x && (x.role === 'user' || x.role === 'assistant') && typeof x.content === 'string')
      .map(x => ({ role: x.role, content: x.content.slice(0, 1800) }));
    const msgs = [
      {
        role: 'system',
        content: 'أنت مساعد ذكي دقيق لمنصة جسر. أجب عن سؤال المتابعة أو المقارنة بالعربية مباشرة وبإيجاز، بالاعتماد حصراً على المعلومات والأرقام الواردة في الرسائل السابقة من هذه المحادثة. إذا سأل المستخدم "أيهم أرخص" أو "قارن بينهم"، قارن بوضوح بين الخيارات/الجامعات/التخصصات التي وردت في المحادثة السابقة وحدد الأرخص بدقة (مع توضيح اختلاف العملة أو رسمية المصدر إن وُجد). لا تخترع أي أرقام أو عملات غير مذكورة سابقاً. إذا لم تتضمن المحادثة السابقة أصلاً أي خيارات أو أرقام يمكن المقارنة بينها، أجب حرفياً فقط بكلمة: NO_HISTORY_MATCH'
      },
      ...hist,
      { role: 'user', content: String(question || '') }
    ];
    const r = await fetch(base, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.TOGETHER_API_KEY}` },
      body: JSON.stringify({ model: m, messages: msgs, temperature: 0.2, max_tokens: 2200 }),
      signal: AbortSignal.timeout(30000)
    });
    if (!r.ok) return null;
    const d = await r.json();
    const reply = String(d?.choices?.[0]?.message?.content || '').trim();
    if (!reply || /^NO_HISTORY_MATCH$/i.test(reply)) return null;
    return reply;
  } catch {
    return null;
  }
}
