// JISR_CB_FIX71: one persistent, ordinary headless Chromium for rendering pages on hosts that do not block automated clients.
// No fingerprint spoofing, no stealth, no challenge solving. Honest UA. Per-host spacing. A challenge page stops that host (cooldown) and the caller shows the could-not-verify state.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const HONEST_UA = 'JisrBot/1.0 (+https://xn--rgbkf.store/; graduation-project research, non-commercial; honours robots.txt)';
const CHROME_DIR = process.env.JISR_CHROMIUM_DIR || '/home/ubuntu/.cache/ms-playwright';
const SPACING_MS = 1500, COOLDOWN_MS = 30 * 60 * 1000, MAX_PAGES = 2, IDLE_CLOSE_MS = 10 * 60 * 1000, RECYCLE_AFTER = 200;
const CHALLENGE_RE = /Just a moment|challenges\.cloudflare\.com|cf-chl|verify you are human|checking your browser|captcha|access denied|attention required|إجراء التحقق من الأمان/i;
if (fs.existsSync(CHROME_DIR)) process.env.PLAYWRIGHT_BROWSERS_PATH = CHROME_DIR;
let browser = null, context = null, launching = null, uses = 0, idleTimer = null, active = 0, launches = 0, crashes = 0;
const lastHit = new Map(), cooldown = new Map(), stats = new Map();
const sleep = ms => new Promise(r => setTimeout(r, ms));
function st(h) { if (!stats.has(h)) stats.set(h, { ok: 0, challenge: 0, error: 0, lastOk: null, lastProblem: null }); return stats.get(h); }
export async function robotsAllows(url) {
  try {
    const u = new URL(url); const r = await fetch(`${u.origin}/robots.txt`, { headers: { 'user-agent': HONEST_UA }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) return true; const t = await r.text(); let applies = false, dis = [];
    for (const raw of t.split(/\r?\n/)) { const l = raw.replace(/#.*/, '').trim(); const m = l.match(/^([A-Za-z-]+)\s*:\s*(.*)$/); if (!m) continue; const k = m[1].toLowerCase();
      if (k === 'user-agent') applies = m[2].trim() === '*' || /jisrbot/i.test(m[2]); else if (applies && k === 'disallow' && m[2].trim()) dis.push(m[2].trim()); }
    return !dis.some(d => u.pathname.startsWith(d));
  } catch { return true; }
}
async function ensure() {
  if (browser && browser.isConnected() && context) return context;
  if (launching) return launching;
  launching = (async () => {
    let pw; try { pw = require('playwright-core'); } catch { pw = createRequire(process.env.JISR_PLAYWRIGHT_DIR || '/home/ubuntu/chromelibs/')('playwright-core'); }
    if (browser) { crashes++; try { await browser.close(); } catch {} }
    browser = await pw.chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    browser.on('disconnected', () => { browser = null; context = null; });
    context = await browser.newContext({ userAgent: HONEST_UA, locale: 'ar', viewport: { width: 1280, height: 900 } });
    launches++; uses = 0; return context;
  })().finally(() => { launching = null; });
  return launching;
}
function armIdle() { clearTimeout(idleTimer); idleTimer = setTimeout(async () => { if (!active && browser) { try { await browser.close(); } catch {} browser = null; context = null; } }, IDLE_CLOSE_MS); idleTimer.unref?.(); }
export function browserStatus() {
  return { running: !!(browser && browser.isConnected()), launches, crashes, active, hosts: Object.fromEntries([...stats].map(([h, v]) => [h, { ...v, cooldownUntil: cooldown.get(h) > Date.now() ? new Date(cooldown.get(h)).toISOString() : null }])), rssKb: (() => { try { return Number(fs.readFileSync('/proc/self/status', 'utf8').match(/VmRSS:\s+(\d+)/)[1]); } catch { return null; } })() };
}
export async function renderPage(url, { timeoutMs = 15000, waitMs = 800 } = {}) {
  const host = new URL(url).hostname; const s = st(host);
  if ((cooldown.get(host) || 0) > Date.now()) return { ok: false, reason: 'host-cooldown', host };
  if (active >= MAX_PAGES) return { ok: false, reason: 'busy', host };
  if (!(await robotsAllows(url))) return { ok: false, reason: 'robots-disallow', host };
  const wait = (lastHit.get(host) || 0) + SPACING_MS - Date.now(); if (wait > 0) await sleep(wait); lastHit.set(host, Date.now());
  active++; let page;
  try {
    if (uses >= RECYCLE_AFTER && browser) { try { await browser.close(); } catch {} browser = null; context = null; }
    const ctx = await ensure(); uses++;
    page = await ctx.newPage();
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: timeoutMs });
    await page.waitForTimeout(waitMs);
    const status = resp?.status() ?? 0; const title = await page.title(); const text = await page.evaluate(() => document.body?.innerText || '');
    const html = await page.content(); const mitigated = resp?.headers()['cf-mitigated'];
    if (mitigated || status === 403 || status === 429 || status === 503 || CHALLENGE_RE.test(title) || (text.length < 1500 && CHALLENGE_RE.test(text))) {
      s.challenge++; s.lastProblem = new Date().toISOString(); cooldown.set(host, Date.now() + COOLDOWN_MS);
      return { ok: false, reason: 'challenge-or-blocked', status, host }; // stop here: no retry, no solving
    }
    s.ok++; s.lastOk = new Date().toISOString();
    return { ok: true, status, title, text, html, url: page.url(), host, fetchedAt: s.lastOk };
  } catch (e) {
    s.error++; s.lastProblem = new Date().toISOString();
    console.error("FIX71 render error", String(e.message||e).slice(0,200)); return { ok: false, reason: /Target closed|has been closed|disconnected/i.test(String(e)) ? 'browser-crashed-will-relaunch' : 'error', error: String(e.message || e).slice(0, 160), host };
  } finally { try { await page?.close(); } catch {} active--; armIdle(); }
}
export async function closePersistentBrowser() { clearTimeout(idleTimer); try { await browser?.close(); } catch {} browser = null; context = null; }
