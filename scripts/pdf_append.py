import sys, json, os, base64, html, collections, re
try:
    import pymupdf as fitz
except ImportError:
    import fitz
FD = "/usr/share/fonts/truetype/dejavu/"
def isolate_clip(src_doc_bytes, rect):
    d_ = fitz.open("pdf", src_doc_bytes); pg = d_[0]; Wd, Hd = pg.rect.width, pg.rect.height
    for r_ in (fitz.Rect(0, 0, Wd, rect.y0), fitz.Rect(0, rect.y1, Wd, Hd), fitz.Rect(0, rect.y0, rect.x0, rect.y1), fitz.Rect(rect.x1, rect.y0, Wd, rect.y1)):
        if r_.width > 0.1 and r_.height > 0.1: pg.add_redact_annot(r_)
    pg.apply_redactions(images=fitz.PDF_REDACT_IMAGE_REMOVE, graphics=fitz.PDF_REDACT_LINE_ART_REMOVE_IF_TOUCHED)
    return d_

def run(inp, outp, a):
    doc = fitz.open(inp)
    last = doc[len(doc) - 1]; W, H = last.rect.width, last.rect.height
    p0 = doc[0]; n_orig = len(doc)
    # body size and accent color from the document's own first page
    sizes = []; cols = collections.Counter()
    for b in p0.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            for s in l["spans"]:
                if s["text"].strip():
                    sizes.append(s["size"])
                    if s["color"] not in (0, 0xFFFFFF): cols[s["color"]] += len(s["text"])
    sizes.sort(); body = sizes[len(sizes) // 2] if sizes else 10
    body = max(8.5, min(12, body))
    acc = cols.most_common(1)[0][0] if cols else 0x222222
    accs = "#%06x" % acc
    # ---- the document's own heading / body style (font, size, colour, rule) and margins, read from page 1
    sp_all = []
    for b_ in p0.get_text("dict")["blocks"]:
        for l_ in b_.get("lines", []):
            for s_ in l_["spans"]:
                if s_["text"].strip(): sp_all.append(s_)
    def best(cands):
        c = collections.Counter((re.sub(r"^[A-Z]{6}\+", "", x["font"]), round(x["size"], 1), x["color"]) for x in cands)
        return c.most_common(1)[0][0] if c else None
    big = max((x["size"] for x in sp_all), default=0)
    heads = [x for x in sp_all if x["text"].strip().isupper() and len(x["text"].strip()) >= 4 and x["size"] >= body * 1.2 and x["size"] < big - 0.5]
    hst = best(heads); bst = best([x for x in sp_all if len(x["text"].strip()) > 20])
    def fontbuf(name):
        for fx in p0.get_fonts():
            if re.sub(r"^[A-Z]{6}\+", "", fx[3]) == name:
                try: return doc.extract_font(fx[0])[3]
                except Exception: return None
        return None
    rule = None
    if heads:
        hb = fitz.Rect(heads[0]["bbox"])
        for d_ in p0.get_drawings():
            r_ = d_["rect"]
            if d_.get("fill") is not None and r_.height <= 4 and r_.width > 40 and 0 <= r_.y0 - hb.y1 <= 8 and abs(r_.x0 - hb.x0) < 8:
                rule = (r_.height, d_["fill"])
                break
    mx0 = min((x["bbox"][0] for x in sp_all), default=40); mx1 = max((x["bbox"][2] for x in sp_all), default=W - 40); my0 = min((x["bbox"][1] for x in sp_all), default=40)
    L_, R_, T_ = [max(24, min(80, v)) for v in (mx0, W - mx1, my0)]
    hfont = fontbuf(hst[0]) if hst else None; bfont = fontbuf(bst[0]) if bst else None
    def covered(buf, text):
        if not buf: return False
        try: ft = fitz.Font(fontbuffer=buf)
        except Exception: return False
        if not all(ft.has_glyph(ord(c)) for c in text if c.strip()): return False
        # a subset font can claim a glyph and still draw nothing: render the text and compare its ink with a normal font
        def ink(f_):
            t_ = fitz.open(); pg_ = t_.new_page(width=600, height=60); tw_ = fitz.TextWriter(pg_.rect, color=(0, 0, 0)); tw_.append((5, 40), text[:60], font=f_, fontsize=24); tw_.write_text(pg_)
            sm = pg_.get_pixmap(alpha=False).samples; return sum(1 for i_ in range(0, len(sm), 3) if sm[i_] < 128)
        try:
            ref_ = fitz.Font("helv"); return ink(ft) >= 0.4 * max(ink(ref_), 1)
        except Exception: return False
    style_used = {"heading": hst and hst[0], "body": bst and bst[0]}
    rtl = bool(a.get("rtl"))
    arch = fitz.Archive(FD)
    fd = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "fonts")
    noto = os.path.isdir(fd)
    if noto: arch.add(fitz.Archive(fd))
    css = ("@font-face{font-family:NSans;src:url(NotoSans-Regular.ttf)}@font-face{font-family:NSans;font-weight:bold;src:url(NotoSans-Bold.ttf)}"
           "@font-face{font-family:SansAr;src:url(NotoSansArabic-Regular.ttf)}@font-face{font-family:SansAr;font-weight:bold;src:url(NotoSansArabic-Bold.ttf)}" if noto else "")
    css += "@font-face{font-family:Dj;src:url(DejaVuSans.ttf)}@font-face{font-family:Dj;font-weight:bold;src:url(DejaVuSans-Bold.ttf)}"
    fam = "SansAr, NSans, Dj" if noto else "Dj"
    css += "*{font-family:%s} body,p,h2{font-family:%s} body{font-size:%.1fpt;line-height:1.45;color:#222;direction:%s;text-align:%s} h2{font-size:%.1fpt;color:%s;margin:12pt 0 3pt 0;border-bottom:0.6pt solid %s;padding-bottom:2pt} p{margin:0 0 3pt 0}" % (fam, fam, body, "rtl" if rtl else "ltr", "right" if rtl else "left", body * 1.25, accs, accs)
    if hst:
        hc = "#%06x" % hst[2]
        css += "h2{font-size:%.1fpt;color:%s;margin:14pt 0 4pt 0;border-bottom:%.1fpt solid %s;padding-bottom:2pt}" % (hst[1], hc, rule[0] if rule else 0.6, ("#%02x%02x%02x" % tuple(int(round(v * 255)) for v in rule[1])) if rule else hc)
    if bst:
        css += "body{font-size:%.1fpt;color:%s} p{font-size:%.1fpt;color:%s}" % (bst[1], "#%06x" % bst[2], bst[1], "#%06x" % bst[2])
    if hfont: arch.add((hfont, "orighead.ttf")); css += "@font-face{font-family:OH;src:url(orighead.ttf)} h2.oh{font-family:OH}"
    if bfont: arch.add((bfont, "origbody.ttf")); css += "@font-face{font-family:OB;src:url(origbody.ttf)} p.ob{font-family:OB}"
    css += "h2.hf{font-family:%s;font-weight:bold} p.pf{font-family:%s}" % ((fam if rtl else "NSans") if noto else "Dj", (fam if rtl else "NSans") if noto else "Dj")
    photo = a.get("photo")
    placed = False
    if photo:
        pb = base64.b64decode(photo); pw, ph = 72, 92
        for x in (W - 36 - pw, 36):
            r = fitz.Rect(x, 30, x + pw, 30 + ph)
            if p0.get_text("words", clip=r) or p0.get_images() and any(p0.get_image_rects(i[0]) and any(rr.intersects(r) for rr in p0.get_image_rects(i[0])) for i in p0.get_images()): continue
            pix = p0.get_pixmap(clip=r, alpha=False); sm = pix.samples; n = len(sm) // 3
            c = collections.Counter(sm[i:i + 3] for i in range(0, len(sm) - 2, 3))
            if c.most_common(1)[0][1] / max(n, 1) < 0.985: continue
            if any(d["rect"].intersects(r) for d in p0.get_drawings() if d.get("fill") not in (None, (1, 1, 1)) and d["rect"].width < W * 0.95 and d["rect"].height < H * 0.95): continue
            p0.insert_image(r, stream=pb, keep_proportion=True); placed = True; break
    # ---- links: put them on the contact row of page 1 when the row has free room (same font, size and colour as the row's own link)
    inplace = []; INPR = []
    try:
        links = [sc for sc in a.get("sections", []) if sc["title"] in ("Links", "الروابط")]
        if links and not rtl and sp_all:
            ln = [t for sc in links for t in sc["lines"]]
            anchor = [x for x in sp_all if x["text"].strip().lower() in ("linkedin", "github") or "@" in x["text"]]
            if anchor:
                ref = sorted([x for x in anchor if x["text"].strip().lower() in ("linkedin", "github")] or anchor, key=lambda x: x["bbox"][1])[-1]
                row = [x for x in sp_all if abs(x["bbox"][1] - ref["bbox"][1]) < 3 and x["bbox"][2] >= ref["bbox"][0] - 1]
                rowend = max(x["bbox"][2] for x in row)
                gap = 24
                p0.wrap_contents()
                nm = re.sub(r"^[A-Z]{6}\+", "", ref["font"]); rb = fontbuf(nm)
                for t in ln:
                    if rb and covered(rb, t): ft = fitz.Font(fontbuffer=rb); fb = rb
                    else: ft = fitz.Font(fontfile=os.path.join(fd, "NotoSans-Regular.ttf")) if noto else fitz.Font("helv"); fb = ft.buffer
                    wdt = ft.text_length(t, fontsize=ref["size"])
                    x0 = rowend + gap
                    r = fitz.Rect(x0, ref["bbox"][1], x0 + wdt, ref["bbox"][3])
                    if r.x1 > W - R_: break
                    if any(fitz.Rect(d_["rect"]).intersects(r) for d_ in p0.get_drawings() if d_.get("fill") not in (None, (1, 1, 1)) and d_["rect"].width < W * 0.95) is True: break
                    if p0.get_text("words", clip=r): break
                    tw = fitz.TextWriter(p0.rect, color=((ref["color"] >> 16 & 255) / 255, (ref["color"] >> 8 & 255) / 255, (ref["color"] & 255) / 255)); tw.append((x0, ref["origin"][1]), t, font=ft, fontsize=ref["size"]); tw.write_text(p0)
                    if re.match(r"^(?:https?://|www\.|[\w.-]+\.(?:com|io|dev|net|org)/)", t): p0.insert_link({"kind": fitz.LINK_URI, "from": r, "uri": t if t.startswith("http") else "https://" + t})
                    inplace.append(t); INPR.append((t, x0, r.y0, ref['size'], ref['color'])); rowend = r.x1
                if inplace:
                    for sc in links:
                        sc["lines"] = [t for t in sc["lines"] if t not in inplace]
                    a["sections"] = [sc for sc in a["sections"] if sc["lines"]]
    except Exception as e_:
        import sys as _s; _s.stderr.write('INPLACE ERR %r\n' % (e_,)); inplace = []
    # ---- a section the source lacks (Summary) goes between the header block and the first section of page 1: the content below moves down by the block's height
    inserted_blocks = []
    # ---- items added to a list the source already has (Skills): extend the list on page 1, move the column's content below it down
    try:
        for le in (a.get("listExtend") or []):
            items = [x for x in le.get("items", []) if str(x).strip()]
            if not items or rtl: continue
            hh = [h_ for h_ in heads if re.match(r"^(technical )?skills", h_["text"].strip(), re.I)]
            if not hh: continue
            h_ = min(hh, key=lambda x: x["bbox"][1]); hx0 = h_["bbox"][0]
            below_heads = sorted([x for x in heads if abs(x["bbox"][0] - hx0) < 10 and x["bbox"][1] > h_["bbox"][3] + 2], key=lambda x: x["bbox"][1])
            ynext = below_heads[0]["bbox"][1] if below_heads else H
            body_sp = [x for x in sp_all if x["bbox"][0] >= hx0 - 2 and h_["bbox"][3] <= x["bbox"][1] < ynext - 1 and x["bbox"][0] < hx0 + 40]
            bul = [x for x in body_sp if x["text"].strip() in ("\u2022", "\u25aa", "\u25cf", "\u25e6", "-", "\u2013", "\uf0b7", "\u2219", "\u00b7")]
            txt = [x for x in body_sp if x not in bul and x["bbox"][0] - hx0 < 30]
            if not txt: continue
            txt.sort(key=lambda x: x["bbox"][1])
            lastsp = txt[-1]; ys = [x["bbox"][1] for x in txt]
            pitch = (sorted(b_ - a_ for a_, b_ in zip(ys, ys[1:]) if b_ - a_ > 2) or [lastsp["size"] * 1.45])[0]
            tx0 = lastsp["bbox"][0]; fsz = lastsp["size"]; col = lastsp["color"]
            colr = (((col >> 16) & 255) / 255, ((col >> 8) & 255) / 255, (col & 255) / 255)
            colR = max([x["bbox"][2] for x in sp_all if x["bbox"][0] >= hx0 - 2] + [tx0 + 60]); colR = min(colR + 4, W - 12)
            rb = fontbuf(re.sub(r"^[A-Z]{6}\+", "", lastsp["font"]))
            ftf = None
            if rb and covered(rb, "".join(items)): ftf = fitz.Font(fontbuffer=rb)
            else: ftf = fitz.Font(fontfile=os.path.join(fd, "NotoSans-Regular.ttf")) if noto else fitz.Font("helv")
            lines_out = []
            for it in items:
                words = str(it).split(); cur_ = ""
                for w_ in words:
                    t_ = (cur_ + " " + w_).strip()
                    if ftf.text_length(t_, fontsize=fsz) <= colR - tx0 or not cur_: cur_ = t_
                    else: lines_out.append((cur_, True if not lines_out or lines_out[-1][1] is None else False)); cur_ = w_
                lines_out.append((cur_, True))
            # (text, is_first_line_of_item): wrapped continuation lines get no bullet
            flat = []
            for it in items:
                words = str(it).split(); cur_ = ""; first = True
                for w_ in words:
                    t_ = (cur_ + " " + w_).strip()
                    if ftf.text_length(t_, fontsize=fsz) <= colR - tx0 or not cur_: cur_ = t_
                    else: flat.append((cur_, first)); first = False; cur_ = w_
                flat.append((cur_, first))
            dy = pitch * len(flat)
            ybot = lastsp["bbox"][3] + 1
            reg = fitz.Rect(hx0 - 12, ybot, W, H)
            content_bottom = max([x["bbox"][3] for x in sp_all if x["bbox"][1] >= ybot and x["bbox"][0] >= hx0 - 12] + [d_["rect"].y1 for d_ in p0.get_drawings() if d_["rect"].y0 >= ybot - 1 and d_["rect"].x0 >= hx0 - 14 and d_["rect"].height < H * 0.9] + [ybot])
            if content_bottom + dy > H - 22: continue
            if [x for x in sp_all if x["bbox"][1] < ybot < x["bbox"][3] and x["bbox"][0] >= hx0 - 12]: continue
            lk = [l_ for l_ in p0.get_links() if l_["from"].y0 >= ybot and l_["from"].x0 >= hx0 - 12]
            p0_draw = p0.get_drawings()
            tmp = fitz.open(); tmp.insert_pdf(doc, from_page=0, to_page=0); _srcb = tmp.tobytes()
            p0.add_redact_annot(reg); p0.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE, graphics=fitz.PDF_REDACT_LINE_ART_REMOVE_IF_TOUCHED)
            _iso = isolate_clip(_srcb, reg); p0.show_pdf_page(fitz.Rect(reg.x0, reg.y0 + dy, reg.x1, reg.y1 + dy), _iso, 0, clip=reg); _iso.close()
            for l_ in lk:
                try: p0.delete_link(l_)
                except Exception: pass
                if l_.get("uri"): p0.insert_link({"kind": fitz.LINK_URI, "from": fitz.Rect(l_["from"].x0, l_["from"].y0 + dy, l_["from"].x1, l_["from"].y1 + dy), "uri": l_["uri"]})
            tw = fitz.TextWriter(p0.rect, color=colr)
            bb = None
            if bul:
                lb = min(bul, key=lambda x: abs(x["bbox"][1] - lastsp["bbox"][1])); bb = fitz.Rect(lb["bbox"])
            else:
                dd = [d_["rect"] for d_ in p0_draw if d_["rect"].width < 9 and d_["rect"].height < 9 and d_["rect"].x1 <= tx0 + 0.5 and d_["rect"].x0 >= hx0 - 4 and lastsp["bbox"][1] - 3 <= d_["rect"].y0 and d_["rect"].y1 <= lastsp["bbox"][3] + 3 and d_.get("fill") is not None]
                if dd: bb = fitz.Rect(min(r.x0 for r in dd) - 0.3, min(r.y0 for r in dd) - 0.3, max(r.x1 for r in dd) + 0.3, max(r.y1 for r in dd) + 0.3)
            row = lastsp["bbox"][1]
            _isoc = isolate_clip(_srcb, fitz.Rect(hx0 - 3, lastsp["bbox"][1], tx0 - 1.5, lastsp["bbox"][3]))
            for k_, (t_, first) in enumerate(flat):
                oy = lastsp["origin"][1] + pitch * (k_ + 1)
                tw.append((tx0, oy), t_, font=ftf, fontsize=fsz)
                if first and bb is not None:
                    cl = fitz.Rect(hx0 - 3, lastsp["bbox"][1], tx0 - 1.5, lastsp["bbox"][3])
                    p0.show_pdf_page(cl + (0, pitch * (k_ + 1), 0, pitch * (k_ + 1)), _isoc, 0, clip=cl)
            tw.write_text(p0)
            nr = fitz.Rect(reg.x0, ybot - pitch - 1, W, H)
            import base64 as _bb; pm_ = p0.get_pixmap(dpi=216, clip=nr)
            inserted_blocks.append({"title": "skills-list", "col": True, "x": nr.x0, "y": nr.y0, "w": nr.width, "h": nr.height, "png": _bb.b64encode(pm_.tobytes("png")).decode(), "listExtend": True})
            a["sections"] = [x for x in a.get("sections", []) if x.get("listfallback") != le.get("section")]
            tmp.close()
        # fresh geometry after the shift
        sp_all = []
        for b_ in p0.get_text("dict")["blocks"]:
            for l_ in b_.get("lines", []):
                for s_ in l_["spans"]:
                    if s_["text"].strip(): sp_all.append(s_)
        heads = [x for x in sp_all if x["text"].strip().isupper() and len(x["text"].strip()) >= 4 and x["size"] >= body * 1.2 and x["size"] < big - 0.5]
    except Exception as e_:
        import sys as _s; _s.stderr.write('LISTEXT ERR %r\n' % (e_,))
    try:
        sm = [sc for sc in a.get("sections", []) if sc["title"] in ("Summary", "Professional Summary")]
        if sm and not rtl and heads and sp_all:
            top_head = min(heads, key=lambda x: x["bbox"][1]); y_top = top_head["bbox"][1]; y_ins = y_top - 3
            above = [x for x in sp_all if x["bbox"][3] <= y_ins + 0.5]
            crossing = [x for x in sp_all if x["bbox"][1] < y_ins < x["bbox"][3]]
            big_fill = [d_ for d_ in p0.get_drawings() if d_.get("fill") not in (None, (1, 1, 1)) and d_["rect"].height > 60 and d_["rect"].y0 < y_ins < d_["rect"].y1]
            img_cross = [im for im in p0.get_image_info() if im["bbox"][1] < y_ins < im["bbox"][3]]
            if False and above and not crossing and not big_fill and not img_cross:
                sc = sm[0]; t = sc["title"].upper()
                bh = ['<h2 class="%s" style="margin-top:0">%s</h2>' % ("oh" if (hfont and covered(hfont, t)) else "hf", html.escape(t))]
                for l in sc["lines"]: bh.append('<p class="%s">%s</p>' % ("ob" if (bfont and covered(bfont, l)) else "pf", html.escape(l)))
                bst_ = fitz.Story("<body>" + "".join(bh) + "</body>", user_css=css, archive=arch)
                wr = fitz.DocumentWriter(outp + ".blk.pdf"); dev = wr.begin_page(fitz.Rect(0, 0, W, H))
                more_, filled = bst_.place(fitz.Rect(L_, 0, W - R_, 400)); bst_.draw(dev); wr.end_page(); wr.close()
                blk_h = fitz.Rect(filled).y1 + 2; dy = blk_h + 12
                lower = [x["bbox"][3] for x in sp_all if x["bbox"][1] >= y_ins] + [d_["rect"].y1 for d_ in p0.get_drawings() if d_["rect"].y0 >= y_ins - 1 and d_["rect"].height < H * 0.9] + [im["bbox"][3] for im in p0.get_image_info() if im["bbox"][1] >= y_ins]
                import sys as _s2; _s2.stderr.write("DBG blk_h=%s more=%s lower=%s H=%s\n" % (blk_h, more_, max(lower) if lower else None, H))
                if not more_ and lower and max(lower) + dy <= H - 20:
                    lk = [l_ for l_ in p0.get_links() if l_["from"].y0 >= y_ins]
                    tmp = fitz.open(); tmp.insert_pdf(doc, from_page=0, to_page=0); _srcb2 = tmp.tobytes()
                    p0.add_redact_annot(fitz.Rect(0, y_ins, W, H)); p0.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE, graphics=fitz.PDF_REDACT_LINE_ART_REMOVE_IF_TOUCHED)
                    _iso2 = isolate_clip(_srcb2, fitz.Rect(0, y_ins, W, H - dy)); p0.show_pdf_page(fitz.Rect(0, y_ins + dy, W, H), _iso2, 0, clip=fitz.Rect(0, y_ins, W, H - dy)); _iso2.close()
                    for l_ in lk:
                        try: p0.delete_link(l_)
                        except Exception: pass
                        if l_.get("uri"): p0.insert_link({"kind": fitz.LINK_URI, "from": fitz.Rect(l_["from"].x0, l_["from"].y0 + dy, l_["from"].x1, l_["from"].y1 + dy), "uri": l_["uri"]})
                    bd = fitz.open(outp + ".blk.pdf")
                    p0.show_pdf_page(fitz.Rect(0, y_top - 1, W, y_top - 1 + blk_h), bd, 0, clip=fitz.Rect(0, 0, W, blk_h))
                    bd.close(); inserted_blocks.append({"title": sc["title"], "dy": dy, "y": y_top})
                    a["sections"] = [x for x in a["sections"] if x is not sc]
                    for ex_ in ("blk.pdf",):
                        pass
            if sm and not rtl and heads and sp_all and not inserted_blocks:
                # column fallback: put the block under the last content of the shortest column
                cols = {}
                for h_ in heads: cols.setdefault(round(h_["bbox"][0] / 20), []).append(h_)
                if len(cols) >= 2:
                    best = None
                    for k_, hs_ in cols.items():
                        x0c = min(h_["bbox"][0] for h_ in hs_)
                        xs = [x for x in sp_all if x["bbox"][0] >= x0c - 3 and x["bbox"][1] >= min(h_["bbox"][1] for h_ in hs_) - 3]
                        x1c = max(x["bbox"][2] for x in xs)
                        ybot = max([x["bbox"][3] for x in xs] + [d_["rect"].y1 for d_ in p0.get_drawings() if d_["rect"].x0 >= x0c - 3 and d_["rect"].y1 < H * 0.95 and d_["rect"].width < (x1c - x0c) + 6 and d_["rect"].y0 >= min(h_["bbox"][1] for h_ in hs_) - 3])
                        if best is None or ybot < best[0]: best = (ybot, x0c, max(x1c, x0c + 150))
                    ybot, x0c, x1c = best; sc = sm[0]; t = sc["title"].upper()
                    bh = ['<h2 class="%s" style="margin-top:0">%s</h2>' % ("oh" if (hfont and covered(hfont, t)) else "hf", html.escape(t))]
                    for l in sc["lines"]: bh.append('<p class="%s">%s</p>' % ("ob" if (bfont and covered(bfont, l)) else "pf", html.escape(l)))
                    bst_ = fitz.Story("<body>" + "".join(bh) + "</body>", user_css=css, archive=arch)
                    ytop = ybot + 22; rect = fitz.Rect(x0c, ytop, min(W - R_ + 6, x1c + 6), H - 30)
                    wr = fitz.DocumentWriter(outp + ".blk.pdf"); dev = wr.begin_page(fitz.Rect(0, 0, W, H))
                    more_, filled = bst_.place(rect)
                    import sys as _s3; _s3.stderr.write("DBG col rect=%s more=%s filled=%s\n" % (rect, more_, filled))
                    if not more_:
                        bst_.draw(dev); wr.end_page(); wr.close()
                        bd = fitz.open(outp + ".blk.pdf"); p0.show_pdf_page(fitz.Rect(0, 0, W, H), bd, 0); bd.close()
                        _r = fitz.Rect(filled); _r = fitz.Rect(x0c - 2, _r.y0 - 2, _r.x1 + 2, _r.y1 + 3)
                        inserted_blocks.append({"title": sc["title"], "col": True, "x": _r.x0, "y": _r.y0, "w": _r.width, "h": _r.height, "_r": [_r.x0, _r.y0, _r.x1, _r.y1]})
                        a["sections"] = [x for x in a["sections"] if x is not sc]
                    else:
                        wr.end_page(); wr.close()
            try: os.remove(outp + ".blk.pdf")
            except Exception: pass
    except Exception as e_:
        import sys as _s; _s.stderr.write('SECTION ERR %r\n' % (e_,)); inserted_blocks = []
    parts = []
    if photo and not placed:
        arch.add((base64.b64decode(photo), "photo.png"))
        parts.append('<p style="text-align:%s"><img src="photo.png" width="72"></p>' % ("right" if rtl else "left"))
    for s in a.get("sections", []):
        t = s["title"].upper() if (hst and not rtl) else s["title"]
        parts.append('<h2 class="%s">%s</h2>' % ("oh" if (hfont and not rtl and covered(hfont, t)) else "hf", html.escape(t)))
        for l in s["lines"]:
            parts.append('<p class="%s">%s</p>' % ("ob" if (bfont and not rtl and covered(bfont, l)) else "pf", html.escape(l)))
    if parts:
        st = fitz.Story("<body>" + "".join(parts) + "</body>", user_css=css, archive=arch)
        w = fitz.DocumentWriter(outp + ".story.pdf")
        mb = fitz.Rect(0, 0, W, H); where = fitz.Rect(L_, T_, W - R_, H - 36)
        more = 1
        while more:
            dev = w.begin_page(mb); more, _ = st.place(where); st.draw(dev); w.end_page()
        w.close()
        sd = fitz.open(outp + ".story.pdf"); doc.insert_pdf(sd); sd.close(); os.remove(outp + ".story.pdf")
    doc.save(outp, garbage=3, deflate=True)
    prev = []
    for i_ in range(n_orig, len(doc)):
        prev.append(base64.b64encode(doc[i_].get_pixmap(matrix=fitz.Matrix(1.3, 1.3), alpha=False).tobytes("png")).decode())
    ipr = []
    if inplace:
        ipr = [{"text": t, "x": x_, "y": y_, "size": sz_, "color": "#%06x" % col_} for (t, x_, y_, sz_, col_) in INPR]
    for ib_ in inserted_blocks:
        if ib_.get("_r"):
            import base64 as _b; pm_ = doc[0].get_pixmap(dpi=216, clip=fitz.Rect(*ib_.pop("_r"))); ib_["png"] = _b.b64encode(pm_.tobytes("png")).decode()
    return {"previews": prev, "pageW": W, "pageH": H, "inplaceRects": ipr, "success": True, "photoOnPage1": placed, "pages": len(doc), "style": {"heading": style_used["heading"], "body": style_used["body"], "margins": [L_, R_, T_]}, "inplace": inplace, "insertedBlocks": inserted_blocks}
print(json.dumps(run(sys.argv[1], sys.argv[2], json.load(open(sys.argv[3])))))
