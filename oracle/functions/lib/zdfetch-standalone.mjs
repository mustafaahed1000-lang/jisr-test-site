// OPTIONAL standalone variant (recommended): zendriver fallback reader only. No imports, no dependency on other lib modules.
// Off unless JISR_ZDFETCH=1. Talks to a loopback fetcher (default 127.0.0.1:8006) with a Bearer token from JISR_ZDFETCH_TOKEN.
// Only touches sources whose content is thin (<200 chars) or looks like a block page. Never QOU-parser hosts' social/login hosts. One try per URL, 14s timeout, falls back to the original content.
const SKIP_HOST = /(^|\.)(facebook\.com|instagram\.com|t\.me|x\.com|twitter\.com|youtube\.com|youtu\.be|tiktok\.com|scribd\.com|zamayl\.com)$/i;
const BLOCKED_RE = /cloudflare|captcha|just a moment|verify you are human|checking your browser|attention required|access denied/i;
const MIN_CLEAN_CHARS = 400, MAX_SLICE_CHARS = 2000;
const tried = new Set();
export function isBlockedOrEmpty(text, statusCode) {
  if (statusCode === 403 || statusCode === 429) return true;
  const t = String(text || '');
  return t.length < 200 || BLOCKED_RE.test(t.slice(0, 3000));
}
export async function enrichSourcesWithZendriver(response, { max = 3, base = process.env.JISR_ZDFETCH_URL || 'http://127.0.0.1:8006', token = process.env.JISR_ZDFETCH_TOKEN || '', timeoutMs = 14000, fetchImpl = fetch } = {}) {
  try {
    if (process.env.JISR_ZDFETCH !== '1' || !token || !response || response.status >= 400 || !/json/i.test(response.headers.get('content-type') || '')) return response;
    const data = JSON.parse(await response.clone().text());
    if (!Array.isArray(data.sources) || !data.sources.length) return response;
    const cands = data.sources.filter(s => { try { const u = new URL(s?.url); return /^https?:$/.test(u.protocol) && !SKIP_HOST.test(u.hostname) && !tried.has(s.url) && isBlockedOrEmpty(s.content || s.snippet || '', s.statusCode); } catch { return false; } }).slice(0, max);
    if (!cands.length) return response;
    let replaced = 0;
    for (const s of cands) {
      tried.add(s.url);
      try {
        const r = await fetchImpl(base.replace(/\/+$/, '') + '/fetch', { method: 'POST', signal: AbortSignal.timeout(timeoutMs), headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ url: s.url }) });
        if (!r.ok) continue;
        const d = await r.json();
        const text = String(d?.text || '');
        if (d?.status === 'success' && text.length >= MIN_CLEAN_CHARS) { s.content = text.slice(0, MAX_SLICE_CHARS); s.extractor = 'zendriver'; replaced++; }
      } catch { /* keep original content */ }
    }
    if (!replaced) return response;
    const headers = new Headers(response.headers); headers.delete('content-length');
    return new Response(JSON.stringify(data), { status: response.status, headers });
  } catch { return response; }
}
