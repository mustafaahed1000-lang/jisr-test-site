const cache = new Map();
const SYS = 'حوّل طلب الطالب إلى استعلام بحث قصير ونظيف لجوجل: احذف كل أفعال الأمر والمجاملة (افتح، ادخل، جيبلي، اعرض، وقلي، بدي، ممكن، لو سمحت) وأبقِ الكلمات المفتاحية كما كتبها الطالب دون تغيير حروفها، واجعل اسم الموقع أو المنصة في النهاية (مثلاً: فيديو زرقها تيك توك). أخرج الاستعلام فقط في سطر واحد.';

export function ruleCleanQuery(raw) {
  let s = String(raw || '').trim();
  const platforms = [
    [/تيك\s*توك|tiktok/gi, 'تيك توك'],
    [/يوتيوب|youtube/gi, 'يوتيوب'],
    [/فيس\s*بوك|facebook/gi, 'فيسبوك'],
    [/انست[غق]رام|إنستغرام|instagram/gi, 'انستغرام'],
    [/تويتر|منصة\s*x|x\.com|twitter\.com/gi, 'تويتر X'],
    [/علي\s*[اإ]كسبريس|aliexpress/gi, 'علي اكسبريس'],
    [/ويكي\s*بي?ديا|wikipedia/gi, 'ويكيبيديا'],
    [/الجزيرة|aljazeera/gi, 'الجزيرة']
  ];
  const foundPlatforms = [];
  for (const [re, label] of platforms) {
    if (re.test(s)) {
      foundPlatforms.push(label);
      s = s.replace(re, ' ');
    }
  }
  s = s.replace(/https?:\/\/[^\s]+/gi, ' ');
  s = s.replace(/(?:^|\s)[وفبكل]?(?:افتح|ادخل|روح|اذهب|تصفح|زور|ابحث|دور|جيبلي|جبلي|جيب|هات|أحضر|احضر|اعطيني|أعطيني|اعطني|أعطني|اعرض|إعرض|عرض|ورجيني|فرجيني|أرني|ارني|أظهر|اظهر|اسحب|استخرج|لخص|لخصلي|اقرأ|اقرا|شوف|شوفلي|انظر|اطلع|شغل|شغلي|فتش|دور|ورجيني|فرجيني|قلي|قل\s+لي|اخبرني|أخبرني|احكيلي|لخصلي|شو|ايش|إيش|ما\s+هي|ما\s+هو|كم|متى|وين|أين|حساب|صفحة|قناة|موقع|تطبيق|منصة|على|في|من|عن|لي|الي|إلي|بدي|اريد|أريد|ممكن|لو\s+سمحت)(?=\s|$|[؟?!.,،])/gi, ' ');
  s = s.replace(/[؟?!.,،"«»()[\]]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (foundPlatforms.length) {
    s = (s ? s + ' ' : '') + foundPlatforms.join(' ');
  }
  return s.trim() || String(raw || '').trim();
}


// JISR_INTENT: the raw sentence never goes to Google. Meta clauses are stripped, URLs become the site name, and the result is capped.
export function shortenQuery(raw, q) {
  const r = String(raw || ''); let s = String(q || '');
  const um = r.match(/https?:\/\/(?:www\.)?([a-z0-9.-]+\.[a-z]{2,})/i);
  if (um && /(?:الصفحة الرئيسية|الرئيسية|لخص|لخّص|ملخص|محتوى|افتح موقع|ادخل موقع)/.test(r) && !/(?:ابحث|دور)\s+(?:داخل|في)/.test(r)) return /qou\.edu/i.test(um[1]) ? 'ملخص محتوى الصفحة الرئيسية لجامعة القدس المفتوحة' : 'ملخص محتوى موقع ' + um[1]; // JISR_INTENT: overview keywords, not the student sentence
  s = s.replace(/https?:\/\/\S+/gi, ' ');
  s = s.replace(/(?:^|\s)(?:و)?(?:مع|بدون|من غير)\s+(?:رابط|الرابط|روابط)\s+(?:المصدر|الصفحة|المصادر)/g, ' ');
  s = s.replace(/(?:^|\s)(?:و)?لا\s+(?:تعتمد|تستخدم|تعتمدي)\s+(?:على\s+)?(?:نتائج\s+)?(?:بحث\s+)?(?:عامة\s*)?(?:عنها)?/g, ' ');
  s = s.replace(/(?:^|\s)(?:لازم|لازمة|يجب|ضروري)\s+(?:يكون|أن يكون|تكون)?\s*(?:حالي|محدث|جديد)?(?:\s+(?:مش|ليس|وليس)\s+\S+)?/g, ' ');
  s = s.replace(/(?:^|\s)(?:أعطني|اعطني|أعطيني|اعطيني|لخّص|لخص|ولخّص|ولخص|ملخصًا|ملخصا|وأعطني|مع)(?=\s|$)/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();
  const w = s.split(' ').filter(Boolean);
  if (w.length > 8) s = w.slice(0, 8).join(' ');
  return s || String(q || r).trim();
}

export async function rewriteQuery(q, fetchImpl = fetch) {
  const raw = String(q || '').trim();
  if (raw.length < 4) return raw;
  const k = raw.slice(0, 200);
  if (cache.has(k)) return cache.get(k);
  const baseClean = ruleCleanQuery(raw);
  let out = baseClean, tok = 0;
  const t0 = Date.now();
  try {
    const key = process.env.TOGETHER_API_KEY;
    const m = (process.env.JISR_QRW_MODEL || process.env.TOGETHER_MODEL || process.env.TOGETHER_COMPLEX_MODEL || '').trim();
    if (key && m) {
      const base = process.env.TOGETHER_BASE_URL || ['https:/', 'api.together.ai', 'v1', 'chat', 'completions'].join('/');
      const r = await fetchImpl(base, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
        body: JSON.stringify({ model: m, messages: [{ role: 'system', content: SYS }, { role: 'user', content: raw.slice(0, 300) }], temperature: 0, max_tokens: 120 }),
        signal: AbortSignal.timeout(4500)
      });
      if (r.ok) {
        const d = await r.json();
        tok = (d?.usage?.total_tokens) || 0;
        let t = String(d?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').split('\n').map(s => s.trim()).filter(Boolean)[0] || '';
        t = t.replace(/^["'«»`*\s]+|["'«»`*\s]+$/g, '').replace(/^(?:الاستعلام|استعلام البحث)\s*[:：]\s*/, '');
        if (t.length >= 3 && t.length <= 120 && t.split(/\s+/).length <= 14 && !/^(?:افتح|ادخل|جيبلي|اعطيني|أعطيني|اعرض|قلي)\b/.test(t)) {
          out = t;
        }
      }
    }
  } catch {}
  try { if (/(?:صورة|صوره|صور)/.test(raw) && out.split(/\s+/).length <= 4 && !/(?:نبذة|من هو|من هي|ما هي|ما هو|شركات|إنجازات|انجازات|تيك توك|يوتيوب|فيسبوك|انستغرام|تويتر)/.test(out) && !/(?:جامعة|القدس|حرم|فرع|كلية|تخصص|عميد|دكتور|طالب|محاضر)/.test(out)) out = 'نبذة عن ' + out; } catch {}
  try { if (/(?:عميد|كلية|كليات|دكتور|الجامعة|تخصص|محاضر|زمايل|مبنى|مكتبة)/.test(out) && !/القدس|qou/i.test(out) && !/(?<!ال)جامعة\s+\S/.test(out) && !/(?:نبذة|من هو)\s+عن\s+\S+\s+\S+\s+\S+/.test(out)) out = out.replace(/\s*(?:في\s+)?الجامعة\s*/g, ' ').trim() + ' جامعة القدس المفتوحة'; } catch {}
  try { out = shortenQuery(raw, out); } catch {}
  try { console.log('QRW', JSON.stringify({ q: raw.slice(0, 80), r: out.slice(0, 80), tok, ms: Date.now() - t0 })); } catch {}
  cache.set(k, out);
  if (cache.size > 300) cache.delete(cache.keys().next().value);
  return out;
}
