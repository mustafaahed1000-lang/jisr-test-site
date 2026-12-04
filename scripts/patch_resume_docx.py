#!/usr/bin/env python3
"""Replace unique text values inside an imported DOCX, in place, keeping run formatting, images and layout.
usage: patch_resume_docx.py <docx file> <replacements.json>   (list of {"old": str, "new": str})
A replacement is applied only when `old` occurs exactly once in the document text (inside one paragraph).
Prints {"updated": n, "skipped": m}. Standard library only."""
import json, re, sys, zipfile, shutil, os, tempfile
from xml.sax.saxutils import escape, unescape

T_RE = re.compile(r'(<w:t(?:\s[^>]*)?>)(.*?)(</w:t>)', re.S)
P_RE = re.compile(r'<w:p[ >].*?</w:p>', re.S)

def para_texts(xml):
    out = []
    for m in P_RE.finditer(xml):
        ts = [(t.start(2), t.end(2), unescape(t.group(2))) for t in T_RE.finditer(m.group(0))]
        out.append((m.start(), m.end(), ts, ''.join(x[2] for x in ts)))
    return out

def apply(xml, old, new, idx=None, nth=0):
    paras = para_texts(xml)
    hits = [(i, p) for i, p in enumerate(paras) for _ in range(p[3].count(old))] if old else []
    if idx is None and len(hits) != 1:
        return xml, False
    if idx is not None and idx >= len(hits):
        return xml, False
    _, (ps, pe, ts, full) = hits[0 if idx is None else idx]
    pos = -1
    # locate the nth occurrence inside this paragraph when several share it
    same = [j for j, h in enumerate(hits) if h[0] == hits[0 if idx is None else idx][0]]
    k = same.index(0 if idx is None else idx)
    pos = -1
    for _ in range(k + 1):
        pos = full.index(old, pos + 1)
    end = pos + len(old)
    # walk runs: put replacement in the first overlapped run, blank the rest of the overlapped span
    acc = 0; edits = []; placed = False
    for (a, b, text) in ts:
        ra, rb = acc, acc + len(text); acc = rb
        if rb <= pos or ra >= end:
            continue
        s = max(pos, ra) - ra; e = min(end, rb) - ra
        repl = new if not placed else ''
        placed = True
        edits.append((a, b, text[:s] + repl + text[e:]))
    seg = xml[ps:pe]
    for a, b, newtext in sorted(edits, reverse=True):
        seg = seg[:a] + escape(newtext) + seg[b:]
        # preserve spaces
    seg = re.sub(r'<w:t>', '<w:t xml:space="preserve">', seg) if edits else seg
    return xml[:ps] + seg + xml[pe:], True


SECTION_RE = {
    'summary': re.compile(r'summary|profile|objective|about me|ملخص|نبذة|الملف الشخصي|هدف', re.I),
    'experience': re.compile(r'experience|employment|work history|خبر|الوظائف|العمل', re.I),
    'education': re.compile(r'education|academic|تعليم|المؤهل', re.I),
    'projects': re.compile(r'project|مشروع|مشاريع', re.I),
    'skills': re.compile(r'skill|competenc|مهارات|مهارة', re.I),
    'certifications': re.compile(r'certif|courses|شهاد|دورات', re.I),
}
HEADINGS = {
    'ar': {'summary': 'الملخص المهني', 'experience': 'الخبرة العملية', 'education': 'التعليم', 'projects': 'المشاريع', 'skills': 'المهارات', 'certifications': 'الشهادات'},
    'en': {'summary': 'Professional Summary', 'experience': 'Experience', 'education': 'Education', 'projects': 'Projects', 'skills': 'Skills', 'certifications': 'Certifications'},
}
RUN_RE = re.compile(r'<w:r(?:\s[^>]*)?>.*?</w:r>', re.S)
PPR_AFTER_BIDI = ('adjustRightInd','snapToGrid','spacing','ind','contextualSpacing','mirrorIndents','suppressOverlap','jc','textDirection','textAlignment','textboxTightWrap','outlineLvl','divId','cnfStyle','rPr','sectPr','pPrChange')
RPR_AFTER_RTL = ('cs','em','lang','eastAsianLayout','specVanish','oMath')

def _put_before(block, tag, names):
    best = None
    for n in names:
        m = re.search(r'<w:%s[ />]' % n, block)
        if m and (best is None or m.start() < best): best = m.start()
    if best is None:
        best = block.rfind('</')
    return block[:best] + tag + block[best:]

def is_heading(text):
    t = text.strip()
    if not t or len(t) > 40 or re.search(r'[@\d]', t): return None
    for k, rx in SECTION_RE.items():
        if rx.search(t): return k
    return None

def make_para(src_xml, text, rtl):
    ppr = re.search(r'<w:pPr>.*?</w:pPr>', src_xml, re.S)
    ppr = ppr.group(0) if ppr else ''
    ppr = re.sub(r'<w:sectPr.*?</w:sectPr>', '', ppr, flags=re.S)
    ppr = re.sub(r'<w:rPr>.*?</w:rPr>', '', ppr, flags=re.S) if False else ppr
    run = next((r.group(0) for r in RUN_RE.finditer(src_xml) if '<w:t' in r.group(0) and '<w:drawing' not in r.group(0)), '')
    rpr = re.search(r'<w:rPr>.*?</w:rPr>', run, re.S)
    rpr = rpr.group(0) if rpr else ''
    if rtl:
        if ppr and '<w:bidi' not in ppr: ppr = _put_before(ppr, '<w:bidi/>', PPR_AFTER_BIDI)
        elif not ppr: ppr = '<w:pPr><w:bidi/></w:pPr>'
        if '<w:rtl' not in rpr:
            rpr = _put_before(rpr, '<w:rtl/>', RPR_AFTER_RTL) if rpr else '<w:rPr><w:rtl/></w:rPr>'
    return '<w:p>' + ppr + '<w:r>' + rpr + '<w:t xml:space="preserve">' + escape(text) + '</w:t></w:r></w:p>'

def doc_is_rtl(xml):
    plain = ''.join(unescape(t.group(2)) for t in T_RE.finditer(xml))
    ar = len(re.findall(r'[\u0600-\u06ff]', plain)); la = len(re.findall(r'[A-Za-z]', plain))
    return ar > la

def do_insert(xml, spec):
    """Insert new paragraphs cloned from existing ones. Returns (xml, ok)."""
    kind = spec.get('kind'); lines = [BAD_XML_CHARS.sub('', l) for l in spec.get('lines', []) if isinstance(l, str) and l.strip()][:12]
    if not lines or any(len(l) > MAX_TEXT for l in lines): return xml, False
    rtl = doc_is_rtl(xml); lang = 'ar' if rtl else 'en'
    paras = para_texts(xml)
    nonempty = [i for i, p in enumerate(paras) if p[3].strip()]
    if not nonempty: return xml, False
    body_i = next((i for i in nonempty if len(paras[i][3]) > 40), nonempty[-1])
    def src(i): return xml[paras[i][0]:paras[i][1]]
    heads = [(i, is_heading(paras[i][3])) for i in nonempty]; heads = [(i, k) for i, k in heads if k]
    if kind == 'top':
        i = nonempty[0]
        new = ''.join(make_para(src(i), l, rtl) for l in lines)
        return xml[:paras[i][0]] + new + xml[paras[i][0]:], True
    if kind == 'after':
        anchor = spec.get('anchor') or ''
        cands = [j for j in nonempty if anchor and anchor in paras[j][3]]
        i = (cands[-1] if spec.get('last') else cands[0]) if cands else None
        if i is None: return xml, False
        like = body_i if spec.get('like') == 'body' else i
        new = ''.join(make_para(src(like), l, rtl) for l in lines)
        return xml[:paras[i][1]] + new + xml[paras[i][1]:], True
    if kind == 'section':
        sec = spec.get('section')
        if sec not in SECTION_RE: return xml, False
        hi = next((i for i, k in heads if k == sec), None)
        if hi is not None:
            nxt = next((i for i in nonempty if i > hi and is_heading(paras[i][3])), len(paras))
            body = [i for i in nonempty if hi < i < nxt]
            last = body[-1] if body else None
            like = last if last is not None else body_i
            at = paras[last][1] if last is not None else paras[hi][1]
            new = ''.join(make_para(src(like), l, rtl) for l in lines)
            return xml[:at] + new + xml[at:], True
        head_like = heads[0][0] if heads else nonempty[0]
        new = make_para(src(head_like), HEADINGS[lang][sec], rtl) + ''.join(make_para(src(body_i), l, rtl) for l in lines)
        if sec == 'summary':
            main = [i for i, k in heads if k in ('experience', 'education', 'projects')] or [i for i, k in heads]
            at = paras[main[0]][0] if main else paras[nonempty[min(2, len(nonempty) - 1)]][1]
        else:
            at = xml.rfind('<w:sectPr')
            if at < 0: at = xml.rfind('</w:body>')
            if at < 0: return xml, False
        return xml[:at] + new + xml[at:], True
    return xml, False

def remove_paragraph(xml, text):
    """Delete the one paragraph whose whole text equals `text`; drop a heading we generated if its section is now empty."""
    paras = para_texts(xml)
    hits = [i for i, q in enumerate(paras) if q[3].strip() == text.strip()]
    if len(hits) != 1: return xml, False
    i = hits[0]
    if re.search(r'<w:(drawing|pict|sectPr|tbl)\b', xml[paras[i][0]:paras[i][1]]): return xml, False
    a, b = paras[i][0], paras[i][1]
    xml = xml[:a] + xml[b:]
    paras = para_texts(xml)
    gen = set(v for d in HEADINGS.values() for v in d.values())
    if i - 1 >= 0 and paras[i-1][3].strip() in gen and is_heading(paras[i-1][3]) and (i >= len(paras) or is_heading(paras[i][3]) or not paras[i][3].strip()):
        xml = xml[:paras[i-1][0]] + xml[paras[i-1][1]:]
    return xml, True

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import zip_guard
MAX_FILE = zip_guard.MAX_FILE
MAX_JSON = 256 * 1024
MAX_REPLACEMENTS = 60
MAX_TEXT = 4000
BAD_XML_CHARS = re.compile('[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]')

def fail(msg):
    print(json.dumps({'updated': 0, 'skipped': 0, 'error': msg}))
    sys.exit(2)

def main():
    if len(sys.argv) == 3 and sys.argv[1] == '--check':
        bad = zip_guard.check_zip(sys.argv[2], strict=True)
        if os.path.islink(sys.argv[2]): bad = 'bad path'
        if bad: fail(bad)
        print(json.dumps({'ok': True})); return
    if len(sys.argv) != 3: fail('usage')
    path, jpath = os.path.realpath(sys.argv[1]), os.path.realpath(sys.argv[2])
    for p in (path, jpath):
        if not os.path.isfile(p) or os.path.islink(sys.argv[1]) or os.path.islink(sys.argv[2]): fail('bad path')
    if os.path.getsize(path) > MAX_FILE or os.path.getsize(jpath) > MAX_JSON: fail('input too large')
    if os.path.dirname(path) != os.path.dirname(jpath): fail('paths must share one storage directory')
    try:
        reps = json.load(open(jpath, encoding='utf-8'))
    except Exception:
        fail('bad replacements json')
    if not isinstance(reps, list) or len(reps) > MAX_REPLACEMENTS: fail('bad replacements')
    for r in reps:
        if isinstance(r, dict) and 'insert' in r:
            if not isinstance(r['insert'], dict) or not isinstance(r['insert'].get('lines', []), list): fail('bad insert')
            continue
        if not isinstance(r, dict) or not isinstance(r.get('old', ''), str) or not isinstance(r.get('new', ''), str) or not isinstance(r.get('all', False), bool): fail('bad replacement')
        if len(r['old']) > MAX_TEXT or len(r['new']) > MAX_TEXT: fail('replacement too long')
    bad = zip_guard.check_zip(path, strict=True)
    if bad: fail(bad)
    with zipfile.ZipFile(path) as z:
        names = z.namelist(); infos = {i.filename: i for i in z.infolist()}
        data = {n: z.read(n) for n in names}
    xml = data['word/document.xml'].decode('utf-8')
    updated = skipped = 0
    for r in reps:
        if 'insert' in r:
            xml, ok = do_insert(xml, r['insert'])
            updated += 1 if ok else 0; skipped += 0 if ok else 1
            continue
        old, new = r['old'], BAD_XML_CHARS.sub('', r['new'])
        if r.get('all') is True:
            total = len(["x" for p in para_texts(xml) for _ in range(p[3].count(old))]) if old else 0
            if total < 1 or total > 6: skipped += 1; continue
            done = 0
            for i in range(total):
                xml, ok = apply(xml, old, new, idx=(i if old in new else 0))
                done += 1 if ok else 0
            updated += 1 if done == total else 0; skipped += 0 if done == total else 1
            continue
        if new == '' and old:
            xml, ok = remove_paragraph(xml, old)
            if ok:
                updated += 1; continue
        parts = [x for x in new.replace('\r', '').split('\n')]
        xml, ok = apply(xml, old, parts[0].strip() if len(parts) > 1 else new)
        if ok and len(parts) > 1:
            extra = [x.strip() for x in parts[1:] if x.strip()][:11]
            pp = para_texts(xml); first = parts[0].strip()
            hit = [i for i, q in enumerate(pp) if first and first in q[3]]
            if len(hit) == 1 and extra:
                rtl = doc_is_rtl(xml); src_xml = xml[pp[hit[0]][0]:pp[hit[0]][1]]
                add = ''.join(make_para(src_xml, l, rtl) for l in extra)
                xml = xml[:pp[hit[0]][1]] + add + xml[pp[hit[0]][1]:]
        updated += 1 if ok else 0; skipped += 0 if ok else 1
    if updated:
        # Only word/document.xml text runs change. Relationships, content types, macros, media and every
        # other part are copied byte for byte; nothing is added, so no new active content or external link appears.
        data['word/document.xml'] = xml.encode('utf-8')
        fd, tmp = tempfile.mkstemp(dir=os.path.dirname(path))
        os.close(fd)
        try:
            with zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as z:
                for n in names:
                    z.writestr(infos[n], data[n], compress_type=zipfile.ZIP_DEFLATED)
            os.chmod(tmp, 0o600)
            shutil.move(tmp, path)
        finally:
            if os.path.exists(tmp): os.unlink(tmp)
    print(json.dumps({'updated': updated, 'skipped': skipped}))
main()
