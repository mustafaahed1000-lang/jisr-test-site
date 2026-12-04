import { Readable } from 'node:stream';
import { assertPublicHttpAssetUrl, verifyProxyAssetSignature } from './proxy-sign.mjs';

const ALLOWED_IMAGE_MIME_RE = /^image\/(?:jpeg|jpg|png|webp|gif|avif)$/i;
const ALLOWED_PDF_MIME_RE = /^application\/pdf$/i;
const OCTET_STREAM_RE = /^application\/octet-stream$/i;
const VALID_RANGE_HEADER_RE = /^bytes=\d*-\d*$/i;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_PDF_BYTES = 1024 * 1024 * 1024;
const FETCH_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const WIKIMEDIA_UA = 'JisrUniversityPortal/1.0 (https://xn--rgbkf.store; media-proxy)';
const TRANSIENT_UPSTREAM_STATUSES = new Set([408, 429, 502, 503]);
const IMAGE_CACHE_TTL_MS = 10 * 60 * 1000;
const IMAGE_CACHE_MAX_ENTRIES = 80;
const IMAGE_CACHE_MAX_ITEM_BYTES = 4 * 1024 * 1024;

const imageAssetCache = new Map();
const inFlightImageFetches = new Map();

export function clearProxyImageCache() {
  imageAssetCache.clear();
  inFlightImageFetches.clear();
}

function selectUpstreamUserAgent(hostname) {
  const host = String(hostname || '').toLowerCase();
  if (/(?:^|\.)(?:wikimedia|wikipedia)\.org$/i.test(host)) return WIKIMEDIA_UA;
  return FETCH_UA;
}

function getCachedImageAsset(url) {
  const entry = imageAssetCache.get(url);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    imageAssetCache.delete(url);
    return null;
  }
  imageAssetCache.delete(url);
  imageAssetCache.set(url, entry);
  return { buffer: entry.buffer, contentType: entry.contentType, finalUrl: entry.finalUrl };
}

function setCachedImageAsset(url, asset) {
  if (!asset?.buffer?.length || asset.buffer.length > IMAGE_CACHE_MAX_ITEM_BYTES) return;
  imageAssetCache.delete(url);
  imageAssetCache.set(url, {
    buffer: asset.buffer,
    contentType: asset.contentType,
    finalUrl: asset.finalUrl,
    expiresAt: Date.now() + IMAGE_CACHE_TTL_MS
  });
  while (imageAssetCache.size > IMAGE_CACHE_MAX_ENTRIES) {
    const oldestKey = imageAssetCache.keys().next().value;
    if (!oldestKey) break;
    imageAssetCache.delete(oldestKey);
  }
}

function parseRetryDelayMs(res, attempt, baseDelaysMs = [400, 1000]) {
  const rawAfter = Number(res?.headers?.get?.('retry-after'));
  if (Number.isFinite(rawAfter) && rawAfter > 0) {
    return Math.min(3_000, Math.round(rawAfter * 1000));
  }
  const base = baseDelaysMs[attempt] ?? baseDelaysMs[baseDelaysMs.length - 1] ?? 1000;
  return base + Math.floor(Math.random() * 150);
}

export function isLegacyAllowedImageHost(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    return /(?:^|\.)(?:fbcdn\.net|fbsbx\.com|instagram\.com|cdninstagram\.com|twimg\.com|ytimg\.com|googleusercontent\.com|wikimedia\.org|wikipedia\.org|tiktokcdn\.com|tiktokcdn-[a-z0-9-]+\.com|muscdn\.com|qou\.edu|zamayl\.com)$/.test(host);
  } catch {
    return false;
  }
}

export function isSafeLegacyPdfHost(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    return /(?:^|\.)(?:qou\.edu|zamayl\.com|zamayl7\.azurewebsites\.net|blob\.core\.windows\.net|arxiv\.org)$/.test(host);
  } catch {
    return false;
  }
}

function sendProxyError(response, status, message) {
  if (response.headersSent || response.destroyed) return;
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  response.end(JSON.stringify({ error: message }));
}

function safeDownloadFilename(rawName, fallback = 'document.pdf') {
  const base = String(rawName || '').replace(/[\r\n"\\/:*?<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
  if (!base) return fallback;
  return base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`;
}

async function fetchRemoteAssetAttempt(rawUrl, {
  mode = 'image',
  maxHops = 3,
  timeoutMs = 15_000,
  maxRetries = mode === 'image' ? 2 : 0,
  fetchImpl = fetch,
  assertPublicUrlFn = assertPublicHttpAssetUrl,
  sleepFn = ms => new Promise(resolve => setTimeout(resolve, ms)),
  retryDelaysMs = [400, 1000]
} = {}) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    let currentUrl = String(rawUrl || '').trim();
    let shouldRetry = false;
    let waitMs = 0;
    try {
      for (let hop = 0; hop <= maxHops; hop++) {
        const safeParsed = await assertPublicUrlFn(currentUrl, { allowHttp: mode === 'image' });
        const res = await fetchImpl(safeParsed.href, {
          headers: {
            'user-agent': selectUpstreamUserAgent(safeParsed.hostname),
            accept: mode === 'pdf'
              ? 'application/pdf,application/octet-stream;q=0.9,*/*;q=0.5'
              : 'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8,*/*;q=0.2',
            referer: `${safeParsed.origin}/`
          },
          redirect: 'manual',
          signal: AbortSignal.timeout(timeoutMs)
        });
        if (res.status >= 300 && res.status < 400) {
          try { await res.body?.cancel(); } catch {}
          const loc = res.headers.get('location');
          if (!loc || hop === maxHops) throw new Error('Too many redirects');
          currentUrl = new URL(loc, safeParsed.href).href;
          continue;
        }
        if (!res.ok) {
          if (TRANSIENT_UPSTREAM_STATUSES.has(res.status) && attempt < maxRetries) {
            waitMs = parseRetryDelayMs(res, attempt, retryDelaysMs);
            try { await res.body?.cancel(); } catch {}
            shouldRetry = true;
            break;
          }
          try { await res.body?.cancel(); } catch {}
          throw new Error(`Upstream HTTP ${res.status}`);
        }

        const rawType = String(res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
        const maxBytes = mode === 'pdf' ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
        const len = Number(res.headers.get('content-length') || 0);
        if (len > maxBytes) throw new Error('Remote asset exceeds size limit');

        if (mode === 'image') {
          if (!ALLOWED_IMAGE_MIME_RE.test(rawType)) throw new Error(`Unsupported image content-type: ${rawType || 'unknown'}`);
        } else if (!ALLOWED_PDF_MIME_RE.test(rawType) && !OCTET_STREAM_RE.test(rawType) && !/\.pdf(?:[?#]|$)/i.test(safeParsed.pathname)) {
          throw new Error(`Unsupported file content-type: ${rawType || 'unknown'}`);
        }

        const buf = Buffer.from(await res.arrayBuffer());
        if (!buf.length || buf.length > maxBytes) throw new Error('Empty or oversized asset payload');

        if (mode === 'pdf') {
          const magic = buf.subarray(0, 8).toString('latin1');
          if (!magic.startsWith('%PDF-') && !ALLOWED_PDF_MIME_RE.test(rawType)) {
            throw new Error('Upstream payload is not a valid PDF document');
          }
          return { buffer: buf, contentType: 'application/pdf', finalUrl: safeParsed.href };
        }
        return { buffer: buf, contentType: rawType || 'image/jpeg', finalUrl: safeParsed.href };
      }
    } catch (err) {
      const msg = String(err?.message || '');
      const nonRetryable = /blocked|forbidden|DNS|SSRF|Invalid (?:URL|asset|port)|Unsupported|trusted|exceeds size|Redirect|Too many redirects|not a valid PDF|Upstream HTTP (?!408\b|429\b|502\b|503\b)/i.test(msg);
      if (!nonRetryable && attempt < maxRetries) {
        await sleepFn(parseRetryDelayMs(null, attempt, retryDelaysMs));
        continue;
      }
      throw err;
    }
    if (shouldRetry) {
      await sleepFn(waitMs);
      continue;
    }
    throw new Error('Redirect limit exceeded');
  }
  throw new Error('Upstream fetch failed after retries');
}

export async function fetchVerifiedRemoteAsset(rawUrl, options = {}) {
  const { mode = 'image' } = options;
  const cacheKey = String(rawUrl || '').trim();
  if (mode !== 'image' || !cacheKey) {
    return fetchRemoteAssetAttempt(cacheKey, options);
  }

  const cached = getCachedImageAsset(cacheKey);
  if (cached) return cached;

  if (inFlightImageFetches.has(cacheKey)) {
    return inFlightImageFetches.get(cacheKey);
  }

  const promise = (async () => {
    try {
      const result = await fetchRemoteAssetAttempt(cacheKey, options);
      setCachedImageAsset(cacheKey, result);
      return result;
    } finally {
      inFlightImageFetches.delete(cacheKey);
    }
  })();

  inFlightImageFetches.set(cacheKey, promise);
  return promise;
}

async function openVerifiedPdfStream(rawUrl, { maxHops = 3, timeoutMs = 45_000, rangeHeader = '', method = 'GET' } = {}) {
  let currentUrl = String(rawUrl || '').trim();
  const safeRange = VALID_RANGE_HEADER_RE.test(String(rangeHeader || '').trim()) ? String(rangeHeader).trim() : '';
  for (let hop = 0; hop <= maxHops; hop++) {
    const safeParsed = await assertPublicHttpAssetUrl(currentUrl, { allowHttp: false });
    const reqHeaders = {
      'user-agent': FETCH_UA,
      accept: 'application/pdf,application/octet-stream;q=0.9,*/*;q=0.5',
      referer: `${safeParsed.origin}/`
    };
    if (safeRange) reqHeaders.range = safeRange;
    const res = await fetch(safeParsed.href, {
      method: method === 'HEAD' ? 'HEAD' : 'GET',
      headers: reqHeaders,
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs)
    });
    if (res.status >= 300 && res.status < 400) {
      try { await res.body?.cancel(); } catch {}
      const loc = res.headers.get('location');
      if (!loc || hop === maxHops) throw new Error('Too many redirects');
      currentUrl = new URL(loc, safeParsed.href).href;
      continue;
    }
    if (!res.ok && res.status !== 206) {
      try { await res.body?.cancel(); } catch {}
      throw new Error(`Upstream HTTP ${res.status}`);
    }

    const rawType = String(res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const len = Number(res.headers.get('content-length') || 0);
    if (len > MAX_PDF_BYTES) {
      try { await res.body?.cancel(); } catch {}
      throw new Error('Remote asset exceeds size limit');
    }
    if (!ALLOWED_PDF_MIME_RE.test(rawType) && !OCTET_STREAM_RE.test(rawType) && !/\.pdf(?:[?#]|$)/i.test(safeParsed.pathname)) {
      try { await res.body?.cancel(); } catch {}
      throw new Error(`Unsupported file content-type: ${rawType || 'unknown'}`);
    }

    return { res, rawType, contentLength: len, contentRange: res.headers.get('content-range') || '', acceptRanges: res.headers.get('accept-ranges') || '', finalUrl: safeParsed.href, isHeadOffset: !safeRange || /^bytes=0-/i.test(safeRange) };
  }
  throw new Error('Redirect limit exceeded');
}

export async function serveProxiedAsset(request, response, { mode = 'image' } = {}) {
  if (!['GET', 'HEAD'].includes(request.method || 'GET')) {
    return sendProxyError(response, 405, 'Method Not Allowed');
  }
  const reqUrl = new URL(request.url, 'http://localhost');
  const targetUrl = String(reqUrl.searchParams.get('url') || '').trim();
  const sig = String(reqUrl.searchParams.get('sig') || '').trim();
  if (!targetUrl) return sendProxyError(response, 400, 'Missing url parameter');

  const signed = verifyProxyAssetSignature(targetUrl, sig);
  const allowLegacy = mode === 'pdf' ? isSafeLegacyPdfHost(targetUrl) : isLegacyAllowedImageHost(targetUrl);
  if (!signed && !allowLegacy) {
    return sendProxyError(response, 403, 'URL is neither signed nor on the trusted media allowlist');
  }

  try {
    if (mode === 'pdf') {
      const wantDownload = reqUrl.searchParams.get('download') === '1';
      const filename = safeDownloadFilename(reqUrl.searchParams.get('name') || 'document.pdf');
      const asciiFilename = filename.replace(/[^\x20-\x7e]/g, '').replace(/[";\\]/g, '').replace(/\s+/g, '_').replace(/^_+|_+$/g, '').trim() || 'document.pdf';
      const safeAsciiPdf = asciiFilename.toLowerCase().endsWith('.pdf') ? asciiFilename : `${asciiFilename}.pdf`;
      const upstream = await openVerifiedPdfStream(targetUrl, {
        rangeHeader: request.headers?.range || '',
        method: request.method || 'GET'
      });
      const headers = {
        'content-type': 'application/pdf',
        'x-content-type-options': 'nosniff',
        'cache-control': 'private, max-age=1800',
        'content-disposition': `${wantDownload ? 'attachment' : 'inline'}; filename="${safeAsciiPdf}"; filename*=UTF-8''${encodeURIComponent(filename)}`
      };
      if (upstream.contentLength > 0) headers['content-length'] = upstream.contentLength;
      if (upstream.contentRange) headers['content-range'] = upstream.contentRange;
      if (upstream.acceptRanges) headers['accept-ranges'] = upstream.acceptRanges;

      if (request.method === 'HEAD' || !upstream.res.body) {
        try { await upstream.res.body?.cancel(); } catch {}
        response.writeHead(upstream.res.status === 206 ? 206 : 200, headers);
        return response.end();
      }

      const reader = upstream.res.body.getReader();
      const firstRead = await reader.read();
      if (firstRead.done || !firstRead.value?.length) {
        try { reader.releaseLock(); } catch {}
        throw new Error('Empty PDF payload');
      }
      const firstChunk = Buffer.from(firstRead.value);
      const magic = firstChunk.subarray(0, 8).toString('latin1');
      if (upstream.isHeadOffset && !magic.startsWith('%PDF-') && !ALLOWED_PDF_MIME_RE.test(upstream.rawType)) {
        try { await reader.cancel(); } catch {}
        throw new Error('Upstream payload is not a valid PDF document');
      }

      response.writeHead(upstream.res.status === 206 ? 206 : 200, headers);
      let streamedBytes = firstChunk.length;
      if (streamedBytes > MAX_PDF_BYTES) {
        try { await reader.cancel(); } catch {}
        response.destroy();
        return;
      }
      const nodeStream = new Readable({
        async read() {
          try {
            const { done, value } = await reader.read();
            if (done) {
              this.push(null);
              return;
            }
            const chunk = Buffer.from(value);
            streamedBytes += chunk.length;
            if (streamedBytes > MAX_PDF_BYTES) {
              try { await reader.cancel(); } catch {}
              this.destroy(new Error('Remote asset exceeds size limit'));
              return;
            }
            this.push(chunk);
          } catch (err) {
            this.destroy(err);
          }
        },
        destroy(err, cb) {
          Promise.resolve(reader.cancel()).catch(() => {}).finally(() => cb(err));
        }
      });
      nodeStream.on('error', () => {
        if (!response.destroyed) response.destroy();
      });
      response.on('close', () => {
        if (!nodeStream.destroyed) nodeStream.destroy();
      });
      response.write(firstChunk);
      nodeStream.pipe(response);
      return;
    }

    const asset = await fetchVerifiedRemoteAsset(targetUrl, { mode });
    const headers = {
      'content-type': asset.contentType,
      'content-length': asset.buffer.length,
      'x-content-type-options': 'nosniff',
      'cache-control': 'public, max-age=3600'
    };
    response.writeHead(200, headers);
    if (request.method === 'HEAD') return response.end();
    return response.end(asset.buffer);
  } catch (err) {
    const status = /blocked|forbidden|DNS|SSRF|Invalid (?:URL|asset|port)|Unsupported|trusted/i.test(err?.message || '') ? 403 : 502;
    return sendProxyError(response, status, err?.message || 'Proxy fetch failed');
  }
}
