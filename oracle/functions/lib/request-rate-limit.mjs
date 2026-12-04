const WINDOW_MS = 60_000;

export function getClientIp(request) {
  const realIp = request?.headers?.get?.('x-real-ip');
  if (realIp?.trim()) return realIp.split(',')[0].trim().slice(0, 128);
  const netlifyIp = request?.headers?.get?.('x-nf-client-connection-ip');
  if (netlifyIp?.trim()) return netlifyIp.trim().slice(0, 128);
  const forwardedFor = request?.headers?.get?.('x-forwarded-for');
  return forwardedFor?.trim() ? forwardedFor.split(',')[0].trim().slice(0, 128) : '';
}

export function consumeRequestLimit(store, ip, limit, now = Date.now(), windowMs = WINDOW_MS) {
  if (!(store instanceof Map) || !ip) return { allowed: true, remaining: limit };

  // Prune stale entries so a long-lived Node process does not accumulate IPs.
  for (const [key, timestamps] of store) {
    const active = timestamps.filter(timestamp => now - timestamp < windowMs);
    if (active.length) store.set(key, active);
    else store.delete(key);
  }

  const active = store.get(ip) || [];
  if (active.length >= limit) return { allowed: false, remaining: 0 };
  active.push(now);
  store.set(ip, active);
  return { allowed: true, remaining: limit - active.length };
}
