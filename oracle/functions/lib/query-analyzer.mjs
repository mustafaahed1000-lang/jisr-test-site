import { dockStart } from '@nlpjs/basic';

let nlpInstance = null;

async function getArabicNlp() {
  if (nlpInstance) return nlpInstance;
  const dock = await dockStart({ use: ['Basic', 'LangAr'] });
  const nlp = dock.get('nlp');
  nlp.addLanguage('ar');
  nlp.addDocument('ar', 'افتح تيك توك وجيبلي فيديو', 'social.tiktok.video');
  nlp.addDocument('ar', 'ابحث في تيك توك عن مقطع', 'social.tiktok.video');
  nlp.addDocument('ar', 'افتح حساب على اكس واعرض التغريدات', 'social.x.profile');
  nlp.addDocument('ar', 'شو اخر تغريدة على تويتر', 'social.x.profile');
  nlp.addDocument('ar', 'افتح صفحة فيسبوك واعرض المنشورات', 'social.facebook.profile');
  nlp.addDocument('ar', 'افتح انستغرام اعرض المنشورات', 'social.instagram.profile');
  nlp.addDocument('ar', 'ابحث في يوتيوب عن فيديو', 'social.youtube.video');
  nlp.addDocument('ar', 'افتح موقع جامعة القدس المفتوحة', 'qou.official');
  nlp.addDocument('ar', 'اعطيني ارخص منتج من علي اكسبريس', 'shopping.aliexpress');
  await nlp.train();
  nlpInstance = nlp;
  return nlp;
}

export function cleanArabicLocally(raw) {
  let s = String(raw || '');
  s = s.replace(/https?:\/\/[^\s]+/gi, ' ').replace(/@[A-Za-z0-9_.-]+/g, ' ');
  s = s.replace(/\b(?:x\.com|twitter\.com|facebook\.com|instagram\.com|tiktok\.com|youtube\.com|aliexpress\.com|qou\.edu)\b/gi, ' ');
  s = s.replace(/(?:^|\s)[وفبكل]?(?:افتح|ادخل|روح|اذهب|ابحث|دور|جيبلي|جبلي|هات|اعرض|ورجيني|فرجيني|قلي|قل\s+لي|اخبرني|أخبرني|احكيلي|لخصلي|شو|ايش|إيش|ما\s+هي|ما\s+هو|كم|متى|وين|أين|آخر|اخر|احدث|أحدث|تغريدة|تغريدات|منشور|منشورات|بوست|بوستات|فيديو|فيديوهات|مقطع|مقاطع|ريل|ريلز|صورة|صور|حساب|صفحة|قناة|موقع|تطبيق|منصة|تيك\s*توك|tiktok|يوتيوب|youtube|فيس\s*بوك|facebook|انستغرام|إنستغرام|انستقرام|instagram|تويتر|twitter|اكس|إكس|علي\s*اكسبريس|علي\s*إكسبريس|aliexpress|على|في|من|عن|لي|الي|إلي|بدي|اريد|أريد|ممكن)(?=\s|$|[؟?!.,،])/gi, ' ');
  s = s.replace(/[؟?!.,،"«»()[\]]+/g, ' ').replace(/\s+/g, ' ').trim();
  const typoMap = {};
  for (const [bad, good] of Object.entries(typoMap)) {
    s = s.replace(new RegExp(`(^|\\s)${bad}(?=\\s|$)`, 'g'), `$1${good}`);
  }
  return s.trim();
}

export async function analyzeUserQuery(rawQuestion = '') {
  const q = String(rawQuestion || '').trim();
  const hm = q.match(/(?:x\.com|twitter\.com|facebook\.com|instagram\.com|tiktok\.com|youtube\.com)\/(?:@)?([A-Za-z0-9_.-]+)/i) || q.match(/@([A-Za-z0-9_.-]+)/);
  const handle = hm ? hm[1] : '';

  let platform = '';
  if (/تيك\s*توك|tiktok/i.test(q)) platform = 'tiktok.com';
  else if (/يوتيوب|youtube/i.test(q)) platform = 'youtube.com';
  else if (/فيس\s*بوك|facebook/i.test(q)) platform = 'facebook.com';
  else if (/انستغرام|إنستغرام|انستقرام|instagram/i.test(q)) platform = 'instagram.com';
  else if (/تويتر|منصة\s*x|x\.com|twitter\.com/i.test(q)) platform = 'x.com';
  else if (/علي\s*اكسبريس|علي\s*إكسبريس|aliexpress/i.test(q)) platform = 'aliexpress.com';
  else if (/القدس\s*المفتوحة|qou\.edu/i.test(q)) platform = 'qou.edu';

  let nlpIntent = 'general.search';
  try {
    const nlp = await getArabicNlp();
    const res = await nlp.process('ar', q);
    if (res?.intent && res.score >= 0.55) nlpIntent = res.intent;
  } catch {}

  const base = (process.env.TOGETHER_BASE_URL || ['https:/', 'api.together.ai', 'v1', 'chat', 'completions'].join('/')).trim();
  const key = (process.env.TOGETHER_API_KEY || '').trim();
  const mdl = (process.env.TOGETHER_MODEL || '').trim();

  if (base && key && mdl) {
    try {
      const sys = 'You are an Arabic intent & search-query extractor. Return ONLY valid JSON with keys: intent ("social_video"|"social_profile"|"shopping"|"qou_info"|"web_search"), platform ("tiktok.com"|"youtube.com"|"x.com"|"facebook.com"|"instagram.com"|"aliexpress.com"|"qou.edu"|""), handle (username without @ or ""), clean_query (pure search keywords in Arabic or English, removing all command verbs like افتح/جيبلي/اعرض/قلي and keeping exact user keywords as written without changing dialect words like زرقها; empty string if user only wants latest posts of an account).';
      const r = await fetch(base, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model: mdl, temperature: 0, max_tokens: 300, messages: [{ role: 'system', content: sys }, { role: 'user', content: q }] }),
        signal: AbortSignal.timeout(6000)
      });
      if (r.ok) {
        const j = await r.json();
        const rawOut = String(j?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '');
        const mJson = rawOut.match(/\{[\s\S]*\}/);
        if (mJson) {
          const p = JSON.parse(mJson[0]);
          return {
            intent: p.intent || nlpIntent,
            platform: p.platform || platform,
            handle: p.handle || handle,
            cleanQuery: String(p.clean_query ?? '').trim()
          };
        }
      }
    } catch {}
  }

  return { intent: nlpIntent, platform, handle, cleanQuery: cleanArabicLocally(q) };
}
