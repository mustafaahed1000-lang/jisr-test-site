// JISR_CB_FIX110: deterministic branch-building photos from the official planning-dept album (public page, fetched through the fetcher, no login).
// Flag JISR_BRANCH_GALLERY=1. Images come only from that page; media guard still probes each URL afterwards.
import { matchQouBranchesInQuery } from './qou-directory.mjs';
const PAGE = 'https://www.qou.edu/ar/planningDept/photos.jsp';
let cache = { at: 0, items: [] };
export function parseAlbum(html) {
  const out = []; const re = /<a href="([^"]+\.(?:jpg|jpeg|png))"\s+title="([^"]*)"/gi; let m;
  while ((m = re.exec(String(html || '')))) { try { out.push({ url: new URL(m[1], PAGE).href, title: m[2].replace(/\s+/g, ' ').trim() }); } catch {} }
  return out;
}
export async function loadAlbum({ fetchImpl = fetch } = {}) {
  if (Date.now() - cache.at < 30 * 60 * 1000 && cache.items.length) return cache.items;
  for (let i = 0; i < 3; i++) {
    try {
      const base = ((process.env.JISR_AGENT_FETCH_URL || process.env.JISR_ZDFETCH_URL) || 'http://127.0.0.1:8005').replace(/\/+$/, ''); const tok = (process.env.JISR_AGENT_FETCH_TOKEN || process.env.JISR_ZDFETCH_TOKEN) || '';
      const r = await fetchImpl(base + '/fetch', { method: 'POST', signal: AbortSignal.timeout(60000), headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: `Bearer ${tok}` } : {}) }, body: JSON.stringify({ url: PAGE, html: true }) });
      const d = await r.json(); const items = parseAlbum(d?.html);
      if (process.env.JISR_GALLERY_DEBUG) console.error("LOAD", r.status, Object.keys(d), String(d?.html||"").length);
      if (items.length) { cache = { at: Date.now(), items }; return items; }
    } catch (e) { if (process.env.JISR_GALLERY_DEBUG) console.error("LOADERR", e?.message); }
  }
  return cache.items;
}
export const wantsBranchPhotos = q => /(?:صور|صورة|صوره|image|photo|picture)/i.test(q) && /(?:مبنى|مباني|مبني|فرع|فروع|حرم\s*(?:ال)?جامع|campus|building|branch)/i.test(q);
export async function galleryResponse(response, q, opts = {}) {
  try {
    if (process.env.JISR_BRANCH_GALLERY !== '1' || !response || typeof response.clone !== 'function' || response.status >= 400 || !/json/i.test(response.headers?.get?.('content-type') || '') || !wantsBranchPhotos(String(q || ''))) return response;
    const data = JSON.parse(await response.clone().text());
    const out = await galleryData(data, q, opts);
    if (!out?.branchGallery) return response;
    const h = new Headers(response.headers); h.delete('content-length');
    return new Response(JSON.stringify(out), { status: response.status, headers: h });
  } catch { return response; }
}
export async function galleryData(data, q, opts = {}) {
  if (process.env.JISR_GALLERY_DEBUG) console.error("GAL", process.env.JISR_BRANCH_GALLERY, typeof q, String(q).slice(0,40));
  try {
    if (process.env.JISR_BRANCH_GALLERY !== '1' || !data || !wantsBranchPhotos(String(q || ''))) return data;
    const all = await loadAlbum(opts); if (!all.length) return data;
    let pick = []; const br = matchQouBranchesInQuery(String(q));
    if (br.length) pick = all.filter(a => br.some(b => b.albumRe.test(a.url) || a.title.includes(b.name.replace('فرع ', ''))));
    if (!pick.length) pick = all;
    pick = pick.slice(0, 8);
    data.sources = [{ url: PAGE, title: 'صور مباني جامعة القدس المفتوحة - دائرة التخطيط', sourceType: 'الموقع الرسمي — جامعة القدس المفتوحة', media: pick.map(p => ({ kind: 'صورة', type: 'image', url: p.url, title: p.title })) }, ...(Array.isArray(data.sources) ? data.sources : [])];
    const have = new Set((data.attachments || []).map(a => a.url));
    data.attachments = [...pick.filter(p => !have.has(p.url)).map(p => ({ kind: 'image', url: p.url, title: p.title, from: 'صور مباني جامعة القدس المفتوحة - دائرة التخطيط' })), ...(data.attachments || []).filter(a => !(a.kind === 'image' && !/qou\.edu/.test(a.url)))];
    const txt = 'هذه صور مباني فروع جامعة القدس المفتوحة من صفحة دائرة التخطيط الرسمية:\n\n' + pick.map(p => `• ${p.title}: ${p.url}`).join('\n') + `\n\nالصفحة الرسمية: ${PAGE}`;
    data.reply = txt; if (data.replyHtml) data.replyHtml = '<p>' + txt.split('\n\n').join('</p><p>').replace(/\n/g, '<br>') + '</p>';
    data.branchGallery = pick.length;
  } catch (e) { if (process.env.JISR_GALLERY_DEBUG) console.error("GALERR", e?.message); }
  return data;
}
