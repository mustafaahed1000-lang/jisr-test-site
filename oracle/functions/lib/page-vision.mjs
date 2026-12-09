// JISR_CB_FIX83: public Zamayl lookup + public-page screenshot through the local zendriver fetcher (/zamayl/search, /screenshot).
// OPT-IN (JISR_SCREENSHOT=1). Public pages only: the fetcher refuses non-public hosts and stops at login gates (no image is returned then).
// Never sends credentials, never touches downloads: Zamayl data is names, exam dates, file COUNTS and public page URLs.
const FETCH_BASE = () => (process.env.JISR_AGENT_FETCH_URL || process.env.JISR_ZDFETCH_URL) || 'http://127.0.0.1:8005';
const SEE_RE = /(?:صور[ةه]|لقط[ةه]|سكرين|screenshot|شاشة|اعرض|أعرض|اعرضلي|شوف|ورجين|وريني|أرني|ارني|show\s*me|صفحة)/i;
const ZAM_RE = /(?:زمايل|زمايـل|زملاي|zamayl)/i;
const URL_RE = /https:\/\/[^\s<>"')\u060c]+/i;
export async function questionOf(request) {
  try { const b = await request.clone().json(); const ms = Array.isArray(b?.messages) ? b.messages : []; return String([...ms].reverse().find(m => m?.role === 'user')?.content || '').slice(0, 600); } catch { return ''; }
}
// JISR_CB_FIX85: Zamayl file-type intent (book / summary / past exam, midterm / final) over the public file list.
const TYPE_WORDS = /(?:كتاب|كتب|الكتاب|ملخص(?:ات)?|ملخصات|امتحان(?:ات)?\s*سابق[ةه]|اسئل[ةه]\s*سنوات|أسئل[ةه]\s*سنوات|سنوات\s*سابق[ةه]|اسئل[ةه]\s*سابق[ةه]|أسئل[ةه]\s*سابق[ةه]|نصفي|نهائي|ميد|فاينل)/gi;
export function zamaylIntent(question) {
  const q = String(question || '');
  if (/(?:وين\s*ما\s*كانت|اي\s*ماد[ةه]|أي\s*ماد[ةه]|اي\s*مقرر|أي\s*مقرر)/i.test(q)) {
    return { types: [], term: null, course: '' };
  }
  const types = [];
  if (/(?:كتاب|كتب)/i.test(q)) types.push('book');
  if (/ملخص/i.test(q)) types.push('summary');
  if (/(?:امتحان(?:ات)?\s*سابق|[اأ]سئل[ةه]\s*(?:سنوات|سابق)|سنوات\s*سابق|اختبار(?:ات)?\s*سابق)/i.test(q) || (types.length && /امتحان/i.test(q))) types.push('pastexam');
  if (!types.length && /(?:ملفات|الملفات)/i.test(q) && /(?:ماد[ةه]|مقرر|مساق|زمايل|زملاي|zamayl)/i.test(q)) {
    types.push('book', 'summary', 'pastexam');
  }
  const term = /(?:نصفي|ميد)/i.test(q) && !/(?:نهائي|فاينل)/i.test(q) ? 'mid' : /(?:نهائي|فاينل)/i.test(q) && !/(?:نصفي|ميد)/i.test(q) ? 'final' : null;
  const course = q
    .replace(TYPE_WORDS, ' ')
    .replace(/[،,.;:!?؟()«»"']/g, ' ')
    .replace(/(?:زمايل|زملاي|zamayl|دورلي|دور|ابحث|اعرضها|عرضها|اعرض|أعرض|جيب|شو|ما\s*هي|المتاح[ةه]?|متاح[ةه]?|مرتب[ةه]?|حسب|السن[ةه]|سنوات|سابق[ةه]?|معاين[ةه]|وتنزيل|تنزيل|تحميل|رابط|مع|على|في|لي|اعطني|أعطني|بدي|اريد|أريد|ابي|أبي|هات|ممكن|من|عن|ماد[ةه]|مقرر|مساق|ملفات|الملفات|ملف|كل|جميع|امتحانات|الامتحانات|ال(?=\s))/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
  return { types, term, course };
}
const TYPE_AR = { book: 'كتاب', summary: 'ملخص', pastexam: 'امتحان سابق', practical: 'عملي', task: 'نشاط', other: 'أخرى' };
export function renderZamaylFiles(z, intent, links) {
  const fs = Array.isArray(z?.files) ? z.files : [];
  if (!fs.length) return '';
  const kb = n => !n ? '' : n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
  const lines = fs.slice(0, 12).map(f => `• ${String(f.name).replace(/\s+/g, ' ')} (${TYPE_AR[f.type] || f.type}${f.term ? (f.term === 'mid' ? '، نصفي' : '، نهائي') : ''}${kb(f.sizeBytes) ? '، ' + kb(f.sizeBytes) : ''}${f.downloads ? '، ' + f.downloads + ' تحميل' : ''})`);
  let out = `ملفات مادة ${String(z.courseName || '').replace(/\u00a0/g, ' ')} (${z.courseNo}) في زمايل، المطابقة لطلبك (${z.total}):\n${lines.join('\n')}`;
  if (z.total > 12) out += `\n(وغيرها ${z.total - 12} ملفاً؛ حدّد لي النوع لأضيّق القائمة.)`;
  if ((intent.types.includes('summary') || intent.types.includes('pastexam')) && !intent.term) out += '\n\nهل تريد ما يخص النصفي أم النهائي؟ وهل تريد الملخصات والأسئلة السابقة معاً؟ أضيّق القائمة حسب اختيارك.';
  if (links && (links.pageUrl || links.filesUrl)) out += `\n\n${links.pageUrl ? `[صفحة المادة في زمايل ↗](${links.pageUrl})` : ''}${links.pageUrl && links.filesUrl ? ' • ' : ''}${links.filesUrl ? `[صفحة ملفات المادة (${z.total} ملفاً) ↗](${links.filesUrl})` : ''}`;
  out += '\n\nالروابط تفتح صفحة الملف في زمايل. تنزيل الملف من داخل المحادثة غير متاح حالياً (زمايل لا تعطي رابط التنزيل إلا لمن سجّل الدخول).';
  return out;
}
export function planVision(question) {
  const q = String(question || '');
  const url = (q.match(URL_RE) || [''])[0].replace(/[.,;:!?]+$/, '');
  const wantsSee = SEE_RE.test(q);
  const zam = ZAM_RE.test(q) || /zamayl\.com/i.test(url);
  if (zam && !/\/(?:login|profile)/i.test(url)) return { zamayl: true, url: /zamayl\.com/i.test(url) ? url : '', see: true };
  if (url && wantsSee) return { zamayl: false, url, see: true };
  const isExternalOrSocial = /(?:youtube|يوتيوب|tiktok|تيك\s*توك|facebook|فيس\s*بوك|instagram|انستغرام|إنستغرام|انستا|twitter|x\.com|فيديو|فيديوهات|موقع|صفح[ةه]\s*(?:فيس|رسمي)|منشور)/i.test(q) || Boolean(url);
  const hasAcademicContext = /(?:ماد[ةه]|مقرر|مساق|القدس\s*المفتوح|qou|امتحان|سنوات|نصفي|نهائي|ميد|فاينل|كتاب|كتب|تخصص|كلية|ملفات)/i.test(q);
  if (zamaylIntent(q).types.length && !zam && !isExternalOrSocial && hasAcademicContext) return { zamayl: false, url: '', see: false, filesOnly: true };
  return null;
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function post(path, body, { fetchImpl = fetch, timeoutMs = 70000 } = {}) {
  const r = await fetchImpl(`${FETCH_BASE()}${path}`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${(process.env.JISR_AGENT_FETCH_TOKEN || process.env.JISR_ZDFETCH_TOKEN) || ''}` }, body: JSON.stringify(body), signal: AbortSignal.timeout(timeoutMs) });
  return r.ok ? r.json() : null;
}
const COUNT_LABELS = { SummaryMid: 'ملخصات النصفي', SummaryFinal: 'ملخصات النهائي', PastExamMid: 'امتحانات نصفي سابقة', PastExamFinal: 'امتحانات نهائي سابقة', Book: 'كتب', Task: 'أنشطة', Other: 'أخرى' };
export function summarizeCourse(c) {
  const ex = list => (list || []).map(e => `${e.day || ''} ${e.date || ''}${e.time ? ' ' + e.time : ''}${e.duration ? ' (' + e.duration + ')' : ''}${e.method ? ' ' + e.method : ''}`.trim()).join(' / ');
  const counts = Object.entries(c.fileCounts || {}).filter(([k, v]) => COUNT_LABELS[k] && Number(v) > 0).map(([k, v]) => `${COUNT_LABELS[k]} ${v}`).join('، ');
  const lines = [`المادة: ${String(c.courseName || '').replace(/\u00a0/g, ' ')} (${c.courseNo})`];
  if (ex(c.midExams)) lines.push(`النصفي: ${ex(c.midExams)}`);
  if (ex(c.finalExams)) lines.push(`النهائي: ${ex(c.finalExams)}`);
  if (counts) lines.push(`عدد الملفات: ${counts}`);
  return lines.join('. ');
}
export async function visionResponse(response, question, opts = {}) {
  try {
    if (process.env.JISR_SCREENSHOT !== '1' || !(process.env.JISR_AGENT_FETCH_TOKEN || process.env.JISR_ZDFETCH_TOKEN) || !response || response.status >= 400 || !/json/i.test(response.headers.get('content-type') || '')) return response;
    const plan = planVision(question); if (!plan) return response;
    const data = JSON.parse(await response.clone().text());
    const att = Array.isArray(data.attachments) ? data.attachments : [];
    let pageUrl = plan.url, note = '', title = 'لقطة من الصفحة';
    const intent = zamaylIntent(question);
    const addFiles = async () => {
      if (!intent.types.length) return false;
      const zf = await post('/zamayl/files', { q: intent.course || question, types: intent.types, term: intent.term }, opts).catch(() => null);
      if (!zf || zf.status !== 'success' || !zf.total) return false;
      data.sources = [...zf.files.slice(0, 12).map(f => ({ title: String(f.name).slice(0, 120), url: f.pageUrl, source: 'زمايل', snippet: `${TYPE_AR[f.type] || f.type}${f.term ? (f.term === 'mid' ? '، نصفي' : '، نهائي') : ''}` })), ...(Array.isArray(data.sources) ? data.sources : [])].slice(0, 14);
      data.zamaylFiles = { courseNo: zf.courseNo, total: zf.total, files: zf.files.slice(0, 25), downloadable: false };
      const zs = await post('/zamayl/search', { q: String(zf.courseNo || intent.course || question) }, opts).catch(() => null);
      const zc = zs && Array.isArray(zs.courses) ? zs.courses[0] : null;
      const txt = renderZamaylFiles(zf, intent, zc ? { pageUrl: zc.pageUrl, filesUrl: zc.filesUrl } : null);
      if (typeof data.reply === 'string') data.reply = (plan.filesOnly ? '' : data.reply + '\n\n') + txt;
      if (typeof data.replyHtml === 'string') data.replyHtml = (plan.filesOnly ? '' : data.replyHtml) + `<p>${esc(txt).replace(/\n/g, '<br>')}</p>`;
      return true;
    };
    if (plan.filesOnly) {
      if (!(await addFiles())) return response;
      const headers0 = new Headers(response.headers); headers0.delete('content-length');
      return new Response(JSON.stringify(data), { status: response.status, headers: headers0 });
    }
    if (plan.zamayl) {
      const z = await post('/zamayl/search', { q: question }, opts).catch(() => null);
      const c = z && z.status === 'success' ? z.courses[0] : null;
      if (!c) { data.zamayl = { status: z ? z.status : 'unavailable' }; }
      else {
        data.zamayl = { status: 'success', source: 'zamayl.com public API', courses: z.courses.map(x => ({ courseNo: x.courseNo, courseName: x.courseName, pageUrl: x.pageUrl })) };
        note = summarizeCourse(c); pageUrl = pageUrl || c.pageUrl; title = `صفحة المادة في زمايل: ${String(c.courseName).replace(/\u00a0/g, ' ')} (${c.courseNo})`;
        const para = `من منصة زمايل (بيانات عامة، قد تتغير): ${note}.`;
        if (typeof data.reply === 'string') data.reply += `\n\n${para}`;
        if (typeof data.replyHtml === 'string') data.replyHtml += `<p>${esc(para)}</p>`;
      }
    }
    if (plan.zamayl) await addFiles();
    if (pageUrl) {
      const s = await post('/screenshot', { url: pageUrl }, opts).catch(() => null);
      if (s && s.status === 'success' && s.image_b64) {
        att.unshift({ kind: 'screenshot', url: s.final_url || pageUrl, title, excerpt: note ? note.slice(0, 400) : String(s.title || '').slice(0, 200), dataUrl: `data:image/jpeg;base64,${s.image_b64}`, from: 'fetcher /screenshot' });
      } else if (s && s.status === 'login_gate') {
        data.screenshotNote = 'الصفحة تتطلب تسجيل الدخول، لذلك لم ألتقط لها صورة.';
        if (typeof data.reply === 'string') data.reply += `\n\n${data.screenshotNote}`;
      } else if (s) { data.screenshotNote = `تعذّر التقاط الصفحة (${s.status}).`; }
    }
    data.attachments = att.slice(0, 9);
    const headers = new Headers(response.headers); headers.delete('content-length');
    return new Response(JSON.stringify(data), { status: response.status, headers });
  } catch { return response; }
}
