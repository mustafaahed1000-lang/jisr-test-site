// JISR_CB_FIX79: OPT-IN (JISR_CRAWL4AI=1, default off). Self-hosted Crawl4AI (loopback, token-gated) as the primary reading layer for generic non-QOU web sources, with Jina Reader as fallback and the existing content as final fallback. Same guardrails as FIX77: QOU parsers never touched, no stealth, challenged hosts recorded and skipped, bounded slices, total time budget.
import { robotsAllows } from './persistent-browser.mjs';
import { stripChrome, MIN_CLEAN_CHARS, MAX_SLICE_CHARS, challengedHostSet } from './jina-extract.mjs';
const SKIP_HOST = /(^|\.)(qou\.edu|facebook\.com|instagram\.com|t\.me|x\.com|twitter\.com|youtube\.com|youtu\.be|tiktok\.com|scribd\.com|zamayl\.com)$/i;
const CHALLENGE_RE = /Just a moment|Performing security verification|challenges\.cloudflare\.com|requiring CAPTCHA/i;
export async function enrichWithCrawl4AI(sources, { max = 3, apiBase = process.env.JISR_CRAWL4AI_URL || 'http://127.0.0.1:11235', token = process.env.JISR_CRAWL4AI_TOKEN || '', fallback = null, fetchImpl = fetch, timeoutMs = 30000, concurrency = 3, totalBudgetMs = 15000 } = {}) {
  const stats = { tried: 0, replaced: 0, kept: 0, challenged: 0, ms: 0 };
  const t0 = Date.now();
  const challengedHosts = challengedHostSet();
  const isThin = s => {
    try {
      const u = new URL(s?.url);
      return /^https?:$/.test(u.protocol) && !SKIP_HOST.test(u.hostname) && !challengedHosts.has(u.hostname) && !/\.(pdf|docx?|xlsx?|pptx?|zip)(\?|$)/i.test(u.pathname) && String(s.content || s.snippet || '').length < 500;
    } catch { return false; }
  };
  const cands = (sources || []).filter(isThin).slice(0, max);
  const deadline = t0 + totalBudgetMs;
  const enrichOne = async s => {
    stats.tried++;
    const host = new URL(s.url).hostname;
    try {
      if (!(await robotsAllows(s.url))) { stats.kept++; return; }
      const remaining = Math.max(1000, deadline - Date.now());
      const payload = { urls: [s.url], browser_config: { type: 'BrowserConfig', params: { headless: true } },
        crawler_config: { type: 'CrawlerRunConfig', params: { page_timeout: 30000,
          markdown_generator: { type: 'DefaultMarkdownGenerator', params: { content_filter: { type: 'PruningContentFilter', params: {} } } } } } };
      const r = await fetchImpl(apiBase.replace(/\/+$/, '') + '/crawl', { method: 'POST', signal: AbortSignal.timeout(Math.min(timeoutMs, remaining)),
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(payload) });
      if (!r.ok) { stats.kept++; return; }
      const d = await r.json();
      const res0 = d && d.results && d.results[0];
      const m = res0 && res0.markdown;
      const md = typeof m === 'string' ? m : String((m && (m.fit_markdown || m.raw_markdown)) || '');
      if (CHALLENGE_RE.test(md.slice(0, 3000))) { challengedHosts.add(host); stats.challenged++; return; }
      const text = stripChrome(md);
      if (text.length >= MIN_CLEAN_CHARS) { s.content = text.slice(0, MAX_SLICE_CHARS); s.extractor = 'crawl4ai'; stats.replaced++; } else stats.kept++;
    } catch { stats.kept++; }
  };
  const queue = cands.slice();
  await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length && Date.now() < deadline) await enrichOne(queue.shift());
  }));
  // Fallback: still-thin candidates go to the next reader in the chain (Jina), within its own budget.
  if (fallback && Date.now() < deadline && (sources || []).some(isThin)) stats.fallback = await fallback(sources);
  stats.ms = Date.now() - t0;
  return stats;
}
