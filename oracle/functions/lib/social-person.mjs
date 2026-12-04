// JISR_SOCIALPERSON: any public figure/account on Instagram, YouTube, TikTok (and X link) via Wikidata's public identifiers (no Google, no login).
const UA = { 'user-agent': 'JisrUniversityPortal/1.0 (https://xn--rgbkf.store; social-lookup)' };
const WORDS = /(?:منشورات|منشوراته|منشور|بوستات|بوست|تغريدات|تغريدة|تغريده|تويتات|تويتة|ريلز|ريل|فيديوهات|فيديوهاته|فيديو|مقاطع|مقطع|صورة|صوره|صور|حساب|صفحة|صفحه|اخر|آخر|احدث|أحدث|جديد|أخر|انستغرام|انستقرام|انستا|إنستغرام|instagram|يوتيوب|يوتيب|يتيوب|youtube|تيك\s*توك|تك\s*توك|tiktok|تويتر|twitter|اكس|فيسبوك|فيس\s*بوك|facebook|وريني|ورجيني|ورّيني|اعطيني|أعطيني|اعطني|جيبلي|جيب|ابعتلي|ابعث|بدي|بدّي|اريد|أريد|ممكن|لو\s*سمحت|شوف|اعرضلي|اعرض|هات|فيديو|فديو|ريلز|ريل|مقطع|صورة|صوره|صور|منشور|بوست|تغريدة|آخر|اخر|أحدث|احدث|جديد|الاخير|الأخير|على|من|عن|في|حساب|صفحة|صفحه|قناة|الرسمي|تبع|الان|الآن|هلق|يا|زلمة|بوت|give|me|an?|the|video|of|latest|last|post|photo|picture|from|on|show|please)/giu;
export function socialPlatform(q) {
  const t = String(q || '').normalize('NFKC');
  if (/(?:انستغرام|انستقرام|انستا|إنستغرام|instagram)/i.test(t)) return 'instagram';
  if (/(?:يوتيوب|يوتيب|يتيوب|youtube)/i.test(t)) return 'youtube';
  if (/(?:تيك\s*توك|تك\s*توك|tiktok)/i.test(t)) return 'tiktok';
  if (/(?:تويتر|twitter|(?:^|\s)اكس(?:\s|$)|\bx\.com\b)/i.test(t)) return 'x';
  if (/(?:فيسبوك|فيس\s*بوك|facebook)/i.test(t)) return 'facebook';
  return '';
}
export function socialSubject(q) {
  let t = String(q || '').normalize('NFKC').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[؟?!.,،:;"'«»]/g, ' ');
  t = t.replace(WORDS, ' ').replace(/(?:^|\s)(?:على|عن|من|في)(?=\s|$)/g, ' ').replace(/(?:^|\s)(?:ل|لـ|ب)(?=\s)/g, ' ').replace(/\s+/g, ' ').trim();
  return t.length >= 2 && t.length <= 40 ? t : '';
}
const cache = new Map();
export async function resolveSocialAccounts(name) {
  const hit = cache.get(name); if (hit && Date.now() - hit.at < 24 * 3600e3) return hit.v;
  let out = null;
  try {
    for (const lang of ['ar', 'en']) {
      const s = await (await fetch(`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(name)}&language=${lang}&uselang=${lang}&type=item&limit=5&format=json&origin=*`, { headers: UA, signal: AbortSignal.timeout(6000) })).json();
      const ids = (s.search || []).map(x => x.id); if (!ids.length) continue;
      const e = await (await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ids.join('|')}&props=claims|labels&languages=ar|en&format=json&origin=*`, { headers: UA, signal: AbortSignal.timeout(6000) })).json();
      const val = (c, p) => c?.[p]?.[0]?.mainsnak?.datavalue?.value;
      const cands = ids.map(id => e.entities?.[id]).filter(Boolean).map(en => {
        const c = en.claims || {};
        return { label: en.labels?.ar?.value || en.labels?.en?.value || name, human: (c.P31 || []).some(x => x?.mainsnak?.datavalue?.value?.id === 'Q5'),
          instagram: val(c, 'P2003') || '', x: val(c, 'P2002') || '', youtubeChannel: val(c, 'P2397') || '', tiktok: val(c, 'P7085') || '', facebook: val(c, 'P2013') || '' };
      }).filter(x => x.instagram || x.x || x.youtubeChannel || x.tiktok || x.facebook);
      out = cands.find(x => x.human) || cands[0] || null;
      if (out) break;
    }
  } catch { out = null; }
  cache.set(name, { at: Date.now(), v: out }); return out;
}
