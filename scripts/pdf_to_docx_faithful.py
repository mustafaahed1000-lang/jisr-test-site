"""Faithful PDF -> DOCX (plan B). Reuses parse_resume_file.extract_pdf_full for
battle-tested RTL line assembly; builds one paragraph per visual line with the
line's own font/size/color/weight, exact vertical rhythm, and header rules.
v2: real bordered-table reconstruction from vector grid lines, wrapped-line
(bullet/paragraph continuation) merging, and safe date/digit order repairs.
Usage: pdf_to_docx_faithful.py input.pdf output.docx
"""
import sys, re, os, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fitz
import parse_resume_file as P
from docx import Document
from docx.shared import Pt, RGBColor, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

AR_RE = re.compile(r'[\u0621-\u064A]')
YEAR_RE = re.compile(r'(?<!\d)(19|20)\d{2}(?!\d)')
TERMINAL = ('.', '،', '؛', '!', '؟', ':', ')')


def clean_font(name):
    n = (name or '').split('+')[-1]
    return re.sub(r'[^A-Za-z0-9 \-]', '', n).strip() or 'Calibri'


def set_rtl(par):
    pPr = par._p.get_or_add_pPr()
    bidi = OxmlElement('w:bidi')
    bidi.set(qn('w:val'), '1')
    pPr.append(bidi)


def add_bottom_border(par, hexcolor):
    pPr = par._p.get_or_add_pPr()
    pBdr = OxmlElement('w:pBdr')
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single')
    bottom.set(qn('w:sz'), '8')
    bottom.set(qn('w:space'), '4')
    bottom.set(qn('w:color'), hexcolor or '000000')
    pBdr.append(bottom)
    pPr.append(pBdr)


def repair_line_order(out, is_rtl):
    """Strictly-safe repairs: LibreOffice lam-alef ligature decomposition, displaced
    tanween, digit/Arabic ungluing, and split date-range normalization. Date rules
    run only on Arabic lines with exactly two year tokens, and only move the years
    themselves - never other content."""
    if not out:
        return out
    if is_rtl or AR_RE.search(out):
        # decomposed lam-alef ligature: 'األداء' -> 'الأداء' (plain alef + hamza-alef + lam).
        # Requires the leading plain alef so genuine alef-lam words ('إلى', 'ألف') stay intact.
        out = re.sub(r'\u0627([\u0623\u0625\u0622])\u0644', '\u0627\u0644\\1', out)
        out = re.sub(r'([\u064B\u064C\u064D]) ([\u0621-\u064A]*\u0627)(?= |$)', r' \2\1', out)
        # unglue Arabic<->digits ('أولى2021' -> 'أولى 2021', '2020م' stays intact: م handled below)
        out = re.sub(r'([\u0621-\u064A\u064B-\u0652])(?=\d)', r'\1 ', out)
        out = re.sub(r'(\d)(?=[\u0621-\u064A])', r'\1 ', out)
        # collapsed reversed parens around a year: '2020 ) (' -> '(2020)' (single pair only)
        if out.count('(') == 1 and out.count(')') == 1:
            out = re.sub(r'(\d{4})\s*\)\s*\(', r'(\1)', out)
        years = YEAR_RE.findall(out)
        if AR_RE.search(out) and len(years) == 2:
            # leading 'YYYY - ' with the other year trailing: '2026 - مهندسة أولى 2021 | X'
            # -> 'مهندسة أولى 2021 - 2026 | X'
            m = re.match(r'^\s*((?:19|20)\d{2})\s*[-–—]\s+(.+?)\s*((?:19|20)\d{2})(\s*(?:[|،].*)?)$', out)
            if m:
                out = f'{m.group(2).strip()} {m.group(3)} - {m.group(1)}{m.group(4)}'
            else:
                # descending glued range anywhere '2024-2023' -> '2023 - 2024'
                m0 = re.search(r'((?:19|20)\d{2})\s*[-–—]\s*((?:19|20)\d{2})', out)
                if m0 and m0.group(1) > m0.group(2):
                    out = out[:m0.start()] + f'{m0.group(2)} - {m0.group(1)}' + out[m0.end():]
                elif m0:
                    m0 = None
                # trailing dash then two years: '- 2024 2023' -> '2023 - 2024'
                m2 = None if m0 else re.search(r'[-–—]\s*((?:19|20)\d{2})\s+((?:19|20)\d{2})\s*$', out)
                if m2:
                    a, b = m2.group(1), m2.group(2)
                    lo, hi = (a, b) if a <= b else (b, a)
                    out = out[:m2.start()] + f'{lo} - {hi}'
                else:
                    # two years then trailing dash: '2023 2024 -' -> '2023 - 2024'
                    m3 = re.search(r'((?:19|20)\d{2})\s+((?:19|20)\d{2})\s*[-–—]\s*$', out)
                    if m3:
                        out = out[:m3.start()] + f'{m3.group(1)} - {m3.group(2)}'
        out = re.sub(r'[ \t]{2,}', ' ', out).strip()
    return out


def rtl_line_text(L):
    out = L.get('text', '') or ''
    return repair_line_order(out, bool(L.get('isRtl')))


def merge_continuations(page_lines):
    """Join visual lines that are one logical line wrapped by the source layout:
    continuation lines starting with '.', lone-punctuation fragments, and tight
    full-width wraps with no bullet and matching indent. New entries (bullets,
    headings, year-leading job headers, different font size) are never merged."""
    out = []
    for L in page_lines:
        if out:
            prev = out[-1]
            t = (L.get('text') or '').strip()
            pt = (prev.get('text') or '').rstrip()
            if t:
                gap = L['y0'] - prev['y1']
                lone_punct = bool(re.fullmatch(r'[.،؛:)\]]{1,2}', t))
                starts_dot = t.startswith('.')
                no_bullet = ('•' not in t) and not L.get('hasBullet') and not re.match(r'^\d{4}', t)
                not_head = not L.get('isStyledHeading')
                same_size = abs((L.get('fontSizePt') or 10) - (prev.get('fontSizePt') or 10)) <= 1.0
                prev_open = not pt.endswith(TERMINAL)
                prev_not_head = not prev.get('isStyledHeading')
                align = abs(L['x0'] - prev['x0']) <= 4 and abs(L['x1'] - prev['x1']) <= 40
                if (not_head and prev_not_head and same_size and -3 <= gap <= 8
                        and no_bullet and (lone_punct or starts_dot or (prev_open and align))):
                    prev['text'] = (pt + ' ' + t).strip()
                    prev['y1'] = max(prev['y1'], L['y1'])
                    prev['x1'] = max(prev['x1'], L['x1'])
                    prev['x0'] = min(prev['x0'], L['x0'])
                    continue
        out.append(L)
    return out


def detect_tables(page, pw):
    """Find bordered table grids: >=3 horizontal stroked lines sharing an x-range,
    crossed by >=2 vertical stroked lines. Returns list of dicts with row y-bands
    and column x-bands (page points)."""
    hs, vs = [], []
    for dr in page.get_drawings():
        r = dr.get('rect')
        if not r or dr.get('type') not in ('s', 'fs'):
            continue
        if r.height <= 2.5 and r.width > pw * 0.25:
            hs.append(r)
        elif r.width <= 2.5 and r.height > 12:
            vs.append(r)
    # Dedup identical strokes (LibreOffice double-draws rules)
    uniq_h = []
    for h in hs:
        if not any(abs(h.x0 - u.x0) <= 1.5 and abs(h.x1 - u.x1) <= 1.5 and abs(h.y0 - u.y0) <= 1.5 for u in uniq_h):
            uniq_h.append(h)
    tables = []
    used = set()
    for i, h in enumerate(uniq_h):
        if i in used:
            continue
        grp = [(round(h.x0, 1), round(h.x1, 1), h.y0)]
        used.add(i)
        for j in range(i + 1, len(uniq_h)):
            h2 = uniq_h[j]
            if j not in used and abs(h2.x0 - h.x0) <= 4 and abs(h2.x1 - h.x1) <= 4:
                grp.append((round(h2.x0, 1), round(h2.x1, 1), h2.y0))
                used.add(j)
        if len(grp) < 3:
            continue
        ys = sorted(g[2] for g in grp)
        gaps = [ys[k + 1] - ys[k] for k in range(len(ys) - 1)]
        # real table rows are uniform height; heading-rule clusters are not
        if any(g < 6 or g > 45 for g in gaps) or (max(gaps) / max(1.0, min(gaps))) > 1.7:
            continue
        x0, x1 = grp[0][0], grp[0][1]
        cols = sorted(v.x0 for v in vs
                      if x0 - 6 <= v.x0 <= x1 + 6 and v.y0 <= ys[0] + 8 and v.y1 >= ys[-1] - 8)
        if len(cols) < 2:
            continue
        tables.append({'ys': ys, 'xs': cols, 'x0': x0, 'x1': x1})
    return tables


def table_cell_texts(lines_in_span, xs):
    """Split parser lines (and their spans) into per-column texts."""
    ncols = len(xs) - 1
    cells = [[] for _ in range(ncols)]
    for L in lines_in_span:
        spans = [sp for sp in (L.get('spans') or []) if (sp.get('text') or '').strip()]
        # Fused row line covering several columns (the row-merge drops later spans,
        # so split the LINE text): first 2+ space gap -> left piece to the line's
        # column, right piece to the next column.
        if len(spans) <= 1 and ncols >= 2:
            bx = (L['x0'], 0, L['x1'], 0)
            cx = (L['x0'] + L['x1']) / 2
            start_col = None
            for c in range(ncols):
                if xs[c] - 3 <= cx <= xs[c + 1] + 3:
                    start_col = c
                    break
            txt = (L.get('text') or '').strip()
            if start_col is not None and start_col < ncols - 1:
                m = re.search(r'\s{2,}', txt)
                if m:
                    left_t, right_t = txt[:m.start()].strip(), txt[m.end():].strip()
                    if left_t:
                        cells[start_col].append((L['y0'], bx[0], left_t, L))
                    if right_t:
                        cells[start_col + 1].append((L['y0'], bx[0], right_t, L))
                    continue
        if spans:
            for sp in spans:
                bx = sp.get('bbox') or (L['x0'], 0, L['x1'], 0)
                cx = (bx[0] + bx[2]) / 2
                for c in range(ncols):
                    if xs[c] - 3 <= cx <= xs[c + 1] + 3:
                        cells[c].append((L['y0'], bx[0], sp['text'].strip(), L))
                        break
        else:
            cx = (L['x0'] + L['x1']) / 2
            for c in range(ncols):
                if xs[c] - 3 <= cx <= xs[c + 1] + 3:
                    cells[c].append((L['y0'], L['x0'], (L.get('text') or '').strip(), L))
                    break
    return cells


def emit_table(doc, tbl, page_lines, pw):
    ys, xs = tbl['ys'], tbl['xs']
    nrows, ncols = len(ys) - 1, len(xs) - 1
    consumed = set()
    grid = []
    for ri in range(nrows):
        ytop, ybot = ys[ri], ys[ri + 1]
        row_lines = [L for L in page_lines
                     if id(L) not in consumed and ytop - 4 <= (L['y0'] + L['y1']) / 2 <= ybot + 4]
        for L in row_lines:
            consumed.add(id(L))
        grid.append(table_cell_texts(row_lines, xs))
    is_rtl_table = any(AR_RE.search(t) for row in grid for cells in row for (_, _, t, _) in cells)
    table = doc.add_table(rows=nrows, cols=ncols)
    try:
        table.style = 'Table Grid'
    except Exception:
        pass
    table.autofit = False
    if is_rtl_table:
        tblPr = table._tbl.tblPr
        bidi = OxmlElement('w:bidiVisual')
        tblPr.append(bidi)
    col_order = list(range(ncols))
    if is_rtl_table:
        col_order = list(reversed(col_order))  # bidiVisual renders first column rightmost
    for ri in range(nrows):
        for cpos, c in enumerate(col_order):
            cell = table.cell(ri, cpos)
            try:
                cell.width = Emu(int((xs[c + 1] - xs[c]) * 12700))
            except Exception:
                pass
            entries = sorted(grid[ri][c], key=lambda e: (e[0], e[1]))
            par = cell.paragraphs[0]
            par.paragraph_format.space_before = Pt(1)
            par.paragraph_format.space_after = Pt(1)
            joined = ' '.join(t for (_, _, t, _) in entries if t).strip()
            joined = repair_line_order(joined, is_rtl_table)
            if not joined:
                continue
            ref = entries[0][3] if entries else {}
            cell_rtl = bool(AR_RE.search(joined))
            if cell_rtl:
                set_rtl(par)
                par.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            else:
                par.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
            run = par.add_run(joined)
            run.font.name = clean_font(ref.get('fontFamily'))
            run.font.size = Pt(max(5.0, round(float(ref.get('fontSizePt') or 10), 1)))
            run.font.bold = bool(ref.get('isBold'))
            hex_c = (ref.get('colorHex') or '000000').lstrip('#')
            try:
                run.font.color.rgb = RGBColor(int(hex_c[0:2], 16), int(hex_c[2:4], 16), int(hex_c[4:6], 16))
            except Exception:
                pass
            if cell_rtl:
                rPr = run._r.get_or_add_rPr()
                rtlEl = OxmlElement('w:rtl')
                rtlEl.set(qn('w:val'), '1')
                rPr.append(rtlEl)
                rFonts = rPr.find(qn('w:rFonts'))
                if rFonts is None:
                    rFonts = OxmlElement('w:rFonts')
                    rPr.append(rFonts)
                rFonts.set(qn('w:cs'), clean_font(ref.get('fontFamily')))
    return consumed


def main():
    src, dst = sys.argv[1], sys.argv[2]
    lines, links, photo_url, bp, meta, rev = P.extract_pdf_full(src)
    pdf = fitz.open(src)
    doc = Document()
    doc.styles['Normal'].font.size = Pt(10)

    pages = {}
    for L in lines:
        pages.setdefault(L.get('page', 0), []).append(L)

    # horizontal rules per page (color + y)
    rules_by_page = {}
    tables_by_page = {}
    for pno in range(len(pdf)):
        page = pdf[pno]
        pw = page.rect.width
        rs = []
        for dr in page.get_drawings():
            r = dr.get('rect')
            if not r:
                continue
            if r.width > pw * 0.2 and r.height <= 4.5:
                col = dr.get('color') or dr.get('fill') or (0, 0, 0)
                hex_c = ''.join(f'{max(0, min(255, int(round(c * 255)))):02X}' for c in col[:3])
                rs.append((r.y0, hex_c))
        rules_by_page[pno] = sorted(rs)
        tables_by_page[pno] = detect_tables(page, pw)

    first = True
    for pno in sorted(pages):
        page = pdf[pno]
        pw, ph = page.rect.width, page.rect.height
        if first:
            sec = doc.sections[0]
            sec.page_width, sec.page_height = Emu(int(pw * 12700)), Emu(int(ph * 12700))
            sec.left_margin = sec.right_margin = Emu(int(40 * 12700))
            sec.top_margin = sec.bottom_margin = Emu(int(28 * 12700))
            first = False
        else:
            doc.add_page_break()

        # photo at top (page 1), aligned by side
        if pno == 0 and photo_url and str(photo_url).startswith('data:'):
            try:
                raw = base64.b64decode(str(photo_url).split(',', 1)[1])
                tmp = '/tmp/_faithful_photo.png'
                open(tmp, 'wb').write(raw)
                par = doc.add_paragraph()
                side = (bp.get('header') or {}).get('photoSide', 'right')
                par.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.RIGHT if side == 'right' else WD_ALIGN_PARAGRAPH.LEFT
                par.add_run().add_picture(tmp, width=Emu(int(110 * 12700)))
            except Exception:
                pass

        raw_sorted = sorted(pages[pno], key=lambda l: (round(l['y0'] / 2.0), l['x0']))
        tables = tables_by_page.get(pno) or []
        consumed_ids = set()
        table_queue = []  # (first_y, table)
        in_table_ids = set()
        for tbl in tables:
            # find which parser lines belong to this table to position it in the flow
            in_lines = [L for L in raw_sorted
                        if tbl['ys'][0] - 6 <= (L['y0'] + L['y1']) / 2 <= tbl['ys'][-1] + 6
                        and (L['x0'] + L['x1']) / 2 >= tbl['x0'] - 6 and (L['x0'] + L['x1']) / 2 <= tbl['x1'] + 6]
            if in_lines:
                table_queue.append((min(L['y0'] for L in in_lines), tbl))
                in_table_ids.update(id(L) for L in in_lines)
        emitted_tables = set()
        # continuation merging only on flow lines - table rows must stay separate
        flow = merge_continuations([L for L in raw_sorted if id(L) not in in_table_ids])
        page_lines = sorted(flow + [L for L in raw_sorted if id(L) in in_table_ids],
                            key=lambda l: (round(l['y0'] / 2.0), l['x0']))

        prev_y1 = None
        for L in page_lines:
            if id(L) in consumed_ids:
                continue
            # emit any table whose first line we reached
            for ty, tbl in table_queue:
                if id(tbl) in emitted_tables:
                    continue
                if L['y0'] >= ty - 2:
                    cons = emit_table(doc, tbl, page_lines, pw)
                    consumed_ids.update(cons)
                    emitted_tables.add(id(tbl))
                    prev_y1 = None
            if id(L) in consumed_ids:
                continue
            text = re.sub(r'[\x00-\x08\x0b-\x1f]', '', rtl_line_text(L)).strip()
            if not text:
                continue
            par = doc.add_paragraph()
            pf = par.paragraph_format
            gap = (L['y0'] - prev_y1) if prev_y1 is not None else max(0.0, L['y0'] - 28)
            pf.space_before = Pt(max(0.0, round(gap, 1)))
            pf.space_after = Pt(0)
            pf.line_spacing_rule = WD_LINE_SPACING.EXACTLY
            pf.line_spacing = Pt(round(max(1.0, L['y1'] - L['y0']) * 1.12, 1))
            if L.get('isRtl'):
                set_rtl(par)
                pf.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            else:
                pf.alignment = WD_ALIGN_PARAGRAPH.LEFT
            run = par.add_run(text)
            run.font.name = clean_font(L.get('fontFamily'))
            run.font.size = Pt(max(5.0, round(float(L.get('fontSizePt') or 10), 1)))
            run.font.bold = bool(L.get('isBold'))
            hex_c = (L.get('colorHex') or '000000').lstrip('#')
            try:
                run.font.color.rgb = RGBColor(int(hex_c[0:2], 16), int(hex_c[2:4], 16), int(hex_c[4:6], 16))
            except Exception:
                pass
            rPr = run._r.get_or_add_rPr()
            if L.get('isRtl'):
                rtlEl = OxmlElement('w:rtl')
                rtlEl.set(qn('w:val'), '1')
                rPr.append(rtlEl)
            rFonts = rPr.find(qn('w:rFonts'))
            if rFonts is None:
                rFonts = OxmlElement('w:rFonts')
                rPr.append(rFonts)
            rFonts.set(qn('w:cs'), clean_font(L.get('fontFamily')))
            for ry, rc in rules_by_page.get(pno, []):
                if 0 <= (ry - L['y1']) <= 6:
                    add_bottom_border(par, rc)
                    break
            prev_y1 = L['y1']
        # any table not yet emitted (no lines matched) -> append at end of page
        for ty, tbl in table_queue:
            if id(tbl) not in emitted_tables:
                emit_table(doc, tbl, page_lines, pw)
                emitted_tables.add(id(tbl))

    doc.save(dst)
    print('OK', len(lines))


if __name__ == '__main__':
    main()
