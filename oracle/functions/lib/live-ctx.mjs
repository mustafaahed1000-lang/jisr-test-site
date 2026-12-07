// JISR live view (flag JISR_LIVE_VIEW=1): per-request stream id (sid) carried with AsyncLocalStorage.
// The chat page sends header x-live-sid (32 hex). Steps go to the local relay; the sid is added to calls to the fetcher.
import { AsyncLocalStorage } from 'node:async_hooks';
export const liveCtx = new AsyncLocalStorage();
const SID = /^[a-f0-9]{32}$/;
const ON = () => process.env.JISR_LIVE_VIEW === '1';
const ping = (sid, body) => { try { fetch('http://127.0.0.1:8895/step', { method: 'POST', body: JSON.stringify({ ...body, sid }), signal: AbortSignal.timeout(2000) }).catch(() => {}); } catch {} };
export function livePing(body) { if (!ON()) return; const sid = liveCtx.getStore()?.sid; if (sid || process.env.JISR_LIVE_ADMIN === '1') ping(sid, body); }
export async function liveRun(request, fn) {
  if (!ON()) return fn(request);
  let h = ''; try { h = request?.headers?.get?.('x-live-sid') || ''; } catch {}
  const sid = SID.test(h) ? h : undefined;
  if (!sid && process.env.JISR_LIVE_ADMIN !== '1') return fn(request);
  const runN = (globalThis.__liveRunN = globalThis.__liveRunN || new Map()); const myN = (runN.get(sid) || 0) + 1; runN.set(sid, myN); /* JISR_LIVE_END_DELAY: the live tour runs after the answer; keep frames active until it is done */ return liveCtx.run({ sid }, async () => { ping(sid, { kind: 'start' }); try { return await fn(request); } finally { setTimeout(() => { if (runN.get(sid) === myN) { runN.delete(sid); ping(sid, { kind: 'end' }); } }, 30000).unref?.(); } });
}
function capt(path, body) { try { const j = JSON.parse(String(body || '{}')); if (path.startsWith('/google-ai') && j.q) livePing({ kind: 'search', query: String(j.q) }); else if ((path.startsWith('/fetch') || path.startsWith('/screenshot')) && /^https?:\/\//.test(String(j.url || ''))) livePing({ kind: 'open', url: String(j.url) }); } catch {} }
const orig = globalThis.fetch;
if (orig && !orig.__live) {
  const w = function (input, init) { try { if (ON()) { const st = liveCtx.getStore(); const base = process.env.JISR_AGENT_FETCH_URL || ''; const u = typeof input === 'string' ? input : input?.url; if (st?.sid && base && String(u).startsWith(base) && !(init && init.headers && (init.headers['x-live-off'] || init.headers['X-Live-Off']))) { init = { ...(init || {}), headers: { ...((init && init.headers) || {}), 'x-live-sid': st.sid } }; capt(String(u).slice(base.length), init.body); } } } catch {} return orig.call(this, input, init); };
  w.__live = true; globalThis.fetch = w;
}
