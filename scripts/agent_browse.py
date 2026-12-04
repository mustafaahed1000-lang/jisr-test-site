import argparse
import asyncio
import ipaddress
import json
import os
import re
import socket
import sys
import urllib.parse
import warnings
from bs4 import BeautifulSoup

warnings.filterwarnings("ignore")

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass


CAPTCHA_MARKERS = (
    "cf-turnstile",
    "g-recaptcha",
    "h-captcha",
    "unusual traffic from your computer",
    "verify you are human",
    "are you a robot",
    "please verify you are a human",
    "checking your browser before accessing",
    "performing security verification",
    "just a moment...",
    "enable javascript and cookies to continue",
)

CHROME_PATHS = (
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/snap/bin/chromium",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
)


def find_browser_bin() -> str:
    for p in CHROME_PATHS:
        if os.path.exists(p):
            return p
    return ""


def is_public_http_url(raw_url: str) -> str:
    try:
        parsed = urllib.parse.urlparse(str(raw_url or "").strip())
        if parsed.scheme not in ("http", "https") or not parsed.hostname:
            return ""
        host = parsed.hostname.lower()
        if host in ("localhost", "0.0.0.0") or host.endswith((".local", ".internal")):
            return ""
        for res in socket.getaddrinfo(host, None):
            ip = ipaddress.ip_address(res[4][0])
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_multicast or ip.is_reserved:
                return ""
        return parsed.geturl()
    except Exception:
        return ""


def has_anti_bot_challenge(html_text: str, page_text: str) -> bool:
    sample = f"{html_text[:12000]}\n{page_text[:4000]}".lower()
    return any(m in sample for m in CAPTCHA_MARKERS)


def clean_google_href(raw_href: str) -> str:
    href = str(raw_href or "").strip()
    if not href:
        return ""
    try:
        p = urllib.parse.urlparse(href)
        if "google." in (p.hostname or "") and p.path in ("/url", "/goto"):
            qs = urllib.parse.parse_qs(p.query)
            for k in ("q", "url"):
                target = (qs.get(k) or [""])[0].strip()
                if target.startswith(("http://", "https://")):
                    return target
            return ""
        if p.scheme in ("http", "https") and "google." not in (p.hostname or ""):
            return p.geturl()
    except Exception:
        return ""
    return ""


def parse_html_payload(html_text: str, base_url: str) -> dict:
    soup = BeautifulSoup(html_text, "html.parser")
    title = (soup.title.get_text(" ", strip=True) if soup.title else "").strip()
    desc_el = soup.find("meta", attrs={"name": "description"}) or soup.find("meta", property="og:description")
    desc = (desc_el.get("content") or "").strip() if desc_el else ""
    og_el = soup.find("meta", property="og:image")
    og_img = (og_el.get("content") or "").strip() if og_el else ""

    pdfs = []
    seen_pdf = set()
    for a in soup.select("a[href]"):
        href = urllib.parse.urljoin(base_url, str(a.get("href") or "").strip())
        if re.search(r"\.pdf(?:[?#]|$)", href, re.I) and href not in seen_pdf:
            seen_pdf.add(href)
            label = re.sub(r"\s+", " ", a.get_text(" ", strip=True) or a.get("title") or "ملف PDF").strip()[:140]
            pdfs.append({"url": href, "title": label or "ملف PDF"})
            if len(pdfs) >= 12:
                break

    imgs = []
    seen_img = set()

    def add_img(raw_u, alt_text):
        u = urllib.parse.urljoin(base_url, str(raw_u or "").strip())
        if not u.startswith(("http://", "https://")) or u in seen_img:
            return
        low = u.lower()
        if re.search(r"favicon|sprite|spacer|pixel|1x1|blank|logo-small|emoji|rsrc\.php|\.svg(?:[?#]|$)", low):
            return
        seen_img.add(u)
        imgs.append({"url": u, "title": re.sub(r"\s+", " ", str(alt_text or "")).strip()[:120]})

    if og_img:
        add_img(og_img, title)
    for img in soup.select("img[src]"):
        add_img(img.get("src"), img.get("alt") or img.get("title") or "")
        if len(imgs) >= 10:
            break

    for tag in soup(["script", "style", "noscript", "svg", "iframe", "nav", "footer"]):
        tag.decompose()
    main_el = soup.select_one("main, article, #mw-content-text, .content, #content") or soup.body or soup
    raw_text = main_el.get_text("\n", strip=True)
    text = re.sub(r"\n{3,}", "\n\n", raw_text).strip()[:12000]
    return {"title": title, "description": desc, "text": text, "pdfs": pdfs, "images": imgs}


async def browse_page(url: str, timeout_s: int = 18):
    safe_url = is_public_http_url(url)
    if not safe_url:
        return {"ok": False, "error": "blocked_or_invalid_url", "url": url}

    chrome_bin = find_browser_bin()
    if not chrome_bin:
        return {"ok": False, "error": "chrome_not_found", "url": safe_url}

    import nodriver as uc

    browser = None
    try:
        browser = await asyncio.wait_for(
            uc.start(
                browser_executable_path=chrome_bin,
                headless=True,
                browser_args=[
                    "--disable-blink-features=AutomationControlled",
                    "--no-first-run",
                    "--no-default-browser-check",
                ],
                lang="ar",
            ),
            timeout=10,
        )
        page = await asyncio.wait_for(browser.get(safe_url), timeout=timeout_s)
        for _ in range(10):
            await asyncio.sleep(0.35)
            try:
                ready = await asyncio.wait_for(page.evaluate("document.readyState"), timeout=2)
                if ready in ("interactive", "complete"):
                    await asyncio.sleep(0.5)
                    break
            except Exception:
                pass

        html_text = await asyncio.wait_for(page.get_content(), timeout=5)
        final_url = str(await asyncio.wait_for(page.evaluate("location.href"), timeout=2) or safe_url)
        parsed = parse_html_payload(html_text, final_url)
        if has_anti_bot_challenge(f"{parsed['title']} {html_text}", parsed["text"]):
            return {"ok": False, "blocked": True, "url": safe_url, "error": "antibot_or_captcha_gate"}

        return {
            "ok": True,
            "url": safe_url,
            "finalUrl": final_url,
            "title": parsed["title"],
            "description": parsed["description"],
            "text": parsed["text"],
            "pdfs": parsed["pdfs"],
            "images": parsed["images"],
        }
    except Exception as exc:
        return {"ok": False, "url": safe_url, "error": str(exc)[:240]}
    finally:
        if browser:
            try:
                browser.stop()
            except Exception:
                pass


async def browse_google(query: str, kind: str = "web", limit: int = 8, timeout_s: int = 18):
    q_str = str(query or "").strip()
    if kind == "pdf" and "filetype:pdf" not in q_str.lower():
        q_str = f"{q_str} filetype:pdf"
    params = {"q": q_str, "hl": "ar", "num": str(min(max(limit, 5), 15))}
    if kind == "images":
        params["udm"] = "2"
    elif kind == "videos":
        params["udm"] = "7"
    target = "https://www.google.com/search?" + urllib.parse.urlencode(params)

    chrome_bin = find_browser_bin()
    if not chrome_bin:
        return {"ok": False, "query": q_str, "error": "chrome_not_found", "results": [], "images": []}

    import nodriver as uc

    browser = None
    try:
        browser = await asyncio.wait_for(
            uc.start(
                browser_executable_path=chrome_bin,
                headless=True,
                browser_args=[
                    "--disable-blink-features=AutomationControlled",
                    "--no-first-run",
                    "--no-default-browser-check",
                ],
                lang="ar",
            ),
            timeout=10,
        )
        page = await asyncio.wait_for(browser.get(target), timeout=timeout_s)
        for _ in range(10):
            await asyncio.sleep(0.4)
            try:
                ready = await asyncio.wait_for(page.evaluate("document.readyState"), timeout=2)
                if ready == "complete":
                    await asyncio.sleep(0.6)
                    break
            except Exception:
                pass

        html_text = await asyncio.wait_for(page.get_content(), timeout=5)
        soup = BeautifulSoup(html_text, "html.parser")
        body_text = soup.get_text(" ", strip=True)[:4000]
        if has_anti_bot_challenge(html_text, body_text):
            return {"ok": False, "blocked": True, "query": q_str, "error": "google_captcha_or_rate_limit", "results": [], "images": []}

        cleaned_results = []
        seen = set()
        for block in soup.select("div.MjjYud, div.g"):
            a = block.select_one("a[href]")
            h3 = block.select_one("h3")
            if not a or not h3:
                continue
            u = clean_google_href(a.get("href"))
            if not u or u in seen:
                continue
            seen.add(u)
            snip_el = block.select_one("div.VwiC3b, span.st, div[data-sncf]") or block
            cleaned_results.append({
                "url": u,
                "title": h3.get_text(" ", strip=True)[:180] or u,
                "snippet": re.sub(r"\s+", " ", snip_el.get_text(" ", strip=True)).strip()[:340],
            })
            if len(cleaned_results) >= limit:
                break

        imgs = []
        seen_img = set()
        for img in soup.select("img[src]"):
            src = str(img.get("src") or "").strip()
            if not src.startswith(("http://", "https://")) or src in seen_img:
                continue
            if "google.com" in src or "gstatic.com" in src:
                continue
            seen_img.add(src)
            imgs.append({"url": src, "title": str(img.get("alt") or "").strip()[:120]})
            if len(imgs) >= limit:
                break

        return {
            "ok": True,
            "query": q_str,
            "kind": kind,
            "results": cleaned_results,
            "images": imgs,
        }
    except Exception as exc:
        return {"ok": False, "query": q_str, "error": str(exc)[:240], "results": [], "images": []}
    finally:
        if browser:
            try:
                browser.stop()
            except Exception:
                pass


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=("page", "google"), required=True)
    parser.add_argument("--url", default="")
    parser.add_argument("--query", default="")
    parser.add_argument("--kind", choices=("web", "images", "videos", "pdf"), default="web")
    parser.add_argument("--limit", type=int, default=8)
    args = parser.parse_args()

    if args.mode == "page":
        out = asyncio.run(browse_page(args.url))
    else:
        out = asyncio.run(browse_google(args.query, kind=args.kind, limit=args.limit))
    print(json.dumps(out, ensure_ascii=False))


if __name__ == "__main__":
    main()
