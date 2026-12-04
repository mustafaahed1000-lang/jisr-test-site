// FIX120: public Facebook reels/videos of QouChannel with their post text. No login, public pages only.
const PAGE = 'https://www.facebook.com/QouChannel/reels_tab';
const cache = { list: null, at: 0, cap: new Map() };
const TTL = 30 * 60 * 1000;
async function jina(u, ms = 12000) {
  const r = await fetch('https://r.jina.ai/' + u, { headers: { Accept: 'text/plain' }, signal: AbortSignal.timeout(ms) });
  if (!r.ok) return '';
  return await r.text();
}
export function isFbVideoIntent(q) {
  const s = String(q || '');
  return /(فيديو|فديو|ريل|ريلز|مقطع|reel|video)/i.test(s) && /(فيس|facebook|fb|منشور|بوست|اخر|آخر|جديد|latest)/i.test(s);
}
async function listIds() {
  if (cache.list && Date.now() - cache.at < TTL) return cache.list;
  const t = await jina(PAGE, 14000);
  const ids = [...new Set([...t.matchAll(/facebook\.com\/reel\/(\d{8,})/g)].map(m => m[1]))].slice(0, 6);
  if (ids.length) { cache.list = ids; cache.at = Date.now(); }
  return ids;
}
export function parseCaption(t) {
  const m = String(t).match(/^Title:\s*([^\n]+(?:\n(?!URL Source)[^\n]*)*)/);
  if (!m) return '';
  let c = m[1].trim().replace(/^[\d.,KMkm]+\s*views?\s*·\s*[\d.,KMkm]+\s*reactions?\s*\|\s*/i, '').replace(/^[\d.,KMkm]+\s*(views?|reactions?)\s*[|·]\s*/i, '');
  c = c.replace(/\s*\|\s*(جامعة القدس المفتوحة[^|]*)$/, '').replace(/\s+/g, ' ').trim();
  return c.slice(0, 600);
}
async function caption(id) {
  if (cache.cap.has(id)) return cache.cap.get(id);
  let c = '';
  try { c = parseCaption(await jina(`https://www.facebook.com/reel/${id}/`, 12000)); } catch {}
  if (c) cache.cap.set(id, c);
  return c;
}
export async function fbVideoBlock(q, max = 3) {
  try {
    const ids = (await listIds()).slice(0, max);
    if (!ids.length) return '';
    const caps = await Promise.all(ids.map(caption));
    const lines = ids.map((id, i) => `🎬 ${String(caps[i] || 'فيديو من صفحة جامعة القدس المفتوحة على فيسبوك').replace(/:/g, '\u2236')}\n[فتح الفيديو على فيسبوك](https://www.facebook.com/reel/${id}/)`);
    return `\n\nأحدث فيديوهات صفحة جامعة القدس المفتوحة الرسمية على فيسبوك (مع نص المنشور):\n${lines.join('\n\n')}`;
  } catch { return ''; }
}
