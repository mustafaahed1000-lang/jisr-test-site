import fs from 'node:fs';
const QOU_DISK_CACHE = process.env.QOU_DISK_CACHE || '/home/ubuntu/jisr-cbdev/data/qou-page-cache.json';
const QOU_STALE_MAX_MS = 7 * 24 * 3600 * 1000;
let diskMem = null;
function diskLoad() { if (!diskMem) { try { diskMem = JSON.parse(fs.readFileSync(QOU_DISK_CACHE, 'utf8')); } catch { diskMem = {}; } } return diskMem; }
function diskPut(url, value) { try { const m = diskLoad(); m[url] = { fetchedAt: new Date().toISOString(), value: { text: value.text, isMarkdown: value.isMarkdown, via: value.via }, etag: value.etag || null, lastModified: value.lastModified || null }; fs.writeFileSync(QOU_DISK_CACHE, JSON.stringify(m)); } catch {} }
function diskGet(url) { const e = diskLoad()[url]; return e && Date.now() - Date.parse(e.fetchedAt) < QOU_STALE_MAX_MS ? e : null; }
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../..');
const CACHE_TTL_MS = 2 * 60 * 60 * 1000;
const pageCache = new Map();
let cachedBranchesSnapshot = null;
let cachedCalendarSnapshot = null;

export function readOfficialBranchesData(filePath = path.join(REPO_ROOT, 'data', 'branches.json')) {
  if (filePath === path.join(REPO_ROOT, 'data', 'branches.json') && cachedBranchesSnapshot) {
    return cachedBranchesSnapshot;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (parsed && Array.isArray(parsed.branches)) {
      if (filePath === path.join(REPO_ROOT, 'data', 'branches.json')) cachedBranchesSnapshot = parsed;
      return parsed;
    }
  } catch {}
  return null;
}

export function readOfficialCalendarData(filePath = path.join(REPO_ROOT, 'data', 'academic_calendar.json')) {
  if (filePath === path.join(REPO_ROOT, 'data', 'academic_calendar.json') && cachedCalendarSnapshot) {
    return cachedCalendarSnapshot;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (parsed && typeof parsed.calendarText === 'string') {
      if (filePath === path.join(REPO_ROOT, 'data', 'academic_calendar.json')) cachedCalendarSnapshot = parsed;
      return parsed;
    }
  } catch {}
  return null;
}

export function normalizeArabicQou(value) {
  return String(value || '')
    .normalize('NFKC')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export function decodeCloudflareEmails(text) {
  const input = String(text || '');
  return input.replace(/\[\[email[^\]]*\]\]\(https?:\/\/[^)]*\/cdn-cgi\/l\/email-protection#([0-9a-fA-F]{4,})\)|\/cdn-cgi\/l\/email-protection#([0-9a-fA-F]{4,})/gi, (full, hexA, hexB) => {
    const hex = (hexA || hexB || '').trim();
    if (hex.length < 4 || hex.length % 2 !== 0) return full;
    const key = parseInt(hex.slice(0, 2), 16);
    if (!Number.isFinite(key)) return full;
    let out = '';
    for (let i = 2; i < hex.length; i += 2) {
      const byte = parseInt(hex.slice(i, i + 2), 16);
      if (!Number.isFinite(byte)) return full;
      out += String.fromCharCode(byte ^ key);
    }
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out) ? out : full;
  });
}

// JISR_CB_FIX43: concurrent requests for the same page share one fetch (less load on the reader), and the reader gets one retry after a short pause.

// JISR_CB_FIX70: honest identification, polite per-host spacing, Retry-After backoff, conditional revalidation, per-host health.
const HONEST_UA = 'JisrBot/1.0 (+https://xn--rgbkf.store/; graduation-project research, non-commercial; honours robots.txt)';
const HOST_SPACING_MS = 150;
const hostGate = new Map();
const sleepMs = ms => new Promise(r => setTimeout(r, ms));
const HEALTH_FILE = process.env.QOU_HEALTH_FILE || '/home/ubuntu/jisr-cbdev/data/qou-health.json';
const healthMap = new Map();
function recordHealth(url, ok, detail) {
  try {
    const host = new URL(url).hostname; const h = healthMap.get(host) || { ok: 0, fail: 0, lastOk: null, lastFail: null, lastDetail: null };
    if (ok) { h.ok += 1; h.lastOk = new Date().toISOString(); } else { h.fail += 1; h.lastFail = new Date().toISOString(); }
    h.lastDetail = detail; healthMap.set(host, h);
    fs.writeFileSync(HEALTH_FILE, JSON.stringify(Object.fromEntries(healthMap)));
  } catch {}
}
export function getQouHealth() { return Object.fromEntries(healthMap); }
async function politeFetch(url, makeInit, retries = 1) {
  const host = new URL(url).hostname; const prev = hostGate.get(host) || Promise.resolve(); let release; const gate = new Promise(r => { release = r; });
  hostGate.set(host, prev.then(() => gate)); await prev;
  try {
    for (let a = 0; ; a++) {
      const res = await fetch(url, makeInit());
      if ((res.status === 429 || res.status === 503) && a < retries) { const ra = Number(res.headers.get('retry-after')); await sleepMs(Math.min(Number.isFinite(ra) && ra > 0 ? ra * 1000 : 1500 * (2 ** a) + Math.floor(Math.random() * 500), 5000)); continue; }
      return res;
    }
  } finally { setTimeout(release, HOST_SPACING_MS); }
}
// Archive copies are only for slow-changing descriptive pages, never fees, dates, calendar, exams, news or other current facts.
const ARCHIVE_OK_RE = /^https:\/\/www\.qou\.edu\/ar\/(?:faculties\/[a-z]+\/(?:index|aboutCol\/[A-Za-z]+)\.jsp|aboutQOU\/[A-Za-z0-9_\-]+\.jsp)$/;
async function archiveCopy(url) {
  if (!ARCHIVE_OK_RE.test(url) || process.env.JISR_NO_ARCHIVE === '1') return null;
  try {
    const av = await fetch(`https://archive.org/wayback/available?url=${encodeURIComponent(url.replace(/^https?:\/\//, ''))}`, { headers: { 'user-agent': HONEST_UA }, signal: AbortSignal.timeout(6000) });
    const j = await av.json(); const snap = j?.archived_snapshots?.closest; if (!snap?.available || !snap.timestamp) return null;
    const raw = await fetch(`https://web.archive.org/web/${snap.timestamp}id_/${url}`, { headers: { 'user-agent': HONEST_UA }, signal: AbortSignal.timeout(8000) });
    if (!raw.ok) return null; const text = await raw.text(); if (!text || text.length < 200 || /Just a moment/i.test(text)) return null;
    const d = `${snap.timestamp.slice(0, 4)}-${snap.timestamp.slice(4, 6)}-${snap.timestamp.slice(6, 8)}`;
    return { text: `[نسخة أرشيفية من الصفحة الرسمية بتاريخ ${d} (Internet Archive)؛ لم يُتحقق من الصفحة الحالية وقد تكون تغيّرت]\n` + decodeCloudflareEmails(text), isMarkdown: false, via: 'wayback', stale: true, archived: true, fetchedAt: `${d}T00:00:00.000Z` };
  } catch { return null; }
}
const qouInflight = new Map();
export function fetchQouPageText(url, opts = {}) {
  const cached = pageCache.get(url);
  if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.value);
  if (qouInflight.has(url)) return qouInflight.get(url);
  const pr = fetchQouPageTextUncached(url, opts).then(async v => {
    if (v) { diskPut(url, v); return v; }
    // JISR_CB_FIX70: last-good copy for any page (max 7 days), always labelled with the time it was last verified; then, only for descriptive pages, a dated archive copy.
    const st = diskGet(url);
    if (st) {
      const when = new Date(st.fetchedAt).toLocaleString('ar-EG', { timeZone: 'Asia/Jerusalem', dateStyle: 'medium', timeStyle: 'short' });
      return { ...st.value, text: `[تعذّر تحديث الصفحة الآن؛ هذه آخر نسخة تم التحقق منها بتاريخ ${when}، وقد لا تكون محدّثة]\n` + st.value.text, via: `${st.value.via}-cached`, stale: true, fetchedAt: st.fetchedAt };
    }
    return await archiveCopy(url);
  }).finally(() => qouInflight.delete(url));
  qouInflight.set(url, pr);
  return pr;
}
async function fetchQouPageTextUncached(url, { timeoutMs = 8000, diagnostics = [], addDiagnostic = null } = {}) {
  const cached = pageCache.get(url);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  if (process.env.JISR_TEST_QOU_BLOCK && new RegExp(process.env.JISR_TEST_QOU_BLOCK).test(url)) { recordHealth(url, false, 'injected-block'); return null; } // dev-only failure injection for tests (unset in normal runs)
  const browserHeaders = {
    accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'accept-language': 'ar,en-US;q=0.9,en;q=0.8',
    'user-agent': HONEST_UA
  };
  const prior = diskGet(url);
  const condHeaders = { ...browserHeaders };
  if (prior?.etag) condHeaders['if-none-match'] = prior.etag;
  else if (prior?.lastModified) condHeaders['if-modified-since'] = prior.lastModified;

  try {
    const directRes = await politeFetch(url, () => ({ headers: condHeaders, signal: AbortSignal.timeout(Math.min(timeoutMs, 3500)) }));
    if (directRes.status === 304 && prior) {
      const value = { ...prior.value, via: 'direct-304', etag: prior.etag, lastModified: prior.lastModified };
      pageCache.set(url, { value, expiresAt: Date.now() + CACHE_TTL_MS });
      recordHealth(url, true, 'direct-304');
      return value;
    }
    if (directRes.ok) {
      const text = await directRes.text();
      if (text && !/Just a moment|challenges\.cloudflare\.com/i.test(text)) {
        const value = { text: decodeCloudflareEmails(text), isMarkdown: false, via: 'direct', etag: directRes.headers.get('etag'), lastModified: directRes.headers.get('last-modified') };
        pageCache.set(url, { value, expiresAt: Date.now() + CACHE_TTL_MS });
        recordHealth(url, true, 'direct-200');
        return value;
      }
      recordHealth(url, false, 'challenge-page');
      addDiagnostic?.(diagnostics, 'QOU_ACCESS_CHALLENGE', 'الموقع الرسمي — qou.edu', 'أعاد الموقع صفحة تحقق؛ تم التبديل إلى القارئ الآمن Jina Reader.');
    } else {
      recordHealth(url, false, `http-${directRes.status}`);
      addDiagnostic?.(diagnostics, 'QOU_HTTP_ERROR', 'الموقع الرسمي — qou.edu', `تعذر فتح الصفحة مباشرة (HTTP ${directRes.status}).`);
    }
  } catch (error) {
    const isTimeout = error?.name === 'TimeoutError' || error?.name === 'AbortError';
    recordHealth(url, false, isTimeout ? 'timeout' : 'network-error');
    addDiagnostic?.(diagnostics, isTimeout ? 'QOU_DIRECT_TIMEOUT' : 'QOU_DIRECT_NETWORK_ERROR', 'الموقع الرسمي — qou.edu', isTimeout ? 'انتهت مهلة الاتصال المباشر بالموقع الرسمي.' : 'تعذّر الاتصال المباشر بالموقع الرسمي.');
  }

  // Anonymous r.jina.ai first so an exhausted JINA_API_KEY (402) does not block free reader access
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) await new Promise(r => setTimeout(r, 1200 + Math.floor(Math.random() * 800)));
  try {
    const readerRes = await fetch(`https://r.jina.ai/${url}`, {
      headers: {
        Accept: 'text/plain, text/markdown',
        'User-Agent': browserHeaders['user-agent']
      },
      signal: AbortSignal.timeout(Math.max(5000, Math.min(timeoutMs, 10_000)))
    });
    if (readerRes.ok) {
      const md = await readerRes.text();
      if (md && !/Just a moment\.\.\.|Target URL returned error 404/i.test(md) && md.length > 140) {
        const value = { text: decodeCloudflareEmails(md), isMarkdown: true, via: 'jina-reader' };
        recordHealth(url, true, 'jina-reader');
        pageCache.set(url, { value, expiresAt: Date.now() + CACHE_TTL_MS });
        return value;
      }
    }
  } catch {}
  }
  return null;
}

export function stripQouReaderChrome(rawText, { isMarkdown = true } = {}) {
  let raw = String(rawText || '');
  if (!isMarkdown) {
    const main = raw.match(/<(main|article)\b[^>]*>[\s\S]*?<\/\1>/i)?.[0];
    if (main) raw = main;
    return raw
      .replace(/<(?:script|style|noscript|nav|header|footer|aside)\b[^>]*>[\s\S]*?<\/(?:script|style|noscript|nav|header|footer|aside)>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  const bodyMarker = raw.search(/^Markdown Content:/im);
  if (bodyMarker >= 0) raw = raw.slice(bodyMarker + 'Markdown Content:'.length);
  const ilpEnd = raw.search(/البرنامج الدولي\]\(https?:\/\/ilp\.qou\.edu\/?\)/i);
  if (ilpEnd >= 0) {
    const tail = raw.slice(ilpEnd).replace(/^[^\n]*\n?/, '');
    if (tail.replace(/!\[[^\]]*\]\([^)]*\)/g, '').trim().length >= 80) raw = tail;
  }
  const menuEnd = raw.search(/\n\s*القائمة\s*\n/);
  if (menuEnd >= 0 && menuEnd < 1800) {
    const afterMenu = raw.slice(menuEnd);
    const firstSection = afterMenu.search(/\n(?:#{1,4}\s*|\*{0,2})?(?:فرع\s+[^\n\[\]]{2,40}|[أإا]سس\s+(?:اول|أول)|تأسس|التخصصات\s+المطروحة|المقالات|كلمة\s+(?:مدير|عميد|رئيس)|نبذة\s+عن)/);
    if (firstSection > 40) {
      const sliced = afterMenu.slice(firstSection).trim();
      if (sliced.length >= 120) raw = sliced;
    }
  }
  const footerStart = raw.search(/!\[\s*Image\s+\d+:\s*شعار الجامعة\s*\]\(https:\/\/www\.qou\.edu\/ar\/resources\/images\/3D_Logo120\.png\)|للاتصال بنا:\s*\n\s*تلفون:|جميع حقوق النشر محفوظة/i);
  if (footerStart > 80) raw = raw.slice(0, footerStart);
  return raw.trim();
}

export function extractMarkdownAndHtmlLinks(rawText, baseUrl = 'https://www.qou.edu/ar/') {
  const input = String(rawText || '');
  const links = [];
  const seen = new Set();
  const pushLink = (title, rawUrl, isImage = false) => {
    try {
      const url = new URL(rawUrl.trim(), baseUrl).href;
      if (!/^https?:\/\//i.test(url)) return;
      const key = `${isImage ? 'img' : 'link'}:${url}`;
      if (seen.has(key)) return;
      seen.add(key);
      links.push({ title: String(title || '').replace(/\s+/g, ' ').trim(), url, isImage });
    } catch {}
  };

  for (const m of input.matchAll(/\[!\[([^\]]*)\]\(([^)\s]+)\)\]\(([^)\s"]+)(?:\s+"([^"]*)")?\)/g)) {
    const caption = m[4] || m[1] || 'صورة';
    pushLink(caption, m[3], true);
  }
  for (const m of input.matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)) {
    pushLink(m[1] || 'صورة', m[2], true);
  }
  for (const m of input.matchAll(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g)) {
    pushLink(m[1], m[2], false);
  }
  for (const m of input.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    pushLink(m[2].replace(/<[^>]+>/g, ' '), m[1], false);
  }
  for (const m of input.matchAll(/<img\b[^>]*src=["']([^"']+)["'][^>]*(?:alt=["']([^"']*)["'])?/gi)) {
    pushLink(m[2] || 'صورة', m[1], true);
  }
  return links;
}

const QOU_BRANCH_CATALOG = [
  { key: 'jenin', name: 'فرع جنين', center: '01700', pSecId: '2', aliases: ['جنين', 'jenin'], albumRe: /jenin/i },
  { key: 'nablus', name: 'فرع نابلس', center: '01200', pSecId: '4', aliases: ['نابلس', 'nablus'], albumRe: /nablus/i },
  { key: 'tulkarm', name: 'فرع طولكرم', center: '01800', pSecId: '7', aliases: ['طولكرم', 'tolkarm', 'tulkarm'], albumRe: /tolkarm|tulkarm/i },
  { key: 'qalqilya', name: 'فرع قلقيلية', center: '01220', pSecId: '8', aliases: ['قلقيليه', 'قلقيلية', 'qalqilya', 'qalqilia'], albumRe: /qalqil/i },
  { key: 'tubas', name: 'فرع طوباس', center: '01240', pSecId: '9', aliases: ['طوباس', 'tubas'], albumRe: /tubas/i },
  { key: 'salfit', name: 'فرع سلفيت', center: '01230', pSecId: '10', aliases: ['سلفيت', 'salfit', 'salfeet'], albumRe: /salf/i },
  { key: 'jericho', name: 'فرع أريحا', center: '01310', pSecId: '11', aliases: ['اريحا', 'أريحا', 'jericho'], albumRe: /jericho/i },
  { key: 'ramallah', name: 'فرع رام الله والبيرة', center: '01300', pSecId: '5', aliases: ['رام الله', 'البيره', 'البيرة', 'ramallah'], albumRe: /ramallah/i },
  { key: 'jerusalem', name: 'فرع القدس', center: '01110', pSecId: '22', aliases: ['فرع القدس'], albumRe: /quds|jerusalem/i },
  { key: 'bethlehem', name: 'فرع بيت لحم', center: '01400', pSecId: '12', aliases: ['بيت لحم', 'bethlehem', 'bethlahem'], albumRe: /bethl/i },
  { key: 'hebron', name: 'فرع الخليل', center: '01500', pSecId: '14', aliases: ['الخليل', 'خليل', 'hebron'], albumRe: /hebron/i },
  { key: 'dora', name: 'فرع دورا', center: '01510', pSecId: '15', aliases: ['دورا', 'dora', 'dura'], albumRe: /dora/i },
  { key: 'yatta', name: 'فرع يطا', center: '01520', pSecId: '16', aliases: ['يطا', 'yatta'], albumRe: /yatta/i },
  { key: 'gaza', name: 'فرع غزة', center: '01600', pSecId: '17', aliases: ['غزه', 'غزة', 'gaza'], albumRe: /(?:^|\/)gaza\./i },
  { key: 'north_gaza', name: 'فرع شمال غزة', center: '01950', pSecId: '21', aliases: ['شمال غزه', 'شمال غزة'], albumRe: /ngaza/i },
  { key: 'middle_gaza', name: 'فرع الوسطى', center: '01610', pSecId: '20', aliases: ['الوسطى', 'وسطي'], albumRe: /wosta|middle/i },
  { key: 'khan_yunis', name: 'فرع خان يونس', center: '01900', pSecId: '18', aliases: ['خان يونس', 'خانيونس'], albumRe: /khanyoun/i },
  { key: 'rafah', name: 'فرع رفح', center: '01910', pSecId: '19', aliases: ['رفح', 'rafah'], albumRe: /rafah/i }
];

export function getAllQouBranchAliasesReSource() {
  return QOU_BRANCH_CATALOG
    .flatMap(b => b.aliases)
    .sort((a, b) => b.length - a.length)
    .map(a => normalizeArabicQou(a).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
}

export function stripNegatedQouBranchClauses(normQuery) {
  const aliases = getAllQouBranchAliasesReSource();
  if (!aliases) return normQuery;
  const normalizedInput = normalizeArabicQou(String(normQuery || ''));
  const negRe = new RegExp(
    `(?<![\\p{L}\\p{N}])(?:[وف]?)(?:مش|مو|ليس|ليست|غير|بدون|دون|باستثناء|عدا|ولا)(?:\\s+(?:فرع|مركز|مقر|صفح[ةه]|عنوان|رقم|مدير))?\\s+(?:[وبلفك])?(?:ال)?(?:${aliases})(?![\\p{L}\\p{N}])`,
    'giu'
  );
  return normalizedInput.replace(negRe, ' ').replace(/\s+/g, ' ').trim();
}

export function matchQouBranchesInQuery(query) {
  const norm = stripNegatedQouBranchClauses(normalizeArabicQou(query).toLowerCase());
  const matched = [];
  for (const branch of QOU_BRANCH_CATALOG) {
    if (branch.aliases.some(alias => {
      const a = normalizeArabicQou(alias).toLowerCase();
      return new RegExp(`(?<![\\p{L}\\p{N}])(?:[وبلفك])?(?:ال)?${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'iu').test(norm);
    })) {
      matched.push(branch);
    }
  }
  return matched;
}

export function extractBranchPageContactSection(rawBranchBody) {
  const text = String(rawBranchBody || '');
  const idx = text.search(/(?:^|\n)\s*للاتصال بنا\b/);
  if (idx < 0) return '';
  const tail = text.slice(idx);
  const stopIdx = tail.search(/\n\s*(?:أخبار الفرع|اخبار الفرع)\b/);
  const section = (stopIdx > 0 ? tail.slice(0, stopIdx) : tail.slice(0, 750))
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^\s*#{1,6}\s*/gm, '')
    .replace(/[*_`]/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return section.length > 20 ? section : '';
}

export function extractContactUsBranchBlock(rawContactText, branch) {
  const text = String(rawContactText || '');
  if (!text || !branch) return null;
  const candidates = [branch.name, ...(branch.aliases || []).map(a => `فرع ${a}`)]
    .map(label => label.trim())
    .filter(Boolean);
  for (const label of candidates) {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    const re = new RegExp(`(?:^|\\n)\\s*${escaped}\\s*[:：]?\\s*\\n([\\s\\S]*?)(?=\\n\\s*(?:فرع\\s+|مراكز الجامعة|دوائر الجامعة|©|$))`, 'i');
    const m = text.match(re);
    if (!m) continue;
    const block = m[1];
    const phone = block.match(/هاتف\s*[:：]\s*([^\n]+)/)?.[1]?.trim() || '';
    const fax = block.match(/(?:ال)?فاكس\s*[:：]\s*([^\n]+)/)?.[1]?.trim() || '';
    const rawEmail = block.match(/([a-zA-Z0-9._-]+@qou\.edu)/i)?.[1]?.toLowerCase() || '';
    if (phone || fax || rawEmail) {
      return { phone, fax, email: rawEmail };
    }
  }
  return null;
}

export function parseContactUsCentralDirectory(rawContactText, normQuery = '') {
  const cleaned = String(rawContactText || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (!cleaned) return '';
  if (cleaned.length <= 3600) return cleaned;
  const parts = [];
  const headMatch = cleaned.slice(0, 1200);
  if (headMatch) parts.push(headMatch.trim());
  const sections = ['العمادات', 'الكليات', 'فروع الجامعة', 'مراكز الجامعة', 'دوائر الجامعة'];
  for (let i = 0; i < sections.length; i += 1) {
    const start = cleaned.indexOf(sections[i]);
    if (start < 0) continue;
    const nextOffsets = sections.slice(i + 1).map(s => cleaned.indexOf(s, start + 5)).filter(idx => idx > start);
    const end = nextOffsets.length ? Math.min(...nextOffsets) : cleaned.length;
    const chunk = cleaned.slice(start, end).trim();
    const relevant = (/فروع|فرع/.test(normQuery) && sections[i] === 'فروع الجامعة')
      || (/عماد/.test(normQuery) && sections[i] === 'العمادات')
      || (/كلي/.test(normQuery) && sections[i] === 'الكليات')
      || (/مركز/.test(normQuery) && sections[i] === 'مراكز الجامعة')
      || (/دائر/.test(normQuery) && sections[i] === 'دوائر الجامعة');
    if (relevant) parts.push(chunk);
  }
  const merged = [...new Set(parts)].join('\n\n');
  return (merged.length > headMatch.length ? merged : cleaned).slice(0, 3800);
}

export function compactAcademicCalendarText(rawText) {
  return String(rawText || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\|\s*الموضوع\s*\|\s*الاسبوع\s*\|\s*اليوم\s*\|\s*من\s*\|\s*الى\s*\|/g, '| الموضوع | اليوم | من | الى |')
    .replace(/\|\s*---\s*\|\s*---\s*\|\s*---\s*\|\s*---\s*\|\s*---\s*\|/g, '| --- | --- | --- | --- |')
    .replace(/^\|\s*([^|\n]+?)\s*\|\s*\|\s*([^|\n]*?)\s*\|\s*([^|\n]*?)\s*\|\s*([^|\n]*?)\s*\|$/gm, '| $1 | $2 | $3 | $4 |')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function extractDropedRulesText(rawText) {
  const cleaned = String(rawText || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^\s*#{1,6}\s*/gm, '')
    .replace(/×\s*$/g, '')
    .trim();
  const start = cleaned.search(/(?:^|\n)\s*السحب\s+وال[إا]ضافة\b/i);
  if (start < 0) return cleaned.slice(0, 1400);
  const sub = cleaned.slice(start);
  const end = sub.search(/\n\s*\*\s+سياسة\s+القبول\b/);
  return (end > 40 ? sub.slice(0, end) : sub.slice(0, 1400)).replace(/\n{3,}/g, '\n\n').trim();
}

export async function fetchQouBranchEvidence(query, {
  wantsPhoto = false,
  wantsContact = false,
  fetchPage = fetchQouPageText,
  branchesData = null,
  diagnostics = [],
  addDiagnostic = null
} = {}) {
  const branches = matchQouBranchesInQuery(query);
  if (!branches.length) return [];

  const needsContactDirectory = wantsContact || /(?:هاتف|تلفون|رقم|اتصال|اتصل|تواصل|جوال|فاكس|ايميل|بريد|عنوان)/i.test(normalizeArabicQou(query));
  const [photosPage, contactDirPage] = await Promise.all([
    wantsPhoto
      ? fetchPage('https://www.qou.edu/ar/planningDept/photos.jsp', { timeoutMs: 9000, diagnostics, addDiagnostic })
      : Promise.resolve(null),
    fetchPage('https://www.qou.edu/ar/contactUs/index.jsp', { timeoutMs: 10500, diagnostics, addDiagnostic })
  ]);

  let galleryLinks = [];
  if (photosPage?.text) {
    galleryLinks = extractMarkdownAndHtmlLinks(stripQouReaderChrome(photosPage.text, photosPage), 'https://www.qou.edu/ar/planningDept/photos.jsp')
      .filter(item => /\.(?:jpe?g|png|webp)(?:[?#]|$)/i.test(item.url) && !/3D_Logo|planMain/i.test(item.url));
  }
  const contactDirClean = contactDirPage?.text ? stripQouReaderChrome(contactDirPage.text, contactDirPage) : '';
  const snapshotData = branchesData || readOfficialBranchesData();

  const results = [];
  for (const branch of branches.slice(0, 4)) {
    const branchUrl = `https://www.qou.edu/ar/branchIndex.do?center=${branch.center}&pSecId=${branch.pSecId}`;
    const fetched = await fetchPage(branchUrl, { timeoutMs: 10500, diagnostics, addDiagnostic });
    const media = [];
    let bodySummary = '';
    let liveBranchContact = '';

    if (fetched?.text) {
      const links = extractMarkdownAndHtmlLinks(fetched.text, branchUrl);
      const buildingImg = links.find(l => /branches\/images\/branch_building_\d+\.jpg/i.test(l.url))
        || { url: `https://www.qou.edu/ar/branches/images/branch_building_${branch.pSecId}.jpg?s=2`, title: `صورة مبنى ${branch.name} — صفحة الفرع الرسمية` };
      if (wantsPhoto && buildingImg?.url) {
        media.push({ kind: 'صورة', url: buildingImg.url, pageUrl: branchUrl, title: `${branch.name} — صورة المبنى من صفحة الفرع الرسمية` });
      }
      const stripped = stripQouReaderChrome(fetched.text, fetched);
      liveBranchContact = extractBranchPageContactSection(stripped);
      const cleanBody = stripped
        .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/^\s*#{1,6}\s*/gm, '')
        .replace(/[*_`]/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
      bodySummary = cleanBody.slice(0, 1350);
    }

    const liveDirContact = extractContactUsBranchBlock(contactDirClean, branch);
    const snapshotEntry = snapshotData?.branches?.find(b => b.key === branch.key || b.center === branch.center) || null;
    const contactLines = [];
    let contactMode = '';
    if (liveDirContact) {
      contactMode = 'live_directory';
      if (liveDirContact.phone) contactLines.push(`• الهاتف الرسمي: ${liveDirContact.phone}`);
      if (liveDirContact.fax) contactLines.push(`• الفاكس الرسمي: ${liveDirContact.fax}`);
      if (liveDirContact.email) contactLines.push(`• البريد الإلكتروني الرسمي: ${liveDirContact.email}`);
      contactLines.push('• المصدر الرسمي المباشر لدليل الاتصال: https://www.qou.edu/ar/contactUs/index.jsp');
    } else if (liveBranchContact) {
      contactMode = 'live_branch_page';
    } else if (snapshotEntry && (snapshotEntry.phone || snapshotEntry.fax || snapshotEntry.email || snapshotEntry.address)) {
      contactMode = 'verified_snapshot';
      if (snapshotEntry.phone) contactLines.push(`• الهاتف الرسمي: ${snapshotEntry.phone}`);
      if (snapshotEntry.fax) contactLines.push(`• الفاكس الرسمي: ${snapshotEntry.fax}`);
      if (snapshotEntry.email) contactLines.push(`• البريد الإلكتروني الرسمي: ${snapshotEntry.email}`);
      if (snapshotEntry.address) contactLines.push(`• العنوان الرسمي: ${snapshotEntry.address}`);
      contactLines.push(`• المرجع الرسمي المحفوظ (آخر تحقق: ${snapshotData?.lastVerified || 'غير مؤرخ'}): ${snapshotEntry.contactSourceUrl || branchUrl}`);
    }

    if (wantsPhoto) {
      const albumMatch = galleryLinks.find(g => branch.albumRe.test(g.url) || g.title.includes(branch.name.replace('فرع ', '')));
      if (albumMatch && !media.some(m => m.url === albumMatch.url)) {
        media.push({
          kind: 'صورة',
          url: albumMatch.url,
          pageUrl: 'https://www.qou.edu/ar/planningDept/photos.jsp',
          title: albumMatch.title || `صورة مبنى ${branch.name} — ألبوم دائرة التخطيط`
        });
      }
    }

    const hasVerifiedContact = Boolean(liveDirContact?.phone || liveBranchContact || snapshotEntry?.phone);
    const lines = [
      `جامعة القدس المفتوحة — ${branch.name}:`,
      `• رابط صفحة الفرع الرسمية: ${branchUrl}`,
      contactLines.length ? `\nبيانات الاتصال الرسمية لـ${branch.name}:\n${contactLines.join('\n')}` : '',
      liveBranchContact ? `\nقسم «للاتصال بنا» من صفحة الفرع الرسمية:\n${liveBranchContact}` : '',
      media.length ? `• صور موثقة مستخرجة للمبنى من موقع الجامعة (${media.length}):\n${media.map(m => `  - ${m.title}: ${m.url}`).join('\n')}` : '',
      bodySummary ? `\nتفاصيل والتخصصات المطروحة في ${branch.name} كما وردت في الصفحة الرسمية:\n${bodySummary}` : ''
    ].filter(Boolean);

    results.push({
      url: branchUrl,
      title: `${branch.name} — جامعة القدس المفتوحة`,
      sourceType: 'الموقع الرسمي — جامعة القدس المفتوحة',
      excerptType: contactMode === 'verified_snapshot'
        ? `مرجع فروع الجامعة الرسمي المحفوظ (آخر تحقق: ${snapshotData?.lastVerified || ''})`
        : 'بيانات الفرع ودليل الاتصال الرسمي — qou.edu',
      content: lines.join('\n'),
      media,
      _officialQouCurated: true,
      _authoritativeForQuery: Boolean(needsContactDirectory && hasVerifiedContact)
    });
  }

  if (wantsPhoto && results.every(r => (r.media || []).length < 2) && galleryLinks.length) {
    const primary = results[0];
    if (primary) {
      const albumMatches = galleryLinks.filter(g => branches.some(b => b.albumRe.test(g.url) || g.title.includes(b.name.replace('فرع ', ''))));
      for (const m of albumMatches) {
        if (!primary.media.some(x => x.url === m.url)) {
          primary.media.push({ kind: 'صورة', url: m.url, pageUrl: 'https://www.qou.edu/ar/planningDept/photos.jsp', title: m.title });
        }
      }
    }
  }
  return results;
}

function tokenizeArabicTokens(text) {
  return [...new Set(
    normalizeArabicQou(text).toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter(t => t.length >= 2 && !/^(?:في|من|الى|على|عن|او|و|ما|شو|بدي|اريد|اعطيني|اعطني|رابط|ملف|pdf|جامعه|القدس|المفتوحه|قسم|تخصص|بكالوريوس|خطه|الخطة|دليل)$/i.test(t))
  )];
}

export async function fetchQouOfficialDocuments(query, {
  fetchPage = fetchQouPageText,
  calendarData = null,
  branchesData = null,
  diagnostics = [],
  addDiagnostic = null
} = {}) {
  const norm = normalizeArabicQou(query);
  const sources = [];

  // A. University Guide (البكالوريوس / الدراسات العليا)
  if (/دليل\s*(?:الجامعه|الطالب|البكالوريوس|الدراسات\s*العليا)|انظمه\s*(?:و?تعليمات)?\s*البكالوريوس|تعليمات\s*البكالوريوس/i.test(norm)) {
    const guidePage = await fetchPage('https://www.qou.edu/ar/qouGuide/index.jsp', { timeoutMs: 9500, diagnostics, addDiagnostic });
    if (guidePage?.text) {
      const links = extractMarkdownAndHtmlLinks(stripQouReaderChrome(guidePage.text, guidePage), 'https://www.qou.edu/ar/qouGuide/index.jsp')
        .filter(l => /\.pdf(?:[?#]|$)/i.test(l.url));
      const wantsMaster = /ماجستير|دراسات\s*عليا/i.test(norm);
      const ranked = links.sort((a, b) => {
        const aScore = (/ba-/i.test(a.url) && !wantsMaster ? 5 : 0) + (/master/i.test(a.url) && wantsMaster ? 5 : 0) + (/2027|2026/i.test(a.url) ? 3 : 0);
        const bScore = (/ba-/i.test(b.url) && !wantsMaster ? 5 : 0) + (/master/i.test(b.url) && wantsMaster ? 5 : 0) + (/2027|2026/i.test(b.url) ? 3 : 0);
        return bScore - aScore;
      }).slice(0, 4);
      if (ranked.length) {
        sources.push({
          url: ranked[0].url,
          title: ranked[0].title || 'دليل جامعة القدس المفتوحة الرسمي (PDF)',
          sourceType: 'الموقع الرسمي — دليل جامعة القدس المفتوحة',
          content: [
            'روابط أدلة الجامعة الرسمية بصيغة PDF مستخرجة مباشرة من صفحة دليل الجامعة (https://www.qou.edu/ar/qouGuide/index.jsp):',
            ...ranked.map(l => `• ${l.title || 'دليل الجامعة'}: ${l.url}`)
          ].join('\n'),
          media: ranked.map(l => ({ kind: 'ملف PDF', url: l.url, title: l.title || 'دليل جامعة القدس المفتوحة (PDF)', download: true }))
        });
      }
    }
  }

  // B. Study plans & advisory cards (الخطط الدراسية وبطاقات الإرشاد لأي تخصص)
  const asksStudyPlan = /(?:ال?خط[ةه]\s*(?:ال?دراس|التخصص|بكالوريوس|علم|ال?حاسوب|تخصص)|بطاق[ةه]\s*(?:ال)?ارشاد|مقررات\s*(?:ال)?تخصص|ساعات\s*(?:التخصص|معتمد[ةه])|طرح\s*(?:تخصص|علم|ال?حاسوب))/i.test(norm);
  if (asksStudyPlan) {
    const queryTokens = tokenizeArabicTokens(norm);
    const matchesQueryProgram = (label, url) => {
      const hay = normalizeArabicQou(`${label} ${url}`).toLowerCase();
      if (/حاسوب|computer/i.test(norm) && /(?:حاسوب|computerscience|cs)/i.test(hay)) return true;
      if (/سيبراني|security/i.test(norm) && /(?:سيبراني|security)/i.test(hay)) return true;
      if (/ذكاء\s*اصطناعي|\bai\b/i.test(norm) && /(?:ذكاء|ai-)/i.test(hay)) return true;
      if (/انظم[ةه]\s*المعلومات|cis/i.test(norm) && /(?:انظمه|techinformation|cis)/i.test(hay)) return true;
      if (/تكنولوجيا\s*المعلومات|اتصالات|ict/i.test(norm) && /(?:تكنولوجيا|technology|ict)/i.test(hay)) return true;
      return queryTokens.some(t => t.length >= 3 && hay.includes(t));
    };

    const [cardsPage, plansPage, csPage] = await Promise.all([
      fetchPage('https://www.qou.edu/ar/cardsAndPlans/cards.jsp', { timeoutMs: 8500, diagnostics, addDiagnostic }),
      fetchPage('https://www.qou.edu/ar/cardsAndPlans/plans.jsp', { timeoutMs: 8500, diagnostics, addDiagnostic }),
      /حاسوب/i.test(norm)
        ? fetchPage('https://www.qou.edu/ar/faculties/tas/CS/index.jsp', { timeoutMs: 8500, diagnostics, addDiagnostic })
        : Promise.resolve(null)
    ]);

    const pdfMatches = [];
    for (const [pageObj, base] of [[cardsPage, 'https://www.qou.edu/ar/cardsAndPlans/cards.jsp'], [plansPage, 'https://www.qou.edu/ar/cardsAndPlans/plans.jsp']]) {
      if (!pageObj?.text) continue;
      const body = stripQouReaderChrome(pageObj.text, pageObj);
      for (const line of body.split(/\r?\n/)) {
        const lineLinks = extractMarkdownAndHtmlLinks(line, base).filter(l => /\.pdf(?:[?#]|$)/i.test(l.url));
        for (const link of lineLinks) {
          if (matchesQueryProgram(`${line} ${link.title}`, link.url)) {
            const cleanLine = line.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/^[\s\-*]+/, '').trim();
            pdfMatches.push({ url: link.url, title: cleanLine || link.title || 'خطة التخصص (PDF)', pageUrl: base });
          }
        }
      }
    }

    const dedupPdfs = pdfMatches.filter((item, idx, arr) => arr.findIndex(other => other.url === item.url) === idx).slice(0, 6);
    if (dedupPdfs.length || csPage?.text) {
      const csText = csPage?.text
        ? stripQouReaderChrome(csPage.text, csPage).replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`#]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 1500)
        : '';
      sources.push({
        url: dedupPdfs[0]?.url || 'https://www.qou.edu/ar/cardsAndPlans/cards.jsp',
        title: dedupPdfs[0]?.title || 'الخطط الدراسية وبطاقات الإرشاد الذاتي — جامعة القدس المفتوحة',
        sourceType: 'الموقع الرسمي — الخطط الدراسية وبطاقات الإرشاد',
        content: [
          dedupPdfs.length ? `وثائق الخطط الدراسية وبطاقات الإرشاد المطابقة من الموقع الرسمي (${dedupPdfs.length} PDF):\n${dedupPdfs.map(p => `• ${p.title}: ${p.url}`).join('\n')}` : '',
          csText ? `\nمن صفحة قسم علم الحاسوب الرسمية (https://www.qou.edu/ar/faculties/tas/CS/index.jsp):\n${csText}` : ''
        ].filter(Boolean).join('\n'),
        media: dedupPdfs.map(p => ({ kind: 'ملف PDF', url: p.url, title: p.title, download: true }))
      });
    }
  }

  // C. Academic Calendar (السحب والإضافة، الامتحانات، بدء/نهاية الفصول، العطل)
  const calSnapshot = calendarData || readOfficialCalendarData();
  const asksCalendar = /سحب\s*(?:و|او)?\s*اضاف|انسحاب|منسحب|التقويم\s*(?:الاكاديمي|الجامعي)|الرزنام|(?:\bموعد|مواعيد|فتر[ةه]|جدول)\s*(?:ال)?(?:امتحان|امتحانات|اختبار|اختبارات|تسجيل|سحب|اضاف|انسحاب|التحاق)|(?:بداي[ةه]|بدء|نهاي[ةه]|انتهاء|متي\s+(?:يبدا|ينتهي|تنتهي|تبدا))\s*(?:ال)?فصل|الفصل\s*(?:الاول|الثاني|الصيفي|الدراسي)|(?:1261|1262|1263|1271)|الاشعار\s*الاكاديمي|استرداد\s*رسوم|عطل[ةه]|عطل|اجاز[ةه]/i.test(norm);
  const asksAddDropOrWithdraw = /سحب|اضاف|انسحاب|منسحب|حذف\s*(?:مقرر|مساق)|استرداد\s*رسوم|تعديل\s*(?:ال)?جدول/i.test(norm);
  const asksRegistrar = /كشف\s*علامات|وثيقه\s*تخرج|قيد\s*طالب|تاكيد\s*تسجيل|عماده\s*القبول|قبول\s*و?تسجيل/i.test(norm);
  const asksDirectory = /اتصل\s*بنا|تواصل|هاتف|تلفون|رقم|جوال|فاكس|ايميل|بريد\s*الكتروني|عنوان/i.test(norm);

  if (asksCalendar) {
    const calPage = await fetchPage('https://portal.qou.edu/calendarProposed.do', { timeoutMs: 11_000, diagnostics, addDiagnostic });
    const liveCal = calPage?.text ? compactAcademicCalendarText(stripQouReaderChrome(calPage.text, calPage)) : '';
    const calBody = liveCal.length > 140 ? liveCal.slice(0, 3980) : (calSnapshot?.calendarText || '');
    if (calBody.length > 80) {
      sources.push({
        url: 'https://portal.qou.edu/calendarProposed.do',
        title: 'التقويم الأكاديمي الرسمي للبكالوريوس والفصول الدراسية — جامعة القدس المفتوحة',
        sourceType: 'البوابة الأكاديمية — التقويم الأكاديمي الرسمي',
        excerptType: liveCal.length > 140
          ? 'جدول التقويم الأكاديمي الرسمي المقروء مباشرة الآن (calendarProposed.do)'
          : `مرجع التقويم الأكاديمي الرسمي المحفوظ (آخر تحقق: ${calSnapshot?.lastVerified || 'غير مؤرخ'} — المصدر: https://portal.qou.edu/calendarProposed.do)`,
        content: calBody,
        _officialQouCurated: true,
        _authoritativeForQuery: true
      });
    }
  }

  // D. Official Add/Drop & Course Withdrawal Rules (droped.jsp — kept standalone so never buried under admi_reg chrome)
  if (asksAddDropOrWithdraw) {
    const dropPage = await fetchPage('https://www.qou.edu/ar/admission_Reg/droped.jsp', { timeoutMs: 10_500, diagnostics, addDiagnostic });
    const liveDrop = dropPage?.text ? extractDropedRulesText(stripQouReaderChrome(dropPage.text, dropPage)) : '';
    const dropBody = liveDrop.length > 60 ? liveDrop : (calSnapshot?.dropedRulesText || '');
    if (dropBody.length > 40) {
      sources.push({
        url: 'https://www.qou.edu/ar/admission_Reg/droped.jsp',
        title: 'تعليمات السحب والإضافة والانسحاب من المقررات — جامعة القدس المفتوحة',
        sourceType: 'الموقع الرسمي — عمادة القبول والتسجيل',
        excerptType: liveDrop.length > 60
          ? 'صفحة تعليمات السحب والإضافة والانسحاب المقروءة مباشرة الآن (droped.jsp)'
          : `مرجع تعليمات السحب والإضافة والانسحاب الرسمي المحفوظ (آخر تحقق: ${calSnapshot?.lastVerified || 'غير مؤرخ'} — المصدر: https://www.qou.edu/ar/admission_Reg/droped.jsp)`,
        content: dropBody.slice(0, 2000),
        _officialQouCurated: true,
        _authoritativeForQuery: true
      });
    }
  }

  // E. Registrar & General Contact Directory
  if (asksRegistrar || asksDirectory) {
    const [regPage, contactPage] = await Promise.all([
      asksRegistrar
        ? fetchPage('https://www.qou.edu/ar/admission_Reg/admi_reg.jsp', { timeoutMs: 9500, diagnostics, addDiagnostic })
        : Promise.resolve(null),
      asksDirectory
        ? fetchPage('https://www.qou.edu/ar/contactUs/index.jsp', { timeoutMs: 10_500, diagnostics, addDiagnostic })
        : Promise.resolve(null)
    ]);
    const cleanSnippet = p => p?.text
      ? stripQouReaderChrome(p.text, p).replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim()
      : '';
    const regTxt = cleanSnippet(regPage);
    if (regTxt) {
      sources.push({
        url: 'https://www.qou.edu/ar/admission_Reg/admi_reg.jsp',
        title: 'عمادة القبول والتسجيل والامتحانات — جامعة القدس المفتوحة',
        sourceType: 'الموقع الرسمي — عمادة القبول والتسجيل',
        content: regTxt.slice(0, 1800),
        _officialQouCurated: true
      });
    }
    const contactTxt = cleanSnippet(contactPage);
    const branchSnap = branchesData || readOfficialBranchesData();
    const matchedBranches = matchQouBranchesInQuery(query);
    if (contactTxt) {
      const parsedDir = matchedBranches.length
        ? parseContactUsCentralDirectory(contactTxt, `${norm} فرع`)
        : parseContactUsCentralDirectory(contactTxt, norm);
      sources.push({
        url: 'https://www.qou.edu/ar/contactUs/index.jsp',
        title: 'دليل الاتصال الرسمي (اتصل بنا) — جامعة القدس المفتوحة',
        sourceType: 'الموقع الرسمي — جامعة القدس المفتوحة',
        excerptType: 'دليل الاتصال العام الرسمي — qou.edu/ar/contactUs/index.jsp',
        content: parsedDir,
        _officialQouCurated: true
      });
    } else if (asksDirectory && branchSnap && !matchedBranches.length) {
      const central = branchSnap.centralAdministration;
      if (central) {
        sources.push({
          url: central.sourceUrl || 'https://www.qou.edu/ar/contactUs/index.jsp',
          title: 'دليل الاتصال الرسمي (اتصل بنا) — جامعة القدس المفتوحة',
          sourceType: 'الموقع الرسمي — جامعة القدس المفتوحة',
          excerptType: `مرجع الاتصال الرسمي المحفوظ (آخر تحقق: ${branchSnap.lastVerified || ''})`,
          content: `${central.title}\n• الهاتف: ${central.phone}\n• الفاكس: ${central.fax}\n• البريد: ${central.email} / ${central.infoEmail}\n• رابط الدليل الرسمي: https://www.qou.edu/ar/contactUs/index.jsp`,
          _officialQouCurated: true
        });
      }
    }
  }

  return sources;
}
