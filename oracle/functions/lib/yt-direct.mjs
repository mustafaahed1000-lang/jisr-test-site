// JISR_YTDIRECT: latest videos of the official YouTube channel (public channel page, no login).
const cacheM = new Map(); const TTL = 15 * 60 * 1000;
export async function fetchYoutubeChannelVideos(handle = '@qouchannel7439', want = 4) {
  const hitc = cacheM.get(handle); if (hitc && Date.now() - hitc.at < TTL) return hitc.v.slice(0, want);
  try {
    const res = await fetch(`https://www.youtube.com/${handle}/videos`, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', 'accept-language': 'ar,en;q=0.8', cookie: 'SOCS=CAI' }, signal: AbortSignal.timeout(7000) });
    if (!res.ok) return [];
    const html = await res.text();
    const m = html.match(/var ytInitialData\s*=\s*(\{.*?\});<\/script>/s);
    if (!m) return [];
    const data = JSON.parse(m[1]); const out = []; const seen = new Set();
    const walk = n => { if (!n || typeof n !== 'object' || out.length >= 8) return;
      if (n.videoRenderer?.videoId) { const v = n.videoRenderer; const id = v.videoId; if (!seen.has(id)) { seen.add(id);
        out.push({ id, title: v.title?.runs?.map(r => r.text).join('') || v.title?.simpleText || 'فيديو من قناة الجامعة', published: v.publishedTimeText?.simpleText || '' }); } return; }
      if (n.lockupViewModel?.contentId && /^[\w-]{11}$/.test(n.lockupViewModel.contentId)) { const l = n.lockupViewModel; const id = l.contentId; if (!seen.has(id)) { seen.add(id);
        const rows = l.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows || [];
        const parts = rows.flatMap(r => (r.metadataParts || []).map(p => p.text?.content || '')).filter(Boolean);
        out.push({ id, title: l.metadata?.lockupMetadataViewModel?.title?.content || 'فيديو من قناة الجامعة', published: parts.find(x => /(?:منذ|ago|قبل)/.test(x)) || parts[parts.length - 1] || '' }); } return; }
      if (Array.isArray(n)) n.forEach(walk); else Object.values(n).forEach(walk); };
    walk(data);
    if (out.length) cacheM.set(handle, { at: Date.now(), v: out });
    return out.slice(0, want);
  } catch { return []; }
}

const ytWarm = () => fetchYoutubeChannelVideos("@qouchannel7439", 4).catch(() => {}); setTimeout(ytWarm, 6000).unref?.(); setInterval(ytWarm, 14 * 60 * 1000).unref?.();
