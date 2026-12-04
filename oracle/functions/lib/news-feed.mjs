// JISR_CB_FIX97: live university news feed ("اول باول"). Public pages only. Refreshes the existing news pipeline every N minutes,
// remembers first-seen time per item, marks items new for 24h. No model calls of its own beyond what the news pipeline already does.
import fs from 'node:fs';
const FILE = process.env.JISR_NEWS_FEED_FILE || '/home/ubuntu/jisr-cbdev/.news-feed.json';
const EVERY = Math.max(5, +(process.env.JISR_NEWS_FEED_MIN || 20)) * 60_000;
let state = { updatedAt: null, lastError: null, runs: 0, items: [] };
try { state = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch {}
const key = u => { try { const x = new URL(u); return x.origin + x.pathname.replace(/\/+$/, '') + (/viewEvent|post|id=/i.test(x.search) ? x.search : ''); } catch { return String(u); } };
let timer = null, busy = false, baseUrl = '';
export async function refreshNews(base) {
  if (busy) return; busy = true;
  try {
    const ask = async q => { const r = await fetch(base + '/api/university-assistant', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-news-feed': '1' }, body: JSON.stringify({ messages: [{ role: 'user', content: q + ' ' + Date.now() }] }), signal: AbortSignal.timeout(110000) }); return r.json(); };
    const d = await ask('ما آخر أخبار الجامعة؟'); /* JISR_CB_FIX118: also pull Instagram (only when META_AUTOMATION is on) */
    if (process.env.JISR_META_AUTOMATION === '1') { try { const di = await ask('اعرض لي آخر 3 منشورات من انستغرام جامعة القدس المفتوحة'); const ig = (di.newsGroups || []).filter(g => g.key === 'instagram' && (g.items || []).length); if (ig.length) d.newsGroups = [...(d.newsGroups || []).filter(g => g.key !== 'instagram'), ...ig]; } catch {} } const now = Date.now(); const first = !state.items.length; const known = new Map(state.items.map(i => [i.key, i]));
    const fresh = [];
    for (const g of d.newsGroups || []) for (const it of g.items || []) {
      if (!it.url) continue; const k = key(it.url); const old = known.get(k);
      const img = (it.media || []).find(m => m.type === 'image' || m.kind === 'صورة');
      fresh.push({ key: k, group: g.key, label: g.label || it.sourceType, title: String(it.title || '').slice(0, 800), url: it.url, date: it.date || '', isoDate: it.isoDate || '', image: img?.url || '', firstSeen: old?.firstSeen || now, baseline: old ? old.baseline : first, lastSeen: now });
    }
    if (fresh.length) { const keep = new Set(fresh.map(i => i.key)); state.items = [...fresh, ...state.items.filter(i => !keep.has(i.key) && now - i.lastSeen < 7 * 864e5)].slice(0, 60); state.lastError = null; }
    else state.lastError = 'no items returned';
    state.updatedAt = new Date(now).toISOString(); state.runs++; state.perSource = Object.fromEntries((d.newsGroups || []).map(g => [g.key, (g.items || []).length]));
    fs.writeFileSync(FILE, JSON.stringify(state));
  } catch (e) { state.lastError = String(e.message || e).slice(0, 120); } finally { busy = false; }
}
export function startNewsFeed(base) { if (timer || process.env.JISR_NEWS_FEED !== '1') return; baseUrl = base; setTimeout(() => { if (!state.updatedAt || Date.now() - Date.parse(state.updatedAt) >= EVERY) refreshNews(base); }, 8000); timer = setInterval(() => refreshNews(base), EVERY); timer.unref?.(); }
export function readNewsFeed() {
  const now = Date.now();
  if (baseUrl && !busy && (!state.updatedAt || now - Date.parse(state.updatedAt) >= EVERY)) refreshNews(baseUrl); // stale: refresh in the background, this call still answers from the cache instantly
  const items = [...state.items].sort((a, b) => (Date.parse(b.isoDate) || b.firstSeen) - (Date.parse(a.isoDate) || a.firstSeen)).map(i => ({ ...i, isNew: !i.baseline && now - i.firstSeen < 864e5 }));
  return { updatedAt: state.updatedAt, everyMinutes: EVERY / 60000, lastError: state.lastError, perSource: state.perSource || {}, items };
}
