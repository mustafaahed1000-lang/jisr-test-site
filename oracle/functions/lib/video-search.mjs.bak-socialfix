// JISR_CB_FIX98: video discovery through the keyless SearXNG "videos" category (YouTube, Brave, Bing, Dailymotion engines). Every URL comes from the engines' result list; the media guard probes them afterwards.
export async function searchSearxngVideos(query, { maxResults = 5, base = process.env.SEARXNG_BASE_URL || 'http://127.0.0.1:8091', fetchImpl = fetch } = {}) {
  try {
    const r = await fetchImpl(`${base.replace(/\/+$/, '')}/search?format=json&categories=videos&q=${encodeURIComponent(query)}`, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) return [];
    const d = await r.json(); const seen = new Set(); const out = [];
    for (const it of d.results || []) {
      const u = String(it.url || ''); const m = u.match(/^https:\/\/(?:www\.)?youtube\.com\/watch\?v=([\w-]{11})/) ;
      const tk = /^https:\/\/(?:www\.)?tiktok\.com\/@[\w.]+\/video\/\d+/.test(u);
      if (!m && !tk) continue; const key = m ? m[1] : u; if (seen.has(key)) continue; seen.add(key);
      const title = String(it.title || 'فيديو').trim();
      out.push({ url: m ? `https://www.youtube.com/watch?v=${m[1]}` : u.split('?')[0], title, sourceType: m ? 'YouTube' : 'TikTok', content: `${m ? 'فيديو YouTube' : 'فيديو TikTok'}: ${title}\n${String(it.content || '').slice(0, 200)}`, media: m ? [{ kind: 'صورة', url: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg`, title }] : [] });
      if (out.length >= maxResults) break;
    }
    return out;
  } catch { return []; }
}
