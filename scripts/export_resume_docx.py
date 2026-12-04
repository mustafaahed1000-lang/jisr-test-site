"""Generate native editable Word (.docx) files from any CV data + designBlueprint (single-column, two-column, RTL/LTR, photo, exact colors/fonts, achievements)."""
import base64
import io
import json
import os
import re
import sys

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Inches, Pt, RGBColor


def _hex_rgb(hex_str, fallback='0F172A'):
    c = str(hex_str or fallback).replace('#', '').strip()
    if len(c) != 6:
        c = fallback
    try:
        return RGBColor(int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16))
    except ValueError:
        return RGBColor(15, 23, 42)


def _clean_hex(hex_str, fallback='0F172A'):
    c = str(hex_str or fallback).replace('#', '').strip().upper()
    return c if len(c) == 6 else fallback


def _set_bidi(p, is_rtl, align=None):
    pPr = p._p.get_or_add_pPr()
    if is_rtl:
        if pPr.find(qn('w:bidi')) is None:
            pPr.append(OxmlElement('w:bidi'))
    else:
        b = pPr.find(qn('w:bidi'))
        if b is not None:
            pPr.remove(b)
    if align is not None:
        p.alignment = align
    elif is_rtl:
        p.alignment = WD_ALIGN_PARAGRAPH.RIGHT


def _set_run_font(run, font_name, size_pt, color_hex=None, bold=False, is_rtl=False):
    run.font.name = font_name
    run.font.size = Pt(size_pt)
    run.bold = bold
    if color_hex:
        run.font.color.rgb = _hex_rgb(color_hex)
    rPr = run._r.get_or_add_rPr()
    rf = rPr.find(qn('w:rFonts'))
    if rf is None:
        rf = OxmlElement('w:rFonts')
        rPr.append(rf)
    rf.set(qn('w:ascii'), font_name)
    rf.set(qn('w:hAnsi'), font_name)
    rf.set(qn('w:cs'), font_name)
    if is_rtl and rPr.find(qn('w:rtl')) is None:
        rPr.append(OxmlElement('w:rtl'))


def _add_bottom_border(p, hex_color, sz='6'):
    pPr = p._p.get_or_add_pPr()
    bdr = parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="{sz}" w:space="3" w:color="{_clean_hex(hex_color)}"/></w:pBdr>')
    pPr.append(bdr)


def _clear_table_borders(table):
    tblPr = table._tbl.tblPr
    for old_b in list(tblPr.findall(qn('w:tblBorders'))):
        tblPr.remove(old_b)
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        '<w:top w:val="nil"/>'
        '<w:left w:val="nil"/>'
        '<w:bottom w:val="nil"/>'
        '<w:right w:val="nil"/>'
        '<w:insideH w:val="nil"/>'
        '<w:insideV w:val="nil"/>'
        '</w:tblBorders>'
    )
    tblPr.append(borders)
    for row in table.rows:
        for cell in row.cells:
            tcPr = cell._tc.get_or_add_tcPr()
            for old_cb in list(tcPr.findall(qn('w:tcBorders'))):
                tcPr.remove(old_cb)
            tcPr.append(parse_xml(
                f'<w:tcBorders {nsdecls("w")}>'
                '<w:top w:val="nil"/><w:left w:val="nil"/>'
                '<w:bottom w:val="nil"/><w:right w:val="nil"/>'
                '</w:tcBorders>'
            ))


def _decode_data_url(data_url, circular=False, ring_white=False):
    if not data_url or not str(data_url).startswith('data:image/'):
        return None
    try:
        header, b64 = str(data_url).split(',', 1)
        raw = base64.b64decode(b64)
        try:
            from PIL import Image, ImageDraw
            im = Image.open(io.BytesIO(raw))
            if circular:
                im = im.convert('RGBA')
                side = min(im.width, im.height)
                left = (im.width - side) // 2
                top = (im.height - side) // 2
                im = im.crop((left, top, left + side, top + side))
                target_sz = max(240, min(480, side))
                im = im.resize((target_sz, target_sz), Image.Resampling.LANCZOS)
                # 4x supersampled anti-aliased circle alpha mask
                scale = 4
                mask_hi = Image.new('L', (target_sz * scale, target_sz * scale), 0)
                md = ImageDraw.Draw(mask_hi)
                pad = (10 * scale) if ring_white else 0
                md.ellipse((pad, pad, target_sz * scale - pad - 1, target_sz * scale - pad - 1), fill=255)
                mask = mask_hi.resize((target_sz, target_sz), Image.Resampling.LANCZOS)
                circ = Image.new('RGBA', (target_sz, target_sz), (0, 0, 0, 0))
                if ring_white:
                    ring_hi = Image.new('RGBA', (target_sz * scale, target_sz * scale), (0, 0, 0, 0))
                    rd = ImageDraw.Draw(ring_hi)
                    rd.ellipse((0, 0, target_sz * scale - 1, target_sz * scale - 1), fill=(255, 255, 255, 235))
                    circ = ring_hi.resize((target_sz, target_sz), Image.Resampling.LANCZOS)
                circ.paste(im, (0, 0), mask)
                im = circ
            elif im.mode not in ('RGB', 'RGBA'):
                im = im.convert('RGB')
            out = io.BytesIO()
            im.save(out, format='PNG')
            out.seek(0)
            return out
        except Exception:
            buf = io.BytesIO(raw)
            buf.seek(0)
            return buf
    except Exception:
        return None


def _shade_cell(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:val="clear" w:color="auto" w:fill="{_clean_hex(fill_hex)}"/>')
    tcPr.append(shd)


def _set_cell_margins(cell, top=140, bottom=140, left=180, right=180):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(
        f'<w:tcMar {nsdecls("w")}>'
        f'<w:top w:w="{top}" w:type="dxa"/>'
        f'<w:left w:w="{left}" w:type="dxa"/>'
        f'<w:bottom w:w="{bottom}" w:type="dxa"/>'
        f'<w:right w:w="{right}" w:type="dxa"/>'
        f'</w:tcMar>'
    )
    tcPr.append(tcMar)


def export_docx(payload, out_path):
    data = payload.get('data') or {}
    bp = payload.get('designBlueprint') or {}
    customization = payload.get('customization') or {}
    lang = payload.get('language') or ('ar' if re.search(r'[\u0600-\u06FF]', str(data.get('name', '')) + str(data.get('summary', ''))) else 'en')
    is_rtl = (lang == 'ar')

    palette = bp.get('palette') or {}
    typo = bp.get('typography') or {}
    fills = bp.get('layoutFills') or {}
    cust_theme = customization.get('themeColor') or ''
    accent_hex = _clean_hex(cust_theme or palette.get('accentColor') or '147D75')
    name_hex = _clean_hex(cust_theme or palette.get('nameColor') or accent_hex)
    body_hex = _clean_hex(palette.get('bodyColor') or '1E293B')
    muted_hex = _clean_hex(palette.get('mutedColor') or '475569')
    rule_hex = _clean_hex(cust_theme or palette.get('ruleColor') or accent_hex)

    banner_bg = _clean_hex(cust_theme or fills.get('headerBannerBg'), '') if fills.get('headerBannerBg') else ''
    banner_dark = bool(fills.get('headerIsDark') or (banner_bg and cust_theme))
    sidebar_bg = _clean_hex(cust_theme or fills.get('sidebarBg'), '') if fills.get('sidebarBg') else ''
    sidebar_dark = bool(fills.get('sidebarIsDark') or (sidebar_bg and cust_theme))
    sidebar_side = str(fills.get('sidebarSide') or 'left')

    raw_font = str(customization.get('fontFamily') or typo.get('bodyFont') or ('Arial' if is_rtl else 'Calibri')).split(',')[0].strip().strip("'\"")
    web_map = {'IBM Plex Sans Arabic': 'Arial', 'Cairo': 'Arial', 'Tajawal': 'Arial', 'Almarai': 'Arial', 'Inter': 'Calibri', 'Rubik': 'Calibri'}
    font_name = web_map.get(raw_font, raw_font) or ('Arial' if is_rtl else 'Calibri')

    body_pt = float(customization.get('bodySizePt') or typo.get('bodySizePt') or 9.5)
    head_pt = float(customization.get('headingSizePt') or typo.get('secHeadingSizePt') or max(11.0, body_pt + 1.5))
    name_pt = float(typo.get('nameSizePt') or 20.0)
    line_mult = float(customization.get('lineHeight') or 1.15)
    hidden_set = set(customization.get('hiddenSections') or [])
    custom_order = customization.get('sectionOrder') or []
    cols = int(bp.get('columns') or 1)
    col_widths = bp.get('colWidthsPct') or ([58, 42] if cols == 2 else [100])

    doc = Document()
    sec = doc.sections[0]
    sec.page_width = Inches(8.27)
    sec.page_height = Inches(11.69)

    col_secs = bp.get('columnSections') or {}
    is_two_col = (cols == 2 and bool(col_secs.get('col0') or col_secs.get('col1')))
    use_sidebar_layout = bool(is_two_col and sidebar_bg)

    if use_sidebar_layout:
        # Full-bleed margins for 2-column colored sidebar layout matching Interactive Mirror Preview 100%
        sec.top_margin = Inches(0.0)
        sec.bottom_margin = Inches(0.0)
        sec.left_margin = Inches(0.0)
        sec.right_margin = Inches(0.0)
    else:
        sec.top_margin = Inches(0.45)
        sec.bottom_margin = Inches(0.45)
        sec.left_margin = Inches(0.55)
        sec.right_margin = Inches(0.55)

    lbl = {
        'ar': {
            'summary': 'الملخص المهني',
            'education': 'التعليم والمؤهلات الأكاديمية',
            'experience': 'الخبرات العملية والتدريب',
            'projects': 'المشاريع التطبيقية',
            'skills': 'المهارات والكفاءات',
            'certifications': 'الشهادات والدورات المعتمدة',
            'achievements': 'الإنجازات والأنشطة',
            'languages': 'اللغات',
        },
        'en': {
            'summary': 'PROFESSIONAL SUMMARY',
            'education': 'EDUCATION',
            'experience': 'PROFESSIONAL EXPERIENCE',
            'projects': 'KEY PROJECTS',
            'skills': 'TECHNICAL SKILLS',
            'certifications': 'CERTIFICATIONS & COURSES',
            'achievements': 'ACHIEVEMENTS & ACTIVITIES',
            'languages': 'LANGUAGES',
        },
    }[lang]

    def _add_p(container, space_after=2, space_before=0):
        p = container.add_paragraph() if hasattr(container, 'add_paragraph') else doc.add_paragraph()
        p.paragraph_format.space_before = Pt(space_before)
        p.paragraph_format.space_after = Pt(space_after)
        p.paragraph_format.line_spacing = line_mult
        _set_bidi(p, is_rtl)
        return p

    want_circular_photo = bool(
        (bp.get('header') or {}).get('photoShape') == 'circle'
        or (use_sidebar_layout and (bp.get('header') or {}).get('photoShape') != 'square')
    )
    photo_io = _decode_data_url(data.get('photoDataUrl'), circular=want_circular_photo, ring_white=bool(use_sidebar_layout and sidebar_dark))
    loc = ('، ' if is_rtl else ', ').join(x for x in [data.get('city', ''), data.get('country', '')] if str(x).strip())
    contacts = [x for x in [loc, data.get('phone', ''), data.get('email', ''), data.get('linkedin', ''), data.get('github', ''), data.get('website', '')] if str(x).strip()]

    # Top Header (ONLY when NOT using a full-height colored sidebar layout; sidebar layouts put identity inside the sidebar!)
    if not use_sidebar_layout:
        hdr_name_col = 'FFFFFF' if banner_dark else name_hex
        hdr_title_col = 'E2E8F0' if banner_dark else accent_hex
        hdr_contact_col = 'E2E8F0' if banner_dark else muted_hex
        if photo_io or banner_bg:
            htbl = doc.add_table(rows=1, cols=2 if photo_io else 1)
            htbl.autofit = False
            _clear_table_borders(htbl)
            if is_rtl:
                htbl._tbl.tblPr.append(OxmlElement('w:bidiVisual'))
            c_text = htbl.cell(0, 0)
            if banner_bg:
                _shade_cell(c_text, banner_bg)
                _set_cell_margins(c_text, top=180, bottom=160, left=220, right=220)
            if photo_io:
                c_photo = htbl.cell(0, 1)
                if banner_bg:
                    _shade_cell(c_photo, banner_bg)
                    _set_cell_margins(c_photo, top=140, bottom=140, left=120, right=180)
                c_text.width = Inches(5.8)
                c_photo.width = Inches(1.37)
                p_img = c_photo.paragraphs[0]
                p_img.alignment = WD_ALIGN_PARAGRAPH.LEFT if is_rtl else WD_ALIGN_PARAGRAPH.RIGHT
                p_img.add_run().add_picture(photo_io, width=Inches(1.1))
            else:
                c_text.width = Inches(7.17)
            header_p = c_text.paragraphs[0]
        else:
            c_text = None
            header_p = doc.add_paragraph()

        _set_bidi(header_p, is_rtl)
        header_p.paragraph_format.space_before = Pt(0)
        header_p.paragraph_format.space_after = Pt(2)
        _set_run_font(header_p.add_run(str(data.get('name') or '')), font_name, name_pt, hdr_name_col, bold=True, is_rtl=is_rtl)

        if data.get('title'):
            p_t = c_text.add_paragraph() if c_text is not None else _add_p(doc, 2)
            p_t.paragraph_format.space_after = Pt(2)
            _set_bidi(p_t, is_rtl)
            _set_run_font(p_t.add_run(str(data['title'])), font_name, body_pt + 1.0, hdr_title_col, bold=True, is_rtl=is_rtl)

        if contacts:
            p_c = c_text.add_paragraph() if c_text is not None else _add_p(doc, 6)
            p_c.paragraph_format.space_after = Pt(6)
            _set_bidi(p_c, is_rtl)
            _set_run_font(p_c.add_run('  |  '.join(contacts)), font_name, max(8.0, body_pt - 1.0), hdr_contact_col, bold=False, is_rtl=is_rtl)
            if c_text is None:
                _add_bottom_border(p_c, rule_hex, sz='8')

    def _render_sec_into(container, sec_key, is_dark_col=False):
        if sec_key in hidden_set:
            return
        sec_title_col = 'FFFFFF' if is_dark_col else accent_hex
        sec_rule_col = 'CBD5E1' if is_dark_col else rule_hex
        sec_body_col = 'F1F5F9' if is_dark_col else body_hex
        sec_strong_col = 'FFFFFF' if is_dark_col else '0F172A'
        sec_muted_col = 'CBD5E1' if is_dark_col else muted_hex

        def sec_head(title):
            p = container.add_paragraph()
            p.paragraph_format.space_before = Pt(7)
            p.paragraph_format.space_after = Pt(3)
            p.paragraph_format.keep_with_next = True
            _set_bidi(p, is_rtl)
            _set_run_font(p.add_run(title), font_name, head_pt, sec_title_col, bold=True, is_rtl=is_rtl)
            _add_bottom_border(p, sec_rule_col, sz='6')

        if sec_key == 'summary' and str(data.get('summary') or '').strip():
            sec_head(lbl['summary'])
            p = _add_p(container, 4)
            _set_run_font(p.add_run(str(data['summary']).strip()), font_name, body_pt, sec_body_col, is_rtl=is_rtl)

        elif sec_key == 'education' and data.get('education'):
            ed_items = [e for e in data['education'] if any(str(e.get(k) or '').strip() for k in ('school', 'degree', 'major', 'year', 'gpa', 'courses'))]
            if not ed_items:
                return
            sec_head(lbl['education'])
            for ed in ed_items:
                deg = ' — '.join(x for x in [f"{ed.get('degree', '')} {ed.get('major', '')}".strip(), ed.get('school', '')] if x)
                if deg:
                    p = _add_p(container, 1)
                    _set_run_font(p.add_run(deg), font_name, body_pt + 0.5, sec_strong_col, bold=True, is_rtl=is_rtl)
                meta = '  |  '.join(x for x in [ed.get('year', ''), ed.get('gpa', '')] if str(x).strip())
                if meta:
                    p = _add_p(container, 1)
                    _set_run_font(p.add_run(meta), font_name, max(8.0, body_pt - 0.5), sec_title_col, bold=False, is_rtl=is_rtl)
                if ed.get('courses'):
                    p = _add_p(container, 3)
                    _set_run_font(p.add_run(str(ed['courses'])), font_name, max(8.0, body_pt - 0.5), sec_muted_col, is_rtl=is_rtl)

        elif sec_key == 'experience' and data.get('experience'):
            ex_items = [e for e in data['experience'] if any(str(e.get(k) or '').strip() for k in ('role', 'company', 'date', 'city', 'details'))]
            if not ex_items:
                return
            sec_head(lbl['experience'])
            for ex in ex_items:
                h = '  |  '.join(x for x in [ex.get('role', ''), ex.get('company', '')] if str(x).strip())
                if h:
                    p = _add_p(container, 1)
                    p.paragraph_format.keep_with_next = True
                    _set_run_font(p.add_run(h), font_name, body_pt + 0.5, sec_strong_col, bold=True, is_rtl=is_rtl)
                sub = '  |  '.join(x for x in [ex.get('date', ''), ex.get('city', '')] if str(x).strip())
                if sub:
                    p = _add_p(container, 1)
                    _set_run_font(p.add_run(sub), font_name, max(8.0, body_pt - 0.8), sec_title_col, is_rtl=is_rtl)
                for raw_ln in str(ex.get('details') or '').split('\n'):
                    ln = raw_ln.strip()
                    if not ln:
                        continue
                    p = _add_p(container, 1.5)
                    if re.match(r'^\d{1,2}\s*[\.\)]\s+\S', ln):
                        _set_run_font(p.add_run(ln), font_name, body_pt, sec_body_col, is_rtl=is_rtl)
                    else:
                        b = ln.lstrip('•-* ').strip()
                        _set_run_font(p.add_run(f'•  {b}'), font_name, body_pt, sec_body_col, is_rtl=is_rtl)

        elif sec_key == 'projects' and data.get('projects'):
            pr_items = [e for e in data['projects'] if any(str(e.get(k) or '').strip() for k in ('name', 'role', 'tech', 'details'))]
            if not pr_items:
                return
            sec_head(lbl['projects'])
            for pr in pr_items:
                h = '  |  '.join(x for x in [pr.get('name', ''), pr.get('role', '')] if str(x).strip())
                if h:
                    p = _add_p(container, 1)
                    _set_run_font(p.add_run(h), font_name, body_pt + 0.5, sec_strong_col, bold=True, is_rtl=is_rtl)
                if pr.get('tech'):
                    p = _add_p(container, 1)
                    _set_run_font(p.add_run(str(pr['tech'])), font_name, max(8.0, body_pt - 0.8), sec_title_col, is_rtl=is_rtl)
                for raw_ln in str(pr.get('details') or '').split('\n'):
                    ln = raw_ln.strip()
                    if not ln:
                        continue
                    p = _add_p(container, 1.5)
                    if re.match(r'^\d{1,2}\s*[\.\)]\s+\S', ln):
                        _set_run_font(p.add_run(ln), font_name, body_pt, sec_body_col, is_rtl=is_rtl)
                    else:
                        b = ln.lstrip('•-* ').strip()
                        _set_run_font(p.add_run(f'•  {b}'), font_name, body_pt, sec_body_col, is_rtl=is_rtl)

        elif sec_key == 'skills':
            sk = data.get('skills') or {}
            lines = []
            for key, ar_l, en_l in (
                ('technical', 'المهارات التقنية', 'Technical Skills'),
                ('tools', 'الأدوات والبرمجيات', 'Tools & Platforms'),
                ('soft', 'المهارات الشخصية', 'Soft Skills'),
                ('languages', 'اللغات', 'Languages'),
            ):
                val = str(sk.get(key) or '').strip()
                if val:
                    lines.append((ar_l if is_rtl else en_l, val))
            if not lines:
                return
            sec_head(lbl['skills'])
            for k_lbl, val in lines:
                p = _add_p(container, 2)
                _set_run_font(p.add_run(f'{k_lbl}: '), font_name, body_pt, sec_strong_col, bold=True, is_rtl=is_rtl)
                _set_run_font(p.add_run(val), font_name, body_pt, sec_body_col, is_rtl=is_rtl)

        elif sec_key == 'certifications' and data.get('certifications'):
            c_items = [c for c in data['certifications'] if any(str(c.get(k) or '').strip() for k in ('name', 'issuer', 'year'))]
            if not c_items:
                return
            sec_head(lbl['certifications'])
            for c in c_items:
                txt = ' — '.join(x for x in [c.get('name', ''), c.get('issuer', ''), c.get('year', '')] if str(x).strip())
                p = _add_p(container, 1.5)
                _set_run_font(p.add_run(f'•  {txt}'), font_name, body_pt, sec_body_col, is_rtl=is_rtl)

        elif sec_key == 'achievements' and str(data.get('achievements') or '').strip():
            sec_head(lbl['achievements'])
            for raw_ln in str(data['achievements']).split('\n'):
                ln = raw_ln.strip()
                if not ln:
                    continue
                p = _add_p(container, 1.5)
                if re.match(r'^\d{1,2}\s*[\.\)]\s+\S', ln):
                    _set_run_font(p.add_run(ln), font_name, body_pt, sec_body_col, is_rtl=is_rtl)
                else:
                    b = ln.lstrip('•-* ').strip()
                    _set_run_font(p.add_run(f'•  {b}'), font_name, body_pt, sec_body_col, is_rtl=is_rtl)

        elif sec_key == 'custom' and data.get('customSections'):
            for cs in data['customSections']:
                items = [str(x).strip() for x in (cs.get('items') or []) if str(x).strip()]
                if cs.get('title') and items:
                    sec_head(str(cs['title']).strip())
                    for it in items:
                        p = _add_p(container, 1.5)
                        _set_run_font(p.add_run(f'•  {it}'), font_name, body_pt, sec_body_col, is_rtl=is_rtl)

    all_secs = ['summary', 'experience', 'education', 'projects', 'skills', 'certifications', 'achievements', 'custom']
    if is_two_col:
        tbl = doc.add_table(rows=1, cols=2)
        tbl.autofit = False
        _clear_table_borders(tbl)
        # Explicitly allow row splitting across pages so MS Word NEVER kicks a tall 2-col table onto Page 2!
        trPr = tbl.rows[0]._tr.get_or_add_trPr()
        for existing_cs in list(trPr.findall(qn('w:cantSplit'))):
            trPr.remove(existing_cs)
        if is_rtl:
            tbl._tbl.tblPr.append(OxmlElement('w:bidiVisual'))

        total_w = 8.27 if use_sidebar_layout else 7.17
        c0_is_side = bool(sidebar_bg and ((sidebar_side == 'left' and not is_rtl) or (sidebar_side == 'right' and is_rtl)))
        c1_is_side = bool(sidebar_bg and not c0_is_side)

        if use_sidebar_layout:
            side_pct = min(38.0, max(30.0, float(col_widths[0] if c0_is_side else col_widths[1])))
            main_pct = 100.0 - side_pct
            w0 = Inches(total_w * ((side_pct if c0_is_side else main_pct) / 100.0))
            w1 = Inches(total_w * ((side_pct if c1_is_side else main_pct) / 100.0))
        else:
            w0 = Inches(total_w * (col_widths[0] / 100.0))
            w1 = Inches(total_w * (col_widths[1] / 100.0))

        cell0, cell1 = tbl.cell(0, 0), tbl.cell(0, 1)
        cell0.width, cell1.width = w0, w1

        if use_sidebar_layout:
            side_cell = cell0 if c0_is_side else cell1
            main_cell = cell1 if c0_is_side else cell0
            # Extend sidebar row cleanly down the A4 page with safe buffer for OOXML trailing paragraph (never spills to blank Page 2)
            trHeight = parse_xml(f'<w:trHeight {nsdecls("w")} w:val="15000" w:hRule="atLeast"/>')
            trPr.append(trHeight)
            _shade_cell(side_cell, sidebar_bg)
            _set_cell_margins(side_cell, top=240, bottom=240, left=180, right=180)
            _set_cell_margins(main_cell, top=240, bottom=220, left=260, right=240)

            # Render Portrait Photo + Name + Title + Contact Info inside the colored sidebar
            # Matching Preview/PDF horizontal header layout ([Name+Title+Contacts | Circular Photo])!
            side_name_col = 'FFFFFF' if sidebar_dark else name_hex
            side_title_col = 'E2E8F0' if sidebar_dark else accent_hex
            side_contact_col = 'F1F5F9' if sidebar_dark else muted_hex

            if photo_io:
                side_total_in = total_w * (side_pct / 100.0) - 0.30
                pic_col_in = min(1.05, max(0.88, side_total_in * 0.38))
                info_col_in = max(1.25, side_total_in - pic_col_in)
                sh_tbl = side_cell.add_table(rows=1, cols=2)
                sh_tbl.autofit = False
                _clear_table_borders(sh_tbl)
                if is_rtl:
                    sh_tbl._tbl.tblPr.append(OxmlElement('w:bidiVisual'))
                c_info, c_pic = sh_tbl.cell(0, 0), sh_tbl.cell(0, 1)
                c_info.width = Inches(info_col_in)
                c_pic.width = Inches(pic_col_in)
                _shade_cell(c_info, sidebar_bg)
                _shade_cell(c_pic, sidebar_bg)
                _set_cell_margins(c_info, top=0, bottom=40, left=40, right=40)
                _set_cell_margins(c_pic, top=20, bottom=40, left=20, right=40)

                p_nm = c_info.paragraphs[0]
                p_nm.paragraph_format.space_before = Pt(0)
                p_nm.paragraph_format.space_after = Pt(2)
                p_nm.paragraph_format.line_spacing = 1.08
                _set_bidi(p_nm, is_rtl)
                _set_run_font(p_nm.add_run(str(data.get('name') or '')), font_name, max(13.5, min(16.5, name_pt)), side_name_col, bold=True, is_rtl=is_rtl)

                if data.get('title'):
                    p_tl = _add_p(c_info, 5, 0)
                    _set_run_font(p_tl.add_run(str(data['title'])), font_name, max(8.5, body_pt), side_title_col, bold=True, is_rtl=is_rtl)

                for c_item in contacts:
                    p_ci = _add_p(c_info, 1.5, 0)
                    _set_run_font(p_ci.add_run(str(c_item)), font_name, max(7.5, body_pt - 1.5), side_contact_col, bold=False, is_rtl=is_rtl)

                p_img = c_pic.paragraphs[0]
                p_img.alignment = WD_ALIGN_PARAGRAPH.LEFT if is_rtl else WD_ALIGN_PARAGRAPH.RIGHT
                p_img.paragraph_format.space_before = Pt(0)
                p_img.paragraph_format.space_after = Pt(0)
                p_img.add_run().add_picture(photo_io, width=Inches(min(0.92, pic_col_in - 0.08)))
            else:
                p_nm = _add_p(side_cell, 2, 0)
                _set_run_font(p_nm.add_run(str(data.get('name') or '')), font_name, max(15.0, min(19.0, name_pt)), side_name_col, bold=True, is_rtl=is_rtl)

                if data.get('title'):
                    p_tl = _add_p(side_cell, 8, 0)
                    _set_run_font(p_tl.add_run(str(data['title'])), font_name, body_pt + 0.5, side_title_col, bold=True, is_rtl=is_rtl)

                for c_item in contacts:
                    p_ci = _add_p(side_cell, 2, 0)
                    _set_run_font(p_ci.add_run(str(c_item)), font_name, max(8.0, body_pt - 1.0), side_contact_col, bold=False, is_rtl=is_rtl)
        else:
            _set_cell_margins(cell0, top=100, bottom=100, left=100, right=140)
            _set_cell_margins(cell1, top=100, bottom=100, left=140, right=100)

        seen = set()
        # Visual cell mapping:
        # In LTR (no bidiVisual): cell0 = left (col0), cell1 = right (col1).
        # In RTL (with bidiVisual): cell0 = RIGHT (col1), cell1 = LEFT (col0)!
        left_cell = cell1 if is_rtl else cell0
        right_cell = cell0 if is_rtl else cell1
        for sk_name in (col_secs.get('col0') or []):
            mapped = 'certifications' if sk_name == 'certs' else sk_name
            if mapped not in seen:
                is_dark = (left_cell is cell0 and c0_is_side and sidebar_dark) or (left_cell is cell1 and c1_is_side and sidebar_dark)
                _render_sec_into(left_cell, mapped, is_dark_col=is_dark)
                seen.add(mapped)
        for sk_name in (col_secs.get('col1') or []):
            mapped = 'certifications' if sk_name == 'certs' else sk_name
            if mapped not in seen:
                is_dark = (right_cell is cell0 and c0_is_side and sidebar_dark) or (right_cell is cell1 and c1_is_side and sidebar_dark)
                _render_sec_into(right_cell, mapped, is_dark_col=is_dark)
                seen.add(mapped)
        primary_cell = cell1 if c0_is_side else cell0
        for sk_name in all_secs:
            if sk_name not in seen:
                _render_sec_into(primary_cell, sk_name, is_dark_col=False)
                seen.add(sk_name)
    else:
        order = custom_order or bp.get('sectionOrder') or all_secs
        mapped_order = ['certifications' if s == 'certs' else s for s in order if s != 'languages']
        for s in all_secs:
            if s not in mapped_order:
                mapped_order.append(s)
        for s in mapped_order:
            _render_sec_into(doc, s)

    # Remove leading empty paragraph inside table cells if content exists,
    # while keeping ECMA-376 requirement that every <w:tc> ends with a <w:p> (never </w:tbl></w:tc>).
    for tbl in doc.tables:
        for row in tbl.rows:
            for cell in row.cells:
                tc_el = cell._tc
                kids = [c for c in list(tc_el) if c.tag != qn('w:tcPr')]
                if len(kids) > 1 and kids[0].tag == qn('w:p') and not ''.join(kids[0].itertext()).strip():
                    tc_el.remove(kids[0])
                kids_after = [c for c in list(tc_el) if c.tag != qn('w:tcPr')]
                if not kids_after or kids_after[-1].tag != qn('w:p'):
                    tc_el.append(OxmlElement('w:p'))

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    doc.save(out_path)
    return {'success': True, 'outPath': out_path}


if __name__ == '__main__':
    if len(sys.argv) < 3:
        print(json.dumps({'success': False, 'error': 'Usage: export_resume_docx.py <payload_json> <out_docx>'}))
        sys.exit(1)
    with open(sys.argv[1], encoding='utf-8') as f:
        pl = json.load(f)
    res = export_docx(pl, sys.argv[2])
    print(json.dumps(res, ensure_ascii=False))
