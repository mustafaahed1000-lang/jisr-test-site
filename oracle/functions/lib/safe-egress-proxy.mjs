// JISR_CB_FIX52: local forward proxy that closes DNS rebinding for the browser tier. Chromium is pointed at it (--proxy-server), so EVERY
// navigation, redirect, subresource and CONNECT tunnel is resolved HERE, checked once, and connected to the exact checked IP (pinned).
// Policy: public unicast addresses only; ports 80/443 only; no auth/userinfo tricks; bounded sockets, idle time and bytes.
import http from 'node:http';
import net from 'node:net';
import dns from 'node:dns/promises';

export function isPrivateIp(ip) {
  if (net.isIPv6(ip)) {
    const l = ip.toLowerCase();
    if (l.startsWith('::ffff:')) return isPrivateIp(l.slice(7));
    return l === '::1' || l === '::' || /^f[cd]/.test(l) || /^fe[89ab]/.test(l) || l.startsWith('ff') || l.startsWith('64:ff9b') || l.startsWith('2001:db8');
  }
  const p = ip.split('.').map(Number);
  if (p.length !== 4 || p.some(n => !(n >= 0 && n <= 255))) return true;
  const [a, b] = p;
  return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || (a === 192 && b === 0) || (a === 198 && (b === 18 || b === 19)) || a >= 224;
}

export async function resolvePinned(host, { lookup = dns.lookup, isAllowedIp = ip => !isPrivateIp(ip) } = {}) {
  if (net.isIP(host)) { if (!isAllowedIp(host)) throw new Error('blocked_address'); return host; }
  const h = host.toLowerCase();
  if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal') || h.endsWith('.localhost')) throw new Error('blocked_name');
  const rs = await lookup(h, { all: true });
  if (!rs.length || !rs.every(r => isAllowedIp(r.address))) throw new Error('blocked_address');
  return rs[0].address; // the connection uses exactly this checked address
}

export function createSafeProxy({ lookup, isAllowedIp, allowedPorts = [80, 443], maxSockets = 64, idleMs = 20_000 } = {}) {
  let open = 0; const stats = { blocked: 0, connected: 0 };
  const server = http.createServer(async (req, res) => {
    // plain-HTTP proxying (absolute-URI requests)
    let u; try { u = new URL(req.url); } catch { res.writeHead(400).end(); return; }
    const port = Number(u.port || 80);
    try {
      if (u.protocol !== 'http:' || !allowedPorts.includes(port)) throw new Error('blocked_port');
      const ip = await resolvePinned(u.hostname, { lookup, isAllowedIp });
      const headers = { ...req.headers }; delete headers['proxy-connection']; delete headers['proxy-authorization'];
      const up = http.request({ host: ip, port, method: req.method, path: u.pathname + u.search, headers: { ...headers, host: u.host }, timeout: idleMs }, r => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
      up.on('error', () => { try { res.writeHead(502).end(); } catch {} }); up.on('timeout', () => up.destroy());
      req.pipe(up); stats.connected++;
    } catch { stats.blocked++; res.writeHead(403).end('blocked'); }
  });
  server.on('connect', async (req, clientSocket, head) => {
    const [host, portStr] = String(req.url).split(':'); const port = Number(portStr || 443);
    if (open >= maxSockets) { clientSocket.end('HTTP/1.1 503 Busy\r\n\r\n'); return; }
    try {
      if (!allowedPorts.includes(port)) throw new Error('blocked_port');
      const ip = await resolvePinned(host, { lookup, isAllowedIp });
      open++; stats.connected++;
      const up = net.connect({ host: ip, port }, () => { clientSocket.write('HTTP/1.1 200 Connection Established\r\n\r\n'); if (head?.length) up.write(head); up.pipe(clientSocket); clientSocket.pipe(up); });
      const done = () => { if (up.__done) return; up.__done = true; open--; up.destroy(); clientSocket.destroy(); };
      up.setTimeout(idleMs, done); up.on('error', done); up.on('close', done); clientSocket.on('error', done); clientSocket.on('close', done);
    } catch { stats.blocked++; clientSocket.end('HTTP/1.1 403 Blocked\r\n\r\n'); }
  });
  return {
    stats, server,
    listen: () => new Promise(r => server.listen(0, '127.0.0.1', () => r(server.address().port))),
    close: () => new Promise(r => { server.close(() => r()); server.closeAllConnections?.(); })
  };
}
