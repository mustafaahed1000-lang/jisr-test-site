import os
import sys, json, html, collections
try:
    import pymupdf as fitz
except ImportError:
    import fitz
FD = "/usr/share/fonts/truetype/dejavu/"
def mode_color(pg, rect):
    pix = pg.get_pixmap(matrix=fitz.Matrix(1, 1), clip=rect, alpha=False)
    c = collections.Counter(pix.samples[i:i + 3] for i in range(0, len(pix.samples) - 2, 3))
    r, g, b = c.most_common(1)[0][0]
    return (r / 255, g / 255, b / 255)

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
def main(path, edits, out):
    doc = fitz.open(path)
    arch = fitz.Archive(FD)
    for _n, _f in (("HelvR.ttf", "helv"), ("HelvB.ttf", "hebo"), ("HelvI.ttf", "heit"), ("HelvBI.ttf", "hebi")):
        arch.add((fitz.Font(_f).buffer, _n))
    _fd = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "fonts")
    _noto = os.path.isdir(_fd)
    if _noto: arch.add(fitz.Archive(_fd))
    # Arabic must be written with NotoSansArabic, not NotoNaskhArabic: insert_htmlbox's
    # font subsetting writes a broken ToUnicode map for Naskh's lam-alef ligature glyphs,
    # and every edited Arabic line then extracts as mojibake (unreadable to ATS/text search).
    _css_noto = "@font-face{font-family:NSans;src:url(NotoSans-Regular.ttf)}@font-face{font-family:NSans;font-weight:bold;src:url(NotoSans-Bold.ttf)}@font-face{font-family:SansAr;src:url(NotoSansArabic-Regular.ttf)}@font-face{font-family:SansAr;font-weight:bold;src:url(NotoSansArabic-Bold.ttf)}" if _noto else ""
    css = _css_noto + (
        "@font-face{font-family:Dj;src:url(DejaVuSans.ttf)}@font-face{font-family:Dj;font-weight:bold;src:url(DejaVuSans-Bold.ttf)}"
        "@font-face{font-family:HelvR;src:url(HelvR.ttf)}@font-face{font-family:HelvB;src:url(HelvB.ttf)}@font-face{font-family:HelvI;src:url(HelvI.ttf)}@font-face{font-family:HelvBI;src:url(HelvBI.ttf)} *{font-family:Dj}"
    )
    def free_room(pg, r, rtl):
        """how far this line may grow in its reading direction before it meets other text on the same row or the page margin"""
        pr = pg.rect
        lim = pr.x0 + 20 if rtl else pr.x1 - 20
        for b in pg.get_text("dict").get("blocks", []):
            for l in b.get("lines", []):
                for sp in l["spans"]:
                    if not sp["text"].strip(): continue
                    bb = fitz.Rect(sp["bbox"])
                    ov = min(bb.y1, r.y1) - max(bb.y0, r.y0)
                    if ov < 0.5 * min(bb.height, r.height): continue
                    if rtl and bb.x1 <= r.x0 + 0.5: lim = max(lim, bb.x1 + 8)
                    elif (not rtl) and bb.x0 >= r.x1 - 0.5: lim = min(lim, bb.x0 - 8)
        # non-text geometry: fills, rules, boxes and images are boundaries too
        rects = [fitz.Rect(d["rect"]) for d in pg.get_drawings() if d.get("rect") is not None and (d.get("fill") is not None or d.get("color") is not None)]
        rects += [fitz.Rect(im["bbox"]) for im in pg.get_image_info()]
        for R in rects:
            if R.is_empty or R.width > pr.width * 0.98: continue
            ov = min(R.y1, r.y1) - max(R.y0, r.y0)
            if ov < 0.5 * r.height: continue
            if R.height < 3 or R.width < 3 and R.height < r.height * 0.5: continue   # thin horizontal rules / tiny marks do not bound a row
            contains = R.x0 <= r.x0 + 1 and R.x1 >= r.x1 - 1 and R.y0 <= r.y0 + 1 and R.y1 >= r.y1 - 1
            if contains:
                lim = max(lim, R.x0 + 6) if rtl else min(lim, R.x1 - 6)
            elif rtl and R.x1 <= r.x0 + 0.5: lim = max(lim, R.x1 + 6)
            elif (not rtl) and R.x0 >= r.x1 - 0.5: lim = min(lim, R.x0 - 6)
        return (r.x1 - lim) if rtl else (lim - r.x0)
    def src_runs(pg, r):
        """per-character style of the original line: [(char, family, bold, color)] from the spans inside this box"""
        out = []
        for b in pg.get_text("rawdict", clip=r).get("blocks", []):
            for l in b.get("lines", []):
                for ch, sp in line_chars(l):
                    bb = fitz.Rect(sp["bbox"]); ir = bb & r
                    if ir.is_empty or ir.width * ir.height < 0.5 * bb.width * bb.height: continue
                    nm = sp["font"]; bold = bool(sp["flags"] & 16) or "Bold" in nm
                    ital = bool(sp["flags"] & 2) or "Oblique" in nm or "Italic" in nm
                    fam = ("HelvBI" if bold and ital else "HelvB" if bold else "HelvI" if ital else "HelvR") if (nm.startswith("Helvetica") or nm.startswith("Arial")) else ("Noto" if nm.startswith("Noto") and _noto else "Dj")
                    out.append((ch, fam, bold, "#%06x" % sp["color"]))
        return out
    def script_fam(fam, ch):
        if fam == "Noto": return "SansAr" if "\u0600" <= ch <= "\u06ff" or "\u0750" <= ch <= "\u077f" or "\ufb50" <= ch <= "\ufeff" else "NSans"
        return fam if ord(ch) < 0x250 or fam not in ("HelvR", "HelvB", "HelvI", "HelvBI") else "Dj"
    def simple_html(old_runs, new):
        if not old_runs or not any(c[1] == "Noto" for c in old_runs): return None
        bold = sum(1 for c in old_runs if c[2]) * 2 > len(old_runs); col = old_runs[0][3]
        out, i = [], 0
        fs = [script_fam("Noto", ch) if ch.strip() else None for ch in new]
        for k in range(len(fs)):
            if fs[k] is None: fs[k] = fs[k - 1] if k else "NSans"
        while i < len(new):
            j = i
            while j < len(new) and fs[j] == fs[i]: j += 1
            out.append("<span style='font-family:%s;font-weight:%s;color:%s'>%s</span>" % (fs[i], "bold" if bold else "normal", col, html.escape(new[i:j]))); i = j
        return "".join(out)
    def runs_html(old_runs, new, rtl, default_color):
        """keep the original runs: unchanged head and tail keep their own style, the changed middle takes the style at the change"""
        old = "".join(c[0] for c in old_runs)
        if rtl or not old_runs: return None
        # style runs of the original line, split at separators (", " / " - " / " | "): each piece of the new text takes the style of the same piece of the old line
        sty = [(c[1], c[2], c[3]) for c in old_runs]; bnd = [i for i in range(1, len(sty)) if sty[i] != sty[i - 1]]
        if bnd:
            cuts, pos, okk = [], 0, True
            for b in bnd:
                s0 = b
                while s0 > 0 and not old[s0 - 1].isalnum(): s0 -= 1
                s1 = b
                while s1 < len(old) and not old[s1].isalnum(): s1 += 1
                sep = old[s0:s1]
                if not sep.strip(): okk = False; break
                f = new.find(sep, pos)
                if f < 0: okk = False; break
                cuts.append((f, f + len(sep), b)); pos = f + len(sep)
            if okk:
                st = []; run_i = 0
                for i, ch in enumerate(new):
                    k = sum(1 for c in cuts if i >= c[1] - 0) # pieces fully after separators
                    # the separator itself keeps the style of the run it sat in originally (the run that starts at the boundary)
                    inside = [n for n, c in enumerate(cuts) if c[0] <= i < c[1]]
                    if inside: src_i = cuts[inside[0]][2]
                    else: src_i = bnd[k - 1] if k else 0
                    c = old_runs[min(src_i, len(old_runs) - 1)]
                    st.append((script_fam(c[1], ch), "bold" if c[2] else "normal", c[3]))
                out, i = [], 0
                while i < len(new):
                    j = i
                    while j < len(new) and st[j] == st[i]: j += 1
                    f, w, col = st[i]
                    out.append("<span style='font-family:%s;font-weight:%s;color:%s'>%s</span>" % (f, w, col if col != "#000000" or default_color is None else default_color, html.escape(new[i:j]))); i = j
                return "".join(out)
        p = 0
        while p < len(old) and p < len(new) and old[p] == new[p]: p += 1
        q = 0
        while q < len(old) - p and q < len(new) - p and old[len(old) - 1 - q] == new[len(new) - 1 - q]: q += 1
        st = []
        for i, ch in enumerate(new):
            if i < p: c = old_runs[i]
            elif i >= len(new) - q: c = old_runs[len(old) - (len(new) - i)]
            else: c = old_runs[min(p, len(old_runs) - 1)]
            fam = script_fam(c[1], ch)
            st.append((fam, "bold" if c[2] else "normal", c[3]))
        out, i = [], 0
        while i < len(new):
            j = i
            while j < len(new) and st[j] == st[i]: j += 1
            f, w, col = st[i]
            out.append("<span style='font-family:%s;font-weight:%s;color:%s'>%s</span>" % (f, w, col if col != "#000000" or default_color is None else default_color, html.escape(new[i:j])))
            i = j
        return "".join(out)
    def src_font(pg, r):
        """font family + weight of the original span under this line box (read before the old text is removed)"""
        best, ba = None, 0
        for b in pg.get_text("dict", clip=r).get("blocks", []):
            for l in b.get("lines", []):
                for sp in l["spans"]:
                    ir = fitz.Rect(sp["bbox"]) & r
                    a = 0 if ir.is_empty else ir.width * ir.height
                    if a > ba: best, ba = sp, a
        if not best: return ("Dj", False)
        nm = best["font"]; bold = bool(best["flags"] & 16) or "Bold" in nm
        ital = bool(best["flags"] & 2) or "Oblique" in nm or "Italic" in nm
        if nm.startswith("Helvetica") or nm.startswith("Arial"):
            return ("HelvBI" if bold and ital else "HelvB" if bold else "HelvI" if ital else "HelvR", bold)
        return ("Dj", bold)
    by = collections.defaultdict(list)
    for e in edits: by[int(e["page"])].append(e)
    report = []
    for pi, es in by.items():
        pg = doc[pi]
        pr = pg.rect
        plan = []
        for e in es:
            x0, y0, x1, y1 = e["bbox"]
            r = fitz.Rect(x0, y0, x1, y1)
            fill = mode_color(pg, r + (-1, -1, 1, 1) if False else r)
            e['_fam'], e['_bold'] = src_font(pg, r); e['_runs'] = src_runs(pg, r); e['_free'] = free_room(pg, r, bool(e.get('rtl')))
            hh = r.height; _tr = 0.0 if float(e.get('size') or 0) >= 16 else 0.22; _pad = 0.0; pg.add_redact_annot(fitz.Rect(r.x0 - 1, r.y0 + _tr * hh - _pad, r.x1 + 1, r.y1 - _tr * hh + _pad), fill=fill)  # large headings (>=16pt): full line box + 1.5pt so no ascender/descender fragments of the old text stay; small text keeps the central band  # central band only: tight leading must not erase the neighbouring line
            plan.append((e, r, fill))
        pg.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE, graphics=fitz.PDF_REDACT_LINE_ART_NONE)
        # a list line emptied by the user: its bullet is a small vector shape beside the line (not text); remove only small shapes just left/right of that line so no empty bullet stays behind
        try:
            _emp = [r for (e, r, fill) in plan if not str(e["text"]).strip()]
            if _emp:
                _dr = pg.get_drawings(); _n = 0
                _all = [d_["rect"] for d_ in _dr if 1 <= d_["rect"].width <= 9 and 1 <= d_["rect"].height <= 9]
                def _col(q): return sum(1 for z in _all if abs(z.x0 - q.x0) < 0.6 and abs(z.width - q.width) < 0.6 and abs(z.height - q.height) < 0.8) >= 3  # a bullet column: 3+ identical shapes aligned on one x
                for d_ in _dr:
                    q = d_["rect"]
                    if q.width > 9 or q.height > 9 or q.width < 1 or q.height < 1 or not _col(q): continue
                    for r in _emp:
                        cy = (q.y0 + q.y1) / 2
                        if r.y0 - 1 <= cy <= r.y1 + 1 and (r.x0 - 22 <= q.x0 and q.x1 <= r.x0 + 1 or r.x1 - 1 <= q.x0 and q.x1 <= r.x1 + 22):
                            pg.add_redact_annot(q); _n += 1; break
                if _n: pg.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE, graphics=fitz.PDF_REDACT_LINE_ART_REMOVE_IF_TOUCHED)
        except Exception: pass
        for e, r, fill in plan:
            txt = e["text"]; size = float(e["size"]); rtl = bool(e.get("rtl"))
            _o = "".join(c[0] for c in e.get("_runs", []))
            _fs = next((ch for ch in _o if ch.isalpha()), "")
            if _fs: rtl = "\u0590" <= _fs <= "\u08ff"   # direction from the first letter of the original line, not from any Arabic letter in it
            # room: keep inside the original box, grow only toward the free side up to the page margin, never past it
            color = e.get("color") or "#000000"
            # pdf51: a line of a RIGHT-ALIGNED column (2+ neighbouring lines end on the same x, none starts where this one starts) grows to the LEFT up to the column's left edge and stays right-aligned, so it is neither shrunk to a sliver nor left-aligned against its neighbours
            ralign = False; _colx0 = None
            try:
                if not rtl:
                    _sib = []
                    for _b in pg.get_text("dict")["blocks"]:
                        for _l in _b.get("lines", []):
                            _bb = fitz.Rect(_l["bbox"])
                            if abs(_bb.y0 - r.y0) < 1.0 and abs(_bb.x0 - r.x0) < 1.0: continue
                            if abs(_bb.y0 - r.y0) <= 70 and abs(_bb.x1 - r.x1) <= 1.5 and _bb.width > 8 and "".join(sp["text"] for sp in _l["spans"]).strip(): _sib.append(_bb)
                    if len(_sib) >= 2 and not any(abs(q.x0 - r.x0) < 2 for q in _sib) and len({round(q.x0) for q in _sib}) >= 2:
                        ralign = True; _colx0 = min(q.x0 for q in _sib + [r])
            except Exception:
                ralign = False
            wide = size >= 16 or r.width > pr.width * 0.45
            room = (r.width if not wide else (r.x1 - 20 - pr.x0 if rtl else pr.x1 - 20 - r.x0))
            room = max(room, r.width * 1.1, e.get('_free', 0))
            if ralign: room = max(r.x1 - _colx0, r.width * 1.1)
            body = html.escape(txt)
            fam = e.get("_fam", "Dj") if not rtl and all(ord(ch) < 0x250 for ch in txt) else "Dj"
            wt = "bold" if e.get("_bold") else "normal"
            if all(ord(ch) < 0x250 for ch in txt) and not rtl: rh = runs_html(e.get("_runs"), txt, rtl, None)
            else: rh = simple_html(e.get("_runs"), txt)
            if rh is not None: body = rh
            def mk(sz):
                return "<p style='margin:0;white-space:nowrap;font-family:%s;font-weight:%s;font-size:%.2fpt;line-height:1.1;color:%s;text-align:%s'>%s</p>" % (fam, wt, sz, color, "right" if (rtl or ralign) else "left", body)
            scratch = fitz.open(); sp0 = scratch.new_page(width=3000, height=200)
            sp0.insert_htmlbox(fitz.Rect(0, 0, 2990, 100), mk(size), css=css, archive=arch)
            ws = [sp[2] - sp[0] for sp in [b_["bbox"] for b_ in sp0.get_text("dict")["blocks"] if "lines" in b_]]
            tw = max(ws) if ws else r.width
            sz = size if tw <= room else max(size * room / tw * 0.98, size * 0.5)
            fits = tw * sz / size <= room * 1.02
            room2 = min(room, max(r.width, tw * sz / size + 4))
            box = fitz.Rect(r.x1 - room2, r.y0 - 1, r.x1, r.y1 + 3) if (rtl or ralign) else fitz.Rect(r.x0, r.y0 - 1, r.x0 + room2, r.y1 + 3)
            h = mk(sz)
            pg.insert_htmlbox(box, h, css=css, archive=arch)
            report.append({"fit": bool(fits), "scale": round(sz / size, 2)})
    doc.save(out, garbage=3, deflate=True)
    return report
edits = json.load(open(sys.argv[2]))
print(json.dumps(main(sys.argv[1], edits, sys.argv[3])))
