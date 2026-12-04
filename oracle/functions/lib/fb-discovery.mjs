// JISR_CB_FIX7: find the most recent public posts of the official Facebook page without any login or paid key.
// URLs come from the page's own latest post and from public search (keyless Jina reader over DuckDuckGo HTML);
// each post is then read through the keyless Jina reader for its real date, text and images.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchFacebookPluginPosts } from './fb-plugin.mjs';
const SEEN_FILE = process.env.JISR_FB_SEEN_FILE || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../data/fb-seen-post-ids.json');
const loadSeen = () => { try { const a = JSON.parse(fs.readFileSync(SEEN_FILE, 'utf8')); return Array.isArray(a) ? a.filter(x => /^(?:pfbid)?[A-Za-z0-9]{12,}$/.test(x)) : []; } catch { return []; } };
const saveSeen = ids => { try { fs.writeFileSync(SEEN_FILE, JSON.stringify([...new Set(ids)].slice(-60))); } catch {} };
const PAGE = 'https://www.facebook.com/QouChannel';
const POST_RE = /facebook\.com\/QouChannel\/posts\/((?:pfbid)?[A-Za-z0-9]{12,})/g;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const jina = async (url, ms = 25000, tries = 3) => {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch('https://r.jina.ai/' + url, { headers: { Accept: 'text/plain' }, signal: AbortSignal.timeout(ms) });
      if (r.ok) { const t = await r.text(); if (t.length > 300) return t; }
    } catch {}
    await sleep(2500 * (i + 1)); // the keyless reader is rate limited; back off and retry
  }
  return '';
};
const idsIn = text => [...new Set([...decodeURIComponent(String(text).replace(/%(?![0-9A-F]{2})/gi, '%25')).matchAll(POST_RE)].map(m => m[1]))];

const MONTHS = { january: 0, february: 1, march: 2, april: 3, may: 4, june: 5, july: 6, august: 7, september: 8, october: 9, november: 10, december: 11 };
function parseDate(text) {
  const m = text.match(/(?:Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday),\s+([A-Z][a-z]+)\s+(\d{1,2}),\s+(20\d{2})\s+at\s+(\d{1,2}):(\d{2})\s+([AP]M)/);
  if (!m || MONTHS[m[1].toLowerCase()] === undefined) return null;
  let h = Number(m[4]) % 12 + (m[6] === 'PM' ? 12 : 0);
  // Facebook shows the time in the viewer's zone (UTC on the reader); the date is what we rely on.
  return new Date(Date.UTC(Number(m[3]), MONTHS[m[1].toLowerCase()], Number(m[2]), h, Number(m[5])));
}

import { META_AUTOMATION } from './meta-policy.mjs';
export async function readFacebookPost(id) {
  if (!META_AUTOMATION) return null;
  const url = `${PAGE}/posts/${id}`;
  const text = await jina(url, 30000);
  if (!text || text.length < 600 || /Log into Facebook/i.test(text.slice(0, 600))) return null;
  const date = parseDate(text);
  if (!date) return null;
  const head = text.split(/All reactions:/i)[0];
  const lines = head.split('\n');
  let start = lines.findIndex(l => /^\[[^\]]+\]\([^)]*\)\s*·\s*$/.test(l.trim()));
  const bodyLines = start >= 0 ? lines.slice(start + 1) : [];
  let body = bodyLines.filter(l => !/^\s*\[?!\[/.test(l) && !/^\s*\[\]\(/.test(l) && !/^\s*!\[/.test(l))
    .join('\n').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\n{3,}/g, '\n\n').trim();
  const imageOnly = body.length < 5;
  const images = [];
  for (const m of text.slice(0, text.search(/All reactions:/i) > 0 ? text.search(/All reactions:/i) : 6000).matchAll(/!\[Image[^\]]*\]\((https:\/\/[^)\s]*scontent[^)\s]*)\)/g)) {
    if (/s160x160|fb50_s320x320|s40x40|p\d+x\d+_/.test(m[1])) continue;
    images.push({ kind: 'صورة', url: m[1], title: 'صورة مرفقة بالمنشور' });
    if (images.length >= 4) break;
  }
  const react = text.match(/All reactions:\s*\n+\s*([\d.,KM]+)(?:\s*\n+\s*([\d.,KM]+)\s+comments?)?(?:\s*\n+\s*([\d.,KM]+)\s+shares?)?/i);
  return {
    id, url, date: date.toISOString(), isoDate: date.toISOString(),
    content: imageOnly ? 'منشور مصوّر بدون نص مكتوب في المنشور نفسه؛ قد يكون النص داخل الصورة (افتح المنشور الأصلي).' : body,
    imageOnly, media: images,
    stats: react ? { reactions: react[1], comments: react[2] || null, shares: react[3] || null } : null,
    sourceType: 'فيسبوك الرسمي — QouChannel', title: (imageOnly ? 'منشور مصوّر' : body.split('\n')[0]).slice(0, 140)
  };
}

async function discoverRecentFacebookPostsUncached({ extraIds = [], want = 3 } = {}) {
  const queries = [
    'site:facebook.com/QouChannel/posts&df=m', 'site:facebook.com/QouChannel&df=m', 'site:facebook.com/QouChannel/posts&df=y',
    'facebook.com/QouChannel/posts+جامعة+القدس+المفتوحة+الفصل+الثاني+1262&df=m',
  ];
  const pluginPromise = fetchFacebookPluginPosts(PAGE, 6).catch(() => []); // JISR_CB_FIX22: official Page Plugin, works from the datacenter IP
  const [main, ...searches] = await Promise.all([jina(PAGE), ...queries.map(q => jina('https://html.duckduckgo.com/html/?q=' + q, 30000))]);
  const fresh = [...idsIn(main), ...searches.flatMap(idsIn)];
  const ids = [...new Set([...fresh, ...extraIds, ...loadSeen().reverse()])].slice(0, 6);
  const posts = [];
  for (let i = 0; i < ids.length; i += 2) posts.push(...(await Promise.all(ids.slice(i, i + 2).map(readFacebookPost))).filter(Boolean));
  const pluginPosts = await pluginPromise;
  for (const pp of pluginPosts) { const k = pp.content.slice(0, 18); if (!posts.some(x => String(x.content || '').slice(0, 18) === k || String(x.title || '').slice(0, 18) === k)) posts.push(pp); }
  const seen = new Set();
  const unique = posts.filter(p => { const k = p.date.slice(0, 10) + '|' + p.content.slice(0, 40); if (seen.has(k)) return false; seen.add(k); return true; });
  saveSeen([...loadSeen(), ...unique.map(p => p.id)]);
  console.error('[fb-discovery] candidates', ids.length, 'readable', unique.length);
  unique.sort((a, b) => b.date.localeCompare(a.date));
  return { candidates: ids.length, readable: unique.length, posts: unique.slice(0, want) };
}

// JISR_CB_FBCACHE: one Jina fan-out (about 11 calls) at most every 10 minutes, shared by all concurrent requests.
const FB_CACHE_MS = 10 * 60 * 1000;
let fbCache = { at: 0, key: '', value: null, inflight: null };
export async function discoverRecentFacebookPosts(opts = {}) {
  if (!META_AUTOMATION) return [];
  const key = JSON.stringify([opts.extraIds || [], opts.want || 3]);
  if (fbCache.value && fbCache.key === key && Date.now() - fbCache.at < FB_CACHE_MS) return fbCache.value;
  if (fbCache.inflight && fbCache.key === key) return fbCache.inflight;
  fbCache.key = key;
  fbCache.inflight = discoverRecentFacebookPostsUncached(opts).then(v => { if (v && Array.isArray(v.posts) && v.posts.length) fbCache = { at: Date.now(), key, value: v, inflight: null }; else fbCache.inflight = null; return v; }).catch(e => { fbCache.inflight = null; throw e; });
  return fbCache.inflight;
}
