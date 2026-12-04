import sys
import json
import yt_dlp

def search_youtube(query, max_results=5):
    ydl_opts = {
        'extract_flat': True,
        'quiet': True,
        'skip_download': True,
        'no_warnings': True,
        'socket_timeout': 10,
    }
    search_term = f"ytsearch{max_results}:{query}"
    results = []
    for attempt in range(2):
        try:
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                data = ydl.extract_info(search_term, download=False)
                entries = data.get('entries', []) if data else []
                for entry in entries:
                    if not entry:
                        continue
                    vid_id = entry.get('id')
                    if not vid_id:
                        continue
                    title = entry.get('title') or ''
                    uploader = entry.get('uploader') or entry.get('channel') or ''
                    duration = entry.get('duration')
                    thumbnails = entry.get('thumbnails') or []
                    thumb_url = thumbnails[-1].get('url') if thumbnails else f"https://i.ytimg.com/vi/{vid_id}/hqdefault.jpg"
                    results.append({
                        'id': vid_id,
                        'url': f"https://www.youtube.com/watch?v={vid_id}",
                        'title': title,
                        'uploader': uploader,
                        'duration': duration,
                        'thumbnail': thumb_url,
                        'sourceType': 'YouTube',
                        'content': f"فيديو YouTube: {title} بواسطة {uploader}"
                    })
            if results:
                break
        except Exception as e:
            if attempt == 1:
                sys.stderr.write(f"yt-dlp error: {e}\n")
    return results

if __name__ == '__main__':
    query = sys.argv[1] if len(sys.argv) > 1 else 'اغنية مولانا'
    limit = int(sys.argv[2]) if len(sys.argv) > 2 else 5
    out = search_youtube(query, limit)
    print(json.dumps(out, ensure_ascii=False))
