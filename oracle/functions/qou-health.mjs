import { json } from './lib/portal.mjs';
import { getQouHealth } from './lib/qou-directory.mjs';
import { browserStatus } from './lib/persistent-browser.mjs';
// JISR_CB_FIX70 (D5): passive per-host health, built from real fetch outcomes. No outbound probes.
export default async request => {
  if (request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405);
  const hosts = getQouHealth();
  const out = {};
  for (const [h, v] of Object.entries(hosts)) out[h] = { ...v, status: v.lastOk && (!v.lastFail || v.lastOk >= v.lastFail) ? 'reachable' : (v.lastOk ? 'degraded' : 'unreachable') };
  return json({ hosts: out, browser: browserStatus(), checkedAt: new Date().toISOString() });
};
