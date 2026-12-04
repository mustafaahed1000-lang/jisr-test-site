// JISR_CB_FIX50: real-browser page reader (Playwright + Chromium headless shell, arm64). Same JSON contract as scripts/agent_browse.py --mode page.
// Guards: http(s) only, every request host must resolve to public addresses (no private/loopback/metadata), no evasion flags,
// anti-bot/CAPTCHA pages are reported as blocked and NOT retried or bypassed. Bounded time and output.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import dns from 'node:dns/promises';
import net from 'node:net';
import { createSafeProxy } from '../oracle/functions/lib/safe-egress-proxy.mjs';
const PW_DIR = process.env.JISR_PLAYWRIGHT_DIR || '/home/ubuntu/chromelibs/node_modules/playwright-core';
const EXE = process.env.JISR_FB_PLUGIN_BROWSER || path.join(os.homedir(), '.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux-arm64/chrome-headless-shell');
const MARKERS = /cf-turnstile|g-recaptcha|h-captcha|unusual traffic from your computer|verify you are human|are you a robot|checking your browser before accessing|performing security verification|just a moment\.\.\.|enable javascript and cookies to continue|challenges\.cloudflare\.com/i;
const out = o => { process.stdout.write(JSON.stringify(o) + '\n'); };
function privateIp(ip) {
  if (net.isIPv6(ip)) { const l = ip.toLowerCase(); return l === '::1' || l.startsWith('fc') || l.startsWith('fd') || l.startsWith('fe8') || l.startsWith('fe9') || l.startsWith('fea') || l.startsWith('feb') || l.startsWith('::ffff:') && privateIp(l.slice(7)); }
  const [a, b] = ip.split('.').map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}
const hostOk = new Map();
async function publicHost(h) {
  if (hostOk.has(h)) return hostOk.get(h);
  let ok = false;
  try {
    if (net.isIP(h)) ok = !privateIp(h);
    else if (h !== 'localhost' && !h.endsWith('.local') && !h.endsWith('.internal')) { const r = await dns.lookup(h, { all: true }); ok = r.length > 0 && r.every(x => !privateIp(x.address)); }
  } catch { ok = false; }
  hostOk.set(h, ok); return ok;
}
const url = process.argv[2];
try {
  const u = new URL(url);
  if (!/^https?:$/.test(u.protocol) || !(await publicHost(u.hostname))) { out({ ok: false, error: 'blocked_or_invalid_url', url }); process.exit(0); }
  if (!fs.existsSync(EXE)) { out({ ok: false, error: 'chrome_not_found', url }); process.exit(0); }
  const { chromium } = createRequire(import.meta.url)(PW_DIR);
  // JISR_CB_FIX52: all browser traffic goes through the pinned-DNS egress proxy (closes DNS rebinding; private/metadata/loopback unreachable even via subresources, redirects, tunnels)
  const egress = createSafeProxy(); const egressPort = await egress.listen();
  const browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox', '--proxy-bypass-list=<-loopback>'], proxy: { server: `http://127.0.0.1:${egressPort}` }, timeout: 15000 });
  const hard = setTimeout(() => { out({ ok: false, error: 'browser_timeout', url }); browser.close().catch(() => {}).finally(() => process.exit(0)); }, 16000);
  try {
    const ctx = await browser.newContext({ locale: 'ar', viewport: { width: 1280, height: 900 }, acceptDownloads: false, serviceWorkers: 'block' });
    if (typeof ctx.routeWebSocket === 'function') await ctx.routeWebSocket(/.*/, ws => ws.close());
    await ctx.route('**/*', async route => {
      const r = route.request(); let h = '';
      try { const ru = new URL(r.url()); h = /^https?:$/.test(ru.protocol) ? ru.hostname : ''; } catch {}
      if (!h || !(await publicHost(h))) return route.abort('blockedbyclient');
      if (['media', 'font'].includes(r.resourceType())) return route.abort();
      return route.continue();
    });
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
    const d = await page.evaluate(() => {
      const abs = x => { try { return new URL(x, location.href).href; } catch { return ''; } };
      const meta = n => document.querySelector(`meta[name="${n}"],meta[property="og:${n}"]`)?.content || '';
      return {
        finalUrl: location.href, title: document.title || '', description: meta('description'),
        html: document.documentElement.outerHTML.slice(0, 200000),
        text: (document.body?.innerText || '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 12000),
        images: [...document.images].filter(i => i.naturalWidth >= 200).slice(0, 12).map(i => ({ url: abs(i.currentSrc || i.src), title: i.alt || '' })),
        pdfs: [...document.querySelectorAll('a[href]')].filter(a => /\.pdf(\?|#|$)/i.test(a.href)).slice(0, 12).map(a => ({ url: abs(a.href), title: (a.innerText || a.title || '').trim().slice(0, 120) }))
      };
    });
    if (MARKERS.test(`${d.title} ${d.html.slice(0, 20000)}`) && d.text.length < 600) out({ ok: false, blocked: true, url, error: 'antibot_or_captcha_gate' });
    else out({ ok: true, url, finalUrl: d.finalUrl, title: d.title, description: d.description, text: d.text, images: d.images, pdfs: d.pdfs });
  } finally { clearTimeout(hard); await browser.close().catch(() => {}); await egress.close().catch(() => {}); }
} catch (e) { out({ ok: false, url, error: String(e.message || e).slice(0, 240) }); }
process.exit(0);
