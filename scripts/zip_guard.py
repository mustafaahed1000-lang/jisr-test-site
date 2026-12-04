"""Shared safety checks for untrusted DOCX/ZIP uploads. Standard library only (Python 3.8 compatible).
check_zip(path, strict=False) returns None when acceptable, otherwise a short error string.
strict=True (used before an upload is kept for the original-look view / edits) also rejects active content and
external relationships. strict=False (parser) still enforces size/entry/ratio/DOCTYPE limits."""
import os, re, zipfile

MAX_FILE = 30 * 1024 * 1024
MAX_ENTRIES = 2000
MAX_TOTAL_UNCOMPRESSED = 150 * 1024 * 1024
MAX_ENTRY_UNCOMPRESSED = 60 * 1024 * 1024
MAX_RATIO = 200
ACTIVE_PART = re.compile(r'(^|/)(vbaProject\.bin|vbaData\.xml|activeX/|embeddings/|oleObject)', re.I)
EXT_REL = re.compile(rb'TargetMode\s*=\s*["\']External["\']', re.I)
XML_NAME = re.compile(r'\.(xml|rels)$', re.I)

def check_zip(path, strict=False):
    try:
        if os.path.getsize(path) > MAX_FILE: return 'file too large'
        z = zipfile.ZipFile(path)
    except Exception:
        return 'not a zip'
    with z:
        infos = z.infolist()
        if len(infos) > MAX_ENTRIES: return 'too many entries'
        seen = set(); total = 0
        for i in infos:
            n = i.filename
            if n in seen: return 'duplicate entry'
            seen.add(n)
            if n.startswith('/') or '\\' in n or '\x00' in n or any(p == '..' for p in n.split('/')): return 'unsafe entry name'
            if i.flag_bits & 0x1: return 'encrypted entry'
            if i.file_size > MAX_ENTRY_UNCOMPRESSED: return 'entry too large'
            if i.compress_size and i.file_size / i.compress_size > MAX_RATIO and i.file_size > 1024 * 1024: return 'suspicious compression ratio'
            total += i.file_size
            if strict and ACTIVE_PART.search(n): return 'active content part'
        if total > MAX_TOTAL_UNCOMPRESSED: return 'archive too large'
        if '[Content_Types].xml' not in seen or 'word/document.xml' not in seen: return 'not a Word document'
        for i in infos:
            if not XML_NAME.search(i.filename) or i.file_size > 5 * 1024 * 1024: continue
            data = z.read(i.filename)
            # XML entity declarations enable expansion attacks on the stdlib parser: never needed in Word parts.
            if b'<!DOCTYPE' in data[:4096].upper() or b'<!ENTITY' in data.upper(): return 'xml doctype/entity not allowed'
            if strict and i.filename.endswith('.rels') and EXT_REL.search(data): return 'external relationship'
    return None
