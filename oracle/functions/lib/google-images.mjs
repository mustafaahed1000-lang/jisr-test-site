// JISR_CB_FIX96: Google Images tab (public results page, no login, no captcha solving) through the local zendriver fetcher.
// The page's own data lists, for every tile: thumbnail, original image URL, source page URL and title. Nothing is invented; the media guard still probes every URL afterwards.
const FETCH = () => (process.env.JISR_AGENT_FETCH_URL || process.env.JISR_ZDFETCH_URL) || 'http://127.0.0.1:8005';
export const GOOGLE_SEEN = new Set(); // URLs that really came out of a fetched Google Images page (provenance)
export function parseGoogleImages(html, max = 8) {
  const h = String(html || '').replace(/\\u003d/g, '=').replace(/\\u0026/g, '&').replace(/\\\//g, '/');
  const re = /\["(https:\/\/encrypted-tbn[^"]+)",(\d+),(\d+)\],\["(https?:\/\/[^"]+)",(\d+),(\d+)\][\s\S]{0,900}?"2003":\[null,"[^"]*","(https?:\/\/[^"]+)","([^"]*)"/g;
  const out = []; const seen = new Set(); let m;
  while ((m = re.exec(h)) && out.length < max * 3) {
    const [, thumb, , , orig, w, hh, page, title] = m;
    if (seen.has(orig) || /(^|\.)(google|gstatic|googleusercontent)\./.test(new URL(orig).hostname)) continue; seen.add(orig);
    out.push({ thumb, orig, w: +w, h: +hh, page, title: title.replace(/\\u0027/g, "'").replace(/\\"/g, '"') });
  }
  return out.filter(x => x.w >= 200 && x.h >= 150).slice(0, max);
}
export async function searchGoogleImages(query, { maxResults = 5, fetchImpl = fetch, token = (process.env.JISR_GIMG_FETCH_TOKEN || process.env.JISR_AGENT_FETCH_TOKEN || process.env.JISR_ZDFETCH_TOKEN) || '', timeoutMs = 18000, force = false } = {}) {
  if (process.env.JISR_GOOGLE_BROWSER !== '1') { // JISR_DEMO_SAFE: official Google API only; never a browser on a Google page
    const pseKey = process.env.GOOGLE_PSE_KEY, pseCx = process.env.GOOGLE_PSE_CX;
    if (!pseKey || !pseCx) return [];
    try {
      const u = 'https://www.googleapis.com/customsearch/v1?key=' + encodeURIComponent(pseKey) + '&cx=' + encodeURIComponent(pseCx) + '&searchType=image&num=' + Math.min(10, maxResults + 2) + '&q=' + encodeURIComponent(query);
      const r = await fetchImpl(u, { signal: AbortSignal.timeout(15000) });
      if (!r.ok) return [];
      const d = await r.json();
      return ((d && d.items) || []).slice(0, maxResults).map(it => ({
        title: it.title || query, url: (it.image && it.image.contextLink) || it.link, date: '', isoDate: '', sourceType: 'صور Google (API رسمي)',
        content: `${it.title || query}\nرابط الصورة المباشر: ${it.link}\nصفحة المصدر الأصلي: ${(it.image && it.image.contextLink) || it.link}`, snippet: it.title || '',
        media: [{ type: 'image', url: it.link, thumbUrl: (it.image && it.image.thumbnailLink) || it.link, origUrl: it.link, title: it.title || query }]
      }));
    } catch { return []; }
  }
  if (process.env.JISR_GOOGLE_IMAGES !== '1' && !force) return []; // FIX142 force: the always-Google answer path asks for the Images tab on every question
  try {
    // FIX156: direct udm=2 fetches hit Google's /sorry/ wall, so the fetcher's /google-images
    // endpoint loads a plain search first and follows the page's own Images tab href in-session.
    const base = (process.env.JISR_GIMG_FETCH_URL || FETCH()).replace(/\/+$/, '');
    const r = await fetchImpl(base + '/google-images', { method: 'POST', signal: AbortSignal.timeout(timeoutMs), headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ q: query, n: maxResults + 3 }) });
    if (!r.ok) return [];
    const d = await r.json();
    const items = (Array.isArray(d?.items) ? d.items : []).filter(it => it && it.orig && it.thumb).slice(0, maxResults);
    for (const it of items) { GOOGLE_SEEN.add(it.orig); GOOGLE_SEEN.add(it.page); GOOGLE_SEEN.add(it.thumb); }
    return items.map(it => ({
      title: it.title || query, url: it.page, date: '', isoDate: '', sourceType: 'صور جوجل',
      content: `${it.title}\nرابط الصورة المباشر: ${it.orig}\nصفحة المصدر الأصلي: ${it.page}`, snippet: it.title,
      media: [{ type: 'image', url: (/&s=\d*$/.test(it.thumb) ? it.thumb.replace(/&s=\d*$/, '&s=0') : it.thumb) || it.orig, thumbUrl: it.thumb, origUrl: it.orig, title: it.title || query }] // FIX156: display URL is the Google-cached image (orig hosts often answer bots with HTML interstitials)
    }));
  } catch { return []; }
}
