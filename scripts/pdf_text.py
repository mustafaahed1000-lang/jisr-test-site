#!/usr/bin/env python3
"""Download a PDF from an allow-listed public host and print text of pages containing all given keywords (Arabic NFKC-normalised).
Usage: pdf_text.py URL [kw ...] -> JSON. Guards: https only, host must be qou.edu or a subdomain, every DNS answer must be a public address,
redirects re-checked per hop (max 3), byte/time/CPU/memory bounded, %PDF magic required, page cap."""
import sys, json, unicodedata, socket, ipaddress, urllib.request, urllib.parse, resource, time
ALLOWED = ("qou.edu",)
MAX_BYTES = 25 * 1024 * 1024
DEADLINE = time.time() + 45
resource.setrlimit(resource.RLIMIT_CPU, (40, 40))
resource.setrlimit(resource.RLIMIT_AS, (1536 * 1024 * 1024, 1536 * 1024 * 1024))

def check(url):
    u = urllib.parse.urlparse(url)
    if u.scheme != "https" or not u.hostname: raise ValueError("https url required")
    h = u.hostname.lower().rstrip(".")
    if u.port not in (None, 443): raise ValueError("port not allowed")
    if u.username or u.password: raise ValueError("credentials in url")
    if not any(h == d or h.endswith("." + d) for d in ALLOWED): raise ValueError("host not allowed")
    for ai in socket.getaddrinfo(h, 443, proto=socket.IPPROTO_TCP):
        ip = ipaddress.ip_address(ai[4][0])
        if not ip.is_global: raise ValueError("non-public address")
    return url

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None

def fetch(url):
    opener = urllib.request.build_opener(NoRedirect)
    for _ in range(4):
        check(url)
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; JisrBot/1.0)"})
        try:
            r = opener.open(req, timeout=20)
        except urllib.error.HTTPError as e:
            if e.code in (301, 302, 303, 307, 308) and e.headers.get("Location"):
                url = urllib.parse.urljoin(url, e.headers["Location"]); continue
            raise
        buf = bytearray()
        while True:
            c = r.read(1 << 16)
            if not c: break
            buf += c
            if len(buf) > MAX_BYTES: raise ValueError("pdf too large")
            if time.time() > DEADLINE: raise ValueError("download too slow")
        return bytes(buf)
    raise ValueError("too many redirects")

# JISR_CB_FIX66: PyMuPDF text for Arabic PDFs can swap lam-alef ligatures (e.g. "العلاقات" comes out "العالقات", "الإدارية" comes out "اإلدارية").
# pypdf reads the same pages correctly, so the page text returned is the PyMuPDF text plus the pypdf text of the same page; matching is fuzzy so either spelling counts.
def dual_page_text(fitz_doc, pypdf_reader, i):
    a = unicodedata.normalize("NFKC", fitz_doc[i].get_text())
    b = ""
    if pypdf_reader is not None:
        try: b = unicodedata.normalize("NFKC", pypdf_reader.pages[i].extract_text() or "")
        except Exception: b = ""
    return a if not b.strip() else (a + "\n" + b)

def main():
    url = sys.argv[1]; kws = sys.argv[2:]
    data = fetch(url)
    if not data.startswith(b"%PDF"): raise ValueError("not a pdf")
    import fitz, io
    try:
        import pypdf
        pr = pypdf.PdfReader(io.BytesIO(data))
    except Exception:
        pr = None
    d = fitz.open(stream=data, filetype="pdf")
    n = min(len(d), 400)
    out = []
    for i in range(n):
        if time.time() > DEADLINE: break
        t = dual_page_text(d, pr, i)
        if all(k in t for k in kws):
            out.append({"page": i + 1, "text": t[:20000]})
            if len(out) >= 5: break
    print(json.dumps({"ok": True, "pages": len(d), "matches": out}, ensure_ascii=False))

if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print(json.dumps({"ok": False, "error": str(e)[:200]}))
