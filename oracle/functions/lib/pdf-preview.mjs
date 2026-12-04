// JISR_CB_FIX88: page-1 PNG preview of a public PDF. Same gate as /api/proxy-file (signed URL or trusted host), SSRF-checked fetch, 25 MB render cap, 20 s render limit, small cache.
import { spawn } from 'node:child_process';
import { fetchVerifiedRemoteAsset, isSafeLegacyPdfHost } from './asset-proxy.mjs';
import { verifyProxyAssetSignature } from './proxy-sign.mjs';
const MAX_RENDER_BYTES = 25 * 1024 * 1024; const cache = new Map(); const CACHE_MAX = 20;
const PY = 'import sys,fitz\nd=fitz.open(stream=sys.stdin.buffer.read(),filetype="pdf")\nif d.page_count<1: sys.exit(2)\np=d[0]; z=min(2.0,900.0/max(p.rect.width,1))\nsys.stdout.buffer.write(p.get_pixmap(matrix=fitz.Matrix(z,z)).tobytes("png"))\n';
export function renderPdfPage1(buf) {
  return new Promise((resolve, reject) => {
    const c = spawn('python3', ['-c', PY], { stdio: ['pipe', 'pipe', 'ignore'] }); const out = []; let n = 0;
    const t = setTimeout(() => { c.kill('SIGKILL'); reject(new Error('render timeout')); }, 20000);
    c.stdout.on('data', d => { n += d.length; if (n > 8 * 1024 * 1024) { c.kill('SIGKILL'); } else out.push(d); });
    c.on('error', e => { clearTimeout(t); reject(e); });
    c.on('close', code => { clearTimeout(t); const b = Buffer.concat(out); code === 0 && b.length > 100 ? resolve(b) : reject(new Error('render failed')); });
    c.stdin.on('error', () => {}); c.stdin.end(buf);
  });
}
function err(res, s, m) { if (!res.headersSent) { res.writeHead(s, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify({ error: m })); } }
export async function servePdfPreview(request, response) {
  if (!['GET', 'HEAD'].includes(request.method || 'GET')) return err(response, 405, 'Method Not Allowed');
  const q = new URL(request.url, 'http://localhost'); const url = String(q.searchParams.get('url') || '').trim(); const sig = String(q.searchParams.get('sig') || '').trim();
  if (!url) return err(response, 400, 'Missing url parameter');
  if (!verifyProxyAssetSignature(url, sig) && !isSafeLegacyPdfHost(url)) return err(response, 403, 'URL is neither signed nor on the trusted allowlist');
  try {
    let png = cache.get(url);
    if (!png) {
      const a = await fetchVerifiedRemoteAsset(url, { mode: 'pdf', timeoutMs: 30000 });
      if (a.buffer.length > MAX_RENDER_BYTES) return err(response, 413, 'PDF too large for preview');
      png = await renderPdfPage1(a.buffer); cache.set(url, png); while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value);
    }
    response.writeHead(200, { 'content-type': 'image/png', 'cache-control': 'private, max-age=1800', 'x-content-type-options': 'nosniff', 'content-length': png.length });
    response.end(request.method === 'HEAD' ? undefined : png);
  } catch (e) { err(response, 502, 'Preview unavailable'); }
}
