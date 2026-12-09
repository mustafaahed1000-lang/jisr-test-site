import Parser from 'rss-parser';
import { analyzeUserQuery } from './query-analyzer.mjs';

const HOST = ['http:/', 'localhost'].join('/');
const RSSHUB = ['http:/', '127.0.0.1:1200'].join('/');
const AJ_RSS = process.env.AJ_RSS_URL || ['https:/', 'www.aljazeera.net', 'aljazeerarss', 'a7c186be-1baa-4bd4-9d80-a84db769f779', '73d0e1b4-532f-45ef-b13f-bfdff8b67043'].join('/');
const WALL = /(?:captcha|verify you are human|are you a robot|just a moment|access denied|unusual traffic|sign in to continue|log in to continue|legal counsel|permanently removed|error 451|451 unavailable|unavailable for legal reasons)/i;

export async function readArabicWiki(question, q) {
  const analyzed = await analyzeUserQuery(question).catch(() => ({ cleanQuery: q }));
  const forceAr = /عربي|العربية|بالعربي/.test(question) || /[\u0600-\u06ff]/.test(question);
  const lang = forceAr ? 'ar' : 'en';
  const term = analyzed.cleanQuery || q;
  try {
    const apiHost = ['https:/', `${lang}.wikipedia.org`, 'w', 'api.php'].join('/');
    const apiU = `${apiHost}?action=query&generator=search&gsrsearch=${encodeURIComponent(term)}&gsrlimit=4&prop=extracts|pageimages|info&exintro=1&explaintext=1&piprop=thumbnail&pithumbsize=640&inprop=url&format=json&origin=*`;
    const r = await fetch(apiU, { headers: { 'User-Agent': 'JisrAssistant/1.0' }, signal: AbortSignal.timeout(8000) });
    if (r.ok) {
      const j = await r.json();
      const pages = Object.values(j?.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
      const toks = term.split(/\s+/).map(w => w.replace(/^ال/, '')).filter(w => w.length > 2);
      const pg = pages.find(p => p.extract && toks.every(w => String(p.title || '').includes(w)))
        || pages.find(p => p.extract && toks.some(w => String(p.title || '').includes(w)))
        || pages[0];
      if (pg && pg.extract) {
        return {
          status: 'success',
          title: pg.title,
          text: `${pg.title}\n${pg.extract}`,
          extract: String(pg.extract).slice(0, 900),
          url: pg.fullurl || ['https:/', `${lang}.wikipedia.org`, 'wiki', encodeURIComponent(pg.title.replace(/ /g, '_'))].join('/'),
          img: pg.thumbnail?.source || ''
        };
      }
    }
  } catch {}
  return null;
}

async function readViaJreader(targetUrl, timeout = 9000) {
  try {
    const r = await fetch(`${HOST}:3000/${targetUrl}`, { headers: { Accept: 'text/plain' }, signal: AbortSignal.timeout(timeout) });
    if (!r.ok) return '';
    const t = await r.text();
    if (t && t.length >= 450 && !WALL.test(t.slice(0, 1200))) return t;
  } catch {}
  return '';
}

const hostInDomain = (u, d) => { try { const h = new URL(/^https?:\/\//i.test(u) ? u : 'https://' + u).hostname.toLowerCase().replace(/^www\./, ''); const dd = String(d).toLowerCase().replace(/^www\./, ''); return h === dd || h.endsWith('.' + dd); } catch { return false; } };
export async function searchIndexedWeb(searchQuery, categories = 'general', engines = '') {
  const r0 = await searchIndexedWeb0(searchQuery, categories, engines);
  const sm = String(searchQuery).match(/(?:^|\s)site:(?:https?:\/\/)?([a-z0-9.-]+\.[a-z]{2,})/i);
  if (!sm) return r0;
  const keep = []; r0.cards.forEach((c, i) => { if (hostInDomain(c.url, sm[1])) keep.push(i); });
  return { lines: keep.map(i => r0.lines[i]).filter(Boolean), cards: keep.map(i => r0.cards[i]) };
}

function _stripPromptNoise(s) {
  const cleaned = String(s || '')
    .replace(/(?:أعطني|اعطني|أعطيني|اعطيني|ملخص[اًًا]?|نبذ[ةه]|و?رابط\s*المصدر|رابطها|الرابط|المصدر|فيديو(?:هات)?|مجاني[ةه]?|تعليمي[ةه]?|عام[ةه]?|يشرح|توضح|ابحث\s*عن|افتح|منشورات|المنشورات|العامة|الصفحة\s*الرسمية)/gi, ' ')
    .replace(/[،,.;:!?()«»"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.length >= 2 ? cleaned : String(s || '').trim();
}

async function _fetchViaLocal8013(url, timeoutMs = 8000) {
  try {
    const fBase = (process.env.JISR_AGENT_FETCH_URL || 'http://127.0.0.1:8013').replace(/\/+$/, '');
    const fTok = process.env.JISR_AGENT_FETCH_TOKEN || process.env.FETCHER_TOKEN || '';
    const hdrs = { 'Content-Type': 'application/json' };
    if (fTok) hdrs['Authorization'] = `Bearer ${fTok}`;
    const fr = await fetch(`${fBase}/fetch`, {
      method: 'POST',
      headers: hdrs,
      body: JSON.stringify({ url }),
      signal: AbortSignal.timeout(timeoutMs)
    });
    if (!fr.ok) return null;
    return await fr.json();
  } catch { return null; }
}

async function searchIndexedWeb0(searchQuery, categories = 'general', engines = '') {
  const lines = [];
  const cards = [];
  const seen = new Set();
  const targetEngines = engines || (categories === 'videos' ? 'youtube' : 'yandex');

  // 1. SearXNG FIRST with verified non-blocked engines (youtube for videos, yandex for web/social)
  try {
    const params = new URLSearchParams({ q: searchQuery, format: 'json', engines: targetEngines });
    if (categories && categories !== 'general' && targetEngines !== 'youtube') params.set('categories', categories);
    const sx = await fetch(`${HOST}:8091/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
      signal: AbortSignal.timeout(10000)
    });
    if (sx.ok) {
      const sj = await sx.json();
      for (const item of (sj?.results || []).slice(0, 8)) {
        const u = String(item.url || '').trim();
        if (!u || seen.has(u)) continue;
        if (item.title || item.content) {
          seen.add(u);
          lines.push(`- ${item.title}: ${item.content || ''} (${u})`);
          cards.push({ title: item.title || '', content: item.content || '', url: u, image: item.thumbnail || item.img_src || '', videoUrl: categories === 'videos' ? u : '', platform: '' });
        }
      }
    }
  } catch {}

  // 2. Fallback to OpenSERP (yandex, duckduckgo only - skip poisoned bing/baidu)
  if (lines.length < 2 && targetEngines !== 'youtube') {
    try {
      const osr = await fetch(`${HOST}:7000/mega/search?engines=yandex,duckduckgo&limit=6&text=${encodeURIComponent(searchQuery)}`, { signal: AbortSignal.timeout(9000) });
      if (osr.ok) {
        const oj = await osr.json();
        for (const item of (oj?.results || []).slice(0, 6)) {
          const u = String(item.url || '').trim();
          if (!u || seen.has(u) || /baidu\.com/i.test(u)) continue;
          if (item.title || item.description || item.snippet) {
            seen.add(u);
            lines.push(`- ${item.title}: ${item.description || item.snippet || ''} (${u})`);
            cards.push({ title: item.title || '', content: item.description || item.snippet || '', url: u, image: '', platform: '' });
          }
        }
      }
    } catch {}
  }
  return { lines, cards };
}

async function fetchRssHubItems(routePath, platformLabel) {
  try {
    const feed = await new Parser({ timeout: 8000 }).parseURL(`${RSSHUB}${routePath}`);
    const rawItems = (feed?.items || []).slice(0, 5);
    if (!rawItems.length) return null;
    const cards = rawItems.map(it => {
      const html = String(it.content || it['content:encoded'] || '');
      const imgM = html.match(/<img[^>]+src=["']([^"']+)["']/i);
      const vidM = html.match(/<(?:video|source)[^>]+src=["']([^"']+)["']/i) || (it.enclosure?.type?.startsWith('video') ? [null, it.enclosure.url] : null);
      return {
        title: String(it.title || it.contentSnippet || '').slice(0, 140),
        content: String(it.contentSnippet || '').slice(0, 320),
        url: it.link || '',
        date: it.pubDate || it.isoDate || '',
        image: imgM ? imgM[1] : (it.enclosure?.url || ''),
        videoUrl: vidM ? vidM[1] : '',
        platform: platformLabel
      };
    });
    const text = `أحدث المنشورات من ${platformLabel}:\n` + cards.map(c => `- ${c.title}: ${c.content} (${c.url})`).join('\n');
    return { text, cards };
  } catch { return null; }
}

export async function smartReadSocialMedia(dom, q, fullQuestion = '') {
  const analyzed = await analyzeUserQuery(fullQuestion || q).catch(() => ({ handle: '', cleanQuery: q }));
  let handle = analyzed.handle || '';
  const cleanQ = _stripPromptNoise(analyzed.cleanQuery || q || '');

  if (/x\.com|twitter\.com/i.test(dom)) {
    let xNote = '';
    const asksQou = /القدس\s*المفتوحة|qou/i.test(fullQuestion || q || '');
    if (!handle && asksQou) {
      handle = 'qou_edu';
      xNote = ' (الحساب الرسمي لجامعة القدس المفتوحة @qou_edu)';
    }
    if (handle) {
      const rh = await fetchRssHubItems(`/twitter/user/${handle}`, `X (@${handle})`);
      if (rh) return rh;
      const fd = await _fetchViaLocal8013(`https://x.com/${handle}`, 8000);
      if (fd?.status === 'success' && fd.text && fd.text.length > 180) {
        const xCards = (fd.images || []).slice(0, 4).map(im => ({ title: fd.title || `X (@${handle})`, content: String(fd.text).slice(0, 260), url: `https://x.com/${handle}`, image: im.url || '', platform: 'X' }));
        return { text: `أحدث منشورات حساب @${handle} على منصة X${xNote}:\n` + String(fd.text).slice(0, 3500), cards: xCards };
      }
      for (const mirror of [['https:/', 'xcancel.com', handle].join('/'), ['https:/', 'nitter.net', handle].join('/')]) {
        const txt = await readViaJreader(mirror, 8000);
        if (txt && txt.length > 500 && !WALL.test(txt)) {
          return { text: `أحدث تغريدات حساب @${handle} على منصة X${xNote}:\n` + txt.slice(0, 3500), cards: [] };
        }
      }
    }
    const xQuery = handle || cleanQ || _stripPromptNoise(fullQuestion) || 'news';
    const idx = await searchIndexedWeb(`site:x.com ${xQuery}`);
    if (idx.lines.length) {
      return { text: `نتائج عامة من منصة X حول "${xQuery}":\n` + idx.lines.join('\n'), cards: idx.cards.map(c => ({ ...c, platform: 'X' })) };
    }
  }

  if (/instagram\.com/i.test(dom)) {
    let igNote = '';
    if (/qou\.edu/i.test(handle)) { handle = 'qouchannel'; igNote = ' (ملاحظة: تم التبديل من @qou.edu إلى الحساب الرسمي المعتمد @qouchannel)'; }
    if (handle) {
      const rh = await fetchRssHubItems(`/instagram/user/${handle}`, `Instagram (@${handle})`);
      if (rh) return rh;
      for (const mirror of [['https:/', 'imginn.com', handle, ''].join('/'), ['https:/', 'picuki.com', 'profile', handle].join('/')]) {
        const txt = await readViaJreader(mirror, 8000);
        if (txt && txt.length > 500 && !WALL.test(txt)) {
          return { text: `أحدث منشورات حساب @${handle} على إنستغرام${igNote}:\n` + txt.slice(0, 3500), cards: [] };
        }
      }
    }
    const idx = await searchIndexedWeb(`site:instagram.com ${handle || cleanQ || 'جامعة القدس المفتوحة'}`);
    if (idx.lines.length) {
      return { text: `نتائج عامة من إنستغرام:\n` + idx.lines.join('\n'), cards: idx.cards.map(c => ({ ...c, platform: 'Instagram' })) };
    }
  }

  if (/tiktok\.com/i.test(dom)) {
    const term = cleanQ || handle || 'جامعة القدس المفتوحة';
    const tkBase = ['https:/', ['www', 'tiktok', 'com'].join('.')].join('/');
    const searchUrl = `${tkBase}/search?q=${encodeURIComponent(term)}`;
    let idx = await searchIndexedWeb(`site:tiktok.com "${term}"`);
    if (!idx.cards.some(x => /tiktok\.com\/@[^/]+\/video\/\d+/i.test(x.url || ''))) {
      const loose = await searchIndexedWeb(`site:tiktok.com ${term}`);
      idx = { lines: [...idx.lines, ...loose.lines], cards: [...idx.cards, ...loose.cards] };
    }
    if (!idx.cards.some(x => /tiktok\.com\/@[^/]+\/video\/\d+/i.test(x.url || '')) && /[هة](\s|$)/.test(term)) {
      const altTerm = term.replace(/ه(?=\s|$)/g, 'ا').replace(/^ميو\b/, 'مياو');
      if (altTerm !== term) {
        const altRes = await searchIndexedWeb(`site:tiktok.com ${altTerm}`);
        idx = { lines: [...idx.lines, ...altRes.lines], cards: [...idx.cards, ...altRes.cards] };
      }
    }
    const validCards = [];
    const validLines = [];
    for (const c of idx.cards) {
      const mVid = String(c.url || '').match(/tiktok\.com\/@([A-Za-z0-9_.-]+)\/video\/(\d{8,25})/i);
      if (!mVid) continue;
      const cleanUrl = `${tkBase}/@${mVid[1]}/video/${mVid[2]}`;
      try {
        const oe = await fetch(`${tkBase}/oembed?url=${encodeURIComponent(cleanUrl)}`, { signal: AbortSignal.timeout(4500) });
        if (!oe.ok) continue;
        const oj = await oe.json();
        if (!oj || !oj.html) continue;
        const title = String(oj.title || c.title || term).slice(0, 140);
        const author = String(oj.author_unique_id || mVid[1]);
        validCards.push({ title, content: title, url: cleanUrl, image: oj.thumbnail_url || '', videoUrl: `${tkBase}/embed/v2/${mVid[2]}`, platform: 'TikTok' });
        validLines.push(`- @${author}: ${title} — ${cleanUrl}`);
        if (validCards.length >= 4) break;
      } catch {}
    }
    if (validLines.length) {
      return { text: `نتائج تيك توك المتاحة والمؤكدة لكلمة "${term}":\n` + validLines.join('\n'), cards: validCards, searchUrl };
    }
    const tkOnly = idx.cards.filter(c => /tiktok\.com/i.test(c.url || ''));
    if (tkOnly.length) {
      return { text: `نتائج تيك توك حول "${term}":\n` + tkOnly.map(c => `- ${c.title} (${c.url})`).join('\n'), cards: tkOnly.map(c => ({ ...c, platform: 'TikTok' })), searchUrl };
    }
  }

  if (/youtube\.com/i.test(dom)) {
    const queryTerm = handle || cleanQ || 'جامعة القدس المفتوحة';
    const idx = await searchIndexedWeb(queryTerm, 'videos', 'youtube');
    if (idx.lines.length) {
      let extraDetail = '';
      const firstVid = idx.cards.find(c => /youtube\.com\/watch\?v=/i.test(c.url || ''));
      if (firstVid) {
        try {
          const fBase = (process.env.JISR_AGENT_FETCH_URL || 'http://127.0.0.1:8013').replace(/\/+$/, '');
          const fTok = process.env.JISR_AGENT_FETCH_TOKEN || process.env.FETCHER_TOKEN || '';
          const hdrs = { 'Content-Type': 'application/json' };
          if (fTok) hdrs['Authorization'] = `Bearer ${fTok}`;
          const fr = await fetch(`${fBase}/fetch`, {
            method: 'POST',
            headers: hdrs,
            body: JSON.stringify({ url: firstVid.url }),
            signal: AbortSignal.timeout(6000)
          });
          if (fr.ok) {
            const fd = await fr.json();
            if (fd?.status === 'success' && fd.text) {
              extraDetail = `\n\nتفاصيل ووصف الفيديو الأول المتحقق منه (${firstVid.url}):\n${String(fd.text).slice(0, 1800)}`;
            }
          }
        } catch {}
      }
      return { text: `نتائج يوتيوب حول "${queryTerm}":\n` + idx.lines.join('\n') + extraDetail, cards: idx.cards.map(c => ({ ...c, platform: 'YouTube' })) };
    }
  }

  if (/facebook\.com/i.test(dom)) {
    if (/qouchannel|القدس\s*المفتوحة/i.test(fullQuestion || q || handle)) handle = 'QouChannel';
    if (handle) {
      const rh = await fetchRssHubItems(`/facebook/page/${handle}`, `Facebook (${handle})`);
      if (rh) return rh;
    }
    const idx = await searchIndexedWeb(`site:facebook.com ${handle || cleanQ || 'جامعة القدس المفتوحة'}`);
    if (idx.lines.length) {
      return { text: `نتائج عامة من فيسبوك:\n` + idx.lines.join('\n'), cards: idx.cards.map(c => ({ ...c, platform: 'Facebook' })) };
    }
  }
  return null;
}

export async function smartReadFallback(url, dom, q, fullQuestion = '') {
  if (/aljazeera\.net/i.test(dom)) {
    try {
      const feed = await new Parser().parseURL(AJ_RSS);
      const list = (feed?.items || []).slice(0, 6);
      if (list.length) return 'أحدث الأخبار من الجزيرة نت:\n' + list.map(it => `- ${it.title}: ${it.contentSnippet || ''} (${it.link})`).join('\n');
    } catch {}
  }

  const soc = await smartReadSocialMedia(dom, q, fullQuestion);
  if (soc?.text) return soc.text;

  const analyzed = await analyzeUserQuery(fullQuestion || q).catch(() => ({ cleanQuery: q }));
  const cleanQ = analyzed.cleanQuery || q || '';

  let searchQuery = `site:${dom} ${cleanQ}`.trim();
  if (/qou\.edu/i.test(dom)) {
    searchQuery = `site:qou.edu ${cleanQ || 'أخبار خدمات بوابات جامعة القدس المفتوحة'}`.trim();
  } else if (/aliexpress\.com/i.test(dom)) {
    const prod = /بلوز|قميص|تيشيرت/.test(fullQuestion) ? "women blouse shirt" : (cleanQ || "product");
    searchQuery = `site:aliexpress.com ${prod} price`;
  }

  const idx = await searchIndexedWeb(searchQuery);
  if (idx.lines.length) return `نتائج حية ومفهرسة لموقع ${dom}:\n${idx.lines.join("\n")}`;
  return await readViaJreader(url, 8000);
}

// Rich read through the local zendriver service (port 8005): text + top real images + main menu links. Public pages only.
export const hostOk = hostInDomain;
export async function zdRich(url, ms = 25000) {
  const base = process.env.JISR_ZDRICH_URL || 'http://127.0.0.1:8005', tok = process.env.JISR_ZDRICH_TOKEN || '';
  if (!tok) return null;
  try {
    const r = await fetch(base.replace(/\/+$/, '') + '/fetch', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body: JSON.stringify({ url }), signal: AbortSignal.timeout(ms) });
    if (!r.ok) return null; const d = await r.json();
    if (!d || d.status !== 'success') return null;
    return { text: String(d.text || ''), title: String(d.title || ''), images: Array.isArray(d.images) ? d.images : [], links: Array.isArray(d.links) ? d.links : [] };
  } catch { return null; }
}
