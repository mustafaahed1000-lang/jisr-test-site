// JISR_CB_FIX25: latest public Instagram posts of the official account through Instagram's own public profile embed
// (instagram.com/<user>/embed/), rendered in a headless browser. No login, no key. Each tile opens its post URL (shortcode);
// the tile's image alt text is the caption. Cached 20 minutes, one render at a time. Switch off with JISR_IG_EMBED=0.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
const PW_DIR = process.env.JISR_PLAYWRIGHT_DIR || '/home/ubuntu/chromelibs/node_modules/playwright-core';
const EXE = process.env.JISR_FB_PLUGIN_BROWSER || path.join(os.homedir(), '.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux-arm64/chrome-headless-shell');
import { META_AUTOMATION } from './meta-policy.mjs';
const ENABLED = process.env.JISR_IG_EMBED !== '0' && META_AUTOMATION;
const TTL = 20 * 60 * 1000;
const cache = new Map();
const busyMap = new Map();

async function render(user, want) {
  const require = createRequire(import.meta.url);
  const { chromium } = require(PW_DIR);
  if (!fs.existsSync(EXE)) return [];
  const browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'], timeout: 20000 });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/120 Safari/537.36' });
    const page = await ctx.newPage();
    await page.goto(`https://www.instagram.com/${encodeURIComponent(user)}/embed/`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const tiles = await page.$$eval('a:has(img)', els => els.map(a => { const i = a.querySelector('img'); const svgPlay = !!a.querySelector('svg, [aria-label]'); return { alt: i?.alt || '', src: i?.src || '', reel: svgPlay }; }));
    const posts = [];
    const n = Math.min(tiles.length - 1, want); // last link with an image is the profile link
    for (let k = 0; k < n; k++) {
      let code = '';
      try {
        const popupP = ctx.waitForEvent('page', { timeout: 6000 });
        await page.locator('a:has(img)').nth(k).click({ timeout: 5000 });
        const popup = await popupP;
        code = (popup.url().match(/instagram\.com\/(?:p|reel|tv)\/([A-Za-z0-9_-]{6,14})/) || [])[1] || '';
        const kind = (popup.url().match(/instagram\.com\/(p|reel|tv)\//) || [])[1] || 'p';
        await popup.close().catch(() => {});
        if (!code) continue;
        const t = tiles[k];
        const caption = String(t.alt || '').replace(/\s+\n/g, '\n').trim();
        posts.push({ shortcode: code, kind, url: `https://www.instagram.com/${kind === 'p' ? 'p' : 'reel'}/${code}/`, embedUrl: `https://www.instagram.com/${kind === 'p' ? 'p' : 'reel'}/${code}/embed/captioned/`, caption, image: t.src, hasVideo: kind !== 'p' || t.reel });
      } catch {}
    }
    return posts;
  } finally { await browser.close().catch(() => {}); }
}

export async function fetchInstagramPosts(user = 'qouchannel', want = 6) {
  if (!ENABLED) return [];
  const hit = cache.get(user);
  if (hit && Date.now() - hit.at < TTL) return hit.posts.slice(0, want);
  if (busyMap.has(user)) return (await busyMap.get(user)).slice(0, want);
  const busy = (async () => { let r = await render(user, Math.max(want, 6)).catch(() => []); if (!r.length) { await new Promise(x => setTimeout(x, 2500)); r = await render(user, Math.max(want, 6)).catch(() => []); } return r; })().then(p => { if (p.length) cache.set(user, { at: Date.now(), posts: p }); return p; }).catch(e => { console.error('[ig-embed]', e?.name); return []; }).finally(() => { busyMap.delete(user); });
  busyMap.set(user, busy);
  return (await busy).slice(0, want);
}

// Instagram shortcodes are the media id in base64: id >> 23 is the creation time in ms since 2011-08-24 (public, documented scheme).
export function instagramShortcodeDate(code) {
  try {
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    let id = 0n;
    for (const ch of String(code)) { const v = A.indexOf(ch); if (v < 0) return null; id = id * 64n + BigInt(v); }
    const ms = Number(id >> 23n) + 1314220021721;
    return ms > 1.3e12 && ms < Date.now() + 864e5 ? new Date(ms).toISOString() : null;
  } catch { return null; }
}

// JISR_PREWARM: keep the official-account cache warm so the first question never hits a cold render.
if (ENABLED) { const warm = () => fetchInstagramPosts("qouchannel", 6).catch(() => {}); setTimeout(warm, 10000).unref?.(); setInterval(warm, 17 * 60 * 1000).unref?.(); }

// JISR_IGMP4: the public embed page of a reel carries the playable mp4 (public CDN url, no login). We hand that url to the
// student's browser so a native <video> plays it even when the Instagram iframe is refused on their network.
const vcache = new Map();
export async function fetchInstagramVideoUrl(code, kind = 'reel') {
  if (!ENABLED || !/^[A-Za-z0-9_-]{6,14}$/.test(code || '')) return '';
  const hit = vcache.get(code); if (hit && Date.now() - hit.at < 4 * 3600 * 1000) return hit.url;
  const require = createRequire(import.meta.url);
  let browser;
  try {
    const { chromium } = require(PW_DIR);
    if (!fs.existsSync(EXE)) return '';
    browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'], timeout: 15000 });
    const ctx = await browser.newContext({ viewport: { width: 412, height: 900 }, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36' });
    const page = await ctx.newPage();
    await page.goto(`https://www.instagram.com/${kind === 'p' ? 'reel' : kind}/${code}/embed/`, { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
    let url = '';
    for (let i = 0; i < 12 && !url; i++) { await page.waitForTimeout(700); url = await page.$eval('video', v => v.currentSrc || v.src || '').catch(() => ''); }
    if (/^https:\/\/[\w.-]*(?:fbcdn\.net|cdninstagram\.com)\//.test(url)) { vcache.set(code, { at: Date.now(), url }); return url; }
    return '';
  } catch { return ''; } finally { await browser?.close().catch(() => {}); }
}
