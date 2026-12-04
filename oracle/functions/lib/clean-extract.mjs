// JISR_CB_FIX76: OPT-IN (JISR_TRAFILATURA=1, default off). Better page text for generic non-QOU web sources, with fallback to the existing content when the output is short. QOU parsers are never touched.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { robotsAllows } from './persistent-browser.mjs';
const HONEST_UA = 'JisrBot/1.0 (+https://xn--rgbkf.store/; graduation-project research, non-commercial; honours robots.txt)';
const SCRIPT = decodeURIComponent(new URL('../../../scripts/clean_text.py', import.meta.url).pathname);
const SKIP_HOST = /(^|\.)(qou\.edu|facebook\.com|instagram\.com|t\.me|x\.com|twitter\.com|youtube\.com|youtu\.be|tiktok\.com|scribd\.com|zamayl\.com)$/i;
export const MIN_CLEAN_CHARS = 400;
export function extractWithTrafilatura(html, timeoutMs = 6000) {
  return new Promise(resolve => {
    let out = ''; let done = false;
    const p = spawn('python3', [SCRIPT], { stdio: ['pipe', 'pipe', 'ignore'] });
    const t = setTimeout(() => { if (!done) { done = true; p.kill('SIGKILL'); resolve(''); } }, timeoutMs);
    p.stdout.on('data', d => { out += d; });
    p.on('close', () => { if (!done) { done = true; clearTimeout(t); resolve(out.trim()); } });
    p.on('error', () => { if (!done) { done = true; clearTimeout(t); resolve(''); } });
    p.stdin.on('error', () => {}); p.stdin.end(html);
  });
}
export async function enrichGenericSources(sources, { max = 3, fetchImpl = fetch } = {}) {
  const stats = { tried: 0, replaced: 0, kept: 0, ms: 0 }; const t0 = Date.now();
  const cands = (sources || []).filter(s => { try { const u = new URL(s?.url); return /^https?:$/.test(u.protocol) && !SKIP_HOST.test(u.hostname) && !/\.(pdf|docx?|xlsx?|pptx?|zip)(\?|$)/i.test(u.pathname) && String(s.content || s.snippet || '').length < 500; } catch { return false; } }).slice(0, max);
  for (const s of cands) {
    stats.tried++;
    try {
      if (!(await robotsAllows(s.url))) { stats.kept++; continue; }
      const r = await fetchImpl(s.url, { headers: { 'user-agent': HONEST_UA, accept: 'text/html' }, signal: AbortSignal.timeout(5000) });
      const ct = r.headers.get('content-type') || '';
      if (!r.ok || !/html/i.test(ct)) { stats.kept++; continue; }
      const html = (await r.text()).slice(0, 1_500_000);
      if (/Just a moment|challenges\.cloudflare\.com/i.test(html.slice(0, 4000))) { stats.kept++; continue; }
      const text = await extractWithTrafilatura(html);
      if (text.length >= MIN_CLEAN_CHARS) { s.content = text.slice(0, 1400); s.extractor = 'trafilatura'; stats.replaced++; } else stats.kept++;
    } catch { stats.kept++; }
  }
  stats.ms = Date.now() - t0; return stats;
}
