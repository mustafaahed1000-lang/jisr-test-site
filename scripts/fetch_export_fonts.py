#!/usr/bin/env python3
"""Fetch static TTF instances of the studio's Google Fonts and build a local override CSS.

Google Fonts serves woff2 to Chromium; Skia's PDF subsetter cannot embed those,
so print-to-PDF falls back to Type 3 glyph fonts (garbled ATS text extraction).
Requesting css2 with a non-browser UA returns plain TTF URLs, which Skia embeds
as proper subsetted Type0 fonts with a clean text layer.
"""
import os, re, sys, urllib.request

CSS2 = ("https://fonts.googleapis.com/css2?family=Almarai:wght@400;700;800"
        "&family=Amiri:ital,wght@0,400;0,700;1,400"
        "&family=Cairo:wght@400;600;700;800"
        "&family=DM+Sans:wght@400;500;600;700"
        "&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700"
        "&family=Inter:wght@400;500;600;700;800"
        "&family=Noto+Naskh+Arabic:wght@400;600;700"
        "&family=Readex+Pro:wght@400;600;700"
        "&family=Rubik:wght@400;500;600;700"
        "&family=Tajawal:wght@400;500;700;800&display=swap")

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT_DIR = os.path.join(ROOT, 'T2', 'fonts', 'export-ttf')
CSS_OUT = os.path.join(ROOT, 'T2', 'fonts', 'export-fonts.css')
URL_PREFIX = '/T2/fonts/export-ttf/'

def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'curl/7.68.0'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()

def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    css = fetch(CSS2).decode('utf-8')
    blocks = re.findall(r'@font-face\s*{[^}]+}', css)
    out_rules, seen = [], {}
    count = 0
    for b in blocks:
        fam = re.search(r"font-family:\s*'([^']+)'", b).group(1)
        style = re.search(r"font-style:\s*(\w+)", b).group(1)
        weight = re.search(r"font-weight:\s*(\d+)", b).group(1)
        url = re.search(r"url\((https://[^)]+\.ttf)\)", b)
        if not url:
            print('SKIP (no ttf url):', fam, style, weight); continue
        url = url.group(1)
        urange = re.search(r"unicode-range:\s*([^;]+);", b)
        urange = urange.group(1).strip() if urange else None
        subset = 'all'
        # css2 comments name each subset on the line before the block; fall back to index
        key = (fam, style, weight, url)
        idx = seen.get((fam, style, weight), 0)
        seen[(fam, style, weight)] = idx + 1
        fname = f"{fam.replace(' ', '')}-{weight}{'i' if style == 'italic' else ''}-{idx}.ttf"
        path = os.path.join(OUT_DIR, fname)
        if not os.path.exists(path):
            data = fetch(url)
            with open(path, 'wb') as f:
                f.write(data)
        rule = ("@font-face{font-family:'%s';font-style:%s;font-weight:%s;font-display:block;"
                "src:url('%s%s') format('truetype');%s}" % (
                    fam, style, weight, URL_PREFIX, fname,
                    f"unicode-range:{urange};" if urange else ''))
        out_rules.append(rule)
        count += 1
    with open(CSS_OUT, 'w', encoding='utf-8') as f:
        f.write('/* Local static TTF overrides for vector PDF export (ATS-safe text layer). */\n')
        f.write('\n'.join(out_rules) + '\n')
    print(f'OK: {count} font-face rules -> {CSS_OUT}; files in {OUT_DIR}')

if __name__ == '__main__':
    main()
