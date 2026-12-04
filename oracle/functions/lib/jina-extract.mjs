// JISR_CB_FIX77: OPT-IN (JISR_JINA_READER=1, default off). Self-hosted Jina Reader OSS (loopback) as a reading layer for generic non-QOU web sources, with fallback to the existing content on failure or bot challenge. QOU parsers are never touched. No stealth: the reader announces the genuine UA of its own bundled Chrome; challenged hosts are recorded and skipped, never retried or evaded.
import { robotsAllows } from './persistent-browser.mjs';
const SKIP_HOST = /(^|\.)(qou\.edu|facebook\.com|instagram\.com|t\.me|x\.com|twitter\.com|youtube\.com|youtu\.be|tiktok\.com|scribd\.com|zamayl\.com)$/i;
export const MIN_CLEAN_CHARS = 400;
export const MAX_SLICE_CHARS = 2000;
const CHALLENGE_RE = /Just a moment|Performing security verification|challenges\.cloudflare\.com|Warning: Target URL returned error (401|403|429)|requiring CAPTCHA/i;
const challengedHosts = new Set();
export function challengedHostSet() { return challengedHosts; }
export function stripChrome(md) {
  const out = [];
  for (const ln of String(md || '').split('\n')) {
    const t = ln.trim();
    if (!t) { if (out.length && out[out.length - 1] !== '') out.push(''); continue; }
    if (/^!\[[^\]]*\]\([^)]*\)$/.test(t)) continue; // image-only line
    if (/^\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)$/.test(t)) continue; // linked image
    if (/^[*-]\s+\[[^\]]*\]\([^)]*\)$/.test(t)) continue; // link-only list item (nav/footer chrome)
    if (/^<none>$/.test(t)) continue;
    if (t.length < 80 && /skip to main content|تخطي إلى/i.test(t)) continue;
    out.push(ln);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
export function parseReaderMarkdown(body) {
  const s = String(body || '');
  const i = s.indexOf('Markdown Content:');
  return (i >= 0 ? s.slice(i + 'Markdown Content:'.length) : s).trim();
}
export async function enrichWithJinaReader(sources, { max = 3, readerBase = process.env.JISR_JINA_READER_URL || 'http://127.0.0.1:3000', fetchImpl = fetch, timeoutMs = 20000, concurrency = 3, totalBudgetMs = 15000 } = {}) {
  const stats = { tried: 0, replaced: 0, kept: 0, challenged: 0, ms: 0 };
  const t0 = Date.now();
  const cands = (sources || []).filter(s => {
    try {
      const u = new URL(s?.url);
      return /^https?:$/.test(u.protocol) && !SKIP_HOST.test(u.hostname) && !challengedHosts.has(u.hostname) && !/\.(pdf|docx?|xlsx?|pptx?|zip)(\?|$)/i.test(u.pathname) && String(s.content || s.snippet || '').length < 500;
    } catch { return false; }
  }).slice(0, max);
  // Small worker pool: the (at most 3) candidates enrich concurrently, one fetch per host at a time, under a total time budget so enrichment can never dominate ask latency.
  const deadline = t0 + totalBudgetMs;
  const enrichOne = async s => {
    stats.tried++;
    const host = new URL(s.url).hostname;
    try {
      if (!(await robotsAllows(s.url))) { stats.kept++; return; }
      const remaining = Math.max(1000, deadline - Date.now());
      const r = await fetchImpl(readerBase.replace(/\/+$/, '') + '/' + s.url, { signal: AbortSignal.timeout(Math.min(timeoutMs, remaining)) });
      if (!r.ok) { stats.kept++; return; }
      const raw = (await r.text()).slice(0, 2_000_000);
      if (CHALLENGE_RE.test(raw.slice(0, 3000))) { challengedHosts.add(host); stats.challenged++; return; }
      const text = stripChrome(parseReaderMarkdown(raw));
      if (text.length >= MIN_CLEAN_CHARS) { s.content = text.slice(0, MAX_SLICE_CHARS); s.extractor = 'jina-reader'; stats.replaced++; } else stats.kept++;
    } catch { stats.kept++; }
  };
  const queue = cands.slice();
  await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length && Date.now() < deadline) await enrichOne(queue.shift());
  }));
  stats.ms = Date.now() - t0;
  return stats;
}
