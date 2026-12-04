import sys, json
try:
    import pymupdf as fitz
except ImportError:
    import fitz

def band(pg, y0, y1, bx0, bx1):
    """horizontal band of the column that holds the block: bounded by sidebar fills, boxes and images left/right of it"""
    W = pg.rect.width
    left, right = pg.rect.x0, pg.rect.x1
    rects = [fitz.Rect(d["rect"]) for d in pg.get_drawings() if d.get("rect") is not None and d.get("fill") is not None]
    rects += [fitz.Rect(im["bbox"]) for im in pg.get_image_info()]
    for R in rects:
        if R.is_empty or R.width > W * 0.98 or (R.width < 8 and R.height < 8): continue
        if R.height < 4 or R.width < 4: continue                      # rules and ticks do not bound a column
        if min(R.y1, y1) - max(R.y0, y0) < 0.5 * (y1 - y0): continue
        if R.x1 <= bx0 + 1: left = max(left, R.x1)
        elif R.x0 >= bx1 - 1: right = min(right, R.x0)
    return left, right

def lines_in(pg, x0, x1, ytop):
    out = []
    for b in pg.get_text("dict").get("blocks", []):
        for l in b.get("lines", []):
            if not "".join(s["text"] for s in l["spans"]).strip(): continue
            bb = l["bbox"]
            if bb[0] >= x0 - 1 and bb[2] <= x1 + 1 and bb[1] >= ytop - 0.5: out.append(bb)
    return out

def region_doc(inp, pi, x0, x1, ytop, ybot):
    """copy of the page that keeps only the text whose glyph centre lies inside the region (a glyph box that merely touches the edge of a neighbouring line is not enough), so the pasted copy carries no hidden duplicate text"""
    d = fitz.open(inp); p = d[pi]; W, H = p.rect.width, p.rect.height; M = 40
    for r in (fitz.Rect(0, 0, W, ytop - M), fitz.Rect(0, ybot + M, W, H), fitz.Rect(0, ytop - M, x0 - M, ybot + M), fitz.Rect(x1 + M, ytop - M, W, ybot + M)):
        if r.width > 1 and r.height > 1: p.add_redact_annot(r)       # far from the region: plain rectangles (cheap)
    for b in p.get_text("rawdict").get("blocks", []):
        for l in b.get("lines", []):
            for sp in l.get("spans", []):
                for ch in sp.get("chars", []):
                    bb = ch["bbox"]; cx = (bb[0] + bb[2]) / 2; cy = (bb[1] + bb[3]) / 2
                    if not (x0 <= cx <= x1 and ytop <= cy <= ybot) and (ytop - M <= cy <= ybot + M and x0 - M <= cx <= x1 + M):
                        p.add_redact_annot(fitz.Rect(cx - 0.3, cy - 0.3, cx + 0.3, cy + 0.3))
    p.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE, graphics=fitz.PDF_REDACT_LINE_ART_NONE)
    return d

def run_overflow(inp, outp, a, topM=36.0):
    doc = fitz.open(inp); pi = int(a["page"]); pg = doc[pi]; H = pg.rect.height; W = pg.rect.width
    y0, yh, y1, y1all = (float(a[k]) for k in ("y0","yh","y1","y1all")); bx0, bx1 = float(a["x0"]), float(a["x1"])
    x0, x1 = band(pg, y0, y1all, bx0, bx1)
    if (x1 - x0) < 0.8 * W: return {"success": False, "error": "no room on this page for another entry (layout is not a single column)"}
    allb = lines_in(pg, 0, W, 0)
    below_all = [bb for bb in allb if bb[1] >= y1 - 0.5]
    if any(bb[0] < x0 - 1 or bb[2] > x1 + 1 for bb in below_all): return {"success": False, "error": "no room on this page for another entry (content outside the column below the entry)"}
    below = sorted(below_all, key=lambda b: b[1])
    nxt = below[0][1]; dy = nxt - y0
    gap = a.get("gap")
    if gap is not None and 0 <= float(gap) <= 60: dy = (y1all - y0) + float(gap)
    if any(bb[3] > H - 40 and bb[1] > H * 0.9 for bb in below): return {"success": False, "error": "no room on this page for another entry (footer near the page bottom)"}
    # cut: last boundary between lines (gap >= 10pt) such that everything above it fits after the shift
    LIM = H - 24; cut = None
    for i in range(1, len(below)):
        if below[i][1] - max(b[3] for b in below[:i]) >= 10 and max(b[3] for b in below[:i]) + dy <= LIM: cut = i
    if cut is None: return {"success": False, "error": "no room on this page for another entry (no clean break between entries)"}
    prevB = max(b[3] for b in below[:cut]); cutY = (prevB + below[cut][1]) / 2
    yB = nxt - 0.7
    tail_h = H - cutY
    if topM + max(b[3] for b in below[cut:]) - cutY > LIM: return {"success": False, "error": "no room on this page for another entry (the rest does not fit on one extra page)"}
    pg.add_redact_annot(fitz.Rect(x0, yB, x1, H)); pg.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE, graphics=fitz.PDF_REDACT_LINE_ART_REMOVE_IF_TOUCHED)
    cd = region_doc(inp, pi, x0, x1, y0 - 0.5, y1all)
    pg.show_pdf_page(fitz.Rect(x0, y0 - 0.5 + dy, x1, y1all + dy), cd, pi, clip=fitz.Rect(x0, y0 - 0.5, x1, y1all))
    mid = region_doc(inp, pi, x0, x1, yB, cutY)
    pg.show_pdf_page(fitz.Rect(x0, yB + dy, x1, cutY + dy), mid, pi, clip=fitz.Rect(x0, yB, x1, cutY))
    p2 = doc.new_page(pno=pi + 1, width=W, height=H)
    rd = region_doc(inp, pi, x0, x1, cutY, H)
    p2.show_pdf_page(fitz.Rect(x0, topM, x1, topM + tail_h), rd, pi, clip=fitz.Rect(x0, cutY, x1, H))
    doc.save(outp, garbage=3, deflate=True)
    return {"success": True, "dy": dy, "splitY": y1all, "cloneY0": y0 + dy, "yB": yB, "band": [x0, x1], "page": pi, "ov": True, "cutY": cutY, "shift2": topM - cutY, "newPage": pi + 1}

def run(inp, outp, a):
    orig = fitz.open(inp); doc = fitz.open(inp)
    pi = int(a["page"]); pg = doc[pi]; H = pg.rect.height
    y0, yh, y1, y1all = (float(a[k]) for k in ("y0", "yh", "y1", "y1all"))   # first line top/bottom, last text bottom, bottom of every line box in the entry
    bx0, bx1 = float(a["x0"]), float(a["x1"])
    x0, x1 = band(pg, y0, y1all, bx0, bx1)
    below = [bb for bb in lines_in(pg, x0, x1, y1) if bb[1] >= y1 - 0.5]
    nxt = min((bb[1] for bb in below), default=None)
    op = a["op"]
    if nxt is None: return {"success": False, "error": "no content below this entry in its column, so spacing cannot be measured"}
    dy = nxt - y0                                  # distance between consecutive entry headers
    gap = a.get("gap")
    if gap is not None and 0 <= float(gap) <= 60: dy = (y1all - y0) + float(gap)   # entry height plus the document's own gap between sibling entries
    if a.get("dy") is not None and 0 < float(a["dy"]) <= 400: dy = float(a["dy"])   # explicit shift (removing trailing rows of an entry)
    if dy < min(y1 - y0, 4) or dy > 400: return {"success": False, "error": "entry spacing is not regular"}
    yA = (y0 + yh) / 2; yB = nxt - 0.7
    if op == "delete":
        pg.add_redact_annot(fitz.Rect(x0, yA, x1, H))
        pg.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE, graphics=fitz.PDF_REDACT_LINE_ART_REMOVE_IF_TOUCHED)
        rd = region_doc(inp, pi, x0, x1, yB, H)
        pg.show_pdf_page(fitz.Rect(x0, yB - dy, x1, H - dy), rd, pi, clip=fitz.Rect(x0, yB, x1, H))
        res = {"dy": -dy, "splitY": yA, "yB": yB}
    elif op == "clone":
        bottom = max(bb[3] for bb in below)
        if bottom + dy > H - 24:
            if a.get("allowOverflow"): return run_overflow(inp, outp, a)
            return {"success": False, "error": "no room on this page for another entry"}
        # Redact only from yB (the next entry's first line top, minus margin). Starting at
        # y1all destroys the block's own last line: real glyph boxes dip below the span's
        # computed bottom (origin + 0.28*size), and redaction removes every char it touches.
        pg.add_redact_annot(fitz.Rect(x0, yB, x1, H))
        pg.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE, graphics=fitz.PDF_REDACT_LINE_ART_REMOVE_IF_TOUCHED)
        cd = region_doc(inp, pi, x0, x1, y0 - 0.5, y1all)
        pg.show_pdf_page(fitz.Rect(x0, y0 - 0.5 + dy, x1, y1all + dy), cd, pi, clip=fitz.Rect(x0, y0 - 0.5, x1, y1all))
        rd = region_doc(inp, pi, x0, x1, yB, H)
        pg.show_pdf_page(fitz.Rect(x0, yB + dy, x1, H), rd, pi, clip=fitz.Rect(x0, yB, x1, H - dy))
        res0 = 1
        res = {"dy": dy, "splitY": y1all, "cloneY0": y0 + dy, "yB": yB}
    else:
        return {"success": False, "error": "bad op"}
    doc.save(outp, garbage=3, deflate=True)
    res.update({"success": True, "band": [x0, x1], "page": pi})
    return res

print(json.dumps(run(sys.argv[1], sys.argv[2], json.loads(sys.argv[3]))))
