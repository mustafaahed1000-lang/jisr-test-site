const PLACEHOLDER_URL_RE = /(?:(?<![\p{L}\p{N}])(?:رقم_|معرف_)|\[[^\]]*\]|\{[^}]*\}|(?:=|\?|\/)\.\.\.(?:$|&|#))/iu;
const INLINE_PLACEHOLDER_BRACKET_RE = /\[\s*(?:رقم_|معرف_|ضع_|أدخل_|ID|NUMBER|COURSE_ID)[^\]]*\]/i;

function safeDecodeForPlaceholderCheck(rawUrl) {
  let current = String(rawUrl || '');
  for (let i = 0; i < 2; i++) {
    try {
      const decoded = decodeURIComponent(current);
      if (decoded === current) break;
      current = decoded;
    } catch {
      break;
    }
  }
  return current;
}

export function hasPlaceholderUrl(textOrUrl) {
  const raw = String(textOrUrl || '');
  return PLACEHOLDER_URL_RE.test(raw) || PLACEHOLDER_URL_RE.test(safeDecodeForPlaceholderCheck(raw));
}

export function hasInlinePlaceholderInReply(replyText) {
  const text = String(replyText || '');
  if (INLINE_PLACEHOLDER_BRACKET_RE.test(text)) return true;
  return extractUrlsFromText(text).some(url => hasPlaceholderUrl(url));
}

export function extractUrlsFromText(text) {
  const input = String(text || '');
  const urls = [];
  const seen = new Set();
  const matches = input.match(/https?:\/\/[^\s<>"')\]`]+/gi) || [];
  for (const raw of matches) {
    const cleaned = raw.replace(/[.,،:;!?)]+$/, '');
    if (!seen.has(cleaned)) {
      seen.add(cleaned);
      urls.push(cleaned);
    }
  }
  return urls;
}

export function normalizeAuditTokens(text) {
  const stop = new Set(['في', 'من', 'على', 'عن', 'مع', 'الى', 'إلى', 'ما', 'هي', 'هو', 'هذا', 'هذه', 'التي', 'الذي', 'او', 'أو', 'ثم', 'بين', 'the', 'and', 'for', 'with']);
  return String(text || '')
    .normalize('NFKC')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(t => t.length >= 2 && !stop.has(t));
}

export function computeLexicalOverlapScore(claimText, evidenceText) {
  const claimTokens = [...new Set(normalizeAuditTokens(claimText))];
  if (!claimTokens.length) return 0;
  const rawEvidenceTokens = normalizeAuditTokens(evidenceText);
  const evidenceTokens = new Set(rawEvidenceTokens);
  for (const tok of rawEvidenceTokens) {
    const stem = tok.replace(/^(?:و|ف|ب|ك|ل)?(?:ال)?/, '');
    if (stem.length >= 2) evidenceTokens.add(stem);
  }
  let hits = 0;
  for (const token of claimTokens) {
    const bare = token.replace(/^(?:و|ف|ب|ك|ل)?(?:ال)?/, '');
    if (evidenceTokens.has(token) || (bare.length >= 2 && evidenceTokens.has(bare))) {
      hits += 1;
    }
  }
  return Number((hits / claimTokens.length).toFixed(3));
}

export async function auditUrlReachability(rawUrl, targetBaseUrl = 'https://xn--rgbkf.store', { expect = 'any', timeoutMs = expect === 'pdf' ? 20_000 : 12_000 } = {}) {
  let resolved;
  try {
    resolved = rawUrl.startsWith('/') ? new URL(rawUrl, targetBaseUrl).href : new URL(rawUrl).href;
  } catch {
    return { url: rawUrl, ok: false, status: 0, contentType: '', isPdfMagic: false, error: 'INVALID_URL' };
  }
  if (hasPlaceholderUrl(resolved)) {
    return { url: resolved, ok: false, status: 0, contentType: '', isPdfMagic: false, error: 'PLACEHOLDER_URL' };
  }
  try {
    const res = await fetch(resolved, {
      method: 'GET',
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
        range: expect === 'pdf' || expect === 'image' ? 'bytes=0-1023' : 'bytes=0-4095'
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs)
    });
    const ct = String(res.headers.get('content-type') || '').toLowerCase();
    const buf = Buffer.from(await res.arrayBuffer());
    const prefix = buf.subarray(0, 8).toString('latin1');
    const isPdfMagic = prefix.startsWith('%PDF-');
    const isImageMime = ct.startsWith('image/');
    let ok = res.ok;
    if (expect === 'image') ok = res.ok && isImageMime && buf.length > 100;
    else if (expect === 'pdf') ok = res.ok && (ct.includes('pdf') || isPdfMagic);
    return {
      url: resolved,
      finalUrl: res.url || resolved,
      ok,
      status: res.status,
      contentType: ct,
      bytesSampled: buf.length,
      isPdfMagic,
      isImageMime,
      error: ok ? '' : `HTTP_${res.status}_${ct || 'unknown'}`
    };
  } catch (error) {
    return {
      url: resolved,
      ok: false,
      status: 0,
      contentType: '',
      isPdfMagic: false,
      error: error?.message || String(error)
    };
  }
}

export async function auditResponseCitations(data, targetBaseUrl = 'https://xn--rgbkf.store') {
  const replyText = String(data?.reply || '');
  const replyUrls = extractUrlsFromText(replyText);
  const placeholderUrls = [
    ...replyUrls.filter(u => hasPlaceholderUrl(u)),
    ...(hasInlinePlaceholderInReply(replyText) ? ['INLINE_PLACEHOLDER_PATTERN'] : [])
  ];

  const sources = Array.isArray(data?.sources) ? data.sources : [];
  const images = Array.isArray(data?.images) ? data.images : [];
  const files = Array.isArray(data?.files) ? data.files : [];

  const urlsToVerify = [];
  for (const s of sources.slice(0, 3)) {
    if (s?.url) urlsToVerify.push({ url: s.url, kind: 'source', expect: 'any' });
  }
  for (const img of images.slice(0, 3)) {
    const checkUrl = img?.proxyUrl || img?.imageUrl || img?.url;
    if (checkUrl) urlsToVerify.push({ url: checkUrl, kind: 'image', expect: 'image' });
  }
  for (const f of files.slice(0, 3)) {
    const checkUrl = f?.downloadUrl || f?.url;
    if (checkUrl) urlsToVerify.push({ url: checkUrl, kind: 'file', expect: f?.isPdf ? 'pdf' : 'any' });
  }
  for (const u of replyUrls.slice(0, 3)) {
    if (!urlsToVerify.some(item => item.url === u)) {
      urlsToVerify.push({ url: u, kind: 'inline', expect: 'any' });
    }
  }

  const verifiedChecks = await Promise.all(
    urlsToVerify.map(async item => ({
      ...item,
      ...(await auditUrlReachability(item.url, targetBaseUrl, { expect: item.expect }))
    }))
  );

  const combinedEvidence = sources.map(s => `${s?.title || ''} ${s?.content || ''} ${s?.snippet || ''}`).join(' ');
  const lexicalOverlap = combinedEvidence ? computeLexicalOverlapScore(replyText, combinedEvidence) : null;

  const failedImages = verifiedChecks.filter(c => c.kind === 'image' && !c.ok);
  const failedFiles = verifiedChecks.filter(c => c.kind === 'file' && !c.ok);
  // Note: some third-party news sites return HTTP 403 to raw Range GET bots even when indexed via SearXNG; track separately
  const hardBrokenUrls = verifiedChecks.filter(c => (c.kind === 'image' || c.kind === 'file') && !c.ok);

  return {
    placeholderUrls,
    replyUrlCount: replyUrls.length,
    sourceCount: sources.length,
    imageCount: images.length,
    fileCount: files.length,
    lexicalOverlap,
    verifiedChecks,
    failedImages,
    failedFiles,
    hardBrokenUrls,
    citationPass: placeholderUrls.length === 0 && failedImages.length === 0 && failedFiles.length === 0
  };
}
