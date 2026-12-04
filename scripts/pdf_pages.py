import sys, json, base64
try:
    import pymupdf as fitz
except ImportError:
    import fitz

def line_chars(line):
    """characters of a line as [(char, span)], with a space inserted where the glyph gap shows a word break that the PDF did not store (Chrome PDFs often omit space glyphs)"""
    out = []; prev = None
    for sp in line.get("spans", []):
        for ch in sp.get("chars", []):
            c = ch["c"]; x0, _, x1, _ = ch["bbox"]
            if prev is not None and c.strip() and prev[0].strip():
                px0, px1, psz = prev[1], prev[2], prev[3]
                gap = min(abs(x0 - px1), abs(px0 - x1))
                if gap > 0.15 * max(sp.get("size", 10), 1) and (x1 - x0) > 0.01 and (px1 - px0) > 0.01:
                    out.append((" ", prev[4]))
            out.append((c, sp))
            if (x1 - x0) > 0.01: prev = (c, x0, x1, sp.get("size", 10), sp)
            else: prev = (c, prev[1], prev[2], prev[3], prev[4]) if prev else (c, x0, x1, sp.get("size", 10), sp)
    return out
def main(path):
    doc = fitz.open(path)
    if doc.page_count > 4: return {"success": False, "error": "too many pages"}
    pages = []
    for pg in doc:
        pix = pg.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
        png = pix.tobytes("png")
        spans = []
        d = pg.get_text("rawdict")
        for b in d.get("blocks", []):
            for l in b.get("lines", []):
                sp = [s for s in l.get("spans", []) if "".join(c["c"] for c in s.get("chars", [])).strip()]
                for s_ in sp: s_["text"] = "".join(c["c"] for c in s_["chars"])
                if not sp: continue
                x0 = min(s_["bbox"][0] for s_ in sp); x1 = max(s_["bbox"][2] for s_ in sp)
                y0 = min(s_["origin"][1] - 0.85 * s_["size"] for s_ in sp); y1 = max(s_["origin"][1] + 0.28 * s_["size"] for s_ in sp)
                txt = "".join(c for c, _s in line_chars(l)).strip() if True else ""
                s0 = max(sp, key=lambda s: len(s["text"]))
                spans.append({"text": txt, "bbox": [round(x0, 1), round(y0, 1), round(x1, 1), round(y1, 1)],
                              "size": round(s0["size"], 1), "color": "#%06x" % s0["color"], "font": s0["font"],
                              "rtl": any("\u0590" <= c <= "\u08ff" for c in txt)})
        # embedded image rects (for photo-aware choice)
        imgs = []
        for im in pg.get_image_info():
            imgs.append({"bbox": [round(v, 1) for v in im["bbox"]], "w": im["width"], "h": im["height"]})
        pages.append({"w": pg.rect.width, "h": pg.rect.height, "png": base64.b64encode(png).decode(), "spans": spans, "images": imgs})
    return {"success": True, "pages": pages}
import os, re, unicodedata
def _letters(t):
    return "".join(sorted(c for c in unicodedata.normalize("NFKC", t) if unicodedata.category(c)[0] in "LN"))
def _sk(t):
    t = unicodedata.normalize("NFKC", t or "")
    t = re.sub(r"[\u064B-\u0652\u0640\u200c-\u200f\u202a-\u202e\s]+", "", t).lower()
    return re.sub(r"^[\u2022\u25cf\u25cb\u25e6\u25aa\u00b7*-]+", "", t)
def provenance(path, res):
    """Field -> source line. The extractor records (page, line index) on each paragraph it produces; a field gets that source only when exactly one paragraph contains its value. Merged or derived paragraphs carry no source, so their fields get none and stay unbound."""
    try:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import parse_resume_file as P
        paras = P.extract_text_from_file(path)
        _res = P.parse_resume_paragraphs(paras); data = _res["data"]; fsrc = _res.get("fieldSrc") or {}; esrc = _res.get("expSrc") or []
    except Exception as e:
        return {"error": str(e)[:120]}
    doc = fitz.open(path); lines = []
    for pi, pg in enumerate(doc):
        k = 0
        for b in pg.get_text("rawdict").get("blocks", []):
            for l in b.get("lines", []):
                if not "".join(c["c"] for s in l.get("spans", []) for c in s.get("chars", [])).strip(): continue
                lines.append((pi, k, "".join(c for c, _s in line_chars(l)).strip())); k += 1
    lk = {(pi, k): t for (pi, k, t) in lines}
    def where(v):
        v = _sk(v)
        if len(v) < 2: return None
        hits = [p for p in paras if v in _sk(p)]
        if len(hits) != 1: return None            # value must live in exactly one importer paragraph
        src = getattr(hits[0], "src", None)        # extractor-recorded source line (page, index), never inferred from text
        if not src or src not in lk: return None
        return {"page": src[0], "idx": src[1], "whole": _sk(hits[0]) == v, "lineText": lk[src], "value": ""}
    out = {}
    def put(key, v):
        if isinstance(v, str) and v.strip():
            w = None
            if key in fsrc and 0 <= fsrc[key] < len(paras):   # the importer recorded which paragraph it read this value from
                p = paras[fsrc[key]]; src = getattr(p, "src", None)
                if src and src in lk and _sk(v) in _sk(p):
                    w = {"page": src[0], "idx": src[1], "whole": _sk(p) == _sk(v), "lineText": lk[src], "value": "", "by": "field"}
            if w is None: w = where(v)
            if w: w["value"] = v.strip(); out[key] = w
    for f, k in (("name","inpName"),("title","inpTitle"),("email","inpEmail"),("phone","inpPhone"),("city","inpCity"),("linkedin","inpLinkedin"),("summary","inpSummary")):
        put(k, data.get(f))
    def put_direct(key, v, src):
        """the importer recorded which source line it assigned this value from (extractor coordinates); the value must still be inside that line"""
        if not (isinstance(v, str) and v.strip() and src): return False
        src = (src[0], src[1])
        if src not in lk: return False
        lt = lk[src]
        if _sk(v) not in _sk(lt): return False
        out[key] = {"page": src[0], "idx": src[1], "whole": _sk(lt) == _sk(v), "lineText": lt, "value": v.strip(), "by": "assign"}
        return True
    for i, e in enumerate(data.get("experience") or []):
        es = esrc[i] if i < len(esrc) else {}
        for f in ("company","role","city","date"):
            if not put_direct("inp-exp-%s#%d" % (f, i), e.get(f), (es.get("fields") or {}).get(f)):
                put("inp-exp-%s#%d" % (f, i), e.get(f))
        ds = es.get("details") or []
        ptr = 0
        for j, l in enumerate([x for x in (e.get("details") or "").split("\n") if x.strip()]):
            # pdf61: a bullet that wraps over several source lines. The importer lists one source line per wrapped line, so pairing bullet j with line j is wrong. Walk the source lines in order; bind the bullet to its first line and record the continuation lines (more) only when the lines together spell exactly this bullet.
            sl = _sk(l); run = []; acc = ""; q = ptr
            while q < len(ds) and len(acc) < len(sl):
                try: key_ = (ds[q][0], ds[q][1])
                except Exception: break
                t_ = _sk(lk.get(key_, ""))
                if not t_ or not sl.startswith(acc + t_): break
                acc += t_; run.append(key_); q += 1
            if len(run) > 1 and acc == sl and len(set(r[0] for r in run)) == 1:
                ptr = q
                out["inp-exp-details#%d~%d" % (i, j)] = {"page": run[0][0], "idx": run[0][1], "whole": False, "lineText": lk[run[0]], "value": l.strip(), "by": "run", "more": [r[1] for r in run[1:]]}
                continue
            if len(run) == 1 and acc == sl: ptr = q
            if not put_direct("inp-exp-details#%d~%d" % (i, j), l, ds[j] if j < len(ds) else None):
                put("inp-exp-details#%d~%d" % (i, j), l)
    # dates the parser missed entirely (some PDFs split or reorder the date tokens): recover
    # the date span from the entry's own header line so the date field binds to that exact
    # span; a later edit replaces only the date, never the role/company text around it. Only
    # fires when the parser found no date at all - a parsed date keeps the existing logic.
    dtok = r'(?:[0-9\u0660-\u0669]{1,2}\s*[/\-.]\s*[0-9\u0660-\u0669]{2,4}|(?:19|20)[0-9]{2}|[\u0660-\u0669]{4})'
    dseq = re.compile(dtok + r'(?:\s*(?:-|–|—|~|إلى|الى|to)\s*' + dtok + r')?(?:\s*(?:-|–|—|~|إلى|الى|to)\s*(?:الآن|الان|حتى الآن|حتى الان|حالياً|حاليا|Present|present|Current|current))?')
    for i, e in enumerate(data.get("experience") or []):
        key = "inp-exp-date#%d" % i
        if key in out or (e.get("date") or "").strip(): continue
        sib = None
        for f in ("role", "company", "city"):
            pv = out.get("inp-exp-%s#%d" % (f, i))
            if pv: sib = pv; break
        if not sib: continue
        lt = sib["lineText"]
        m = dseq.search(lt)
        if not m: continue
        det = m.group(0).strip()
        if len(det) < 4: continue
        if any(_sk(det) and _sk(det) in _sk(e.get(f) or "") for f in ("company", "role", "city")): continue
        # RTL lines can store the date run in visual order, so the extracted span reads
        # end-before-start. Show the chronological order in the form; lineValue keeps the
        # raw span so the binding still finds the exact bytes in the line.
        toks = list(re.finditer(dtok, det))
        def dkey(t):
            t = t.translate(str.maketrans('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669', '0123456789'))
            try:
                parts = re.split(r'[/\-.]', t)
                if len(parts) == 2:
                    a, b = int(parts[0]), int(parts[1])
                    return (b, a) if b > 31 else (a, b)
                return (int(parts[0]), 0)
            except Exception:
                return None
        fixed = det
        if len(toks) == 2:
            k1, k2 = dkey(toks[0].group(0)), dkey(toks[1].group(0))
            if k1 and k2 and k1 > k2:
                fixed = toks[1].group(0) + det[toks[0].end():toks[1].start()] + toks[0].group(0)
        w = {"page": sib["page"], "idx": sib["idx"], "whole": False, "lineText": lt, "value": fixed, "by": "detected"}
        if fixed != det: w["lineValue"] = det
        out[key] = w
    # projects and certifications get no extractor-recorded sources (expSrc covers experience
    # only); bind them through the same single-paragraph rule, then let a card field that sits
    # on a sibling field's source line (a year inside the cert's own pipe line, say) share it.
    for i, p in enumerate(data.get("projects") or []):
        for f in ("name", "role", "tech"):
            put("inp-proj-%s#%d" % (f, i), p.get(f))
        for j, l in enumerate([x for x in (p.get("details") or "").split("\n") if x.strip()]):
            put("inp-proj-details#%d~%d" % (i, j), l)
    for i, c in enumerate(data.get("certifications") or []):
        for f in ("name", "issuer", "year"):
            put("inp-cert-%s#%d" % (f, i), c.get(f))
    def put_sibling(key, v, sibs):
        if key in out or not (isinstance(v, str) and v.strip()): return
        for s in sibs:
            pv = out.get(s)
            if pv and _sk(v) in _sk(pv["lineText"]):
                out[key] = {"page": pv["page"], "idx": pv["idx"], "whole": False, "lineText": pv["lineText"], "value": v.strip(), "by": "sibling"}
                return
    for i, p in enumerate(data.get("projects") or []):
        card = ["inp-proj-name#%d" % i, "inp-proj-role#%d" % i, "inp-proj-tech#%d" % i]
        for f in ("name", "role", "tech"):
            put_sibling("inp-proj-%s#%d" % (f, i), p.get(f), card)
    for i, c in enumerate(data.get("certifications") or []):
        card = ["inp-cert-name#%d" % i, "inp-cert-issuer#%d" % i, "inp-cert-year#%d" % i]
        for f in ("name", "issuer", "year"):
            put_sibling("inp-cert-%s#%d" % (f, i), c.get(f), card)
    return out
r = main(sys.argv[1])
if r.get("success"): r["prov"] = provenance(sys.argv[1], None)
print(json.dumps(r))
