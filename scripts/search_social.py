import sys
import os
import json
import re
import subprocess
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from bs4 import BeautifulSoup

SEARXNG_URL = os.environ.get('SEARXNG_URL', 'http://127.0.0.1:8091').rstrip('/')
UA_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    'Accept': 'application/json, text/html;q=0.9, */*;q=0.8',
    'Accept-Language': 'ar,en-US;q=0.9,en;q=0.8',
}


def clean_query(q):
    q = str(q or '').strip()
    q = re.sub(r'(?:^|\s)(?:طيب|أه|اه|أها|اها|يعني|يا\s*ريت|بخصوص|شو|ايش|إيش)(?=\s|$)', ' ', q, flags=re.IGNORECASE)
    q = re.sub(r'(?:^|\s)[وفب]?(?:افتح|إفتح|فتح|ادخل|إدخل|روح|اذهب|تصفح|زور|ابحث|إبحث|بحث|فتش|دور|جيبلي|جبلي|جيب|هاتلي|هات|أحضر|احضر|اعرض|إعرض|عرض|ورجيني|فرجيني|أرني|ارني|أظهر|اعطيني|أعطيني|اعطني|أعطني|اسحب|استخرج|لخص|اقرأ|اقرا|شوف|شوفلي|انظر|اطلع|شغل|شغلي|بدي|اريد|أريد|ممكن|لو\s*سمحت|من\s+فضلك|please|search\s+for|find)(?=\s|$)', ' ', q, flags=re.IGNORECASE)
    # Platforms must be matched before short prepositions like 'في' or 'من'
    q = re.sub(r'(?:فيسبوك|الفيسبوك|فيس\s*بوك|الفيس|فيس|facebook|fb|انستغرام|الإنستغرام|انستقرام|انستا|الإنستا|instagram|ig|تويتر|التويتر|تيوتر|twitter|تيك\s*توك|التيك\s*توك|تيكتوك|tiktok|يوتيوب|اليوتيوب|يتيوب|youtube|إكس|اكس|\bx\b)', ' ', q, flags=re.IGNORECASE)
    q = re.sub(r'(?:رابط|لينك|مباشر|link|url|فيديو|فيديوهات|مقطع|مقاطع|ريلز|ريل|reels?|شورتس|أغنية|اغنية|منشور|منشورات|تغريدة|تغريدات|بوست|بوستات|حساب|صفحة|آخر|اخر|أحدث|احدث|إن\s+وجد|ان\s+وجد|حول)', ' ', q, flags=re.IGNORECASE)
    q = re.sub(r'(?:\s+|^)(?:من|في|على|عن|بـ|لـ|مع)(?:\s+|$)', ' ', q, flags=re.IGNORECASE)
    q = re.sub(r'[؟?!.،,:;\"\'\\/]+', ' ', q)
    cleaned = re.sub(r'\s+', ' ', q).strip()
    return cleaned or re.sub(r'\s+', ' ', str(q or '')).strip()


def normalize_url(url):
    try:
        raw = str(url or '').strip()
        if not raw:
            return ''
        parsed = urllib.parse.urlparse(raw)
        if parsed.scheme not in ('http', 'https'):
            return ''
        host = (parsed.hostname or '').lower()
        if 'google.' in host and parsed.path in ('/url', '/goto'):
            qs = urllib.parse.parse_qs(parsed.query)
            for key in ('q', 'url'):
                candidate = (qs.get(key) or [''])[0].strip()
                if candidate.startswith(('http://', 'https://')):
                    return urllib.parse.urlparse(candidate).geturl()
            return ''
        if host.endswith('duckduckgo.com') and parsed.path in ('/l', '/l/'):
            qs = urllib.parse.parse_qs(parsed.query)
            candidate = (qs.get('uddg') or [''])[0].strip()
            if candidate.startswith(('http://', 'https://')):
                return urllib.parse.urlparse(candidate).geturl()
            return ''
        return parsed.geturl()
    except Exception:
        return ''


def relevance_bonus(query, title, content, url):
    tokens = [t.lower() for t in re.findall(r'[\p{L}\p{N}\w\u0600-\u06FF]{3,}' if False else r'[a-zA-Z0-9\u0600-\u06FF]{3,}', str(query or ''))]
    if not tokens:
        return 0
    hay = f"{title or ''} {content or ''} {url or ''}".lower()
    hits = sum(1 for t in set(tokens) if t in hay)
    return (hits * 25) if hits > 0 else -40


def fetch_tiktok_oembed(tiktok_url):
    if '/video/' not in tiktok_url and '/@' not in tiktok_url:
        return None
    endpoint = f"https://www.tiktok.com/oembed?url={urllib.parse.quote(tiktok_url, safe='')}"
    req = urllib.request.Request(endpoint, headers=UA_HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=3.5) as resp:
            data = json.loads(resp.read().decode('utf-8', errors='replace'))
            if not isinstance(data, dict) or data.get('code') not in (None, 0):
                return None
            title = re.sub(r'\s+', ' ', str(data.get('title') or '')).strip()
            author = str(data.get('author_name') or '').strip()
            handle = str(data.get('author_unique_id') or '').strip()
            thumb = str(data.get('thumbnail_url') or '').strip()
            media = []
            if thumb and thumb.startswith(('http://', 'https://')):
                media.append({'kind': 'صورة', 'url': thumb, 'title': title or f"فيديو تيك توك @{handle or author or 'TikTok'}"})
            label = f"{author} (@{handle})".strip() if handle else author
            return {
                'title': f"{label}: {title[:95]}" if label and title else (title[:110] or label),
                'content': f"{label + ': ' if label else ''}{title}" if (label or title) else '',
                'media': media,
            }
    except Exception:
        return None


def fetch_og_meta(page_url):
    req = urllib.request.Request(page_url, headers={
        'User-Agent': UA_HEADERS['User-Agent'],
        'Accept': 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'ar,en-US;q=0.9,en;q=0.8',
    })
    try:
        with urllib.request.urlopen(req, timeout=3.5) as resp:
            ctype = (resp.headers.get('Content-Type') or '').lower()
            if 'text/html' not in ctype:
                return None
            html = resp.read(140000).decode('utf-8', errors='ignore')
            soup = BeautifulSoup(html, 'html.parser')
            def meta(prop):
                el = soup.find('meta', property=prop) or soup.find('meta', attrs={'name': prop})
                return re.sub(r'\s+', ' ', str(el.get('content') or '')).strip() if el else ''
            title = meta('og:title') or (soup.title.get_text(' ', strip=True) if soup.title else '')
            desc = meta('og:description') or meta('description')
            img = meta('og:image')
            if img and any(bad in img.lower() for bad in ('rsrc.php', 'fb_icon', 'instagram_logo', 'favicon', 'logo-')):
                img = ''
            if any(bad in title.lower() for bad in ('log in', 'sign up', 'تسجيل الدخول')):
                title = ''
            media = [{'kind': 'صورة', 'url': img, 'title': title or 'صورة المنشور'}] if img.startswith(('http://', 'https://')) else []
            return {'title': title, 'content': desc, 'media': media}
    except Exception:
        return None


def is_junk_social_url(url, domain):
    u = url.lower()
    if '/search' in u or 'login' in u or '/help/' in u or '/privacy' in u or '/terms' in u:
        return True
    if domain == 'facebook.com':
        if 'apps.facebook.com' in u or '/watch/explore' in u or '/watch/hashtag' in u or '/marketplace' in u:
            return True
    if domain == 'instagram.com':
        if '/explore/locations' in u or '/accounts/' in u or '/directory/' in u:
            return True
    if domain == 'tiktok.com':
        if '/discover/' in u and '/video/' not in u:
            return True
    if domain in ('x.com', 'twitter.com'):
        if 'help.x.com' in u or 'help.twitter.com' in u or 'developer.' in u or '/i/flow' in u:
            return True
        if '/hashtag/' in u and '/status/' not in u:
            return False
    return False


def url_priority(url, domain):
    u = url.lower()
    if domain == 'tiktok.com':
        if '/video/' in u:
            return 100
        if '/@' in u and '/tag/' not in u:
            return 60
        if '/tag/' in u:
            return 25
    elif domain == 'instagram.com':
        if '/reel/' in u or '/p/' in u:
            return 100
        if '/explore/' not in u:
            return 60
    elif domain == 'facebook.com':
        if any(seg in u for seg in ('/posts/', '/reel/', '/videos/', '/permalink.php', 'story_fbid=', 'watch/?v=')):
            return 100
        if '/qouchannel' in u:
            return 85
        if '/watch/' not in u:
            return 55
    elif domain in ('x.com', 'twitter.com'):
        if '/status/' in u:
            return 100
        if '/search' not in u:
            return 60
    return 10


def fetch_x_syndication(tweet_url):
    m = re.search(r'/status/(\d+)', tweet_url)
    if not m:
        return None
    tweet_id = m.group(1)
    api_url = f"https://cdn.syndication.twimg.com/tweet-result?id={tweet_id}&token=x"
    req = urllib.request.Request(api_url, headers=UA_HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=3.5) as resp:
            data = json.loads(resp.read().decode('utf-8', errors='replace'))
            if not isinstance(data, dict) or not data.get('text'):
                return None
            user = data.get('user') or {}
            author_name = user.get('name') or ''
            screen_name = user.get('screen_name') or ''
            created_at = data.get('created_at') or ''
            text = re.sub(r'\s+', ' ', data.get('text') or '').strip()
            media = []
            for p in data.get('photos') or []:
                if p.get('url'):
                    media.append({'kind': 'صورة', 'url': p['url'], 'title': f"صورة منشور @{screen_name or 'X'}"})
            video = data.get('video') or {}
            if video.get('poster') and not media:
                media.append({'kind': 'صورة', 'url': video['poster'], 'title': f"غلاف فيديو @{screen_name or 'X'}"})
            for ent_m in (data.get('entities') or {}).get('media') or []:
                u = ent_m.get('media_url_https')
                if u and all(x['url'] != u for x in media):
                    media.append({'kind': 'صورة', 'url': u, 'title': f"وسائط منشور @{screen_name or 'X'}"})
            author_label = f"{author_name} (@{screen_name})".strip() if screen_name else author_name
            return {
                'title': f"{author_label}: {text[:95]}" if author_label else text[:110],
                'content': f"{author_label + ': ' if author_label else ''}{text}",
                'date': created_at,
                'isoDate': created_at[:10] if created_at else '',
                'media': media[:2],
            }
    except Exception:
        return None


def search_searxng(query_str, allowed_domains, limit=8, engines=''):
    endpoint = f"{SEARXNG_URL}/search?q={urllib.parse.quote_plus(query_str)}&format=json"
    if engines:
        endpoint += f"&engines={urllib.parse.quote_plus(engines)}"
    req = urllib.request.Request(endpoint, headers=UA_HEADERS)
    results = []
    try:
        with urllib.request.urlopen(req, timeout=6) as resp:
            data = json.loads(resp.read().decode('utf-8', errors='replace'))
            for item in data.get('results') or []:
                raw_url = normalize_url(item.get('url', ''))
                if not raw_url:
                    continue
                host = urllib.parse.urlparse(raw_url).hostname or ''
                host = host.lower().lstrip('www.').lstrip('m.')
                if not any(host == d or host.endswith('.' + d) for d in allowed_domains):
                    continue
                primary_domain = allowed_domains[0]
                if is_junk_social_url(raw_url, primary_domain):
                    continue
                thumb = item.get('img_src') or item.get('thumbnail_src') or item.get('thumbnail') or ''
                media = [{'kind': 'صورة', 'url': thumb, 'title': item.get('title') or 'صورة المقطع'}] if thumb else []
                results.append({
                    'url': raw_url,
                    'title': re.sub(r'\s+', ' ', item.get('title') or '').strip(),
                    'content': re.sub(r'\s+', ' ', item.get('content') or '').strip(),
                    'date': item.get('publishedDate') or '',
                    'media': media,
                    'score': url_priority(raw_url, primary_domain),
                })
                if len(results) >= limit * 2:
                    break
    except Exception:
        pass
    return results


def search_openserp(engine, query, domain, limit=5):
    try:
        full_q = f"site:{domain} {query}".strip()
        os_base = "http://127.0.0.1:" + str(7000) + "/mega/search"
        api_u = f"{os_base}?engines={urllib.parse.quote(engine)}&limit={limit}&text={urllib.parse.quote(full_q)}"
        req = urllib.request.Request(api_u, headers=UA_HEADERS)
        with urllib.request.urlopen(req, timeout=8) as resp:
            data = json.loads(resp.read().decode('utf-8', errors='replace'))
            results = []
            for item in data.get('results') or []:
                u = normalize_url(item.get('url', ''))
                t = item.get('title', '')
                snip = item.get('snippet') or item.get('description') or ''
                if u and domain in u and not is_junk_social_url(u, domain):
                    results.append({'url': u, 'title': t, 'content': snip, 'media': [], 'score': url_priority(u, domain) + (10 if engine == 'google' else 0)})
            return results
    except Exception:
        return []


def search_bing_html(query, domain, limit=5):
    full_q = f"site:{domain} {query}"
    url = "https://www.bing.com/search?q=" + urllib.parse.quote_plus(full_q) + "&setlang=ar"
    req = urllib.request.Request(url, headers={
        'User-Agent': UA_HEADERS['User-Agent'],
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'ar,en-US;q=0.9,en;q=0.8'
    })
    results = []
    try:
        with urllib.request.urlopen(req, timeout=4) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
            soup = BeautifulSoup(html, 'html.parser')
            for li in soup.select('li.b_algo'):
                a = li.select_one('h2 a')
                if not a:
                    continue
                href = normalize_url(a.get('href', ''))
                title = a.get_text(strip=True)
                snippet_el = li.select_one('.b_caption p')
                snippet = snippet_el.get_text(" ", strip=True) if snippet_el else ''
                if href and domain in href and not is_junk_social_url(href, domain):
                    results.append({'url': href, 'title': title, 'content': snippet, 'media': [], 'score': url_priority(href, domain)})
                if len(results) >= limit:
                    break
    except Exception:
        pass
    return results


def build_queries(cleaned, domain):
    is_qou = bool(re.search(r'القدس\s*المفتوحة|qouchannel|qou_edu|\bqou\b|حساب\s+الجامعة|إنستغرام\s+الجامعة|انستغرام\s+الجامعة|فيسبوك\s+الجامعة', cleaned, re.I))
    if domain == 'tiktok.com':
        return [
            (f"{cleaned} tiktok", ['tiktok.com'], 'yahoo'),
            (f"site:tiktok.com {cleaned}", ['tiktok.com'], ''),
            (f"site:tiktok.com video {cleaned}", ['tiktok.com'], ''),
        ]
    if domain == 'instagram.com':
        queries = [
            (f"{cleaned} instagram", ['instagram.com'], 'yahoo'),
            (f"(site:instagram.com/reel OR site:instagram.com/p) {cleaned}", ['instagram.com'], ''),
            (f"site:instagram.com {cleaned}", ['instagram.com'], ''),
        ]
        if is_qou:
            queries.insert(0, (f"site:instagram.com/qouchannel {cleaned}", ['instagram.com'], ''))
        return queries
    if domain == 'facebook.com':
        queries = [
            (f"{cleaned} facebook", ['facebook.com'], 'yahoo'),
            (f"site:facebook.com/reel {cleaned}", ['facebook.com'], ''),
            (f"site:facebook.com {cleaned}", ['facebook.com'], ''),
        ]
        if is_qou:
            queries.insert(0, (f"site:facebook.com/QouChannel {cleaned}", ['facebook.com'], ''))
        return queries
    if domain in ('x.com', 'twitter.com'):
        qou_x = '/'.join(['x.com', 'qou_edu'])
        qou_tw = '/'.join(['twitter.com', 'qou_edu'])
        if is_qou or not cleaned or len(cleaned) < 3:
            return [
                (f"site:{qou_x}", ['x.com', 'twitter.com'], ''),
                (f"site:{qou_tw}", ['twitter.com', 'x.com'], ''),
                ("site:x.com qou_edu 2026", ['x.com', 'twitter.com'], ''),
                ("site:x.com جامعة القدس المفتوحة 2026", ['x.com', 'twitter.com'], ''),
                ("جامعة القدس المفتوحة qou_edu twitter", ['x.com', 'twitter.com'], 'yahoo'),
            ]
        return [
            (f"site:x.com {cleaned} status", ['x.com', 'twitter.com'], ''),
            (f"{cleaned} twitter x", ['x.com', 'twitter.com'], 'yahoo'),
            (f"site:x.com {cleaned}", ['x.com', 'twitter.com'], ''),
            (f"site:twitter.com {cleaned}", ['twitter.com', 'x.com'], ''),
        ]
    return [(f"site:{domain} {cleaned}", [domain], ''), (f"{cleaned} {domain}", [domain], 'yahoo')]


def search_social(platform, query, limit=5):
    cleaned = clean_query(query) or str(query or '').strip()
    platform = str(platform or '').lower().strip()

    domain_map = {
        'facebook': 'facebook.com',
        'fb': 'facebook.com',
        'instagram': 'instagram.com',
        'ig': 'instagram.com',
        'twitter': 'x.com',
        'x': 'x.com',
        'tiktok': 'tiktok.com'
    }
    domain = domain_map.get(platform, 'facebook.com')

    platform_names = {
        'facebook.com': 'فيسبوك',
        'instagram.com': 'إنستغرام',
        'x.com': 'إكس (تويتر)',
        'twitter.com': 'تويتر (X)',
        'tiktok.com': 'تيك توك'
    }
    source_name = platform_names.get(domain, platform)

    from concurrent.futures import wait as wait_futures
    queries = build_queries(cleaned, domain)
    raw_items = []
    executor = ThreadPoolExecutor(max_workers=4)
    try:
        futures = [executor.submit(search_searxng, q, doms, limit, eng) for q, doms, eng in queries]
        done, _ = wait_futures(futures, timeout=6)
        for f in done:
            try:
                raw_items.extend(f.result())
            except Exception:
                pass
    finally:
        executor.shutdown(wait=False)

    has_direct_video = any('/video/' in x.get('url', '') for x in raw_items)
    if not has_direct_video:
        alt_q = re.sub(r'ه(?=\s|$)', 'ا', cleaned)
        alt_q = re.sub(r'^ميو\b', 'مياو', alt_q)
        if alt_q != cleaned:
            raw_items.extend(search_openserp('google,bing,duckduckgo', alt_q, domain, limit))
            raw_items.extend(search_searxng(f"site:{domain} {alt_q}", [domain], limit))
            joined_q = alt_q.replace(' ', '')
            if joined_q != alt_q:
                raw_items.extend(search_openserp('google,bing,duckduckgo', joined_q, domain, limit))
    if len(raw_items) < 3:
        executor2 = ThreadPoolExecutor(max_workers=3)
        try:
            fallback_futures = [
                executor2.submit(search_openserp, 'google', cleaned, domain, limit),
                executor2.submit(search_bing_html, cleaned, domain, limit),
                executor2.submit(search_openserp, 'duckduckgo', cleaned, domain, limit),
            ]
            done2, _ = wait_futures(fallback_futures, timeout=7)
            for f in done2:
                try:
                    raw_items.extend(f.result())
                except Exception:
                    pass
        finally:
            executor2.shutdown(wait=False)

    dedup = {}
    for item in raw_items:
        u = item['url']
        canon = re.sub(r'[?#].*$', '', u).rstrip('/') if 'permalink.php' not in u and 'watch/' not in u else u
        item['score'] = item.get('score', 0) + relevance_bonus(cleaned, item.get('title'), item.get('content'), u)
        prev = dedup.get(canon)
        if not prev or item.get('score', 0) > prev.get('score', 0):
            dedup[canon] = item

    pos_items = [x for x in dedup.values() if x.get('score', 0) >= 0]
    ranked = sorted(pos_items or dedup.values(), key=lambda x: x.get('score', 0), reverse=True)[:limit]

    # Enrich social items with verified platform metadata & thumbnails without blocking on slow threads
    executor3 = ThreadPoolExecutor(max_workers=4)
    try:
        enriched_map = {}
        for item in ranked:
            u = item['url']
            if domain in ('x.com', 'twitter.com') and '/status/' in u:
                enriched_map[u] = executor3.submit(fetch_x_syndication, u)
            elif domain == 'tiktok.com' and ('/video/' in u or '/@' in u):
                enriched_map[u] = executor3.submit(fetch_tiktok_oembed, u)
            elif not item.get('media'):
                enriched_map[u] = executor3.submit(fetch_og_meta, u)
        if enriched_map:
            wait_futures(list(enriched_map.values()), timeout=4.0)
        valid_ranked = []
        for item in ranked:
            fut = enriched_map.get(item['url'])
            if not fut or not fut.done():
                continue
            try:
                info = fut.result()
                if info:
                    if info.get('title'):
                        item['title'] = info['title']
                    if info.get('content'):
                        item['content'] = info['content']
                    if info.get('date'):
                        item['date'] = info['date']
                    if info.get('isoDate'):
                        item['isoDate'] = info['isoDate']
                    if info.get('media'):
                        item['media'] = info['media']
            except Exception:
                if domain == 'tiktok.com' and '/video/' in item['url']:
                    continue
            if domain == 'tiktok.com' and '/video/' in item['url'] and fut and fut.done() and not fut.result():
                continue
            valid_ranked.append(item)
        if valid_ranked:
            ranked = valid_ranked
    finally:
        executor3.shutdown(wait=False)

    ranked.sort(key=lambda x: (str(x.get('isoDate') or ''), x.get('score', 0)), reverse=True)
    formatted = []
    for item in ranked:
        url = item['url']
        title = item.get('title') or f"منشور أو مقطع على {source_name}"
        content = item.get('content') or title
        entry = {
            'url': url,
            'title': title,
            'sourceType': source_name,
            'content': content if source_name in content else f"نتيجة من {source_name}: {title} — {content}"[:420],
        }
        if item.get('date'):
            entry['date'] = item['date']
        if item.get('isoDate'):
            entry['isoDate'] = item['isoDate']
        if item.get('media'):
            entry['media'] = item['media']
        formatted.append(entry)

    # Fallback direct search URL ONLY when zero real posts/profiles exist
    if not formatted:
        search_urls = {
            'facebook.com': f"https://www.facebook.com/watch/search/?q={urllib.parse.quote_plus(cleaned)}",
            'instagram.com': f"https://www.instagram.com/explore/tags/{urllib.parse.quote_plus(cleaned.replace(' ', ''))}/",
            'twitter.com': f"https://x.com/search?q={urllib.parse.quote_plus(cleaned)}&f=video",
            'x.com': f"https://x.com/search?q={urllib.parse.quote_plus(cleaned)}&f=video",
            'tiktok.com': f"https://www.tiktok.com/search?q={urllib.parse.quote_plus(cleaned)}"
        }
        s_url = search_urls.get(domain, f"https://www.google.com/search?q={urllib.parse.quote_plus(f'site:{domain} {cleaned}')}")
        formatted.append({
            'url': s_url,
            'title': f"بحث مباشر على {source_name} عن «{cleaned}»",
            'sourceType': source_name,
            'content': f"رابط البحث المباشر في مقاطع ومنشورات {source_name} عن «{cleaned}»"
        })

    return formatted


if __name__ == '__main__':
    plat = sys.argv[1] if len(sys.argv) > 1 else 'facebook'
    q = sys.argv[2] if len(sys.argv) > 2 else 'جامعة القدس المفتوحة'
    lim = int(sys.argv[3]) if len(sys.argv) > 3 else 5
    out = search_social(plat, q, lim)
    print(json.dumps(out, ensure_ascii=False))
