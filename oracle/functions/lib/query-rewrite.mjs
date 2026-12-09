const cache = new Map();
const SYS = [
  'حوّل طلب الطالب إلى استعلام بحث قصير ونظيف لجوجل (2 إلى 7 كلمات مفتاحية فقط).',
  'قواعد صارمة:',
  '1) احذف تماماً أفعال الأمر وطلبات التصفح مثل: افتح جوجل، افتح موقع، ادخل، ابحث، دورلي، أعطني، لخّص محتوى الصفحة الرئيسية، مع رابط المصدر.',
  '2) لا تكتب أي رابط URL خام يبدأ بـ http أو https؛ حوّل الرابط إلى اسم الجهة أو الموقع (مثلاً qou.edu -> جامعة القدس المفتوحة).',
  '3) حافظ على جوهر الموضوع والكيان واللغة (عربي للعربي، إنجليزي للإنجليزي).',
  '4) أعد كلمات البحث فقط في سطر واحد بدون أي شرح أو علامات تنصيص.'
].join('\n');

const SYS_FOLLOWUP = [
  'أنت محلل سياق لمحادثة جامعية وعامة. يصلك تاريخ المحادثة القصير وآخر رسالة متابعة ناقصة من المستخدم (مثل: "وجامعة الخليل؟" أو "وشو عن التخصصات؟").',
  'أعد صياغة الرسالة الأخيرة لتصبح سؤالاً كاملاً ومستقلاً يحمل نفس موضوع السؤال السابق مع تطبيق الكيان أو التفصيل الجديد المذكور في الرسالة الأخيرة.',
  'إذا كانت الرسالة الأخيرة مستقلة وواضحة أصلاً ولا تعتمد على السابق، أعدها كما هي حرفياً.',
  'أعد السؤال الكامل فقط في سطر واحد بدون أي شرح أو مقدمات.'
].join('\n');

const KNOWN_SITE_NAMES = [
  [/qou\.edu/i, 'جامعة القدس المفتوحة'],
  [/najah\.edu/i, 'جامعة النجاح الوطنية'],
  [/birzeit\.edu/i, 'جامعة بيرزيت'],
  [/hebron\.edu/i, 'جامعة الخليل'],
  [/ppu\.edu/i, 'جامعة بوليتكنك فلسطين'],
  [/alquds\.edu/i, 'جامعة القدس'],
  [/aaup\.edu/i, 'الجامعة العربية الأمريكية'],
  [/bethlehem\.edu/i, 'جامعة بيت لحم'],
  [/zamayl\.com/i, 'منصة زمايل جامعة القدس المفتوحة']
];

export function ruleCleanQuery(raw) {
  let s = String(raw || '').trim();
  const platforms = [
    [/تيك\s*توك|تيكتوك|tiktok/gi, 'تيك توك'],
    [/يوتيوب|youtube/gi, 'يوتيوب'],
    [/فيس\s*بوك|فيسبوك|facebook/gi, 'فيسبوك'],
    [/انست[غق]رام|إنستغرام|انستا|instagram/gi, 'انستغرام'],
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
  s = s.replace(/https?:\/\/(?:www\.)?([a-z0-9.-]+\.[a-z]{2,})[^\s]*/gi, (_, host) => {
    const known = KNOWN_SITE_NAMES.find(([re]) => re.test(host));
    return known ? ' ' + known[1] + ' ' : ' ' + host + ' ';
  });
  s = s.replace(/(?:^|\s)[وفبكل]?(?:افتح|ادخل|روح|اذهب|تصفح|زور)\s+(?:لي\s+)?(?:على\s+)?(?:جوجل|غوغل|قوقل|google)\s*(?:و?(?:اكتب|ابحث|دور)\s*(?:عن|في|على)?)?/gi, ' ');
  s = s.replace(/(?:^|\s)[وفبكل]?(?:افتح|ادخل|روح|اذهب|تصفح|زور)\s+(?:لي\s+)?(?:على\s+)?(?:موقع|صفح[ةه]|رابط)\b/gi, ' ');
  s = s.replace(/(?:^|\s)[و]?(?:لخّ?ص|تلخيص|ملخص)\s+(?:لي\s+)?(?:محتوى\s+)?(?:الصفح[ةه]\s+الرئيسي[ةه]|الموقع|الصفح[ةه])?/gi, ' ');
  s = s.replace(/(?:^|\s)[وفبكل]?(?:ابحث|دور|دورلي|جيبلي|جبلي|جيب|هات|أحضر|احضر|أعطني|اعطني|أعطيني|اعطيني|اعرض|اعرضلي|وريني|فرجيني|قلي|احكيلي|اشرحلي)\s*(?:لي\s+)?(?:عن|في|على)?\b/gi, ' ');
  s = s.replace(/(?:^|\s)(?:و)?(?:أعطني|اعطني|مع|بدون)\s+(?:الرابط|رابطه|رابط\s*(?:المصدر|الصفح[ةه]|التنزيل)|روابط\s*المصادر)/gi, ' ');
  s = s.replace(/(?:^|\s)(?:لو\s+سمحت|من\s+فضلك|رجاءً?|بسرع[ةه]|محتوى\s+الصفح[ةه]\s+الرئيسي[ةه]|الصفح[ةه]\s+الرئيسي[ةه])/gi, ' ');
  s = s.replace(/[؟?!.,،"«»()[\]]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (foundPlatforms.length) {
    s = (s ? s + ' ' : '') + foundPlatforms.join(' ');
  }
  return s.trim() || String(raw || '').trim();
}

export function shortenQuery(raw, q) {
  const r = String(raw || '');
  let s = String(q || '');
  const um = r.match(/https?:\/\/(?:www\.)?([a-z0-9.-]+\.[a-z]{2,})/i);
  if (um && /(?:الصفح[ةه]\s*الرئيسي|الرئيسي[ةه]|لخّ?ص|ملخص|محتوى|افتح\s*موقع|ادخل\s*موقع)/.test(r)) {
    const known = KNOWN_SITE_NAMES.find(([re]) => re.test(um[1]));
    if (known) return known[1] + ' الموقع الرسمي';
    return um[1];
  }
  s = s.replace(/https?:\/\/(?:www\.)?([a-z0-9.-]+\.[a-z]{2,})[^\s]*/gi, (_, host) => {
    const known = KNOWN_SITE_NAMES.find(([re]) => re.test(host));
    return known ? ' ' + known[1] + ' ' : ' ' + host + ' ';
  });
  s = s.replace(/(?:^|\s)(?:و)?(?:مع|بدون|من غير)\s+(?:رابط|الرابط|روابط)\s+(?:المصدر|الصفح[ةه]|المصادر)/gi, ' ');
  s = s.replace(/(?:^|\s)(?:و)?لا\s+(?:تعتمد|تستخدم|تعتمدي)\s+(?:على\s+)?(?:نتائج\s+)?(?:بحث\s+)?(?:عام[ةه]\s*)?/gi, ' ');
  s = s.replace(/(?:^|\s)(?:أعطني|اعطني|أعطيني|اعطيني|لخّ?ص|ولخّ?ص|افتح\s+جوجل|افتح\s+موقع|واكتب|وأعطني|واعطني)\b/gi, ' ');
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
        body: JSON.stringify({
          model: m,
          messages: [{ role: 'system', content: SYS }, { role: 'user', content: raw.slice(0, 320) }],
          temperature: 0,
          max_tokens: 900
        }),
        signal: AbortSignal.timeout(7000)
      });
      if (r.ok) {
        const d = await r.json();
        tok = (d?.usage?.total_tokens) || 0;
        let t = String(d?.choices?.[0]?.message?.content || '')
          .replace(/<think>[\s\S]*?<\/think>/gi, '')
          .split('\n').map(x => x.trim()).filter(Boolean)[0] || '';
        t = t.replace(/^["'«»`*\s]+|["'«»`*\s]+$/g, '').replace(/^(?:الاستعلام|استعلام البحث)\s*[:：]\s*/, '');
        if (t.length >= 3 && t.length <= 120 && t.split(/\s+/).length <= 12 && !/https?:\/\//i.test(t) && !/^(?:افتح|ادخل|جيبلي|اعطيني|أعطيني|اعرض|قلي)\b/.test(t)) {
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

const UNI_PATTERNS = [
  [/جامعة\s+القدس\s+المفتوح[ةه]|القدس\s+المفتوح[ةه]|\bqou\b/i, 'جامعة القدس المفتوحة'],
  [/جامعة\s+النجاح(?:\s+الوطني[ةه])?|النجاح(?:\s+الوطني[ةه])?/i, 'جامعة النجاح الوطنية'],
  [/جامعة\s+بيرزيت|بيرزيت/i, 'جامعة بيرزيت'],
  [/جامعة\s+بوليتكنك(?:\s+فلسطين)?|بوليتكنك(?:\s+فلسطين)?/i, 'جامعة بوليتكنك فلسطين'],
  [/جامعة\s+الخليل/i, 'جامعة الخليل'],
  [/جامعة\s+القدس(?!\s*المفتوح)/i, 'جامعة القدس'],
  [/الجامعة\s+العربي[ةه]\s+الأمريكي[ةه]|العربي[ةه]\s+الامريكي[ةه]/i, 'الجامعة العربية الأمريكية'],
  [/جامعة\s+بيت\s+لحم/i, 'جامعة بيت لحم'],
  [/جامعة\s+الأزهر|جامعة\s+الازهر/i, 'جامعة الأزهر'],
  [/الجامعة\s+الإسلامي[ةه]|الجامعة\s+الاسلامي[ةه]/i, 'الجامعة الإسلامية غزة'],
  [/جامعة\s+فلسطين\s+التقني[ةه]|خضوري/i, 'جامعة فلسطين التقنية خضوري'],
  [/جامعة\s+الاستقلال/i, 'جامعة الاستقلال']
];

const TOPIC_WORDS_RE = /(?:رسوم|تكلف[ةه]|قسط|سعر\s+الساع|تسجيل|التسجيل|تخصص(?:ات)?|كلي(?:ة|ات)|قبول|معدل|عنوان|موقع|رقم|تواصل|امتحان(?:ات)?|ملف(?:ات)?|ملخص(?:ات)?|جدول|تقويم|منح[ةه]|مصاريف|حساب|صفح[ةه]|فيسبوك|انستغرام|تويتر|يوتيوب|تيك\s*توك|فيديو|صور[ةه]?|أخبار|اخبار)/i;

export async function resolveFollowUpQuestion(question, priorMessages = [], fetchImpl = fetch) {
  const q = String(question || '').trim();
  const prior = (Array.isArray(priorMessages) ? priorMessages : []).filter(m => m && typeof m.content === 'string' && m.content.trim());
  if (!q || prior.length < 1) return { resolved: q, changed: false };
  const words = q.replace(/[؟?!.,،]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (q.length > 90 || words.length > 8) return { resolved: q, changed: false };

  const hasTopic = TOPIC_WORDS_RE.test(q);
  const newUni = UNI_PATTERNS.find(([re]) => re.test(q));
  const startsContinuation = /^(?:و|طيب|طب|وبالنسب[ةه]|بالنسب[ةه]|شو\s+عن|ماذا\s+عن|ايش\s+عن|إيش\s+عن|وكيف|وشو|وكم|وما|وهل|ومتى|ووين)\b/u.test(q);
  const hasPronounBackref = /(?:فيها|فيه|عندها|عنده|عنها|عنه|لها|له|بينهم|بينهما|منها|منه|نفسها|نفسه)\b/.test(q);

  // فقط الأسئلة القصيرة الناقصة التي تعتمد على السابق؛ أي سؤال مستقل كامل يُترك كما هو
  const isElliptical = (!hasTopic && Boolean(newUni) && words.length <= 6)
    || (!hasTopic && startsContinuation && words.length <= 6)
    || (hasPronounBackref && words.length <= 7);
  if (!isElliptical) return { resolved: q, changed: false };

  // مسار حتمي فوري (0ms): إذا الرسالة الجديدة هي فقط "وجامعة X؟" بدون موضوع، نرث موضوع آخر سؤال مستخدم واضح
  if (!hasTopic && newUni) {
    const prevUsers = prior.filter(m => m.role === 'user').map(m => m.content.trim()).reverse();
    const baseUserQ = prevUsers.find(pq => TOPIC_WORDS_RE.test(pq));
    if (baseUserQ) {
      let replaced = baseUserQ;
      let didSwap = false;
      for (const [re] of UNI_PATTERNS) {
        if (re.test(replaced)) {
          replaced = replaced.replace(re, newUni[1]);
          didSwap = true;
          break;
        }
      }
      if (!didSwap) {
        if (/(?:بالجامع[ةه]|في\s+الجامع[ةه]|للجامع[ةه])/.test(replaced)) {
          replaced = replaced.replace(/(?:بالجامع[ةه]|في\s+الجامع[ةه]|للجامع[ةه])/, 'في ' + newUni[1]);
        } else {
          replaced = replaced.replace(/[؟?]+$/, '').trim() + ' في ' + newUni[1] + '؟';
        }
      }
      if (replaced && replaced !== q) {
        return { resolved: replaced.trim(), changed: true, mode: 'deterministic-entity-swap' };
      }
    }
  }

  // مسار ذكي لباقي أسئلة المتابعة القصيرة المعتمدة على الضمائر
  try {
    const key = process.env.TOGETHER_API_KEY;
    const m = (process.env.JISR_QRW_MODEL || process.env.TOGETHER_MODEL || process.env.TOGETHER_COMPLEX_MODEL || '').trim();
    if (!key || !m) return { resolved: q, changed: false };
    const base = process.env.TOGETHER_BASE_URL || 'https://api.together.ai/v1/chat/completions';
    const hist = prior.slice(-4).map(x => ({ role: x.role, content: x.content.slice(0, 600) }));
    const r = await fetchImpl(base, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: m,
        messages: [
          { role: 'system', content: SYS_FOLLOWUP },
          ...hist,
          { role: 'user', content: 'أعد صياغة هذه الرسالة الأخيرة كسؤال كامل مستقل: ' + q }
        ],
        temperature: 0,
        max_tokens: 900
      }),
      signal: AbortSignal.timeout(7500)
    });
    if (!r.ok) return { resolved: q, changed: false };
    const d = await r.json();
    let t = String(d?.choices?.[0]?.message?.content || '')
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .split('\n').map(x => x.trim()).filter(Boolean)[0] || '';
    t = t.replace(/^["'«»`*\s]+|["'«»`*\s]+$/g, '');
    if (t.length >= 6 && t.length <= 220 && t !== q) {
      return { resolved: t, changed: true, mode: 'llm-followup' };
    }
  } catch {}
  return { resolved: q, changed: false };
}
