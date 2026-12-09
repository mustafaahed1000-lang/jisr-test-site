"""In-place OOXML mutator for Word (.docx) resumes preserving native design, sections, styles, tables, and RTL/LTR layout."""
import base64
import copy
import io
import json
import os
import re
import sys
from xml.etree import ElementTree as ET
from zipfile import ZIP_DEFLATED, ZipFile

W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main'
WP_NS = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing'
PIC_NS = 'http://schemas.openxmlformats.org/drawingml/2006/picture'
XML_NS = 'http://www.w3.org/XML/1998/namespace'
W = '{' + W_NS + '}'
R = '{' + R_NS + '}'
A = '{' + A_NS + '}'

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from parse_resume_file import (  # noqa: E402
    AR_RE,
    BULLET_PREFIX_RE,
    DATE_RANGE_RE,
    _docx_para_meta,
    _docx_para_text,
    is_neutral_hex,
    match_section_heading,
)

for _pfx, _uri in (
    ('w', W_NS),
    ('r', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'),
    ('wp', 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing'),
    ('a', 'http://schemas.openxmlformats.org/drawingml/2006/main'),
    ('pic', 'http://schemas.openxmlformats.org/drawingml/2006/picture'),
    ('mc', 'http://schemas.openxmlformats.org/markup-compatibility/2006'),
    ('w14', 'http://schemas.microsoft.com/office/word/2010/wordml'),
    ('v', 'urn:schemas-microsoft-com:vml'),
):
    ET.register_namespace(_pfx, _uri)


LABELS = {
    'ar': {
        'summary': 'الملخص المهني',
        'education': 'التعليم والمؤهلات الأكاديمية',
        'experience': 'الخبرات العملية والتدريب',
        'projects': 'المشاريع التطبيقية',
        'skills': 'المهارات والكفاءات',
        'certifications': 'الشهادات والدورات المعتمدة',
        'achievements': 'الإنجازات والأنشطة',
        'languages': 'اللغات',
        'tech_prefix': 'المهارات التقنية: ',
        'tools_prefix': 'الأدوات والبرمجيات: ',
        'soft_prefix': 'المهارات الشخصية: ',
        'lang_prefix': 'اللغات: ',
        'gpa_prefix': 'التقدير: ',
        'courses_prefix': 'المساقات المعتمدة: ',
        'tech_proj_prefix': 'التقنيات: ',
    },
    'en': {
        'summary': 'PROFESSIONAL SUMMARY',
        'education': 'EDUCATION',
        'experience': 'PROFESSIONAL EXPERIENCE',
        'projects': 'KEY PROJECTS',
        'skills': 'TECHNICAL SKILLS',
        'certifications': 'CERTIFICATIONS & TRAINING',
        'achievements': 'ACHIEVEMENTS & ACTIVITIES',
        'languages': 'LANGUAGES',
        'tech_prefix': 'Technical Skills: ',
        'tools_prefix': 'Tools & Technologies: ',
        'soft_prefix': 'Soft Skills: ',
        'lang_prefix': 'Languages: ',
        'gpa_prefix': 'Grade: ',
        'courses_prefix': 'Relevant Coursework: ',
        'tech_proj_prefix': 'Technologies: ',
    },
}


def _para_contains_drawing(p):
    return p.find('.//' + W + 'drawing') is not None or p.find('.//' + W + 'pict') is not None


def _get_or_add(parent, tag):
    el = parent.find(tag)
    if el is None:
        el = ET.SubElement(parent, tag)
    return el


def _set_para_text_preserve_style(p, text, color_hex=None, force_bold=None):
    """Replace paragraph text while keeping its primary run formatting (<w:rPr>) and preserving any embedded drawings."""
    clean = str(text or '')
    runs = p.findall(W + 'r')
    # Find template run without drawing
    tpl_rPr = None
    drawing_runs = []
    for r in runs:
        if r.find(W + 'drawing') is not None or r.find(W + 'pict') is not None:
            drawing_runs.append(copy.deepcopy(r))
            continue
        if tpl_rPr is None:
            rp = r.find(W + 'rPr')
            if rp is not None:
                tpl_rPr = copy.deepcopy(rp)
    # Remove existing runs & hyperlinks except bookmarks
    for child in list(p):
        if child.tag in (W + 'r', W + 'hyperlink'):
            p.remove(child)
    for dr in drawing_runs:
        p.append(dr)

    new_r = ET.SubElement(p, W + 'r')
    rPr = copy.deepcopy(tpl_rPr) if tpl_rPr is not None else ET.Element(W + 'rPr')
    if color_hex:
        col_el = _get_or_add(rPr, W + 'color')
        col_el.set(W + 'val', color_hex.lstrip('#').upper())
    if force_bold is True:
        b = _get_or_add(rPr, W + 'b')
        b.attrib.pop(W + 'val', None)
        bcs = _get_or_add(rPr, W + 'bCs')
        bcs.attrib.pop(W + 'val', None)
    if len(rPr):
        new_r.append(rPr)

    lines = clean.split('\n')
    for idx, part in enumerate(lines):
        if idx > 0:
            ET.SubElement(new_r, W + 'br')
        t_el = ET.SubElement(new_r, W + 't')
        t_el.set('{' + XML_NS + '}space', 'preserve')
        t_el.text = part


def _set_contact_para_runs(p, parts, sep):
    """Write header contact parts into separate runs, keeping phones/emails/URLs LTR inside RTL paragraphs."""
    tpl_rPr = None
    for child in p.findall(W + 'r'):
        rPr = child.find(W + 'rPr')
        if rPr is not None and not child.findall('.//' + W + 'drawing'):
            tpl_rPr = copy.deepcopy(rPr)
            break
    for child in list(p):
        if child.tag in (W + 'r', W + 'hyperlink'):
            p.remove(child)
    clean_parts = [str(x).strip() for x in parts if str(x or '').strip()]
    for idx, part in enumerate(clean_parts):
        if idx > 0:
            sr = ET.SubElement(p, W + 'r')
            if tpl_rPr is not None:
                sr.append(copy.deepcopy(tpl_rPr))
            st = ET.SubElement(sr, W + 't')
            st.set('{' + XML_NS + '}space', 'preserve')
            st.text = sep
        rr = ET.SubElement(p, W + 'r')
        rPr = copy.deepcopy(tpl_rPr) if tpl_rPr is not None else ET.Element(W + 'rPr')
        if re.search(r'[+@\d]', part) and not AR_RE.search(part):
            rtl_el = rPr.find(W + 'rtl')
            if rtl_el is None:
                rtl_el = ET.SubElement(rPr, W + 'rtl')
            rtl_el.set(W + 'val', '0')
        if len(rPr):
            rr.append(rPr)
        rt = ET.SubElement(rr, W + 't')
        rt.set('{' + XML_NS + '}space', 'preserve')
        rt.text = part


STUDENT_NUMBERED_RE = re.compile(r'^\s*\d{1,2}\s*[\.\)]\s+\S')


def _para_has_list_marker(p_el):
    """Return True if a Word paragraph has native list numbering/bullets (<w:numPr> or List* style)."""
    pPr = p_el.find(W + 'pPr')
    if pPr is None:
        return False
    if pPr.find(W + 'numPr') is not None:
        return True
    pStyle = pPr.find(W + 'pStyle')
    if pStyle is not None:
        sval = str(pStyle.get(W + 'val') or '')
        if re.search(r'List|Bullet|Number', sval, re.I):
            return True
    return False


def _strip_list_marker(p_el):
    """Remove native Word list numbering/bullet properties so a paragraph renders clean plain text."""
    pPr = p_el.find(W + 'pPr')
    if pPr is None:
        return
    numPr = pPr.find(W + 'numPr')
    if numPr is not None:
        pPr.remove(numPr)
    pStyle = pPr.find(W + 'pStyle')
    if pStyle is not None:
        sval = str(pStyle.get(W + 'val') or '')
        if re.search(r'List|Bullet|Number', sval, re.I):
            pPr.remove(pStyle)


def _clone_para_with_text(proto_p, text, has_bullet=False):
    cp = copy.deepcopy(proto_p)
    txt = str(text or '').strip()
    is_student_numbered = bool(STUDENT_NUMBERED_RE.match(txt))
    # If student wrote valid numbering (e.g. '1. Built...'), preserve it verbatim and strip any Word list marker so no '• 1.' / '1. 1.' duplication occurs!
    if is_student_numbered or not has_bullet:
        _strip_list_marker(cp)
    has_native_list = _para_has_list_marker(cp)
    proto_txt = _docx_para_text(proto_p)
    if has_bullet and not is_student_numbered:
        # Never prepend inline '• ' if the cloned paragraph ALREADY has a native Word bullet/number list style!
        if not has_native_list and proto_txt.lstrip().startswith('•') and not txt.startswith('•'):
            txt = '•  ' + txt
    elif not has_bullet and not is_student_numbered:
        txt = BULLET_PREFIX_RE.sub('', txt).strip()
    _set_para_text_preserve_style(cp, txt)
    return cp


def _replace_para_list(parent, old_entries, insert_anchor, new_specs, proto_heading=None, proto_sub=None, proto_bullet=None, proto_plain=None):
    """Remove old_entries from their actual parent containers cleanly and insert new paragraphs at exact slot."""
    if insert_anchor is None and old_entries:
        first_p = old_entries[0]['p'] if isinstance(old_entries[0], dict) else old_entries[0]
        first_parent = old_entries[0].get('parent', parent) if isinstance(old_entries[0], dict) else parent
        try:
            idx = list(first_parent).index(first_p)
            insert_anchor = list(first_parent)[idx - 1] if idx > 0 else None
            parent = first_parent
        except ValueError:
            insert_anchor = None

    touched_tcs = set()
    for item in old_entries:
        p = item['p'] if isinstance(item, dict) else item
        actual_parent = item.get('parent', parent) if isinstance(item, dict) else parent
        if getattr(actual_parent, 'tag', None) == W + 'tc':
            touched_tcs.add(actual_parent)
        try:
            actual_parent.remove(p)
        except ValueError:
            p_par = p.getparent() if hasattr(p, 'getparent') else None
            if p_par is not None:
                if getattr(p_par, 'tag', None) == W + 'tc':
                    touched_tcs.add(p_par)
                p_par.remove(p)

    # Ensure every vacated <w:tc> retains at least one <w:p/> for strict Word OOXML validity
    for tc in touched_tcs:
        if tc is not parent and tc.find(W + 'p') is None and tc.find(W + 'tbl') is None:
            ET.SubElement(tc, W + 'p')

    if not new_specs:
        if getattr(parent, 'tag', None) == W + 'tc' and parent.find(W + 'p') is None and parent.find(W + 'tbl') is None:
            ET.SubElement(parent, W + 'p')
        return []

    created = []
    # Find insertion index right after insert_anchor (or index 0 if insert_anchor is None and was first)
    children = list(parent)
    if insert_anchor is not None and insert_anchor in children:
        ins_idx = children.index(insert_anchor) + 1
    elif insert_anchor is None:
        # Before sectPr if present
        sect = parent.find(W + 'sectPr')
        ins_idx = list(parent).index(sect) if sect is not None else len(parent)
    else:
        ins_idx = len(parent)

    for kind, txt in new_specs:
        if kind == 'heading' and proto_heading is not None:
            el = _clone_para_with_text(proto_heading, txt, has_bullet=False)
        elif kind == 'sub' and proto_sub is not None:
            el = _clone_para_with_text(proto_sub, txt, has_bullet=False)
        elif kind == 'bullet' and proto_bullet is not None:
            el = _clone_para_with_text(proto_bullet, txt, has_bullet=True)
        else:
            fallback_p = proto_plain or proto_sub or proto_heading or proto_bullet
            is_num_line = bool(STUDENT_NUMBERED_RE.match(str(txt or '')))
            if fallback_p is not None:
                needs_inline_bul = (kind == 'bullet' and not is_num_line and not _para_has_list_marker(fallback_p) and not str(txt).startswith('•'))
                el = _clone_para_with_text(fallback_p, ('•  ' + txt) if needs_inline_bul else txt, has_bullet=(kind == 'bullet'))
            else:
                el = ET.Element(W + 'p')
                _set_para_text_preserve_style(el, ('•  ' + txt) if (kind == 'bullet' and not is_num_line) else txt)
        parent.insert(ins_idx, el)
        ins_idx += 1
        created.append(el)
    return created


def _group_section_blocks(entries):
    """Group paragraphs inside Experience/Projects/Education/Certs into logical items."""
    if not entries:
        return []
    blocks = []
    cur = []
    for entry in entries:
        txt = entry['text'].strip()
        is_bul = entry['meta']['hasBullet'] or bool(BULLET_PREFIX_RE.match(txt))
        if is_bul:
            cur.append(entry)
            continue
        has_sep = ('|' in txt or '—' in txt or '·' in txt) and len(txt.split()) <= 28
        is_single_line_bullet_free = (' · ' in txt and DATE_RANGE_RE.search(txt))
        is_bold = entry['meta']['isBold'] and is_neutral_hex(entry['meta']['colorHex'])
        has_prev_bul = any(x['meta']['hasBullet'] for x in cur)
        if not cur:
            cur = [entry]
        elif is_single_line_bullet_free or has_prev_bul or (is_bold and len(txt) < 100 and not txt.endswith('.')):
            blocks.append(cur)
            cur = [entry]
        elif has_sep and DATE_RANGE_RE.search(txt):
            blocks.append(cur)
            cur = [entry]
        else:
            cur.append(entry)
    if cur:
        blocks.append(cur)
    return blocks


def _extract_styles_map(pkg):
    styles_map = {}
    doc_default_font = ''
    doc_default_size = 11.0
    if 'word/styles.xml' in pkg.namelist():
        try:
            sroot = ET.fromstring(pkg.read('word/styles.xml'))
            dd = sroot.find('.//' + W + 'docDefaults')
            if dd is not None:
                rf = dd.find('.//' + W + 'rFonts')
                if rf is not None:
                    doc_default_font = rf.get(W + 'cs') or rf.get(W + 'ascii') or ''
                sz = dd.find('.//' + W + 'sz')
                if sz is not None and sz.get(W + 'val'):
                    doc_default_size = round(int(sz.get(W + 'val')) / 2.0, 1)
            for st in sroot.findall(W + 'style'):
                sid = st.get(W + 'styleId')
                if not sid:
                    continue
                rf = st.find('.//' + W + 'rFonts')
                sz = st.find('.//' + W + 'sz')
                col = st.find('.//' + W + 'color')
                styles_map[sid] = {
                    'font': (rf.get(W + 'cs') or rf.get(W + 'ascii')) if rf is not None else doc_default_font,
                    'size': round(int(sz.get(W + 'val')) / 2.0, 1) if (sz is not None and sz.get(W + 'val')) else doc_default_size,
                    'color': (col.get(W + 'val') or '0F172A').replace('#', '').upper() if col is not None else '0F172A',
                    'bold': st.find('.//' + W + 'b') is not None,
                }
        except ET.ParseError:
            pass
    return styles_map, doc_default_size


def _apply_style_and_direction(doc_root, styles_root, customization, target_lang, orig_accent_hex):
    """Apply user Studio customizations (themeColor, fontFamily, headingSizePt, bodySizePt, lineHeight) + AR<->EN direction."""
    theme_hex = (customization.get('themeColor') or '').lstrip('#').upper()
    font_fam = (customization.get('fontFamily') or '').strip()
    head_pt = customization.get('headingSizePt')
    body_pt = customization.get('bodySizePt')
    line_mult = customization.get('lineHeight')
    flip_dir = target_lang in ('ar', 'en') and bool(customization.get('enforceDirection'))

    orig_accent = (orig_accent_hex or '').lstrip('#').upper()
    if orig_accent and is_neutral_hex(orig_accent):
        orig_accent = ''

    for p in doc_root.findall('.//' + W + 'p'):
        pPr = p.find(W + 'pPr')
        if flip_dir:
            if pPr is None:
                pPr = ET.Element(W + 'pPr')
                p.insert(0, pPr)
            if target_lang == 'ar':
                if pPr.find(W + 'bidi') is None:
                    ET.SubElement(pPr, W + 'bidi')
                jc = pPr.find(W + 'jc')
                if jc is not None and jc.get(W + 'val') in ('left', 'start'):
                    jc.set(W + 'val', 'right')
            else:
                bidi = pPr.find(W + 'bidi')
                if bidi is not None:
                    pPr.remove(bidi)
                jc = pPr.find(W + 'jc')
                if jc is not None and jc.get(W + 'val') in ('right', 'end'):
                    jc.set(W + 'val', 'left')

        # Update borders matching themeColor
        if theme_hex and pPr is not None:
            pBdr = pPr.find(W + 'pBdr')
            if pBdr is not None:
                for edge in list(pBdr):
                    cv = (edge.get(W + 'color') or '').lstrip('#').upper()
                    if cv and cv not in ('AUTO', 'FFFFFF', '000000', 'F1F5F9', 'E2E8F0'):
                        edge.set(W + 'color', theme_hex)
            shd = pPr.find(W + 'shd')
            if shd is not None:
                fv = (shd.get(W + 'fill') or '').lstrip('#').upper()
                if fv and not is_neutral_hex(fv) and orig_accent and fv == orig_accent:
                    shd.set(W + 'fill', theme_hex)

        if line_mult and isinstance(line_mult, (int, float)):
            if pPr is None:
                pPr = ET.Element(W + 'pPr')
                p.insert(0, pPr)
            sp = _get_or_add(pPr, W + 'spacing')
            sp.set(W + 'line', str(int(round(line_mult * 240))))
            sp.set(W + 'lineRule', 'auto')

        # Classify heading vs body paragraph for font-size scaling
        txt = _docx_para_text(p)
        sec_key = match_section_heading(txt, True) if txt else None
        p_style = ''
        if pPr is not None and pPr.find(W + 'pStyle') is not None:
            p_style = (pPr.find(W + 'pStyle').get(W + 'val') or '').lower()
        is_sec_head = bool(sec_key) or any(h in p_style for h in ('heading1', 'heading2', 'title'))

        for r in p.findall('.//' + W + 'r'):
            rPr = r.find(W + 'rPr')
            if rPr is None:
                if not (font_fam or flip_dir):
                    continue
                rPr = ET.Element(W + 'rPr')
                r.insert(0, rPr)

            if flip_dir:
                rtl_el = rPr.find(W + 'rtl')
                if target_lang == 'ar' and AR_RE.search(''.join(t.text or '' for t in r.findall(W + 't'))):
                    if rtl_el is None:
                        ET.SubElement(rPr, W + 'rtl')
                elif target_lang == 'en' and rtl_el is not None:
                    rPr.remove(rtl_el)

            if font_fam:
                rf = _get_or_add(rPr, W + 'rFonts')
                rf.set(W + 'ascii', font_fam)
                rf.set(W + 'hAnsi', font_fam)
                rf.set(W + 'cs', font_fam)
                rf.set(W + 'eastAsia', font_fam)

            if theme_hex:
                col_el = rPr.find(W + 'color')
                if col_el is not None:
                    cv = (col_el.get(W + 'val') or '').lstrip('#').upper()
                    if (orig_accent and cv == orig_accent) or (not orig_accent and is_sec_head) or (cv and not is_neutral_hex(cv) and cv not in ('0000EE', '0563C1', '1155CC')):
                        col_el.set(W + 'val', theme_hex)
                elif is_sec_head and not orig_accent:
                    col_el = _get_or_add(rPr, W + 'color')
                    col_el.set(W + 'val', theme_hex)

            if head_pt or body_pt:
                sz_target = head_pt if is_sec_head else body_pt
                if sz_target and isinstance(sz_target, (int, float)) and sz_target >= 7:
                    # Keep candidate Name larger!
                    sz_el = rPr.find(W + 'sz')
                    cur_hp = int(sz_el.get(W + 'val')) if (sz_el is not None and sz_el.get(W + 'val') and sz_el.get(W + 'val').isdigit()) else None
                    if cur_hp and cur_hp >= 32 and not is_sec_head:
                        continue
                    hp_val = str(int(round(float(sz_target) * 2)))
                    _get_or_add(rPr, W + 'sz').set(W + 'val', hp_val)
                    _get_or_add(rPr, W + 'szCs').set(W + 'val', hp_val)

    # Update table cell shading matching original accent color when user customizes themeColor
    if theme_hex:
        for tcPr in doc_root.findall('.//' + W + 'tcPr'):
            shd = tcPr.find(W + 'shd')
            if shd is not None:
                fv = (shd.get(W + 'fill') or '').lstrip('#').upper()
                if fv and not is_neutral_hex(fv) and (not orig_accent or fv == orig_accent):
                    shd.set(W + 'fill', theme_hex)
            tcBdr = tcPr.find(W + 'tcBorders')
            if tcBdr is not None:
                for edge in list(tcBdr):
                    cv = (edge.get(W + 'color') or '').lstrip('#').upper()
                    if cv and not is_neutral_hex(cv):
                        edge.set(W + 'color', theme_hex)

    # Flip tables bidiVisual when direction explicitly changes
    if flip_dir:
        for tbl in doc_root.findall('.//' + W + 'tbl'):
            tblPr = _get_or_add(tbl, W + 'tblPr')
            bv = tblPr.find(W + 'bidiVisual')
            if target_lang == 'ar' and bv is None:
                ET.SubElement(tblPr, W + 'bidiVisual')
            elif target_lang == 'en' and bv is not None:
                tblPr.remove(bv)

    # Also update styles.xml theme/font/direction defaults
    if styles_root is not None:
        if font_fam:
            for rf in styles_root.findall('.//' + W + 'rFonts'):
                rf.set(W + 'ascii', font_fam)
                rf.set(W + 'hAnsi', font_fam)
                rf.set(W + 'cs', font_fam)
        if theme_hex:
            for st in styles_root.findall('.//' + W + 'style'):
                for col_el in st.findall('.//' + W + 'color'):
                    cv = (col_el.get(W + 'val') or '').lstrip('#').upper()
                    if (orig_accent and cv == orig_accent) or (cv and not is_neutral_hex(cv)):
                        col_el.set(W + 'val', theme_hex)


def _decode_photo_to_jpeg(photo_data_url):
    """Decode base64 data URL (JPEG/PNG) into clean 480x480 JPEG bytes for OOXML media embedding."""
    if not photo_data_url or not str(photo_data_url).startswith('data:image/'):
        return None
    try:
        _, b64 = str(photo_data_url).split(',', 1)
        raw = base64.b64decode(b64)
        try:
            from PIL import Image
            im = Image.open(io.BytesIO(raw))
            if im.mode != 'RGB':
                bg = Image.new('RGB', im.size, (255, 255, 255))
                if im.mode in ('RGBA', 'LA'):
                    bg.paste(im, mask=im.split()[-1])
                else:
                    bg.paste(im)
                im = bg
            w, h = im.size
            side = min(w, h)
            left = (w - side) // 2
            top = (h - side) // 2
            im = im.crop((left, top, left + side, top + side)).resize((480, 480))
            out = io.BytesIO()
            im.save(out, format='JPEG', quality=88)
            return out.getvalue()
        except Exception:
            return raw
    except Exception:
        return None


def _build_photo_para_xml(rid, emu_size=960120, align='right'):
    """Build a valid OOXML paragraph containing an inline portrait image."""
    p_xml = (
        f'<w:p xmlns:w="{W_NS}" xmlns:r="{R_NS}" xmlns:wp="{WP_NS}" xmlns:a="{A_NS}" xmlns:pic="{PIC_NS}">'
        f'<w:pPr><w:spacing w:before="0" w:after="40"/><w:jc w:val="{align}"/></w:pPr>'
        f'<w:r><w:drawing>'
        f'<wp:inline distT="0" distB="0" distL="0" distR="0">'
        f'<wp:extent cx="{emu_size}" cy="{emu_size}"/>'
        f'<wp:effectExtent l="0" t="0" r="0" b="0"/>'
        f'<wp:docPr id="905" name="JisrImportedPhoto" descr="Candidate Portrait"/>'
        f'<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>'
        f'<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
        f'<pic:pic><pic:nvPicPr><pic:cNvPr id="905" name="jisr_imported_photo.jpg"/><pic:cNvPicPr/></pic:nvPicPr>'
        f'<pic:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
        f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{emu_size}" cy="{emu_size}"/></a:xfrm>'
        f'<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 12000"/></a:avLst></a:prstGeom>'
        f'</pic:spPr></pic:pic></a:graphicData></a:graphic>'
        f'</wp:inline></w:drawing></w:r></w:p>'
    )
    return ET.fromstring(p_xml)


def _inject_or_replace_photo(doc_root, body, header_entries, photo_bytes, remove_photo, target_lang):
    """Insert or replace a portrait photo in the header cleanly without breaking existing Word layout."""
    rid = 'rIdJisrPhoto'
    # First remove any previously injected JisrImportedPhoto paragraph
    if remove_photo or photo_bytes:
        for parent in [body] + list(doc_root.findall('.//' + W + 'tc')):
            for p in list(parent.findall(W + 'p')):
                has_ours = any(
                    el.get('name') == 'JisrImportedPhoto' or el.get(R + 'embed') == rid
                    for el in p.iter()
                )
                if has_ours and remove_photo:
                    try:
                        parent.remove(p)
                        if parent.tag == W + 'tc' and parent.find(W + 'p') is None and parent.find(W + 'tbl') is None:
                            ET.SubElement(parent, W + 'p')
                    except ValueError:
                        pass
    if remove_photo or not photo_bytes:
        return False

    # Case 1: Existing drawing/photo already exists in header area -> swap its blip in-place!
    for he in header_entries:
        if he.get('has_drawing'):
            for blip in he['p'].findall('.//' + A + 'blip'):
                blip.set(R + 'embed', rid)
                return True

    # Also check if any prior JisrImportedPhoto blip exists anywhere in document
    for blip in doc_root.findall('.//' + A + 'blip'):
        if blip.get(R + 'embed') == rid:
            return True

    # Case 2: No photo slot in original Word file -> place cleanly beside header block!
    is_ar = (target_lang == 'ar')
    photo_align = 'left' if is_ar else 'right'
    photo_p = _build_photo_para_xml(rid, emu_size=960120, align=photo_align)

    # Check if header paragraphs live directly under body (single-column / standard Word CV)
    direct_header_ps = [he['p'] for he in header_entries if he.get('parent') is body and he['p'] in list(body)]
    if direct_header_ps:
        first_idx = list(body).index(direct_header_ps[0])
        # Build clean borderless 2-column header table: text cell (7650 dxa) + photo cell (1750 dxa)
        bidi_tag = '<w:bidiVisual/>' if is_ar else ''
        tbl_xml = (
            f'<w:tbl xmlns:w="{W_NS}">'
            f'<w:tblPr><w:tblW w:w="9400" w:type="dxa"/>{bidi_tag}'
            f'<w:tblBorders>'
            f'<w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
            f'<w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
            f'<w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
            f'<w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
            f'<w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
            f'<w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
            f'</w:tblBorders>'
            f'<w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/>'
            f'<w:left w:w="40" w:type="dxa"/><w:right w:w="40" w:type="dxa"/></w:tblCellMar>'
            f'</w:tblPr>'
            f'<w:tblGrid><w:gridCol w:w="7650"/><w:gridCol w:w="1750"/></w:tblGrid>'
            f'<w:tr>'
            f'<w:tc><w:tcPr><w:tcW w:w="7650" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr></w:tc>'
            f'<w:tc><w:tcPr><w:tcW w:w="1750" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr></w:tc>'
            f'</w:tr></w:tbl>'
        )
        htbl = ET.fromstring(tbl_xml)
        tcs = htbl.findall('.//' + W + 'tc')
        text_tc, photo_tc = tcs[0], tcs[1]
        for hp in direct_header_ps:
            try:
                body.remove(hp)
                text_tc.append(hp)
            except ValueError:
                pass
        if text_tc.find(W + 'p') is None:
            ET.SubElement(text_tc, W + 'p')
        photo_tc.append(photo_p)
        body.insert(first_idx, htbl)
        return True

    # Case 3: Header is already inside a table cell (e.g. 2-column sidebar Word CV) -> prepend centered portrait cleanly at top of header cell
    if header_entries and header_entries[0].get('parent') is not None:
        h_parent = header_entries[0]['parent']
        centered_p = _build_photo_para_xml(rid, emu_size=914400, align='center')
        insert_pos = 0
        for idx, ch in enumerate(list(h_parent)):
            if ch.tag != W + 'tcPr':
                insert_pos = idx
                break
        h_parent.insert(insert_pos, centered_p)
        return True

    body.insert(0, photo_p)
    return True


def _restore_root_xmlns(orig_xml_bytes, serialized_xml_bytes):
    """Ensure every xmlns:prefix present on the original root tag remains declared so mc:Ignorable never fails in Word."""
    if not orig_xml_bytes or not serialized_xml_bytes:
        return serialized_xml_bytes
    orig_open = re.search(rb'<[A-Za-z0-9_:-]+[^>]*>', orig_xml_bytes)
    new_open = re.search(rb'<[A-Za-z0-9_:-]+[^>]*>', serialized_xml_bytes)
    if not orig_open or not new_open:
        return serialized_xml_bytes
    orig_hdr = orig_open.group(0)
    new_hdr = new_open.group(0)
    missing = []
    for m in re.finditer(rb'xmlns:([A-Za-z0-9_.-]+)="([^"]+)"', orig_hdr):
        decl = m.group(0)
        pfx_pat = b'xmlns:' + m.group(1) + b'='
        if pfx_pat not in new_hdr:
            missing.append(decl)
    if not missing:
        return serialized_xml_bytes
    insert_bytes = b' ' + b' '.join(missing)
    # Insert right before closing '>' (or '/>') of the root opening tag
    end_idx = new_open.end() - (2 if new_hdr.endswith(b'/>') else 1)
    return serialized_xml_bytes[:end_idx] + insert_bytes + serialized_xml_bytes[end_idx:]


def _register_xml_namespaces(xml_bytes):
    """Preserve every original xmlns:prefix declaration so Office mc:Ignorable prefixes never break in Microsoft Word."""
    if not xml_bytes:
        return
    for m in re.finditer(rb'xmlns:([A-Za-z0-9_.-]+)="([^"]+)"', xml_bytes):
        try:
            ET.register_namespace(m.group(1).decode('utf-8'), m.group(2).decode('utf-8'))
        except Exception:
            pass


def _ensure_rels_and_content_types(rels_bytes, ct_bytes, include_photo):
    """Update word/_rels/document.xml.rels and [Content_Types].xml cleanly when photo media is embedded."""
    rels_ns = 'http://schemas.openxmlformats.org/package/2006/relationships'
    ct_ns = 'http://schemas.openxmlformats.org/package/2006/content-types'
    new_rels = rels_bytes
    if rels_bytes and include_photo:
        ET.register_namespace('', rels_ns)
        rroot = ET.fromstring(rels_bytes)
        exists = any(el.get('Id') == 'rIdJisrPhoto' for el in rroot)
        if not exists:
            rel = ET.SubElement(rroot, '{' + rels_ns + '}Relationship')
            rel.set('Id', 'rIdJisrPhoto')
            rel.set('Type', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/image')
            rel.set('Target', 'media/jisr_imported_photo.jpg')
        new_rels = ET.tostring(rroot, encoding='utf-8', xml_declaration=True)
    new_ct = ct_bytes
    if ct_bytes and include_photo:
        ET.register_namespace('', ct_ns)
        croot = ET.fromstring(ct_bytes)
        exts = {el.get('Extension', '').lower() for el in croot if el.tag.endswith('Default')}
        for ext_name in ('jpg', 'jpeg'):
            if ext_name not in exts:
                d = ET.Element('{' + ct_ns + '}Default')
                d.set('Extension', ext_name)
                d.set('ContentType', 'image/jpeg')
                croot.insert(0, d)
        new_ct = ET.tostring(croot, encoding='utf-8', xml_declaration=True)
    return new_rels, new_ct


def mutate_docx(orig_path, out_path, payload):
    data = payload.get('data') or {}
    customization = payload.get('customization') or {}
    target_lang = payload.get('language') or ('ar' if AR_RE.search(str(data.get('name', '')) + str(data.get('summary', ''))) else 'en')
    lbl = LABELS['ar' if target_lang == 'ar' else 'en']
    orig_accent = payload.get('origAccentColor') or ''

    with ZipFile(orig_path, 'r') as zin:
        doc_xml_bytes = zin.read('word/document.xml')
        styles_bytes = zin.read('word/styles.xml') if 'word/styles.xml' in zin.namelist() else None
        styles_map, _ = _extract_styles_map(zin)

    _register_xml_namespaces(doc_xml_bytes)
    _register_xml_namespaces(styles_bytes)
    doc_root = ET.fromstring(doc_xml_bytes)
    styles_root = ET.fromstring(styles_bytes) if styles_bytes else None
    body = doc_root.find(W + 'body')
    if body is None:
        raise ValueError('Invalid Word document body')

    # 1. Walk paragraphs in logical order with parent references
    all_entries = []
    para_counter = 0

    def walk_container(parent, col_role='body'):
        nonlocal para_counter
        for child in list(parent):
            if child.tag == W + 'p':
                txt = _docx_para_text(child)
                meta = _docx_para_meta(child, styles_map, col_role=col_role, para_idx=para_counter)
                para_counter += 1
                all_entries.append({'p': child, 'parent': parent, 'text': txt, 'meta': meta, 'has_drawing': _para_contains_drawing(child)})
            elif child.tag == W + 'tbl':
                rows = child.findall(W + 'tr')
                bidi_visual = child.find('.//' + W + 'bidiVisual') is not None
                num_cols = max((len(r.findall(W + 'tc')) for r in rows), default=1)
                has_tbl_vmerge = any(
                    (tc.find(W + 'tcPr') is not None and tc.find(W + 'tcPr').find(W + 'vMerge') is not None)
                    for row in rows for tc in row.findall(W + 'tc')
                )
                max_cell_paras = max((len(tc.findall(W + 'p')) for row in rows for tc in row.findall(W + 'tc')), default=0)
                col_first = (num_cols >= 2) and (len(rows) == 1 or has_tbl_vmerge or max_cell_paras >= 5)
                seen_tcs = set()
                if col_first:
                    for c_idx in range(num_cols):
                        logical_col = (1 - c_idx) if (num_cols == 2 and bidi_visual) else c_idx
                        for row in rows:
                            cells = row.findall(W + 'tc')
                            if c_idx >= len(cells):
                                continue
                            cell = cells[c_idx]
                            if id(cell) in seen_tcs:
                                continue
                            seen_tcs.add(id(cell))
                            walk_container(cell, col_role=f'col{logical_col}')
                else:
                    for row in rows:
                        cells = row.findall(W + 'tc')
                        for c_idx, cell in enumerate(cells):
                            if id(cell) in seen_tcs:
                                continue
                            seen_tcs.add(id(cell))
                            logical_col = (1 - c_idx) if (num_cols == 2 and bidi_visual) else c_idx
                            role = 'body' if num_cols == 1 else f'col{logical_col}'
                            walk_container(cell, col_role=role)

    walk_container(body)

    # 2. Segment paragraphs into section buckets with their heading paragraph
    section_info = {}  # sec_key -> {'heading_p': p, 'parent': parent, 'entries': [...]}
    header_entries = []
    cur_sec = 'header'
    cur_col = 'body'
    main_parent = body

    for entry in all_entries:
        txt = entry['text'].strip()
        if not txt and not entry['has_drawing']:
            continue
        erole = entry['meta'].get('colRole', 'body')
        if erole != cur_col:
            cur_col = erole
        sec_hit = match_section_heading(txt, is_styled_heading=entry['meta']['isStyledHeading']) if txt else None
        if sec_hit and sec_hit != 'contact':
            cur_sec = sec_hit
            if sec_hit not in section_info:
                section_info[sec_hit] = {'heading_p': entry['p'], 'parent': entry['parent'], 'entries': []}
                if entry['parent'] is body or erole in ('col0', 'body'):
                    main_parent = entry['parent']
            continue
        if cur_sec == 'header':
            header_entries.append(entry)
        elif cur_sec in section_info:
            section_info[cur_sec]['entries'].append(entry)

    # Pick reusable prototype heading / body / bullet paragraphs from document
    proto_sec_heading = next((v['heading_p'] for v in section_info.values() if v.get('heading_p') is not None), None)
    proto_body_para = next((e['p'] for v in section_info.values() for e in v['entries'] if e['text'] and not e['meta']['isBold'] and not e['meta']['hasBullet']), None)
    proto_sub_para = next((e['p'] for v in section_info.values() for e in v['entries'] if e['text'] and e['meta']['isBold'] and not e['meta']['hasBullet']), proto_body_para)
    proto_bullet_para = next((e['p'] for v in section_info.values() for e in v['entries'] if e['text'] and e['meta']['hasBullet']), proto_body_para)

    # Determine section heading style pattern (e.g. if orig uses bold single-line or 'heading1')
    # 3. Update Header (Name, Title, Contact, Links)
    non_img_header = [e for e in header_entries if e['text'] and not re.match(r'^(?:CONTACT|LINKS|معلومات\s+الاتصال|الروابط)$', e['text'].strip(), re.I)]
    if non_img_header:
        # First non-drawing text line is Name
        if data.get('name'):
            _set_para_text_preserve_style(non_img_header[0]['p'], data['name'])

        # Identify Title vs Contact paragraphs in header
        contact_pat = re.compile(r'@|https?://|linkedin\.com|github\.com|\+?\d{3}[-\s]?\d{4}|📍|📧|📱', re.I)
        title_entry = None
        contact_entries = []
        for he in non_img_header[1:]:
            if contact_pat.search(he['text']) or '@' in he['text']:
                contact_entries.append(he)
            elif title_entry is None and len(he['text']) < 120:
                title_entry = he
            else:
                contact_entries.append(he)

        if title_entry is not None:
            _set_para_text_preserve_style(title_entry['p'], data.get('title') or '')
        elif data.get('title'):
            # Insert subtitle right after Name if original had no title line!
            sub_p = copy.deepcopy(non_img_header[0]['p'])
            _set_para_text_preserve_style(sub_p, data['title'], color_hex=(customization.get('themeColor') or orig_accent or '15803D'))
            for sz_el in sub_p.findall('.//' + W + 'sz') + sub_p.findall('.//' + W + 'szCs'):
                sz_el.set(W + 'val', '22')
            h_parent = non_img_header[0]['parent']
            h_idx = list(h_parent).index(non_img_header[0]['p'])
            h_parent.insert(h_idx + 1, sub_p)

        # Contact parts built strictly from real non-empty values
        loc_str = ', '.join(x for x in [data.get('city', ''), data.get('country', '')] if str(x).strip()) if target_lang == 'en' else '، '.join(x for x in [data.get('city', ''), data.get('country', '')] if str(x).strip())
        c_parts = [x for x in [
            loc_str,
            data.get('phone', ''),
            data.get('email', ''),
            data.get('linkedin', ''),
            data.get('github', ''),
            data.get('website', ''),
        ] if str(x).strip()]
        sep = '  |  ' if any('|' in ce['text'] for ce in contact_entries) else ' · '
        if contact_entries:
            # Put combined contacts cleanly in first contact line and remove redundant extra label lines ONLY if single-line header
            if len(contact_entries) == 1 or any('|' in ce['text'] or '·' in ce['text'] for ce in contact_entries):
                _set_contact_para_runs(contact_entries[0]['p'], c_parts, sep)
                for extra_ce in contact_entries[1:]:
                    try:
                        extra_ce['parent'].remove(extra_ce['p'])
                    except ValueError:
                        pass
            else:
                # Multi-line contact rows (e.g. "Email: ...", "Phone: ...") -> update per matching key
                for ce in contact_entries:
                    low = ce['text'].lower()
                    if '@' in low or 'email' in low:
                        _set_para_text_preserve_style(ce['p'], f"Email: {data.get('email', '')}" if data.get('email') else '')
                    elif 'phone' in low or 'whatsapp' in low or re.search(r'\d{6}', low):
                        _set_para_text_preserve_style(ce['p'], f"Phone: {data.get('phone', '')}" if data.get('phone') else '')
                    elif 'location' in low or 'city' in low:
                        _set_para_text_preserve_style(ce['p'], f"Location: {loc_str}" if loc_str else '')
                    elif 'linkedin' in low:
                        _set_para_text_preserve_style(ce['p'], f"LinkedIn: {data.get('linkedin', '')}" if data.get('linkedin') else '')
                    elif 'github' in low:
                        _set_para_text_preserve_style(ce['p'], f"GitHub: {data.get('github', '')}" if data.get('github') else '')
                    elif 'website' in low or 'portfolio' in low:
                        _set_para_text_preserve_style(ce['p'], f"Website: {data.get('website', '')}" if data.get('website') else '')
        elif c_parts:
            c_p = copy.deepcopy(proto_body_para or non_img_header[0]['p'])
            _set_contact_para_runs(c_p, c_parts, sep)
            h_parent = non_img_header[-1]['parent']
            h_idx = list(h_parent).index(non_img_header[-1]['p'])
            h_parent.insert(h_idx + 1, c_p)

    # Helper to find anchor for inserting missing sections in canonical order
    CANONICAL_ORDER = ['summary', 'experience', 'education', 'projects', 'skills', 'certifications', 'achievements']
    if target_lang == 'ar':
        CANONICAL_ORDER = ['summary', 'skills', 'experience', 'education', 'projects', 'certifications', 'achievements']

    def _insert_missing_section(sec_key, title_txt, specs):
        if not specs:
            return
        # Find nearest previous existing section's last paragraph in main_parent
        pos = CANONICAL_ORDER.index(sec_key) if sec_key in CANONICAL_ORDER else len(CANONICAL_ORDER)
        anchor_el = None
        for prev_k in reversed(CANONICAL_ORDER[:pos]):
            info = section_info.get(prev_k)
            if info and info['parent'] is main_parent:
                last_p = info['entries'][-1]['p'] if info['entries'] else info['heading_p']
                anchor_el = last_p
                break
        if anchor_el is None:
            for next_k in CANONICAL_ORDER[pos + 1:]:
                info = section_info.get(next_k)
                if info and info['parent'] is main_parent and info['heading_p'] is not None:
                    kids = list(main_parent)
                    if info['heading_p'] in kids:
                        idx_n = kids.index(info['heading_p'])
                        anchor_el = kids[idx_n - 1] if idx_n > 0 else None
                    break
        h_el = copy.deepcopy(proto_sec_heading) if proto_sec_heading is not None else ET.Element(W + 'p')
        _set_para_text_preserve_style(h_el, title_txt, color_hex=(customization.get('themeColor') or orig_accent or None), force_bold=True)
        kids = list(main_parent)
        if anchor_el is not None and anchor_el in kids:
            ins_idx = kids.index(anchor_el) + 1
        elif header_entries and header_entries[-1]['parent'] is main_parent and header_entries[-1]['p'] in kids:
            ins_idx = kids.index(header_entries[-1]['p']) + 1
        else:
            sect = main_parent.find(W + 'sectPr')
            ins_idx = kids.index(sect) if sect is not None else len(kids)
        main_parent.insert(ins_idx, h_el)
        created = _replace_para_list(main_parent, [], h_el, specs, proto_sub_para, proto_body_para, proto_bullet_para, proto_body_para)
        section_info[sec_key] = {'heading_p': h_el, 'parent': main_parent, 'entries': [{'p': p, 'text': _docx_para_text(p)} for p in created]}

    # 4. Summary
    summary_txt = str(data.get('summary') or '').strip()
    if 'summary' in section_info:
        sec = section_info['summary']
        if customization.get('localizeHeadings') and sec['heading_p'] is not None:
            _set_para_text_preserve_style(sec['heading_p'], lbl['summary'])
        old_entries = sec['entries']
        specs = [('plain', ln.strip()) for ln in summary_txt.split('\n') if ln.strip()] if summary_txt else []
        anchor = sec['heading_p']
        created = _replace_para_list(sec['parent'], old_entries, anchor, specs, proto_plain=old_entries[0]['p'] if old_entries else proto_body_para)
        if not specs and sec['heading_p'] is not None:
            hp_par = sec['heading_p'].getparent() if hasattr(sec['heading_p'], 'getparent') else sec['parent']
            try:
                (hp_par or sec['parent']).remove(sec['heading_p'])
            except ValueError:
                pass
        else:
            sec['entries'] = [{'p': p, 'parent': sec['parent'], 'text': _docx_para_text(p)} for p in created]
    elif summary_txt:
        _insert_missing_section('summary', lbl['summary'], [('plain', ln.strip()) for ln in summary_txt.split('\n') if ln.strip()])

    # 5. Education
    edu_list = [e for e in (data.get('education') or []) if any(str(e.get(k) or '').strip() for k in ('school', 'degree', 'major', 'year', 'gpa', 'courses'))]
    def _build_edu_specs(compact_single_line):
        sp = []
        for ed in edu_list:
            deg_maj = ' '.join(x for x in [ed.get('degree', ''), ed.get('major', '')] if str(x).strip()).strip()
            if compact_single_line:
                parts = [p for p in [ed.get('school', ''), deg_maj, ed.get('year', ''), ed.get('gpa', '')] if str(p).strip()]
                line = ' · '.join(parts)
                if ed.get('courses'):
                    line += f". {lbl['courses_prefix']}{ed['courses']}"
                if line:
                    sp.append(('plain', line))
            else:
                if deg_maj:
                    sp.append(('heading', deg_maj))
                sch_yr = '  |  '.join(x for x in [ed.get('school', ''), ed.get('year', '')] if str(x).strip())
                if sch_yr:
                    sp.append(('sub', sch_yr))
                if ed.get('gpa'):
                    g_val = ed['gpa'] if ':' in str(ed['gpa']) else f"{lbl['gpa_prefix']}{ed['gpa']}"
                    sp.append(('plain', g_val))
                if ed.get('courses'):
                    c_val = ed['courses'] if ':' in str(ed['courses']) else f"{lbl['courses_prefix']}{ed['courses']}"
                    sp.append(('plain', c_val))
        return sp

    if 'education' in section_info:
        sec = section_info['education']
        if customization.get('localizeHeadings') and sec['heading_p'] is not None:
            _set_para_text_preserve_style(sec['heading_p'], lbl['education'])
        compact = len(sec['entries']) == 1 and ' · ' in sec['entries'][0]['text']
        p_head = next((e['p'] for e in sec['entries'] if e['meta']['isBold']), proto_sub_para)
        p_sub = next((e['p'] for e in sec['entries'] if not e['meta']['isBold']), proto_body_para)
        created = _replace_para_list(sec['parent'], sec['entries'], sec['heading_p'], _build_edu_specs(compact), proto_heading=p_head, proto_sub=p_sub, proto_plain=p_sub)
        if not edu_list and sec['heading_p'] is not None:
            try:
                sec['parent'].remove(sec['heading_p'])
            except ValueError:
                pass
        else:
            sec['entries'] = [{'p': p, 'parent': sec['parent'], 'text': _docx_para_text(p)} for p in created]
    elif edu_list:
        _insert_missing_section('education', lbl['education'], _build_edu_specs(False))

    # 6. Experience (supports multi-line role+company+bullets AND compact '·' single-line CV entries!)
    exp_list = [e for e in (data.get('experience') or []) if any(str(e.get(k) or '').strip() for k in ('company', 'role', 'date', 'city', 'details'))]
    def _build_exp_specs(compact_mode):
        sp = []
        for ex in exp_list:
            bullets = [BULLET_PREFIX_RE.sub('', b).strip() for b in str(ex.get('details') or '').split('\n') if b.strip()]
            if compact_mode:
                head = ' · '.join(x for x in [ex.get('role', ''), ex.get('company', ''), ex.get('date', ''), ex.get('city', '')] if str(x).strip())
                desc = ' '.join(bullets)
                line = ' · '.join(x for x in [head, desc] if x)
                if line:
                    sp.append(('plain', line))
            else:
                h_parts = [x for x in [ex.get('role', ''), ex.get('company', '')] if str(x).strip()]
                if not h_parts and ex.get('date'):
                    h_parts = [ex['date']]
                title_line = '  |  '.join(h_parts)
                if title_line:
                    sp.append(('heading', title_line))
                meta_parts = [x for x in [ex.get('city', ''), ex.get('date', '')] if str(x).strip()]
                if meta_parts:
                    sp.append(('sub', '  |  '.join(meta_parts)))
                for b in bullets:
                    sp.append(('bullet', b))
        return sp

    if 'experience' in section_info:
        sec = section_info['experience']
        if customization.get('localizeHeadings') and sec['heading_p'] is not None:
            _set_para_text_preserve_style(sec['heading_p'], lbl['experience'])
        compact = all((' · ' in e['text'] and not e['meta']['hasBullet']) for e in sec['entries']) if sec['entries'] else False
        p_h = next((e['p'] for e in sec['entries'] if e['meta']['isBold'] and not e['meta']['hasBullet']), proto_sub_para)
        p_s = next((e['p'] for e in sec['entries'] if not e['meta']['isBold'] and not e['meta']['hasBullet'] and ('|' in e['text'] or '—' in e['text'] or DATE_RANGE_RE.search(e['text']))), proto_body_para)
        p_b = next((e['p'] for e in sec['entries'] if e['meta']['hasBullet']), proto_bullet_para)
        created = _replace_para_list(sec['parent'], sec['entries'], sec['heading_p'], _build_exp_specs(compact), proto_heading=p_h, proto_sub=p_s, proto_bullet=p_b, proto_plain=p_s)
        if not exp_list and sec['heading_p'] is not None:
            try:
                sec['parent'].remove(sec['heading_p'])
            except ValueError:
                pass
        else:
            sec['entries'] = [{'p': p, 'parent': sec['parent'], 'text': _docx_para_text(p)} for p in created]
    elif exp_list:
        _insert_missing_section('experience', lbl['experience'], _build_exp_specs(False))

    # 7. Projects
    proj_list = [p for p in (data.get('projects') or []) if any(str(p.get(k) or '').strip() for k in ('name', 'role', 'tech', 'details'))]
    def _build_proj_specs(compact_mode):
        sp = []
        for pr in proj_list:
            bullets = [BULLET_PREFIX_RE.sub('', b).strip() for b in str(pr.get('details') or '').split('\n') if b.strip()]
            if compact_mode:
                line = ' · '.join(x for x in [pr.get('name', ''), pr.get('role', ''), ' '.join(bullets)] if str(x).strip())
                if line:
                    sp.append(('plain', line))
            else:
                name_role = '  |  '.join(x for x in [pr.get('name', ''), pr.get('role', '')] if str(x).strip())
                if name_role:
                    sp.append(('heading', name_role))
                if pr.get('tech'):
                    t_line = pr['tech'] if ':' in str(pr['tech']) else f"{lbl['tech_proj_prefix']}{pr['tech']}"
                    sp.append(('sub', t_line))
                for b in bullets:
                    sp.append(('bullet', b))
        return sp

    if 'projects' in section_info:
        sec = section_info['projects']
        if customization.get('localizeHeadings') and sec['heading_p'] is not None:
            _set_para_text_preserve_style(sec['heading_p'], lbl['projects'])
        compact = all((' · ' in e['text'] and not e['meta']['hasBullet']) for e in sec['entries']) if sec['entries'] else False
        p_h = next((e['p'] for e in sec['entries'] if e['meta']['isBold'] and not e['meta']['hasBullet']), proto_sub_para)
        p_s = next((e['p'] for e in sec['entries'] if not e['meta']['isBold'] and not e['meta']['hasBullet']), proto_body_para)
        p_b = next((e['p'] for e in sec['entries'] if e['meta']['hasBullet']), proto_bullet_para)
        created = _replace_para_list(sec['parent'], sec['entries'], sec['heading_p'], _build_proj_specs(compact), proto_heading=p_h, proto_sub=p_s, proto_bullet=p_b, proto_plain=p_s)
        if not proj_list and sec['heading_p'] is not None:
            try:
                sec['parent'].remove(sec['heading_p'])
            except ValueError:
                pass
        else:
            sec['entries'] = [{'p': p, 'parent': sec['parent'], 'text': _docx_para_text(p)} for p in created]
    elif proj_list:
        _insert_missing_section('projects', lbl['projects'], _build_proj_specs(False))

    # 8. Skills
    sk = data.get('skills') or {}
    sk_pairs = [
        (lbl['tech_prefix'], str(sk.get('technical') or '').strip()),
        (lbl['tools_prefix'], str(sk.get('tools') or '').strip()),
        (lbl['soft_prefix'], str(sk.get('soft') or '').strip()),
        (lbl['lang_prefix'], str(sk.get('languages') or '').strip()),
    ]
    # When the original document has a dedicated Languages section, the languages content
    # is written there (block below) instead of as a line inside the Skills section.
    if 'languages' in section_info:
        sk_pairs = [pair for pair in sk_pairs if pair[0] != lbl['lang_prefix']]
    non_empty_sk = [(k, v) for k, v in sk_pairs if v]
    if 'skills' in section_info:
        sec = section_info['skills']
        if customization.get('localizeHeadings') and sec['heading_p'] is not None:
            _set_para_text_preserve_style(sec['heading_p'], lbl['skills'])
        single_flat = len(sec['entries']) == 1 and ':' not in sec['entries'][0]['text']
        if single_flat:
            combined = ' · '.join(v for _, v in non_empty_sk)
            specs = [('plain', combined)] if combined else []
        else:
            specs = [('plain', f'{k}{v}') for k, v in non_empty_sk]
        p_plain = sec['entries'][0]['p'] if sec['entries'] else proto_body_para
        created = _replace_para_list(sec['parent'], sec['entries'], sec['heading_p'], specs, proto_plain=p_plain)
        if not specs and sec['heading_p'] is not None:
            try:
                sec['parent'].remove(sec['heading_p'])
            except ValueError:
                pass
        else:
            sec['entries'] = [{'p': p, 'parent': sec['parent'], 'text': _docx_para_text(p)} for p in created]
    elif non_empty_sk:
        _insert_missing_section('skills', lbl['skills'], [('plain', f'{k}{v}') for k, v in non_empty_sk])

    # 8b. Dedicated Languages section (localize heading + rewrite entries with the current-language content)
    if 'languages' in section_info:
        sec = section_info['languages']
        if customization.get('localizeHeadings') and sec['heading_p'] is not None:
            _set_para_text_preserve_style(sec['heading_p'], lbl['languages'])
        lang_txt = str((data.get('skills') or {}).get('languages') or '').strip()
        specs = [('plain', lang_txt)] if lang_txt else []
        p_plain = sec['entries'][0]['p'] if sec['entries'] else proto_body_para
        created = _replace_para_list(sec['parent'], sec['entries'], sec['heading_p'], specs, proto_plain=p_plain)
        if not specs and sec['heading_p'] is not None:
            try:
                sec['parent'].remove(sec['heading_p'])
            except ValueError:
                pass
        else:
            sec['entries'] = [{'p': p, 'parent': sec['parent'], 'text': _docx_para_text(p)} for p in created]

    # 9. Certifications
    cert_list = [c for c in (data.get('certifications') or []) if any(str(c.get(k) or '').strip() for k in ('name', 'issuer', 'year'))]
    def _build_cert_specs(use_bullets):
        sp = []
        for c in cert_list:
            txt = ' — '.join(x for x in [c.get('name', ''), c.get('issuer', '')] if str(x).strip())
            if c.get('year'):
                txt = (txt + f" | {c['year']}").strip(' |')
            if txt:
                sp.append(('bullet' if use_bullets else 'plain', txt))
        return sp

    if 'certs' in section_info:
        sec = section_info['certs']
        if customization.get('localizeHeadings') and sec['heading_p'] is not None:
            _set_para_text_preserve_style(sec['heading_p'], lbl['certifications'])
        has_b = any(e['meta']['hasBullet'] for e in sec['entries'])
        p_b = next((e['p'] for e in sec['entries'] if e['meta']['hasBullet']), proto_bullet_para)
        p_p = next((e['p'] for e in sec['entries'] if not e['meta']['hasBullet']), proto_body_para)
        specs = _build_cert_specs(has_b)
        created = _replace_para_list(sec['parent'], sec['entries'], sec['heading_p'], specs, proto_bullet=p_b, proto_plain=p_p)
        if not specs and sec['heading_p'] is not None:
            try:
                sec['parent'].remove(sec['heading_p'])
            except ValueError:
                pass
        else:
            sec['entries'] = [{'p': p, 'parent': sec['parent'], 'text': _docx_para_text(p)} for p in created]
    elif cert_list:
        _insert_missing_section('certifications', lbl['certifications'], _build_cert_specs(bool(proto_bullet_para)))

    # 10. Achievements (in-place insertion or edit!)
    ach_lines = [BULLET_PREFIX_RE.sub('', ln).strip() for ln in str(data.get('achievements') or '').split('\n') if ln.strip()]
    if 'achievements' in section_info:
        sec = section_info['achievements']
        if customization.get('localizeHeadings') and sec['heading_p'] is not None:
            _set_para_text_preserve_style(sec['heading_p'], lbl['achievements'])
        specs = [('bullet', ln) for ln in ach_lines]
        p_b0 = sec['entries'][0]['p'] if sec['entries'] else proto_bullet_para
        created = _replace_para_list(sec['parent'], sec['entries'], sec['heading_p'], specs, proto_bullet=p_b0)
        if not specs and sec['heading_p'] is not None:
            try:
                sec['parent'].remove(sec['heading_p'])
            except ValueError:
                pass
    elif ach_lines:
        _insert_missing_section('achievements', lbl['achievements'], [('bullet', ln) for ln in ach_lines])

    # 10.5. Custom imported sections
    for cs in (data.get('customSections') or []):
        cs_title = str(cs.get('title') or '').strip()
        cs_items = [BULLET_PREFIX_RE.sub('', str(x)).strip() for x in (cs.get('items') or []) if str(x).strip()]
        if cs_title and cs_items and cs_title.lower() not in [str(k).lower() for k in section_info]:
            _insert_missing_section(f'custom_{cs_title}', cs_title, [('bullet', it) for it in cs_items])

    # 10.6. Optional Portrait Photo Insertion / Replacement / Removal on Imported Word CVs
    photo_url = customization.get('photoDataUrl') or data.get('photoDataUrl') or ''
    remove_photo = bool(customization.get('removePhoto'))
    photo_bytes = None if remove_photo else _decode_photo_to_jpeg(photo_url)
    photo_embedded = _inject_or_replace_photo(doc_root, body, header_entries, photo_bytes, remove_photo, target_lang)

    # 11. Apply styling customization & RTL/LTR direction across entire document
    _apply_style_and_direction(doc_root, styles_root, customization, target_lang, orig_accent)

    # 11.4. Normalize strictly borderless OOXML tables ONLY (all 4 outer sides explicitly none/nil & sz=0):
    # converts val="none" sz="0" -> val="nil" + cell nil borders (without touching intentional visible/cell borders!)
    for tbl in doc_root.findall('.//' + W + 'tbl'):
        tPr = tbl.find(W + 'tblPr')
        tb = tPr.find(W + 'tblBorders') if tPr is not None else None
        if tb is not None:
            side_map = {el.tag.replace(W, ''): el for el in list(tb)}
            outer_sides = ('top', 'left', 'bottom', 'right')
            has_all_outer = all(s in side_map for s in outer_sides)
            all_borderless = has_all_outer and all(
                (el.get(W + 'val') in ('none', 'nil') and (el.get(W + 'sz') in (None, '0')))
                for el in side_map.values()
            )
            if all_borderless:
                for el in side_map.values():
                    el.set(W + 'val', 'nil')
                for tc in tbl.findall('.//' + W + 'tc'):
                    tcPr = tc.find(W + 'tcPr')
                    if tcPr is None:
                        tcPr = ET.SubElement(tc, W + 'tcPr')
                    tcb = tcPr.find(W + 'tcBorders')
                    if tcb is None:
                        tcb = ET.SubElement(tcPr, W + 'tcBorders')
                        for sname in outer_sides:
                            ET.SubElement(tcb, W + sname).set(W + 'val', 'nil')

    # 11.5. Final ECMA-376 OOXML cell guard: every <w:tc> must contain a trailing <w:p> (never empty, never </w:tbl></w:tc>)
    for tc in doc_root.findall('.//' + W + 'tc'):
        kids = [c for c in list(tc) if c.tag != W + 'tcPr']
        if not kids or kids[-1].tag != W + 'p':
            ET.SubElement(tc, W + 'p')

    _register_xml_namespaces(doc_xml_bytes)
    new_doc_bytes = _restore_root_xmlns(doc_xml_bytes, ET.tostring(doc_root, encoding='utf-8', xml_declaration=True))
    _register_xml_namespaces(styles_bytes)
    new_styles_bytes = _restore_root_xmlns(styles_bytes, ET.tostring(styles_root, encoding='utf-8', xml_declaration=True)) if styles_root is not None else None

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    tmp_out = out_path + '.tmp'
    with ZipFile(orig_path, 'r') as zin:
        rels_orig = zin.read('word/_rels/document.xml.rels') if 'word/_rels/document.xml.rels' in zin.namelist() else None
        ct_orig = zin.read('[Content_Types].xml') if '[Content_Types].xml' in zin.namelist() else None
        new_rels_bytes, new_ct_bytes = _ensure_rels_and_content_types(rels_orig, ct_orig, photo_embedded)
        written_media = False
        with ZipFile(tmp_out, 'w', ZIP_DEFLATED) as zout:
            for item in zin.infolist():
                if item.filename == 'word/document.xml':
                    zout.writestr(item, new_doc_bytes)
                elif item.filename == 'word/styles.xml' and new_styles_bytes is not None:
                    zout.writestr(item, new_styles_bytes)
                elif item.filename == 'word/_rels/document.xml.rels' and new_rels_bytes is not None:
                    zout.writestr(item, new_rels_bytes)
                elif item.filename == '[Content_Types].xml' and new_ct_bytes is not None:
                    zout.writestr(item, new_ct_bytes)
                elif item.filename == 'word/media/jisr_imported_photo.jpg':
                    if photo_embedded and photo_bytes:
                        zout.writestr(item, photo_bytes)
                        written_media = True
                else:
                    zout.writestr(item, zin.read(item.filename))
            if photo_embedded and photo_bytes and not written_media:
                zout.writestr('word/media/jisr_imported_photo.jpg', photo_bytes)
    os.replace(tmp_out, out_path)
    return {'success': True, 'outPath': out_path, 'language': target_lang, 'photoEmbedded': photo_embedded}


if __name__ == '__main__':
    if len(sys.argv) < 4:
        print(json.dumps({'success': False, 'error': 'Usage: mutate_resume_docx.py <orig_docx> <out_docx> <payload_json>'}))
        sys.exit(1)
    orig_p, out_p, json_p = sys.argv[1], sys.argv[2], sys.argv[3]
    with open(json_p, encoding='utf-8') as f:
        pl = json.load(f)
    res = mutate_docx(orig_p, out_p, pl)
    print(json.dumps(res, ensure_ascii=False))
