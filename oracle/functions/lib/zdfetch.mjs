// JISR_CB_FIX80: OPT-IN (JISR_ZDFETCH=1, default off). Local stealth-fetcher (zendriver+Xvfb Docker, loopback :8005, Bearer token) as the last reading step for sources still blocked_or_empty after Crawl4AI -> Jina. No retry on the same URL (process-lifetime set); falls through to Wayback/next result per spec. Dev only.
import { MIN_CLEAN_CHARS, MAX_SLICE_CHARS } from './jina-extract.mjs';
const SKIP_HOST = /(^|\.)(qou\.edu|facebook\.com|instagram\.com|t\.me|x\.com|twitter\.com|youtube\.com|youtu\.be|tiktok\.com|scribd\.com|zamayl\.com)$/i;
const BLOCKED_RE = /cloudflare|captcha|just a moment|verify you are human|checking your browser|attention required|access denied/i;
export function isBlockedOrEmpty(text, statusCode) {
  if (statusCode === 403 || statusCode === 429) return true;
  const t = String(text || '');
  if (t.length < 200) return true;
  return BLOCKED_RE.test(t.slice(0, 3000));
}
const attemptedUrls = new Set(); // no retry on the same URL
export function attemptedUrlSet() { return attemptedUrls; }
export async function enrichWithZendriver(sources, { max = 3, fetcherBase = process.env.JISR_ZDFETCH_URL || 'http://127.0.0.1:8005', token = process.env.JISR_ZDFETCH_TOKEN || '', fetchImpl = fetch, timeoutMs = 14000 } = {}) {
  const stats = { tried: 0, replaced: 0, kept: 0, blocked: 0, ms: 0 };
  const t0 = Date.now();
  const cands = (sources || []).filter(s => {
    try {
      const u = new URL(s?.url);
      return /^https?:$/.test(u.protocol) && !SKIP_HOST.test(u.hostname) && !attemptedUrls.has(s.url) && isBlockedOrEmpty(s.content || s.snippet || '', s.statusCode);
    } catch { return false; }
  }).slice(0, max);
  for (const s of cands) {
    attemptedUrls.add(s.url);
    stats.tried++;
    try {
      const r = await fetchImpl(fetcherBase.replace(/\/+$/, '') + '/fetch', { method: 'POST', signal: AbortSignal.timeout(timeoutMs),
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ url: s.url }) });
      if (!r.ok) { stats.kept++; continue; }
      const d = await r.json();
      const text = String(d?.text || '');
      if (d?.status === 'success' && text.length >= MIN_CLEAN_CHARS) { s.content = text.slice(0, MAX_SLICE_CHARS); s.extractor = 'zendriver'; stats.replaced++; }
      else { stats.blocked++; } // blocked_or_empty: no retry; caller moves to Wayback/next result
    } catch { stats.kept++; }
  }
  stats.ms = Date.now() - t0;
  return stats;
}
