#!/usr/bin/env python3
"""JISR_CB_FIX82: read a .docx from qou.edu with python-docx. Usage: docx_text.py URL -> JSON {ok, chars, text}.
Reuses the guards of pdf_text.py (https only, host qou.edu or subdomain, public DNS answers, redirects re-checked, byte/time/CPU/memory caps).
.doc (old binary Word) is not readable by python-docx and returns ok:false. Extra zip-bomb guard on declared uncompressed size."""
import sys, json, io, zipfile
sys.path.insert(0, __import__("os").path.dirname(__file__))
from pdf_text import fetch, check
MAX_UNZIPPED = 30 * 1024 * 1024

def extract(data):
    if not data.startswith(b"PK"): raise ValueError("not a docx")
    z = zipfile.ZipFile(io.BytesIO(data))
    if sum(i.file_size for i in z.infolist()) > MAX_UNZIPPED: raise ValueError("docx too large when unpacked")
    import docx
    d = docx.Document(io.BytesIO(data))
    parts = [p.text for p in d.paragraphs if p.text.strip()]
    for t in d.tables:
        for row in t.rows:
            cells = []
            for c in row.cells:
                x = c.text.strip()
                if x and x not in cells: cells.append(x)
            if cells: parts.append(" | ".join(cells))
    return "\n".join(parts)

def main():
    url = sys.argv[1]
    check(url)
    if not url.split("?")[0].lower().endswith(".docx"): raise ValueError("only .docx is supported")
    text = extract(fetch(url))
    print(json.dumps({"ok": True, "chars": len(text), "text": text[:60000]}, ensure_ascii=False))

if __name__ == "__main__":
    try: main()
    except Exception as e:
        print(json.dumps({"ok": False, "error": str(e)[:200]}, ensure_ascii=False))
