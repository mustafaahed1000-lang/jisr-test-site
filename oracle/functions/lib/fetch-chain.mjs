// JISR_CB_FIX101: fallback chain for PUBLIC page fetches by URL (opt-in JISR_FETCH_CHAIN=1, default off; off = primary only, unchanged behaviour).
// Order: primary (local browser fetcher, this server's IP) -> own relay (our own VM, JISR_OWN_RELAY_URLS) -> Cloudflare relay (JISR_CF_RELAY_URLS, allowlisted hosts only)
//        -> last-good snapshot (<=7 days, marked stale) -> link-only. No free public proxy hop exists in this build.
// Privacy: third-party hops (cf) only ever receive a plain public URL of an allowlisted site, never a search URL or a URL with student wording. No cookies, no logins.
// Health: 2 consecutive failures (non-success, 403/429, challenge page, exception) take a hop down with a growing cooldown (60s..15min); the primary is tried first on every call, so it returns as soon as its cooldown ends.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const ENABLED = () => process.env.JISR_FETCH_CHAIN === '1';
const SNAP_DIR = () => process.env.JISR_SNAPSHOT_DIR || path.join(process.cwd(), 'data', 'fetch-snapshots');
const SNAP_MAX_AGE_MS = 7 * 24 * 3600_000;
const CF_ALLOW = /^(?:[a-z0-9-]+\.)*(?:qou\.edu|zamayl\.com)$|^t\.me$/i;
const CHALLENGE_RE = /(just a moment|attention required|access denied|unusual traffic|verify you are human|checking your browser|enable javascript)/i;
const state = new Map(); // hop -> { fails, downUntil, level }
const stats = { calls: 0, byHop: {}, snapshotWrites: 0 };
export const chainStats = () => JSON.parse(JSON.stringify({ ...stats, state: Object.fromEntries(state) }));
export const resetChain = () => { state.clear(); stats.calls = 0; stats.byHop = {}; stats.snapshotWrites = 0; };
const isDown = (h, now) => (state.get(h)?.downUntil || 0) > now;
function mark(h, ok, now) { const s = state.get(h) || { fails: 0, downUntil: 0, level: 0 }; if (ok) { s.fails = 0; s.level = 0; s.downUntil = 0; } else { s.fails += 1; if (s.fails >= 2) { s.level = Math.min(s.level + 1, 5); s.downUntil = now + Math.min(60_000 * 2 ** (s.level - 1), 900_000); } } state.set(h, s); }
export const isGood = r => !!r && r.status === 'success' && String(r.text || '').length >= 200 && !CHALLENGE_RE.test(String(r.title || '') + ' ' + String(r.text || '').slice(0, 600));
const snapPath = url => path.join(SNAP_DIR(), crypto.createHash('sha1').update(url).digest('hex') + '.json');
function saveSnap(url, r) { try { fs.mkdirSync(SNAP_DIR(), { recursive: true }); fs.writeFileSync(snapPath(url), JSON.stringify({ url, at: Date.now(), title: r.title || '', text: String(r.text || '').slice(0, 20000), links: Array.isArray(r.links) ? r.links.slice(0, 80) : [] })); stats.snapshotWrites++; } catch {} }
function readSnap(url, now) { try { const j = JSON.parse(fs.readFileSync(snapPath(url), 'utf8')); if (now - j.at > SNAP_MAX_AGE_MS) return null; return j; } catch { return null; } }
export function publicUrlOnly(url) { try { const u = new URL(url); return /^https?:$/.test(u.protocol) && !u.username && !u.password && !/(^|\.)(google|bing|duckduckgo|yahoo|yandex|startpage)\./i.test(u.hostname) && !/[?&](q|query|search|s|keyword)=/i.test(u.search); } catch { return false; } }
async function relayHop(urls, token, url, fetchImpl, timeoutMs) {
  for (const base of urls) {
    if (!/^https:\/\//i.test(base) && !/^http:\/\/(127\.0\.0\.1|localhost|10\.\d+\.\d+\.\d+)(:|\/|$)/i.test(base)) continue; // third-party relays must be HTTPS (certificate verified by Node); only loopback / private 10.x may be http
    try { const r = await fetchImpl(base.replace(/\/+$/, '') + '/fetch', { method: 'POST', signal: AbortSignal.timeout(timeoutMs), headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ url, links: true }) }); if (!r.ok) continue; const j = await r.json(); if (isGood(j)) return j; } catch {}
  }
  return null;
}
const list = v => String(v || '').split(',').map(s => s.trim()).filter(Boolean);
export async function chainFetch(url, primary, { fetchImpl = fetch, now = Date.now, timeoutMs = 30000 } = {}) {
  if (!ENABLED()) return primary();
  stats.calls++; const hit = h => { stats.byHop[h] = (stats.byHop[h] || 0) + 1; };
  const t = now();
  let first = null;
  if (!isDown('primary', t)) { let r = null; try { r = await primary(); } catch { r = null; } const ok = isGood(r); mark('primary', ok, now()); if (ok) { saveSnap(url, r); hit('primary'); return r; } first = r; }
  const pub = publicUrlOnly(url);
  const own = list(process.env.JISR_OWN_RELAY_URLS);
  if (own.length && pub && !isDown('own', now())) { const r = await relayHop(own, process.env.JISR_OWN_RELAY_TOKEN || '', url, fetchImpl, timeoutMs); mark('own', !!r, now()); if (r) { saveSnap(url, r); hit('own'); return { ...r, via: 'own-relay' }; } }
  const cf = list(process.env.JISR_CF_RELAY_URLS);
  let host = ''; try { host = new URL(url).hostname; } catch {}
  if (cf.length && pub && CF_ALLOW.test(host) && !isDown('cf', now())) { const r = await relayHop(cf, process.env.JISR_CF_RELAY_TOKEN || '', url, fetchImpl, timeoutMs); mark('cf', !!r, now()); if (r) { saveSnap(url, r); hit('cf'); return { ...r, via: 'cf-relay' }; } }
  const s = readSnap(url, now());
  if (s) { hit('snapshot'); return { status: 'stale_snapshot', title: s.title, text: s.text, links: s.links, stale: true, snapshot_age_min: Math.round((now() - s.at) / 60000), note: 'live fetch failed; this is a saved copy' }; }
  hit('link_only');
  return { status: 'link_only', title: String(first?.title || url), text: '', links: [], note: 'page could not be read now; give the user the direct link' };
}

// ---- JISR_CB_FIX104: capacity layer (opt-in JISR_FETCH_CACHE=1, default off). Request coalescing (one real fetch per URL at a time), fresh cache + stale-while-revalidate, bounded LRU, per-host queue limit.
// Goal: 100 students asking many questions hit the browser fetcher only for NEW pages, never twice for the same page at once, and never wait on a refresh of a page we already hold.
const CAP_ON = () => process.env.JISR_FETCH_CACHE === '1';
const FRESH_MS = () => Number(process.env.JISR_FETCH_FRESH_MIN || 30) * 60_000;   // served without refresh
const STALE_MS = () => Number(process.env.JISR_FETCH_STALE_MIN || 1440) * 60_000; // served instantly, refreshed in background
const MAX_ENTRIES = () => Number(process.env.JISR_FETCH_CACHE_MAX || 1000);
const HOST_QUEUE_MAX = () => Number(process.env.JISR_FETCH_HOST_QUEUE || 40);
const mem = new Map(); const inflight = new Map(); const hostQ = new Map();
export const capStats = { hits_fresh: 0, hits_stale: 0, coalesced: 0, real: 0, shed: 0 };
export const resetCap = () => { mem.clear(); inflight.clear(); hostQ.clear(); for (const k in capStats) capStats[k] = 0; };
const hostOf = u => { try { return new URL(u).hostname; } catch { return ''; } };
function lruSet(k, v) { mem.delete(k); mem.set(k, v); while (mem.size > MAX_ENTRIES()) mem.delete(mem.keys().next().value); }
function realFetch(url, primary, opts) {
  if (inflight.has(url)) { capStats.coalesced++; return inflight.get(url); }
  const h = hostOf(url); const q = hostQ.get(h) || 0;
  if (q >= HOST_QUEUE_MAX()) { capStats.shed++; return Promise.resolve({ status: 'busy', text: '', note: 'host queue full, try again shortly' }); }
  hostQ.set(h, q + 1); capStats.real++;
  const p = chainFetch(url, primary, opts).then(r => { if (isGood(r) && !r.stale) lruSet(url, { at: Date.now(), r }); return r; }).finally(() => { inflight.delete(url); hostQ.set(h, Math.max(0, (hostQ.get(h) || 1) - 1)); });
  inflight.set(url, p); return p;
}
export async function cachedFetch(url, primary, opts = {}) {
  if (!CAP_ON()) return chainFetch(url, primary, opts);
  startPrewarm();
  const now = (opts.now || Date.now)(); const e = mem.get(url);
  if (e && now - e.at < FRESH_MS()) { capStats.hits_fresh++; lruSet(url, e); return { ...e.r, cached: true }; }
  if (e && now - e.at < STALE_MS()) { capStats.hits_stale++; realFetch(url, primary, opts).catch(() => {}); return { ...e.r, cached: true, stale_cache: true, age_min: Math.round((now - e.at) / 60000) }; }
  return realFetch(url, primary, opts);
}
export async function prewarm(urls, primary, opts = {}) { for (const u of urls) { try { await realFetch(u, primary, opts); } catch {} } }

// ---- JISR_CB_FIX105: prewarm (opt-in JISR_PREWARM=1 plus JISR_PREWARM_URLS comma list). Keeps hot public pages fresh in the cache, one page at a time, only through the normal polite fetcher (4 s host gap, robots on).
const FETCHER = () => process.env.JISR_ZDFETCH_URL || 'http://127.0.0.1:8005';
const fetcherPrimary = url => async () => { const r = await fetch(FETCHER() + '/fetch', { method: 'POST', signal: AbortSignal.timeout(90000), headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (process.env.JISR_ZDFETCH_TOKEN || '') }, body: JSON.stringify({ url, links: true }) }); return r.json(); };
let pwTimer = null;
export async function prewarmOnce(opts = {}) { const urls = list(process.env.JISR_PREWARM_URLS).filter(publicUrlOnly); let n = 0; for (const u of urls) { const e = mem.get(u); if (e && Date.now() - e.at < FRESH_MS() / 2) continue; try { await realFetch(u, fetcherPrimary(u), opts); n++; } catch {} } return n; }
export function startPrewarm() { if (pwTimer || process.env.JISR_PREWARM !== '1') return false; const every = Number(process.env.JISR_PREWARM_MIN || 20) * 60_000; setTimeout(() => prewarmOnce().catch(() => {}), 5000).unref?.(); pwTimer = setInterval(() => prewarmOnce().catch(() => {}), every); pwTimer.unref?.(); return true; }
