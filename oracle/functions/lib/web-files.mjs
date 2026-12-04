// JISR_CB_FIX8: find real Word files on the web (keyless SearXNG, filetype:docx / doc). Only URLs that really end in .doc/.docx are returned.
const strip = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
// JISR_CB_FIX29: a question that does not name another university is about QOU only.
const OTHER_UNI_RE = /(?:جامع[ةه]\s+(?!القدس\s*المفتوح|القدس\s*ال?مفتوح|في\b|من\b|على\b|و\b|ما\b|هل\b|كم\b|التي\b|الي\b|اللي\b)[\p{L}]{3,}|\buniversity\s+of\b|\b[A-Z][a-z]+\s+university\b|(?:الجامع[ةه])\s+(?:الأردني[ةه]|الاردني[ةه]|الإسلامي[ةه]|الاسلامي[ةه]|الأمريكي[ةه]|الامريكي[ةه]|العربي[ةه]|الأزهر|الازهر)|بيرزيت|النجاح\b|بوليتكنك|الخليل\b.*جامع|جامع.*الخليل|\bjordan\b.*univ)/iu;
export const namesOtherUniversity = q => OTHER_UNI_RE.test(String(q || ''));
// JISR_CB_FIX62: when the question names another university, return a regex a result must match (title/content/url) to count as about that university.
const KNOWN_UNI_ALIASES = [
  [/بيرزيت/, 'بيرزيت|birzeit|bzu\\.edu'],
  [/النجاح/, 'النجاح|najah'],
  [/بوليتكنك/, 'بوليتكنك|polytechnic|ppu\\.edu'],
  [/الملك\s*سعود/, 'الملك\\s*سعود|king\\s*saud|ksu\\.edu'],
  [/الخليل/, 'جامعة\\s*الخليل|hebron\\s*univ|hebron\\.edu']
];
export const namedUniversityRegex = q => {
  const t = String(q || '');
  if (!namesOtherUniversity(t)) return null;
  for (const [re, alias] of KNOWN_UNI_ALIASES) if (re.test(t)) return new RegExp(alias, 'iu');
  const m = t.match(/جامع[ةه]\s+(?!القدس)([\p{L}]{3,}(?:\s+[\p{L}]{3,})?)/u);
  if (m) { const first = m[1].split(/\s+/)[0]; return new RegExp(first, "iu"); }
  const e = t.match(/\b[Uu]niversity\s+of\s+([A-Za-z]{3,})|\b([A-Z][a-z]+)\s+[Uu]niversity\b/);
  if (e) return new RegExp((e[1] || e[2]), 'i');
  return null;
};
// JISR_CB_FIX63: an item is about the named university only if its title, source label or (decoded) URL names it; a mention buried in page content/snippet is not enough.
export const aboutNamedUniversity = (re, it) => {
  if (!re) return true;
  let u = String(it?.url || ""); try { u = decodeURIComponent(u).slice(0, 400); } catch { u = u.slice(0, 400); }
  return re.test(`${it?.title || ""} ${it?.source || ""} ${u}`);
};
const UNI_TOPIC_RE = /(?:ساع[ةه]\s*معتمد|سعر\s*(?:ال)?ساع|رسوم|رئيس\s*(?:ال)?جامع|عميد|عمادة|كلية|كليات|تخصص|تسجيل|قبول|التحاق|امتحان|فصل\s*(?:دراسي|اول|ثاني|صيفي)|الفصل|دكتور|مشرف|تأجيل|انسحاب|سحب\s*مادة|الجامعة|جامعتي|الطلبة|علامات|ماجستير|دراسات\s*عليا|مقرر|منح[ةه]|منح|(?:نموذج|نماذج|استمار[ةه])\s+(?:طلب\s+)?(?:ال)?(?:تسجيل|التحاق|قبول|تأجيل|تاجيل|انسحاب|تحويل|تخرج|معادل|طالب|مقرر|دراس|فصل|منح)|هيئ[ةه]\s*(?:ال)?تدريس|طلب\s*(?:ال)?(?:تأجيل|تاجيل|انسحاب|تحويل|تخرج|معادل[ةه]|إعاد[ةه]|اعاد[ةه])|كشف\s*علامات|(?:ال)?بوابة\s*(?:ال)?اكاديمي|(?:ال)?بوابة\s*(?:ال)?أكاديمي)/u; // JISR_CB_FIX59: form/file requests without the word جامعة are still QOU-scoped (other universities only when named)
export const scopeToQou = q => {
  const t = String(q || '');
  if (!t || namesOtherUniversity(t) || /القدس\s*ال?مفتوح|\bqou\b/i.test(t) || !UNI_TOPIC_RE.test(t)) return t;
  return `${t} في جامعة القدس المفتوحة`;
};
export const isWordRequestQuery = q => /(?:\bwor?d\b|\bdocx?\b|وورد|ورد\b|ملف\s*word)/i.test(String(q || '')) && !/\bpdf\b/i.test(String(q || ''));
export async function searchWebWordFiles(query, { maxResults = 6, base = process.env.SEARXNG_BASE_URL || 'http://127.0.0.1:8091' } = {}) {
  const topic = String(query || '').replace(/(?:بصيغة|بصيغه|ملف|ملفات|وورد|ورد|\bword\b|\bdocx?\b|أريد|اريد|اعطني|أعطني|حمل|تحميل|نموذج\s+عن)/gi, ' ').replace(/\s+/g, ' ').trim() || String(query || '').trim();
  // JISR_CB_FIX14: Word files for Jisr come from qou.edu when the request is about the university; other universities' sites (edu.sa, edu.ly, ac.*, .edu.*) are never shown.
  const isQou = /(?:القدس\s+المفتوحة|\bqou\b|جامعتي|جامعتنا)/i.test(String(query || '')) || !namesOtherUniversity(query);
  const hostOk = h => { h = String(h || '').toLowerCase(); if (/(?:^|\.)qou\.edu$/.test(h)) return true; if (isQou) return false; return !/(?:^|\.)(?:edu|ac)(?:\.[a-z]{2})?$|(?:^|\.)(?:edu|ac)\./.test(h); };
  const out = [], seen = new Set();
  for (const q of (isQou ? [`${topic} site:qou.edu filetype:docx`, `${topic} site:qou.edu filetype:doc`] : [`${topic} filetype:docx`, `${topic} filetype:doc`])) {
    try {
      const u = new URL('/search', base); u.searchParams.set('q', q); u.searchParams.set('format', 'json');
      const r = await fetch(u, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(9000) });
      if (!r.ok) continue;
      const d = await r.json().catch(() => ({}));
      for (const it of d.results || []) {
        let url; try { url = new URL(String(it.url || '')); } catch { continue; }
        if (url.protocol !== 'https:' && url.protocol !== 'http:') continue;
        if (!/\.docx?$/i.test(url.pathname) || seen.has(url.href) || !hostOk(url.hostname)) continue;
        seen.add(url.href);
        const title = strip(it.title) || decodeURIComponent(url.pathname.split('/').pop());
        out.push({ url: url.href, title: title.slice(0, 160), content: strip(it.content).slice(0, 400) || title, sourceType: `ملف Word (${url.hostname})`,
          media: [{ kind: 'ملف Word', url: url.href, title: title.slice(0, 160), download: true }] });
        if (out.length >= maxResults) return out;
      }
    } catch {}
  }
  if (!out.length) {
    // Fallback when SearXNG engines are rate limited: DuckDuckGo HTML through the keyless Jina reader.
    for (const ext of ['docx', 'doc']) {
      try {
        const r = await fetch('https://r.jina.ai/https://html.duckduckgo.com/html/?q=' + encodeURIComponent(`${topic} filetype:${ext}`), { headers: { accept: 'text/plain' }, signal: AbortSignal.timeout(30000) });
        if (!r.ok) continue;
        const t = await r.text();
        for (const m of t.matchAll(/\[([^\]]{3,200})\]\(https:\/\/duckduckgo\.com\/l\/\?uddg=([^&)\s]+)[^)]*\)/gi)) {
          let url; try { url = new URL(decodeURIComponent(m[2])); } catch { continue; }
          if (!/\.docx?$/i.test(url.pathname) || seen.has(url.href) || !hostOk(url.hostname)) continue;
          seen.add(url.href);
          const title = strip(m[1]);
          out.push({ url: url.href, title: title.slice(0, 160), content: title, sourceType: `ملف Word (${url.hostname})`,
            media: [{ kind: 'ملف Word', url: url.href, title: title.slice(0, 160), download: true }] });
          if (out.length >= maxResults) return out;
        }
        if (out.length) break;
      } catch {}
    }
  }
  return out;
}

// JISR_CB_FIX72: in a reply about one named university, drop list items (a line with a URL, plus its indented/description lines until the next item) whose URL is not about that university.
export function stripOtherUniversityItems(reply, nu, about) {
  const lines = String(reply || '').split('\n'); const out = []; let skipping = false;
  for (const ln of lines) {
    const urls = [...ln.matchAll(/https?:\/\/[^\s)\]]+/g)].map(m => m[0]);
    if (urls.length) { skipping = urls.every(u => !about({ url: u, title: ln })); if (skipping) continue; }
    else if (skipping) { if (!ln.trim()) { skipping = false; } continue; }
    out.push(ln);
  }
  return out.join('\n');
}

// JISR_CB_FIX73: image relevance for QOU questions. Keeps images from QOU's own channels/site, or whose title/page mentions QOU; for "image/schedule" asks the title must also share a meaningful word with the question. Student-group Telegram sources are captioned as unofficial.
const IMG_STOP = new Set(['صورة','صور','اريد','أريد','اعرض','لي','عن','في','من','على','جامعة','القدس','المفتوحة','الجامعة','هل','ما','هي','هو','مع','حسب','ال']);
const norm = t => String(t || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const words = t => norm(t).split(/[^\u0600-\u06FFa-z0-9]+/i).filter(w => w.length > 2 && !IMG_STOP.has(w));
const OFFICIAL_CH = /^https?:\/\/t\.me\/(?:s\/)?quo_mm(?:\/|$)/i;
export function filterImagesForQou(images, question) {
  const q = norm(question); const imageAsk = /(صور|جدول|ترتيب|موعد)/.test(q); const qw = new Set(words(question).map(w => w.replace(/^ال/, '')));
  return (images || []).filter(im => {
    const host = (() => { try { return new URL(im.pageUrl || im.sourceUrl || im.url).hostname; } catch { return ''; } })();
    const ownSource = /(^|\.)qou\.edu$|^t\.me$|telesco\.pe$/i.test(host) || /QouChannel/i.test(im.pageUrl || im.url || '');
    const mentionsQou = /القدس\s*ال?مفتوح|\bqou\b/i.test(`${im.title || ''} ${im.pageUrl || ''} ${im.url || ''}`);
    if (!ownSource && !mentionsQou) return false;
    if (imageAsk) { const tw = words(`${im.title || ''} ${im.sourceTitle || ''}`).map(w => w.replace(/^ال/, '')); if (!tw.some(w => qw.has(w))) return false; }
    return true;
  }).map(im => {
    const pg = String(im.pageUrl || im.sourceUrl || '');
    if (/t\.me\//i.test(pg) && !OFFICIAL_CH.test(pg)) return { ...im, title: `غير رسمي (مجموعة طلابية): ${im.title || 'صورة'}`, source: `${im.source || 'تيليجرام'} (مصدر غير رسمي: مجموعة طلابية)` };
    return im;
  });
}
