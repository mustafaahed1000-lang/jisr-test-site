// JISR_CB_FIX56: safe text extraction for qou.edu .docx files (content relevance for Word discovery).
// https only, host qou.edu or subdomain, DNS answer must be public and the connection is pinned to it, no redirects,
// byte/time caps, zip-bomb guard (entry size declared and actually inflated size capped), only word/document.xml is read.
import https from 'node:https';
import dns from 'node:dns/promises';
import net from 'node:net';
import { createRequire } from 'node:module';
import { isPrivateIp } from './safe-egress-proxy.mjs';
const JSZip = createRequire(import.meta.url)('jszip');
const MAX_BYTES = 5 * 1024 * 1024, MAX_XML = 8 * 1024 * 1024, TIMEOUT = 20000;
export function xmlToText(xml) {
  return String(xml || '').replace(/<w:tab\/>/g, ' ').replace(/<\/w:p>/g, '\n').replace(/<w:br\/>/g, '\n').replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n').trim();
}
export async function fetchQouDocxBytes(url) {
  const u = new URL(url);
  if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new Error('scheme');
  const h = u.hostname.toLowerCase();
  if (!(h === 'qou.edu' || h.endsWith('.qou.edu'))) throw new Error('host_not_allowed');
  if (u.username || u.password || (u.port && !['80', '443'].includes(u.port))) throw new Error('bad_url');
  // plain http on qou.edu is upgraded to https (the site redirects anyway); we never speak plain http
  const rs = await dns.lookup(h, { all: true });
  if (!rs.length || !rs.every(r => !isPrivateIp(r.address))) throw new Error('non_public');
  const ip = rs[0].address;
  return await new Promise((resolve, reject) => {
    const req = https.request({ host: ip, port: 443, servername: h, method: 'GET', path: u.pathname + u.search, headers: { host: h, 'user-agent': 'Mozilla/5.0 (compatible; JisrBot/1.0)', accept: '*/*' }, timeout: TIMEOUT }, res => {
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('http_' + res.statusCode)); }
      const chunks = []; let n = 0;
      res.on('data', c => { n += c.length; if (n > MAX_BYTES) { req.destroy(new Error('too_big')); } else chunks.push(c); });
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    });
    req.on('timeout', () => req.destroy(new Error('timeout'))); req.on('error', reject); req.end();
  });
}
export async function readQouDocx(url) {
  try {
    const buf = await fetchQouDocxBytes(url);
    if (buf.length < 4 || buf[0] !== 0x50 || buf[1] !== 0x4b) return '';
    const zip = await JSZip.loadAsync(buf);
    const f = zip.file('word/document.xml');
    if (!f) return '';
    if ((f._data?.uncompressedSize || 0) > MAX_XML) return '';
    const xml = await f.async('string');
    if (xml.length > MAX_XML) return '';
    return xmlToText(xml).slice(0, 60000);
  } catch { return ''; }
}
