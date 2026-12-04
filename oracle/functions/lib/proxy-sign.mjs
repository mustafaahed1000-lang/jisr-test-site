import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import net from 'node:net';

function signingKey() {
  const seed = process.env.PROXY_SIGNING_SECRET
    || process.env.TOGETHER_API_KEY
    || process.env.GEMINI_API_KEYS
    || 'jisr-local-asset-proxy-key';
  return crypto.createHash('sha256').update(String(seed)).digest();
}

export function signProxyAsset(rawUrl) {
  const value = String(rawUrl || '').trim();
  if (!value) return '';
  return crypto.createHmac('sha256', signingKey()).update(value).digest('hex').slice(0, 24);
}

export function verifyProxyAssetSignature(rawUrl, sig) {
  const expected = signProxyAsset(rawUrl);
  const provided = String(sig || '').trim().toLowerCase();
  if (!expected || provided.length !== expected.length || !/^[0-9a-f]+$/.test(provided)) return false;
  return crypto.timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(provided, 'utf8'));
}

export function isBlockedIpAddress(ip) {
  const clean = String(ip || '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!clean) return true;
  if (clean.startsWith('::ffff:')) return isBlockedIpAddress(clean.slice(7));
  if (net.isIPv4(clean)) {
    const parts = clean.split('.').map(Number);
    if (parts.length !== 4 || parts.some(n => Number.isNaN(n) || n < 0 || n > 255)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(clean)) {
    if (clean === '::' || clean === '::1') return true;
    if (/^(?:fc|fd)[0-9a-f]{2}:/i.test(clean) || /^fe[89ab][0-9a-f]:/i.test(clean)) return true;
    return false;
  }
  return true;
}

export async function assertPublicHttpAssetUrl(rawUrl, { allowHttp = false } = {}) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || '').trim());
  } catch {
    throw new Error('Invalid URL');
  }
  if (!(parsed.protocol === 'https:' || (allowHttp && parsed.protocol === 'http:'))) {
    throw new Error('Unsupported URL scheme');
  }
  if (parsed.username || parsed.password) throw new Error('Credentials in URL are forbidden');
  const host = (parsed.hostname || '').toLowerCase();
  if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') || host.endsWith('.localhost')) {
    throw new Error('Blocked internal hostname');
  }
  if (net.isIP(host)) {
    if (isBlockedIpAddress(host)) throw new Error('Blocked internal IP');
    return parsed;
  }
  const records = await dns.lookup(host, { all: true }).catch(() => []);
  if (!records.length) throw new Error('DNS lookup failed');
  for (const rec of records) {
    if (isBlockedIpAddress(rec.address)) throw new Error('Hostname resolved to blocked IP');
  }
  return parsed;
}
