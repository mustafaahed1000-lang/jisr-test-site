// JISR_CB_FIX89: first-page PNG preview of a public Word file (.doc/.docx) hosted on qou.edu. Any public http(s) host: DNS public-IP check on every hop, max 3 manual redirects, 15 MB cap,
// one LibreOffice conversion at a time (45 s limit), PyMuPDF renders page 1. Cached.
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { assertPublicHttpAssetUrl } from './proxy-sign.mjs';
import { renderPdfPage1 } from './pdf-preview.mjs';
const MAX = 15 * 1024 * 1024; const cache = new Map(); let chain = Promise.resolve();
export { fetchCapped };
export function isAllowedWordUrl(raw) {
  try { const u = new URL(String(raw)); return u.protocol === 'https:' && !u.username && !u.password && (!u.port || u.port === '443') && /\.(docx?|pdf)$/i.test(u.pathname); } catch { return false; }
}
function sniff(buf) {
  if (buf.subarray(0, 5).toString('latin1') === '%PDF-') return 'pdf';
  if (buf[0] === 0x50 && buf[1] === 0x4b && buf.includes(Buffer.from('word/'))) return 'docx';
  if (buf.subarray(0, 4).toString('hex') === 'd0cf11e0') return 'doc';
  return '';
}
async function fetchCapped(startUrl) {
  let url = startUrl;
  for (let hop = 0; hop <= 3; hop++) {
    await assertPublicHttpAssetUrl(url, { allowHttp: false }); // https only; invalid TLS certificates are rejected by fetch; DNS-resolves and rejects private/loopback/link-local/metadata addresses, re-checked on every hop
    const r = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 (compatible; JisrPreview/1.0)' }, signal: AbortSignal.timeout(25000) });
    if (r.status >= 300 && r.status < 400) {
      const loc = r.headers.get('location'); if (!loc) throw new Error('bad redirect');
      const next = new URL(loc, url); if (next.protocol !== 'https:' || next.username || next.password) throw new Error('bad redirect');
      url = next.href; continue;
    }
    if (!r.ok) throw Object.assign(new Error('upstream ' + r.status), { status: 502 });
    if (Number(r.headers.get('content-length') || 0) > MAX) throw Object.assign(new Error('too large'), { status: 413 });
    const chunks = []; let n = 0;
    for await (const c of r.body) { n += c.length; if (n > MAX) throw Object.assign(new Error('too large'), { status: 413 }); chunks.push(c); }
    return Buffer.concat(chunks);
  }
  throw new Error('too many redirects');
}
function convert(buf, ext) {
  return new Promise(async (resolve, reject) => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'wprev-'));
    const done = async (err, val) => { await fs.rm(dir, { recursive: true, force: true }).catch(() => {}); err ? reject(err) : resolve(val); };
    try {
      const inp = path.join(dir, 'in' + ext); await fs.writeFile(inp, buf);
      const c = spawn('soffice', ['--headless', '--norestore', `-env:UserInstallation=file://${dir}/profile`, '--convert-to', 'pdf', '--outdir', dir, inp], { stdio: 'ignore' });
      const t = setTimeout(() => c.kill('SIGKILL'), 45000);
      c.on('error', e => { clearTimeout(t); done(e); });
      c.on('close', async () => { clearTimeout(t); try { done(null, await fs.readFile(path.join(dir, 'in.pdf'))); } catch (e) { done(new Error('convert failed')); } });
    } catch (e) { done(e); }
  });
}
function err(res, s, m) { if (!res.headersSent) { res.writeHead(s, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify({ error: m })); } }
export async function serveWordPreview(request, response) {
  if (!['GET', 'HEAD'].includes(request.method || 'GET')) return err(response, 405, 'Method Not Allowed');
  { /* JISR_CB_FIX116 per-visitor rate limit: 12 previews / 5 min */
    const ip = String(request.headers['x-real-ip'] || request.socket?.remoteAddress || '').trim(); const now = Date.now();
    globalThis.__wpRate = globalThis.__wpRate || new Map(); const arr = (globalThis.__wpRate.get(ip) || []).filter(t => now - t < 300000);
    if (arr.length >= 12) return err(response, 429, 'Too many previews, try again in a few minutes');
    arr.push(now); globalThis.__wpRate.set(ip, arr); if (globalThis.__wpRate.size > 5000) globalThis.__wpRate.clear();
  }
  const url = String(new URL(request.url, 'http://localhost').searchParams.get('url') || '').trim();
  if (!isAllowedWordUrl(url)) return err(response, 403, 'Only public https .doc/.docx/.pdf URLs with a valid certificate');
  try {
    let png = cache.get(url);
    if (!png) {
      const buf = await fetchCapped(url); if (!buf.length) return err(response, 502, 'Empty file');
      const kind = sniff(buf); if (!kind) return err(response, 415, 'Not a PDF or Word file');
      let pdf = buf;
      if (kind !== 'pdf') { const job = chain.then(() => convert(buf, kind === 'docx' ? '.docx' : '.doc')); chain = job.catch(() => {}); pdf = await job; }
      png = await renderPdfPage1(pdf); cache.set(url, png); while (cache.size > 20) cache.delete(cache.keys().next().value);
    }
    response.writeHead(200, { 'content-type': 'image/png', 'cache-control': 'private, max-age=1800', 'x-content-type-options': 'nosniff', 'content-length': png.length });
    response.end(request.method === 'HEAD' ? undefined : png);
  } catch (e) { err(response, e && e.status ? e.status : 502, 'Preview unavailable'); }
}
