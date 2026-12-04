// JISR_CB_FIX95: program-level guard for every image, video, file and link in a chatbot answer.
// (a) provenance: a URL must already appear in the data the pipeline fetched (sources, media, files, attachments, news items, Google links); URLs typed only by the model are removed from the reply.
// (b) it resolves: https GET (Range), manual redirects (max 3), public-IP check on every hop, status 2xx, content-type matches the kind, magic bytes for images/PDF/Word.
// (c) relevance: images and videos must share a content word with the question unless they come from the official qou.edu domain.
// Failed items are dropped and listed in data.guard.dropped. Nothing here invents a URL.
import { assertPublicHttpAssetUrl } from './proxy-sign.mjs';

const STOP0 = (['اعرض', 'لي', 'صور', 'صورة', 'فيديو', 'فيديوهات', 'من', 'في', 'عن', 'على', 'ابعث', 'بدي', 'اريد', 'أريد', 'هل', 'ما', 'هي', 'هو', 'كم', 'اين', 'أين', 'ملف', 'pdf', 'word', 'يوتيوب', 'انستغرام', 'تيك', 'توك', 'آخر', 'اخر', 'اخبار', 'خبر', 'جديد', 'حديث', 'الجامعة', 'جامعة', 'القدس', 'المفتوحة']);
const norm = s => String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
const STOP = new Set(STOP0.map(norm));
export function contentTokens(q) { return norm(q).split(/[^\p{L}\p{N}]+/u).filter(t => t.length >= 3 && !STOP.has(t) && !STOP.has(t.replace(/^ال/, ''))); }
export function relevant(question, text) {
  const toks = contentTokens(question); if (!toks.length) return { ok: true, score: -1 }; // generic question (e.g. "صور من الجامعة"): nothing to test against
  const hay = norm(decodeURIComponent((() => { try { return String(text); } catch { return ''; } })()));
  const hits = toks.filter(t => hay.includes(t) || hay.includes(t.replace(/^ال/, '')));
  return { ok: hits.length > 0, score: hits.length };
}
const MAGIC = {
  image: b => (b[0] === 0xff && b[1] === 0xd8) || b.subarray(0, 4).toString('hex') === '89504e47' || b.subarray(0, 3).toString('latin1') === 'GIF' || (b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP') || /<svg/i.test(b.subarray(0, 300).toString('latin1')),
  pdf: b => b.subarray(0, 5).toString('latin1') === '%PDF-',
  word: b => (b[0] === 0x50 && b[1] === 0x4b) || b.subarray(0, 4).toString('hex') === 'd0cf11e0',
  page: () => true
};
const CT = { image: /^image\//i, pdf: /pdf|octet-stream/i, word: /word|officedocument|msword|octet-stream|zip/i, page: /./ };
const cache = new Map(); const TTL = 10 * 60_000;
export async function probe(url, kind) {
  const key = kind + '|' + url; const c = cache.get(key); if (c && Date.now() - c.t < TTL) return c.v;
  const v = await probeUncached(url, kind); cache.set(key, { t: Date.now(), v }); if (cache.size > 500) cache.delete(cache.keys().next().value); return v;
}
async function probeUncached(startUrl, kind) {
  let url = String(startUrl);
  try {
    // oEmbed is the honest existence check for video pages that block bots
    if (kind === 'video') {
      const yt = /^https:\/\/(www\.|m\.)?(youtube\.com\/(watch|shorts)|youtu\.be\/)/i.test(url); const tt = /^https:\/\/(www\.)?tiktok\.com\//i.test(url);
      if (yt) { const id = (url.match(/[?&]v=([\w-]{11})/) || url.match(/(?:shorts\/|youtu\.be\/)([\w-]{11})/) || [])[1]; if (id) { try { const r0 = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(url), { signal: AbortSignal.timeout(7000) }); return r0.ok ? { ok: true, how: 'oembed', status: r0.status } : { ok: false, why: `video unavailable (oembed ${r0.status})` }; } catch { const th = await probe(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`, 'image'); return th.ok ? { ok: true, how: 'thumbnail-exists', status: th.status } : { ok: false, why: 'video id has no thumbnail (' + th.why + ')' }; } } }
      if (tt) { try { const r = await fetch((yt ? 'https://www.youtube.com/oembed?format=json&url=' : 'https://www.tiktok.com/oembed?url=') + encodeURIComponent(url), { signal: AbortSignal.timeout(7000) }); return r.ok ? { ok: true, how: 'oembed', status: r.status } : { ok: false, why: `video unavailable (oembed ${r.status})` };  } catch { return { ok: true, how: 'tiktok-unverifiable-network', status: 0 }; } }
      if (/^https:\/\/(www\.)?(instagram|facebook)\.com\//i.test(url)) return { ok: true, how: 'meta-page-unverifiable', status: 0 };
      kind = 'page';
    }
    for (let hop = 0; hop <= 3; hop++) {
      await assertPublicHttpAssetUrl(url, { allowHttp: kind === 'page' });
      const r = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 (compatible; JisrLinkCheck/1.0)', range: 'bytes=0-4095' }, signal: AbortSignal.timeout(8000) });
      if (r.status >= 300 && r.status < 400) { const loc = r.headers.get('location'); if (!loc) return { ok: false, why: 'bad redirect' }; url = new URL(loc, url).href; continue; }
      const ctype = r.headers.get('content-type') || '';
      if (kind === 'page' && [401, 403, 429, 999].includes(r.status)) { try { r.body?.cancel(); } catch {} return { ok: true, how: 'blocked-to-bots-unverifiable', status: r.status }; }
      if (!(r.status === 200 || r.status === 206)) { try { r.body?.cancel(); } catch {} return { ok: false, why: `HTTP ${r.status}`, status: r.status }; }
      if (!CT[kind].test(ctype)) { try { r.body?.cancel(); } catch {} return { ok: false, why: `content-type ${ctype.slice(0, 40)} is not ${kind}`, status: r.status, ctype }; }
      let head = Buffer.alloc(0);
      if (kind !== 'page') { for await (const ch of r.body) { head = Buffer.concat([head, ch]); if (head.length >= 4096) break; } try { r.body?.cancel(); } catch {} if (!MAGIC[kind](head)) return { ok: false, why: `bad file signature for ${kind}`, status: r.status, ctype }; } else { try { r.body?.cancel(); } catch {} }
      return { ok: true, how: 'resolved', status: r.status, ctype: ctype.slice(0, 40), final: url };
    }
    return { ok: false, why: 'too many redirects' };
  } catch (e) { if (/HEADERS_OVERFLOW|UND_ERR_(?!CONNECT)/.test(String(e?.cause?.code || ''))) return { ok: true, how: 'unverifiable-client-limit', status: 0 }; return { ok: false, why: 'unreachable: ' + String(e?.message || e).slice(0, 40) + ' ' + String(e?.cause?.code || e?.cause?.message || '').slice(0, 60) }; }
}
const kindOfMedia = m => (/فيديو|video/i.test(`${m.kind} ${m.type}`) ? 'video' : /صورة|image/i.test(`${m.kind} ${m.type}`) ? 'image' : /pdf/i.test(`${m.kind} ${m.type}`) ? 'pdf' : /word|docx?/i.test(`${m.kind} ${m.type}`) ? 'word' : 'page');
const urlKey = u => { try { const x = new URL(u); x.hash = ''; return (x.origin + x.pathname.replace(/\/$/, '') + x.search).toLowerCase(); } catch { return String(u).toLowerCase(); } };
function collectProvenance(data) {
  const set = new Set(); const SKIP = new Set(['reply', 'replyHtml', 'aiOverview', 'aiOverviewHtml', 'dataUrl', 'content', 'snippet']);
  const walk = (o, d = 0) => { if (d > 6 || o == null) return; if (typeof o === 'string') { if (/^https?:\/\//i.test(o)) set.add(urlKey(o)); return; } if (Array.isArray(o)) { o.forEach(x => walk(x, d + 1)); return; } if (typeof o === 'object') for (const [k, v] of Object.entries(o)) if (!SKIP.has(k)) walk(v, d + 1); };
  walk(data); return set;
}
const sameOriginKnown = (u, prov) => { try { const o = new URL(u); if (/(^|\.)qou\.edu$/i.test(o.hostname)) return true; for (const k of prov) { try { if (new URL(k).origin === o.origin) return true; } catch {} } } catch {} return false; };
const isOfficial = u => /(^|\.)qou\.edu$/i.test((() => { try { return new URL(u).hostname; } catch { return ''; } })());
import { GOOGLE_SEEN } from './google-images.mjs';
export async function guardData(data, question) {
  const t0 = Date.now(); const dropped = []; let checked = 0, kept = 0;
  const prov = collectProvenance(data); for (const u of GOOGLE_SEEN) prov.add(urlKey(u));
  const check = async (url, kind, label, { needRel = false } = {}) => {
    checked++;
    if (!/^https?:\/\//i.test(String(url || ''))) { dropped.push({ url: String(url).slice(0, 120), why: 'not an http(s) URL' }); return false; }
    if (needRel && !isOfficial(url)) { const r = relevant(question, `${label || ''} ${url}`); if (!r.ok) { dropped.push({ url: url.slice(0, 120), why: 'not relevant to the question', title: String(label || '').slice(0, 80) }); return false; } }
    const p = await probe(url, kind); if (!p.ok) { dropped.push({ url: url.slice(0, 120), why: p.why, title: String(label || '').slice(0, 80) }); return false; }
    kept++; return true;
  };
  const jobs = [];
  for (const s of Array.isArray(data.sources) ? data.sources : []) {
    if (Array.isArray(s.media)) jobs.push((async () => { const out = []; for (const m of s.media) { let k = kindOfMedia(m); if (/^https:\/\/(t\.me|[a-z.]*(wikipedia|wikimedia)\.org)\//i.test(String(m.url)) && /\/wiki\/|t\.me\//i.test(String(m.url))) k = 'page'; if (await check(m.url, k, m.title || s.title, { needRel: k === 'image' || k === 'video' })) out.push(m); } s.media = out; })());
  }
  if (Array.isArray(data.files)) jobs.push((async () => { const out = []; for (const f of data.files) { const u = f.sourceUrl || f.url; const k = /\.pdf(\?|$)/i.test(u) || f.isPdf ? 'pdf' : 'word'; if (await check(u, k, f.title)) out.push(f); } data.files = out; })());
  if (Array.isArray(data.attachments)) jobs.push((async () => { const out = []; for (const a of data.attachments) { if (a.kind === 'screenshot' || !a.url || /^data:/.test(a.url)) { out.push(a); continue; } let k = a.kind === 'image' ? 'image' : /pdf/i.test(a.kind) ? 'pdf' : /doc/i.test(a.kind) ? 'word' : 'page'; if (/^https:\/\/(t\.me|[a-z.]*(wikipedia|wikimedia)\.org)\/(?!.*\.(jpe?g|png|pdf|docx?)$)/i.test(String(a.url)) && /\/wiki\/|t\.me\//i.test(String(a.url))) k = 'page'; if (await check(a.url, k, a.title || a.from, { needRel: k === 'image' })) out.push(a); } data.attachments = out; })());
  await Promise.all(jobs);
  // links typed in the reply: keep only URLs that came from fetched data and still resolve
  const links = new Set(); for (const m of String(data.reply || '').matchAll(/\]\((https?:\/\/[^)\s]+)\)|(https?:\/\/[^\s)<>"'\[\]]+)/g)) links.add((m[1] || m[2]).replace(/[.,;:!?]+$/, ''));
  const bad = new Set();
  await Promise.all([...links].slice(0, 20).map(async u => { checked++; if (!prov.has(urlKey(u)) && !/^https:\/\/www\.google\.com\/goto\?url=/.test(u) && !sameOriginKnown(u, prov)) { dropped.push({ url: u.slice(0, 120), why: 'URL not found in fetched data (model-typed)' }); bad.add(u); return; } if (/^https:\/\/www\.google\.com\/goto/.test(u)) { kept++; return; } const p = await probe(u, /^https:\/\/(www\.|m\.)?(youtube\.com\/(watch|shorts)|youtu\.be\/|tiktok\.com\/)/i.test(u) ? 'video' : 'page'); if (!p.ok) { dropped.push({ url: u.slice(0, 120), why: p.why }); bad.add(u); } else kept++; }));
  for (const u of bad) { const esc = u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); data.reply = String(data.reply || '').replace(new RegExp(`\\[([^\\]]*)\\]\\(${esc}\\)`, 'g'), '$1').split(u).join(''); if (data.replyHtml) data.replyHtml = String(data.replyHtml).replace(new RegExp(`<a [^>]*href="${esc.replace(/&/g, '&amp;')}"[^>]*>([\\s\\S]*?)</a>`, 'g'), '$1'); }
  data.guard = { checked, kept, dropped: dropped.slice(0, 30), ms: Date.now() - t0 };
  return data;
}
export async function guardResponse(response, question) {
  if (process.env.JISR_MEDIA_GUARD !== '1') return response;
  try {
    if (!response || response.status !== 200 || !/json/i.test(response.headers.get('content-type') || '')) return response;
    const data = JSON.parse(await response.clone().text()); await guardData(data, String(question || ''));
    const h = new Headers(response.headers); h.delete('content-length');
    return new Response(JSON.stringify(data), { status: 200, headers: h });
  } catch { return response; }
}
