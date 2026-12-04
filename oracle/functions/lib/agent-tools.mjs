import fs from 'node:fs';
import { createSlotLimiter } from './slot-limiter.mjs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const AGENT_PROJECT_ROOT = path.resolve(__dirname, '..', '..', '..');
export const AGENT_PYTHON_BIN = process.platform === 'win32'
  ? 'python'
  : (process.env.PYTHON_BIN || 'python3');

const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const ANTI_BOT_TEXT_RE = /(?:cf-turnstile|g-recaptcha|h-captcha|unusual traffic from your computer|before you continue to google|verify you are human|performing security verification|just a moment\.\.\.|checking your browser before accessing|enable javascript and cookies to continue)/i;

const VISUAL_TRANSLATION_MAP = [
  [/تفاح[ةه]?/i, 'red apple fruit'],
  [/سيار[ةه]\s*فيراري\s*حمر(?:اء)?|فيراري/i, 'red ferrari sports car'],
  [/قبة\s*الصخرة|المسجد\s*الأقصى/i, 'Dome of the Rock Jerusalem'],
  [/الحرم\s*الإبراهيمي/i, 'Cave of the Patriarchs Hebron'],
  [/الذكاء\s*الاصطناعي/i, 'artificial intelligence'],
  [/أمن\s*سيبراني|الأمن\s*السيبراني/i, 'cybersecurity'],
  [/شبكات\s*الحاسوب|شبكات/i, 'computer networks'],
  [/قواعد\s*البيانات/i, 'database systems'],
  [/برمج[ةه]/i, 'software programming'],
  [/الخوارزميات/i, 'algorithms data structures'],
  [/جامعة\s*القدس\s*المفتوحة/i, 'Al-Quds Open University'],
  [/أبو\s*عصام|ابو\s*عصام|باب\s*الحارة/i, 'Abbas al-Noury Bab al-Hara'],
  [/هاتف\s*ذكي|آيفون|ايفون/i, 'smartphone iphone'],
  [/حاسوب|لابتوب|كمبيوتر/i, 'laptop computer'],
  [/قط[ةه]?/i, 'cute cat'],
  [/شمس/i, 'sun photography'],
  [/قمر/i, 'full moon'],
  [/بحر|محيط/i, 'ocean sea landscape'],
  [/فلسطين/i, 'Palestine landscape'],
  [/القدس/i, 'Jerusalem'],
  [/الخليل/i, 'Hebron Palestine'],
  [/إيلون\s*ماسك|ايلون\s*ماسك|elon\s*musk/i, 'Elon Musk'],
  [/كريستيانو\s*رونالدو|رونالدو/i, 'Cristiano Ronaldo'],
  [/ليونيل\s*ميسي|ميسي/i, 'Lionel Messi'],
  [/آينشتاين|اينشتاين/i, 'Albert Einstein'],
  [/إسحاق\s*نيوتن|اسحاق\s*نيوتن|نيوتن/i, 'Isaac Newton'],
  [/برج\s*خليفة/i, 'Burj Khalifa Dubai'],
  [/برج\s*إيفل|برج\s*ايفل/i, 'Eiffel Tower Paris'],
  [/الأهرامات|اهرامات\s*الجيزة/i, 'Pyramids of Giza Egypt'],
  [/مجرة\s*أندروميدا|مجرة\s*المرأة\s*المسلسلة/i, 'Andromeda Galaxy NASA']
];

export function quickEnglishKeywordHint(query) {
  const q = String(query || '').trim();
  for (const [pattern, eng] of VISUAL_TRANSLATION_MAP) {
    if (pattern.test(q)) return eng;
  }
  return '';
}

export function rewriteSearchQueryForWeb(query) {
  let q = String(query || '').trim().replace(/[؟?!«»"“”]+/g, ' ');
  q = q
    .replace(/^(?:لو\s*سمحت|من\s*فضلك|ممكن|طيب|أه|اه|يعني|أرجوك|يا\s*ريت)\s+/iu, '')
    .replace(/(?:اعطيني|أعطيني|اعطني|أعطني|هاتلي|هات|جيبلي|جيب|ابعتلي|ارسللي|بدي|أريد|اريد|احكيلي|اشرحلي|قوللي|ورجيني)\s+/giu, '')
    .replace(/(?<![\p{L}\p{N}])(?:شو|ايش|إيش|ويش)\s+(?=(?:هو|هي|هم|إنجازات|انجازات|تخصصات|فروع|رسوم|شروط|أخبار|اخبار|اسم|أسماء|اسماء|معنى|الفرق))/giu, '')
    .replace(/(?:^|\s)ما\s+هي\s+اسم(?=\s)/giu, ' أسماء ')
    .replace(/(?:^|\s)بالتفصيل\s*$/giu, '')
    .replace(/\s+/g, ' ')
    .trim();
  return q || String(query || '').trim();
}

export function cleanSocialQuery(query) {
  let q = rewriteSearchQueryForWeb(query);
  q = q
    .replace(/(?:فيسبوك|الفيسبوك|فيس\s*بوك|الفيس|فيس|facebook|fb|انستغرام|الإنستغرام|انستقرام|انستا|الإنستا|instagram|ig|تويتر|التويتر|تيوتر|twitter|تيك\s*توك|التيك\s*توك|تيكتوك|tiktok|يوتيوب|اليوتيوب|يتيوب|youtube|إكس|اكس)/giu, ' ')
    .replace(/(?<![\p{L}\p{N}])(?:رابط|لينك|مباشر|link|url|فيديو|فيديوهات|مقطع|مقاطع|ريلز|ريل|reels?|شورتس|منشور|منشورات|تغريدة|تغريدات|بوست|بوستات|آخر|اخر|أحدث|احدث|إن\s+وجد|ان\s+وجد|x)(?![\p{L}\p{N}])/giu, ' ')
    .replace(/(?<![\p{L}\p{N}])(?:من|في|على|عن|بـ|لـ)(?![\p{L}\p{N}])/giu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return q || String(query || '').trim();
}

export function isPublicHttpUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    if (!['http:', 'https:'].includes(parsed.protocol)) return '';
    const host = (parsed.hostname || '').toLowerCase();
    if (!host || host === 'localhost' || host === '0.0.0.0' || host.endsWith('.local') || host.endsWith('.internal')) return '';
    if (/^(?:127\.|10\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|::1|fc00:|fd00:|fe80:)/i.test(host)) return '';
    return parsed.href;
  } catch {
    return '';
  }
}

export function extractPromptUrls(text) {
  const matches = String(text || '').match(/https?:\/\/[^\s<>"'`\])]+/gi) || [];
  const seen = new Set();
  const urls = [];
  for (const raw of matches) {
    const cleaned = raw.replace(/[).,،؟!;:]+$/g, '');
    const safe = isPublicHttpUrl(cleaned);
    if (safe && !seen.has(safe)) {
      seen.add(safe);
      urls.push(safe);
      if (urls.length >= 3) break;
    }
  }
  return urls;
}

export function cleanGoogleRedirectUrl(rawUrl) {
  try {
    let current = String(rawUrl || '').trim();
    for (let hop = 0; hop < 3; hop += 1) {
      const u = new URL(current);
      if (u.hostname.includes('google.') && (u.pathname === '/url' || u.pathname === '/goto')) {
        const target = (u.searchParams.get('q') || u.searchParams.get('url') || '').trim();
        if (/^https?:\/\//i.test(target)) { current = target; continue; }
        return '';
      }
      if (/(?:^|\.)duckduckgo\.com$/i.test(u.hostname) && /^\/l\/?$/.test(u.pathname) && u.searchParams.has('uddg')) {
        const target = String(u.searchParams.get('uddg') || '').trim();
        if (/^https?:\/\//i.test(target)) { current = target; continue; }
        return '';
      }
      return ['http:', 'https:'].includes(u.protocol) ? u.href : '';
    }
    return /^https?:\/\//i.test(current) ? current : '';
  } catch {
    return '';
  }
}

export function isImageRequestQuery(query) {
  const clean = String(query || '').replace(/[\u064B-\u065F\u0670]/g, '');
  return /(?:^|[\s،,.?!])(?:صور[ةه]?|ابعتلي\s+صور[ةه]?|ورجيني\s+صور[ةه]?|photo|image|picture|wallpaper)(?=$|[\s،,.?!])/i.test(clean);
}

export function isPdfRequestQuery(query) {
  const clean = String(query || '').replace(/[\u064B-\u065F\u0670]/g, '');
  return /(?:\bpdf\b|ملف(?:ات)?\s*(?:pdf|وثيق[ةه]|وثائق|دراسي|بحثي|تقرير)|تقرير\s*pdf|وثيق[ةه]\s*pdf|دليل\s*pdf|كتاب\s*pdf|ورق[ةه]\s*بحثي[ةه])/i.test(clean);
}

export function isUrlSummaryQuery(query, extractedUrls = []) {
  return Array.isArray(extractedUrls) && extractedUrls.length > 0 && !/من\s+الصفحة\s+الرسمية\s+أم\s+من\s+صفحة\s+فرع/i.test(String(query || ''));
}

function stripTagsClean(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|li|tr|h[1-6]|section|article)>/gi, '\n')
    .replace(/<(?:td|th)[^>]*>/gi, ' | ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const SKIP_EXTRACTED_IMG_RE = /(?:favicon|sprite|spacer|pixel|1x1|blank|emoji|rsrc\.php|lookaside\.fbsbx\.com|picsum\.photos|via\.placeholder|dummyimage\.com|20px-|24px-|16px-|\.svg(?:[?#]|$))/i;

function canonicalImageKey(rawUrl) {
  try {
    const u = new URL(rawUrl);
    for (const k of [...u.searchParams.keys()]) {
      if (/^(?:utm_|fbclid|gclid|campaign|imageinfo|ref)/i.test(k)) u.searchParams.delete(k);
    }
    return `${u.origin.toLowerCase()}${u.pathname}${u.search}`.replace(/\/$/, '');
  } catch {
    return String(rawUrl || '').split('#')[0].trim();
  }
}

function extractHtmlDocument(html, baseUrl) {
  const rawHtml = String(html || '');
  const titleMatch = rawHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = stripTagsClean(titleMatch ? titleMatch[1] : '').slice(0, 220);

  const metaRegex = /<meta\b[^>]*>/gi;
  let desc = '';
  let ogImage = '';
  for (const tag of rawHtml.match(metaRegex) || []) {
    const nameMatch = tag.match(/(?:name|property)=["']([^"']+)["']/i);
    const contentMatch = tag.match(/content=["']([^"']*)["']/i);
    if (!nameMatch || !contentMatch) continue;
    const key = nameMatch[1].toLowerCase();
    const val = stripTagsClean(contentMatch[1]);
    if ((key === 'description' || key === 'og:description') && val && !desc) desc = val;
    if (key === 'og:image' && val && !ogImage) ogImage = val;
  }

  const pdfs = [];
  const seenPdf = new Set();
  for (const m of rawHtml.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    try {
      const absUrl = new URL(m[1].replace(/&amp;/g, '&').trim(), baseUrl).href;
      if (/\.pdf(?:[?#]|$)/i.test(absUrl) && !seenPdf.has(absUrl)) {
        seenPdf.add(absUrl);
        const linkTitle = stripTagsClean(m[2]).slice(0, 140) || 'ملف PDF';
        pdfs.push({ kind: 'ملف PDF', url: absUrl, title: linkTitle, download: true });
        if (pdfs.length >= 10) break;
      }
    } catch {}
  }

  const images = [];
  const seenImg = new Set();
  const pushImg = (rawSrc, altText = '') => {
    try {
      const absUrl = new URL(String(rawSrc || '').replace(/&amp;/g, '&').trim(), baseUrl).href;
      const canon = canonicalImageKey(absUrl);
      if (!/^https?:\/\//i.test(absUrl) || seenImg.has(canon)) return;
      if (SKIP_EXTRACTED_IMG_RE.test(absUrl)) return;
      seenImg.add(canon);
      images.push({ type: 'image', kind: 'صورة', url: absUrl, title: (altText || title || 'صورة الصفحة').slice(0, 120) });
    } catch {}
  };
  if (ogImage) pushImg(ogImage, title);
  for (const m of rawHtml.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    const srcMatch = tag.match(/\bsrc=["']([^"']+)["']/i);
    if (!srcMatch) continue;
    const altMatch = tag.match(/\balt=["']([^"']*)["']/i);
    const widthMatch = tag.match(/\bwidth=["']?(\d{1,4})/i);
    if (widthMatch && Number(widthMatch[1]) > 0 && Number(widthMatch[1]) < 80) continue;
    pushImg(srcMatch[1], altMatch ? stripTagsClean(altMatch[1]) : '');
    if (images.length >= 8) break;
  }

  const mainSection = rawHtml.match(/<(?:main|article)\b[^>]*>[\s\S]*?<\/(?:main|article)>/i)?.[0]
    || rawHtml.match(/<div\b[^>]*(?:id|class)=["'][^"']*(?:mw-content-text|article|content|main)[^"']*["'][^>]*>[\s\S]*$/i)?.[0]
    || rawHtml;
  const text = stripTagsClean(mainSection).slice(0, 10_000);
  return { title, desc, text, pdfs, images };
}

// Browser reads share at most 2 concurrent Chromium processes (tested limiter with counters in lib/test-egress.mjs); extra reads wait up to 20s, then fail.
const browserLimiter = createSlotLimiter({ max: 2, maxWaitMs: 20_000 });
const withBrowserSlot = fn => browserLimiter.run(fn);
export async function fetchAndBrowseUrl(rawUrl, { timeoutMs = 12_000, useBrowserFallback = true } = {}) {
  let thinStatic = null;
  const safeUrl = isPublicHttpUrl(rawUrl);
  if (!safeUrl) return { ok: false, url: rawUrl, error: 'invalid_or_private_url' };

  let parsed;
  try { parsed = new URL(safeUrl); } catch { return { ok: false, url: safeUrl, error: 'invalid_url' }; }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

  // 1. Direct YouTube oEmbed / yt-dlp
  if (/(?:^|\.)youtube\.com$|^youtu\.be$/i.test(host)) {
    try {
      const oembedRes = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(safeUrl)}&format=json`, {
        signal: AbortSignal.timeout(4500)
      });
      if (oembedRes.ok) {
        const d = await oembedRes.json();
        const title = String(d?.title || 'فيديو يوتيوب').trim();
        const author = String(d?.author_name || '').trim();
        const thumb = String(d?.thumbnail_url || '').trim();
        return {
          ok: true,
          url: safeUrl,
          title,
          sourceType: 'فيديو YouTube مباشر',
          content: `فيديو YouTube: ${title}${author ? ` — القناة: ${author}` : ''}. الرابط المباشر: ${safeUrl}`,
          media: thumb ? [{ type: 'image', kind: 'صورة', url: thumb, title }] : []
        };
      }
    } catch {}
  }

  // 2. Direct X/Twitter status
  if ((host === 'x.com' || host === 'twitter.com') && /\/status\/(\d+)/.test(parsed.pathname)) {
    const id = parsed.pathname.match(/\/status\/(\d+)/)[1];
    try {
      const res = await fetch(`https://cdn.syndication.twimg.com/tweet-result?id=${id}&token=x`, {
        headers: { 'user-agent': BROWSER_UA },
        signal: AbortSignal.timeout(4000)
      });
      if (res.ok) {
        const d = await res.json();
        if (d?.text) {
          const author = d?.user?.name ? `${d.user.name} (@${d.user.screen_name || ''})` : 'منشور X';
          const media = [];
          for (const p of d?.photos || []) {
            if (p?.url) media.push({ type: 'image', kind: 'صورة', url: p.url, title: `صورة منشور ${author}` });
          }
          return {
            ok: true,
            url: safeUrl,
            title: `${author}: ${String(d.text).slice(0, 90)}`,
            sourceType: 'منصة X (تويتر)',
            date: d.created_at || '',
            content: `${author} (${d.created_at || ''}): ${d.text}`,
            media
          };
        }
      }
    } catch {}
  }

  // 3. Direct TikTok oEmbed
  if (host.endsWith('tiktok.com')) {
    try {
      const res = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(safeUrl)}`, {
        headers: { 'user-agent': BROWSER_UA },
        signal: AbortSignal.timeout(4500)
      });
      if (res.ok) {
        const d = await res.json();
        if (d?.title || d?.author_name) {
          const title = String(d.title || 'فيديو تيك توك').trim();
          const author = d.author_name || d.author_unique_id || 'TikTok';
          const thumb = String(d.thumbnail_url || '').trim();
          return {
            ok: true,
            url: safeUrl,
            title: `${author}: ${title.slice(0, 90)}`,
            sourceType: 'تيك توك',
            content: `منشور تيك توك بواسطة ${author}: ${title}`,
            media: thumb ? [{ type: 'image', kind: 'صورة', url: thumb, title }] : []
          };
        }
      }
    } catch {}
  }

  // 4. Direct PDF link
  if (/\.pdf(?:[?#]|$)/i.test(safeUrl)) {
    const filename = decodeURIComponent(parsed.pathname.split('/').pop() || 'document.pdf').slice(0, 120);
    return {
      ok: true,
      isPdf: true,
      url: safeUrl,
      title: filename,
      sourceType: `ملف PDF (${host})`,
      content: `ملف PDF مباشر متاح للتنزيل والقراءة من ${host}: ${safeUrl}`,
      media: [{ kind: 'ملف PDF', url: safeUrl, title: filename, download: true }]
    };
  }

  // 5. Tier 1: Fast direct HTML fetch
  let blocked = false;
  try {
    const res = await fetch(safeUrl, {
      headers: {
        'user-agent': BROWSER_UA,
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'accept-language': 'ar,en-US;q=0.9,en;q=0.8'
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(Math.min(7500, timeoutMs))
    });
    const ctype = (res.headers.get('content-type') || '').toLowerCase();
    if (ctype.includes('application/pdf')) {
      const filename = decodeURIComponent(parsed.pathname.split('/').pop() || 'document.pdf').slice(0, 120);
      return {
        ok: true,
        isPdf: true,
        url: res.url || safeUrl,
        title: filename,
        sourceType: `ملف PDF (${host})`,
        content: `ملف PDF مباشر (${res.url || safeUrl})`,
        media: [{ kind: 'ملف PDF', url: res.url || safeUrl, title: filename, download: true }]
      };
    }
    if (res.ok && (ctype.includes('html') || ctype.includes('text/plain') || !ctype)) {
      const raw = await res.text();
      if (ctype.includes('text/plain') && raw.trim().length > 40) {
        return {
          ok: true,
          url: res.url || safeUrl,
          title: host,
          sourceType: `صفحة مقروءة (${host})`,
          content: raw.trim().slice(0, 8000),
          media: []
        };
      }
      const doc = extractHtmlDocument(raw, res.url || safeUrl);
      if (doc.text.length >= 180 && doc.text.length < 500 && /<script\b/i.test(raw)) thinStatic = { ok: true, url: res.url || safeUrl, title: doc.title || host, sourceType: `صفحة مقروءة (${host})`, content: `${doc.desc ? `${doc.desc}\n\n` : ''}${doc.text}`.slice(0, 8000), media: [...doc.images, ...doc.pdfs], thin: true }; // JISR_CB_FIX50: a script-heavy page with little static text is probably JS-rendered; try the reader/browser tiers first
      if (ANTI_BOT_TEXT_RE.test(`${doc.title} ${doc.text.slice(0, 800)}`) && doc.text.length < 400) {
        blocked = true;
      } else if (doc.text.length >= 180 && (doc.text.length >= 500 || !/<script\b/i.test(raw))) {
        return {
          ok: true,
          url: res.url || safeUrl,
          title: doc.title || host,
          sourceType: `صفحة مقروءة (${host})`,
          content: `${doc.desc ? `${doc.desc}\n\n` : ''}${doc.text}`.slice(0, 8000),
          media: [...doc.images, ...doc.pdfs]
        };
      }
    } else if ([403, 429, 503].includes(res.status)) {
      blocked = true;
    }
  } catch {}

  // 6. Tier 2: Jina Reader fallback (handles JS-heavy blogs & clean extraction)
  try {
    if (process.env.JISR_TEST_NO_READER === "1") throw new Error("reader skipped (dev test hook)");
    const jinaRes = await fetch(`https://r.jina.ai/${safeUrl}`, {
      headers: { Accept: 'text/plain', 'User-Agent': BROWSER_UA },
      signal: AbortSignal.timeout(8500)
    });
    if (jinaRes.ok) {
      const md = await jinaRes.text();
      if (ANTI_BOT_TEXT_RE.test(md.slice(0, 1000)) && md.length < 700) {
        blocked = true;
      } else if (md && md.trim().length >= 160) {
        const titleLine = md.match(/^Title:\s*(.+)$/m)?.[1]?.trim() || host;
        const cleanMd = md
          .replace(/^Title:.*\n?/m, '')
          .replace(/^URL Source:.*\n?/m, '')
          .replace(/^Markdown Content:\s*\n?/m, '')
          .trim();
        const pdfMatches = [...cleanMd.matchAll(/https?:\/\/[^\s)>"]+\.pdf(?:\?[^\s)>"]*)?/gi)].slice(0, 6);
        const media = pdfMatches.map(m => ({ kind: 'ملف PDF', url: m[0], title: `ملف PDF (${host})`, download: true }));
        return {
          ok: true,
          url: safeUrl,
          title: titleLine.slice(0, 200),
          sourceType: `صفحة مقروءة (${host})`,
          content: cleanMd.slice(0, 8000),
          media
        };
      }
    }
  } catch {}

  // 7. Tier 3: Headless Chrome stealth reader via scripts/agent_browse.py (no CAPTCHA bypass)
  if (useBrowserFallback) {
    const scriptPath = path.join(AGENT_PROJECT_ROOT, 'scripts', 'browser_page.mjs'); // JISR_CB_FIX50: Playwright/Chromium page reader (agent_browse.py/nodriver has no usable browser on this arm64 server)
    if (fs.existsSync(scriptPath)) {
      try {
        const { stdout } = await withBrowserSlot(() => execFileAsync(process.execPath, [scriptPath, safeUrl], {
          cwd: AGENT_PROJECT_ROOT,
          timeout: 20_000,
          killSignal: 'SIGKILL',
          maxBuffer: 2_000_000,
          windowsHide: true
        }));
        const firstLine = String(stdout || '').trim().split(/\r?\n/).find(l => l.trim().startsWith('{')) || '';
        const parsedOut = JSON.parse(firstLine || '{}');
        if (parsedOut?.blocked) {
          return { ok: false, blocked: true, url: safeUrl, error: parsedOut.error || 'blocked_by_antibot' };
        }
        if (parsedOut?.ok && String(parsedOut.text || '').length >= 80) {
          const media = [
            ...(parsedOut.images || []).map(i => ({ type: 'image', kind: 'صورة', url: i.url, title: i.title || parsedOut.title || 'صورة' })),
            ...(parsedOut.pdfs || []).map(p => ({ kind: 'ملف PDF', url: p.url, title: p.title || 'ملف PDF', download: true }))
          ];
          return {
            ok: true,
            url: parsedOut.finalUrl || safeUrl,
            title: parsedOut.title || host,
            sourceType: `متصفح القراءة الحي (${host})`,
            content: `${parsedOut.description ? `${parsedOut.description}\n\n` : ''}${parsedOut.text}`.slice(0, 8000),
            media
          };
        }
      } catch {}
    }
  }

  if (thinStatic) return thinStatic;
  return { ok: false, blocked, url: safeUrl, error: blocked ? 'antibot_or_captcha_gate' : 'fetch_failed' };
}

const LOW_QUALITY_IMAGE_HOST_RE = /(?:pngegg\.com|pngtree\.com|cleanpng\.com|freepngimg\.com|favpng\.com|stickpng\.com|clipartmax\.com|kissclipart\.com|gettyimages\.|shutterstock\.com|istockphoto\.com|alamy\.com|dreamstime\.com|123rf\.com|depositphotos\.com|vecteezy\.com)/i;

export async function verifyReachableAssetUrl(rawUrl, kind = 'image', timeoutMs = 2800) {
  const safe = isPublicHttpUrl(rawUrl);
  if (!safe) return { ok: false, url: '' };
  const expectRe = kind === 'pdf' ? /^application\/(?:pdf|octet-stream)/i : /^image\/(?:jpeg|jpg|png|webp|gif|avif)/i;
  const headers = { 'user-agent': BROWSER_UA, accept: kind === 'pdf' ? 'application/pdf,*/*;q=0.5' : 'image/*,*/*;q=0.5' };
  const probe = async (method, extraHeaders = {}) => fetch(safe, {
    method,
    headers: { ...headers, ...extraHeaders },
    redirect: 'follow',
    signal: AbortSignal.timeout(timeoutMs)
  });
  try {
    let res = await probe('HEAD');
    if (res.status === 405 || res.status === 403 || !res.ok) {
      res = await probe('GET', { Range: 'bytes=0-64' });
    }
    const ctype = String(res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const finalSafe = isPublicHttpUrl(res.url || safe) || safe;
    if (!res.ok) return { ok: false, url: finalSafe, status: res.status };
    if (kind === 'pdf') {
      const buf = Buffer.from(await res.arrayBuffer().catch(() => new ArrayBuffer(0)));
      const isPdfMagic = buf.subarray(0, 5).toString('latin1') === '%PDF-';
      if (isPdfMagic || /^application\/pdf/i.test(ctype) || (expectRe.test(ctype) && /\.pdf(?:[?#]|$)/i.test(finalSafe))) {
        return { ok: true, url: finalSafe, contentType: 'application/pdf' };
      }
      return { ok: false, url: finalSafe };
    }
    if (expectRe.test(ctype)) return { ok: true, url: finalSafe, contentType: ctype };
    return { ok: false, url: finalSafe };
  } catch {
    return { ok: false, url: safe };
  }
}

export async function searchSearxngImages(query, { maxResults = 6, searxngBaseUrl = process.env.SEARXNG_BASE_URL || 'http://127.0.0.1:8091' } = {}) {
  const cleanQ = String(query || '').trim();
  if (!cleanQ || !searxngBaseUrl) return [];
  try {
    const endpoint = new URL('/search', searxngBaseUrl);
    endpoint.searchParams.set('q', cleanQ);
    endpoint.searchParams.set('format', 'json');
    endpoint.searchParams.set('categories', 'images');
    const configuredImgEngines = String(process.env.SEARXNG_IMAGE_ENGINES || '').trim();
    if (configuredImgEngines) endpoint.searchParams.set('engines', configuredImgEngines);
    const res = await fetch(endpoint, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(7000)
    });
    if (!res.ok) return [];
    const data = await res.json().catch(() => ({}));
    const seen = new Set();
    const rawCandidates = [];
    for (const item of data?.results || []) {
      const imgUrl = String(item?.img_src || item?.thumbnail_src || '').trim();
      const pageUrl = String(item?.url || imgUrl).trim();
      const canon = canonicalImageKey(imgUrl);
      if (!/^https?:\/\//i.test(imgUrl) || seen.has(canon)) continue;
      if (SKIP_EXTRACTED_IMG_RE.test(imgUrl) || /logo-small/i.test(imgUrl)) continue;
      if (LOW_QUALITY_IMAGE_HOST_RE.test(`${imgUrl} ${pageUrl}`)) continue;
      seen.add(canon);
      let host = 'محرك الصور';
      try { host = new URL(pageUrl).hostname.replace(/^www\./, ''); } catch {}
      const title = String(item?.title || cleanQ).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140) || cleanQ;
      rawCandidates.push({ imgUrl, pageUrl, host, engine: item?.engine || host, thumb: item?.thumbnail_src || imgUrl, title });
      if (rawCandidates.length >= 16) break;
    }
    rawCandidates.sort((a, b) => {
      const score = item => (/wikimedia\.org|wikipedia\.org/i.test(item.imgUrl) ? 5 : 0)
        + (/^https:/i.test(item.imgUrl) ? 2 : 0);
      return score(b) - score(a);
    });
    const verifiedChecks = await Promise.all(
      rawCandidates.slice(0, Math.max(maxResults + 4, 8)).map(async cand => {
        const check = await verifyReachableAssetUrl(cand.imgUrl, 'image', 2800);
        return check.ok ? { ...cand, imgUrl: check.url || cand.imgUrl } : null;
      })
    );
    const verified = verifiedChecks.filter(Boolean);
    const selected = verified.length ? verified : rawCandidates.filter(c => /wikimedia\.org|wikipedia\.org/i.test(c.imgUrl));
    return selected.slice(0, maxResults).map(item => ({
      url: /^https?:\/\//i.test(item.pageUrl) ? item.pageUrl : item.imgUrl,
      imageUrl: item.imgUrl,
      pageUrl: /^https?:\/\//i.test(item.pageUrl) ? item.pageUrl : item.imgUrl,
      title: item.title,
      sourceType: `صورة موثقة (${item.engine})`,
      content: `صورة موثقة لـ «${cleanQ}»: ${item.title} — المصدر: ${item.host}`,
      snippet: `${item.title} — ${item.host}`,
      media: [{ type: 'image', kind: 'صورة', url: item.imgUrl, pageUrl: /^https?:\/\//i.test(item.pageUrl) ? item.pageUrl : item.imgUrl, thumbUrl: item.thumb, title: item.title }]
    }));
  } catch {
    return [];
  }
}

export async function searchWebPdfFiles(query, { maxResults = 6, searxngBaseUrl = process.env.SEARXNG_BASE_URL || 'http://127.0.0.1:8091', allowOpenSerp = true } = {}) {
  const cleanQ = rewriteSearchQueryForWeb(query)
    .replace(/\bfiletype:pdf\b/gi, ' ')
    .replace(/(?:ملفات?|ملف|وثائق?|وثيقة|صيغة|بصيغة|تحميل|تنزيل|\bpdf\b)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim() || String(query || '').trim();

  const tasks = [];

  // 1. OpenSERP Google --file pdf (Windows dev fallback when available)
  const openserpBin = path.join(AGENT_PROJECT_ROOT, 'tools', 'openserp', 'openserp.exe');
  if (allowOpenSerp && process.platform === 'win32' && fs.existsSync(openserpBin)) {
    tasks.push((async () => {
      try {
        const { stdout } = await execFileAsync(openserpBin, [
          'search', 'google', cleanQ, '--file', 'pdf', '--limit', String(maxResults),
          '--format', 'json', '--search-timeout', '14', '--quiet'
        ], { cwd: AGENT_PROJECT_ROOT, timeout: 17_000, maxBuffer: 2_000_000, windowsHide: true });
        const parsed = JSON.parse(String(stdout || '{}'));
        return (parsed?.results || []).map(item => {
          const cleanUrl = cleanGoogleRedirectUrl(item?.url || '');
          const title = stripTagsClean(item?.title || 'ملف PDF').slice(0, 180);
          const content = stripTagsClean(item?.snippet || item?.content || '').slice(0, 600);
          return cleanUrl ? { url: cleanUrl, title, content, provider: 'Google PDF' } : null;
        }).filter(Boolean);
      } catch {
        return [];
      }
    })());
  }

  // 2. SearXNG filetype:pdf WITHOUT hardcoded failing engines on first pass; retry engines=yahoo if default engines are rate-limited/empty
  const runSearxPdf = async (qStr, label = 'SearXNG') => {
    if (!searxngBaseUrl) return [];
    const fetchSearx = async (qText, engines = '') => {
      const endpoint = new URL('/search', searxngBaseUrl);
      endpoint.searchParams.set('q', qText);
      endpoint.searchParams.set('format', 'json');
      if (engines) endpoint.searchParams.set('engines', engines);
      const res = await fetch(endpoint, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(7000) });
      if (!res.ok) return [];
      const data = await res.json().catch(() => ({}));
      return (data?.results || []).map(item => {
        const cleanUrl = cleanGoogleRedirectUrl(item?.url || '');
        const title = stripTagsClean(item?.title || 'ملف PDF').slice(0, 180);
        const content = stripTagsClean(item?.content || '').slice(0, 600);
        return cleanUrl ? { url: cleanUrl, title, content, provider: `${label} (${item?.engine || engines || 'web'})` } : null;
      }).filter(Boolean);
    };
    try {
      let rows = await fetchSearx(qStr);
      if (!rows.length) {
        const yahooQ = qStr.replace(/\s+filetype:pdf\b/gi, ' pdf').trim();
        rows = await fetchSearx(yahooQ, 'yahoo');
      }
      return rows;
    } catch {
      return [];
    }
  };
  const runJinaDdgPdf = async (qStr) => {
    try {
      const ddgUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(qStr)}`;
      const res = await fetch(`https://r.jina.ai/${ddgUrl}`, {
        headers: { Accept: 'text/plain, text/markdown', 'User-Agent': BROWSER_UA },
        signal: AbortSignal.timeout(8000)
      });
      if (!res.ok) return [];
      const md = await res.text();
      if (!md || /Just a moment|CAPTCHA/i.test(md)) return [];
      const rows = [];
      for (const block of md.split(/\n(?=##\s+\[)/)) {
        const head = block.match(/^##\s+\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/m);
        if (!head) continue;
        const cleanUrl = cleanGoogleRedirectUrl(head[2].replace(/&amp;/g, '&'));
        if (!cleanUrl || /duckduckgo\.com/i.test(cleanUrl)) continue;
        const title = stripTagsClean(head[1]).slice(0, 180);
        const content = stripTagsClean(block.split(/\r?\n/).slice(1).join(' ')).slice(0, 500);
        rows.push({ url: cleanUrl, title, content, provider: 'DuckDuckGo Reader PDF' });
      }
      return rows;
    } catch {
      return [];
    }
  };
  tasks.push(runSearxPdf(`${cleanQ} filetype:pdf`, 'SearXNG PDF'));
  tasks.push(runSearxPdf(`${cleanQ} pdf`, 'SearXNG Web'));
  tasks.push(runJinaDdgPdf(`${cleanQ} filetype:pdf`));

  const batches = await Promise.all(tasks);
  const flat = batches.flat();
  const seen = new Set();
  const directPdfs = [];
  const docPages = [];

  for (const item of flat) {
    const key = item.url.replace(/\/$/, '');
    if (seen.has(key)) continue;
    seen.add(key);
    let host = 'وثيقة';
    try { host = new URL(item.url).hostname.replace(/^www\./, ''); } catch { continue; }
    const isOfficeDoc = /\.(?:docx?|xlsx?|pptx?)(?:[?#]|$)/i.test(item.url);
    if (!isOfficeDoc && (/\.pdf(?:[?#]|$)|[?&](?:__blob|download)=/i.test(item.url) || /\/(?:article|book)\/download\//i.test(item.url))) {
      directPdfs.push({
        url: item.url,
        title: item.title || `ملف PDF (${host})`,
        sourceType: `ملف PDF (${item.provider} · ${host})`,
        content: `${item.title}\n${item.content || ''}\nرابط تنزيل PDF المباشر: ${item.url}`.trim(),
        media: [{ kind: 'ملف PDF', url: item.url, title: item.title || `ملف PDF (${host})`, download: true }]
      });
    } else if (!/scribd\.com|pinterest\./i.test(host)) {
      docPages.push({ ...item, host });
    }
  }

  // Extract embedded PDF links from top 3 document pages when direct .pdf links are scarce
  if (directPdfs.length < 3 && docPages.length) {
    const inspected = await Promise.all(docPages.slice(0, 3).map(p => fetchAndBrowseUrl(p.url, { timeoutMs: 7000, useBrowserFallback: false }).catch(() => null)));
    for (const page of inspected) {
      if (!page?.ok) continue;
      const pagePdfs = (page.media || []).filter(m => m?.kind === 'ملف PDF' && m?.url);
      for (const pdfMedia of pagePdfs) {
        if (seen.has(pdfMedia.url)) continue;
        seen.add(pdfMedia.url);
        let pHost = 'PDF';
        try { pHost = new URL(pdfMedia.url).hostname.replace(/^www\./, ''); } catch {}
        directPdfs.push({
          url: pdfMedia.url,
          title: pdfMedia.title || page.title || 'ملف PDF مستخرج',
          sourceType: `ملف PDF مستخرج (${pHost})`,
          content: `ملف PDF مستخرج من ${page.title}: ${pdfMedia.url}`,
          media: [{ kind: 'ملف PDF', url: pdfMedia.url, title: pdfMedia.title || page.title, download: true }]
        });
      }
    }
  }

  // Live-verify top candidate PDFs when possible so broken/blocked links don't reach the user
  const checkedPdfs = await Promise.all(directPdfs.slice(0, Math.max(maxResults + 2, 6)).map(async entry => {
    const probe = await verifyReachableAssetUrl(entry.url, 'pdf', 3000);
    if (probe.ok) return entry;
    return /\.pdf(?:[?#]|$)/i.test(entry.url) && probe.status !== 404 ? entry : null;
  }));
  const cleanVerified = checkedPdfs.filter(Boolean);
  return (cleanVerified.length ? cleanVerified : directPdfs).slice(0, maxResults);
}
