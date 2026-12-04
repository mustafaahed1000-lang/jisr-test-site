// JISR_CB_FIX22: Facebook's own public Page Plugin (the embeddable "Page Timeline" widget, no login, no key) rendered in a headless browser.
// Works from a datacenter IP where mbasic/m/www, DuckDuckGo and RSS bridges are blocked. Cached 15 minutes, one render at a time.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import os from 'node:os';
const PW_DIR = process.env.JISR_PLAYWRIGHT_DIR || '/home/ubuntu/chromelibs/node_modules/playwright-core';
const EXE = process.env.JISR_FB_PLUGIN_BROWSER || path.join(os.homedir(), '.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux-arm64/chrome-headless-shell');
import { META_AUTOMATION } from './meta-policy.mjs';
const ENABLED = process.env.JISR_FB_PLUGIN !== '0' && META_AUTOMATION;
const TTL = 15 * 60 * 1000;
const cache = new Map();
let busy = null;
const AGE_RE = /^(\d+)\s*([smhdwy])$/i;
const AGE_MS = { s: 1e3, m: 6e4, h: 36e5, d: 864e5, w: 6048e5, y: 31536e6 };

export function parsePluginText(text, pageName, pageUrl, now = Date.now()) {
  const lines = String(text || '').split('\n').map(l => l.trim()).filter(Boolean);
  const posts = [];
  for (let i = 0; i < lines.length - 2; i++) {
    const m = lines[i + 1].match(AGE_RE);
    if (!m || lines[i] !== pageName) continue;
    const body = [];
    let j = i + 2;
    while (j < lines.length && lines[j] !== pageName && !/^(عرض المزيد|See more)/.test(lines[j]) && !/^[\d.,٠-٩KMkm]+$/.test(lines[j])) body.push(lines[j++]);
    const stats = [];
    while (j < lines.length && /^[\d.,٠-٩KMkm]+$/.test(lines[j]) && stats.length < 3) stats.push(lines[j++]);
    const content = body.join('\n').trim();
    const date = new Date(now - Number(m[1]) * AGE_MS[m[2].toLowerCase()]).toISOString();
    posts.push({
      id: 'plg-' + crypto.createHash('sha1').update(content || String(i)).digest('hex').slice(0, 16), url: pageUrl + '?ref=embed_page&plg=' + crypto.createHash('sha1').update(content || String(i)).digest('hex').slice(0, 12), date, isoDate: date,
      content: content || 'منشور مصوّر بدون نص مكتوب في المنشور نفسه؛ قد يكون النص داخل الصورة (افتح الصفحة الأصلية).', imageOnly: !content, media: [],
      stats: stats.length ? { reactions: stats[0], comments: stats[1] || null, shares: stats[2] || null } : null,
      approxDate: true, sourceType: 'فيسبوك الرسمي: ' + pageName, title: (content.split('\n')[0] || 'منشور مصوّر').slice(0, 140)
    });
    i = j - 1;
  }
  return posts;
}

async function render(pageUrl) {
  const require = createRequire(import.meta.url);
  const { chromium } = require(PW_DIR);
  if (!fs.existsSync(EXE)) return [];
  const browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'], timeout: 20000 });
  try {
    const page = await browser.newPage({ locale: 'ar', viewport: { width: 500, height: 1500 }, userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/120 Safari/537.36' });
    const u = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(pageUrl)}&tabs=timeline&width=500&height=1500&small_header=true&hide_cover=true&show_facepile=false`;
    await page.goto(u, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(2000);
    const text = await page.innerText('body');
    const imgs = await page.$$eval('img', els => els.map(e => e.src).filter(s => /scontent/.test(s) && !/s(?:40|50|60|80|100|160|320)x(?:40|50|60|80|100|160|320)|fb50_|cp0_/.test(s)));
    const name = (text.split('\n').map(l => l.trim()).filter(Boolean)[0]) || '';
    const posts = parsePluginText(text, name, pageUrl);
    posts.forEach((p, k) => { if (imgs[k]) p.media = [{ kind: 'صورة', url: imgs[k], title: 'صورة مرفقة بالمنشور' }]; });
    return posts;
  } finally { await browser.close().catch(() => {}); }
}

export async function fetchFacebookPluginPosts(pageUrl, want = 5) {
  if (!ENABLED) return [];
  const hit = cache.get(pageUrl);
  if (hit && Date.now() - hit.at < TTL) return hit.posts.slice(0, want);
  if (busy) return (await busy).slice(0, want);
  busy = render(pageUrl).then(posts => { if (posts.length) cache.set(pageUrl, { at: Date.now(), posts }); return posts; }).catch(e => { console.error('[fb-plugin]', e?.name); return []; }).finally(() => { busy = null; });
  return (await busy).slice(0, want);
}
