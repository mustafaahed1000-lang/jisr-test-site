// JISR_CB_FIX19: optional extra input for university questions: Google's own summary box from the search results page,
// read with the open-source aisearchoverview-kit (plain HTTP, no browser, no captcha solving, no paid key).
// Cached, rate limited, with a circuit breaker: a "blocked" answer switches it off for 30 minutes. "unverified" means no summary was shown.
import { spawn } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
const KIT_DIR = process.env.JISR_AIO_KIT_DIR || path.join(os.homedir(), 'sbx-aio', 'kit');
const NODE_BIN_DIR = path.dirname(process.execPath);
const ENABLED = process.env.JISR_AIO_ENABLED !== '0';
const TTL_MS = 6 * 3600 * 1000, MAX_PER_MIN = 4, MAX_PER_HOUR = 40, TIMEOUT_MS = 12000, BREAKER_MS = 30 * 60 * 1000;
const cache = new Map();
let calls = [];
let blockedUntil = 0;
const stats = { present: 0, unverified: 0, blocked: 0, error: 0, cached: 0, skipped: 0 };
export const aiOverviewStats = () => ({ ...stats, blockedUntil });

function runKit(query, country, language) {
  return new Promise(resolve => {
    const bin = path.join(KIT_DIR, 'node_modules', '.bin', 'aisearchoverview-kit');
    let out = '', done = false;
    const child = spawn(bin, ['get', query, '--country', country, '--language', language], { cwd: KIT_DIR, env: { ...process.env, PATH: `${NODE_BIN_DIR}:${process.env.PATH}`, HOME: os.homedir() } });
    const finish = v => { if (!done) { done = true; clearTimeout(t); resolve(v); } };
    const t = setTimeout(() => { try { child.kill('SIGKILL'); } catch {} finish(null); }, TIMEOUT_MS);
    child.stdout.on('data', d => { out += d; if (out.length > 200000) child.kill('SIGKILL'); });
    child.on('error', () => finish(null));
    child.on('close', () => { try { finish(JSON.parse(out)); } catch { finish(null); } });
  });
}

export async function fetchAiOverview(query, { country = 'PS', language = 'ar' } = {}) {
  const q = String(query || '').trim().slice(0, 200);
  if (!ENABLED || q.length < 6) return null;
  const key = `${country}|${language}|${q.toLowerCase()}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) { stats.cached++; return hit.value; }
  const now = Date.now();
  if (now < blockedUntil) { stats.skipped++; return null; }
  calls = calls.filter(t => now - t < 3600000);
  if (calls.length >= MAX_PER_HOUR || calls.filter(t => now - t < 60000).length >= MAX_PER_MIN) { stats.skipped++; return null; }
  calls.push(now);
  const r = await runKit(q, country, language);
  if (!r) { stats.error++; return null; }
  if (r.status === 'blocked') { stats.blocked++; blockedUntil = Date.now() + BREAKER_MS; return null; }
  let value = null;
  if (r.status === 'present' && r.text) {
    stats.present++;
    value = {
      text: String(r.text).slice(0, 2500),
      sources: (Array.isArray(r.sources) ? r.sources : []).slice(0, 5).map(s => ({ title: String(s.title || '').slice(0, 120), url: s.resolvedUrl || '' })),
      searchUrl: `https://www.google.com/search?q=${encodeURIComponent(q)}&hl=${language}&gl=${country.toLowerCase()}`
    };
  } else stats.unverified++;
  cache.set(key, { at: Date.now(), value });
  if (cache.size > 300) cache.delete(cache.keys().next().value);
  return value;
}
