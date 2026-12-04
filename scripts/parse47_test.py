import sys
import os
import json
import re
from collections import Counter
from zipfile import ZipFile
from xml.etree import ElementTree as ET

# Node reads subprocess output as UTF-8. Windows Python may otherwise inherit
# the active console code page (for example cp1252) and fail on Arabic/bullets.
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='strict')

W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
W = '{' + W_NS + '}'

_ORD = {}

def _para_text_lines(paragraph):
    pieces = []
    for node in paragraph.iter():
        if node.tag == W + 't' and node.text:
            pieces.append(node.text)
        elif node.tag == W + 'tab':
            pieces.append(' ')
        elif node.tag == W + 'br':
            pieces.append('\n')
    text = ''.join(pieces).strip()
    return [line.strip() for line in text.splitlines() if line.strip()] if text else []


def _max_font_half_points(node):
    best = 0
    for sz in node.iter(W + 'sz'):
        try:
            best = max(best, int(sz.get(W + 'val') or 0))
        except ValueError:
            pass
    return best


def _walk_ordered(node, out):
    """Document order, except that in a table row with several cells the cell holding the largest type
    (normally the name block of a sidebar layout) is read first, so the header is not buried behind a sidebar."""
    tag = node.tag
    if tag == '{http://schemas.openxmlformats.org/markup-compatibility/2006}Fallback':
        return   # the VML twin of a DrawingML text box repeats the same text: read the Choice once
    if tag == W + 'p':
        # Textbox paragraphs are nested inside the surrounding body paragraph: collect leaf paragraphs only.
        if any(child is not node and child.tag == W + 'p' for child in node.iter()):
            for child in node:
                _walk_ordered(child, out)
            return
        _ctr = _ORD.setdefault('n', {}); _k = id(node)
        _ord = _ORD['ord'].get(_k, -1)
        for _li, _ln in enumerate(_para_text_lines(node)):
            _o = SrcStr(_ln); _o.dsrc = (_ORD.get('part', ''), _ord, _li); out.append(_o)
        return
    if tag == W + 'tr':
        cells = [c for c in node if c.tag == W + 'tc']
        if len(cells) > 1:
            sizes = [_max_font_half_points(c) for c in cells]
            first = sizes.index(max(sizes)) if max(sizes) > 0 else 0
            order = [cells[first]] + [c for k, c in enumerate(cells) if k != first]
            for c in order:
                _walk_ordered(c, out)
            return
    for child in node:
        _walk_ordered(child, out)


def extract_docx_paragraphs(file_path):
    """Read normal paragraphs and Word/VML textboxes without flattening layout."""
    paragraphs = []
    with ZipFile(file_path) as package:
        for part in ('word/document.xml', 'word/header1.xml', 'word/footer1.xml'):
            if part not in package.namelist():
                continue
            try:
                root = ET.fromstring(package.read(part))
            except ET.ParseError:
                continue
            _ORD['part'] = part; _ORD['ord'] = {id(p): i for i, p in enumerate(root.iter(W + 'p'))}
            _walk_ordered(root, paragraphs)
    return paragraphs

def template_from_style(file_path):
    """Suggest a local layout from typography/color only; never use CV text as a rule."""
    ext = os.path.splitext(file_path)[1].lower()
    colors, fonts, fills = Counter(), Counter(), Counter()
    if ext == '.docx':
        try:
            with ZipFile(file_path) as package:
                root = ET.fromstring(package.read('word/document.xml'))
            for node in root.iter(W + 'color'):
                value = node.get(W + 'val')
                if value and value.lower() not in ('auto', '000000'):
                    colors[value.upper()] += 1
            for node in root.iter(W + 'rFonts'):
                value = node.get(W + 'ascii') or node.get(W + 'hAnsi')
                if value:
                    fonts[value.casefold()] += 1
            for node in root.iter():
                if node.tag.endswith('}fill'):
                    value = node.get('color') or node.get('fill')
                    if value:
                        fills[value.replace('#', '').split()[0].upper()] += 1
        except (OSError, KeyError, ET.ParseError, ValueError):
            return None
    elif ext == '.pdf':
        try:
            import fitz
            with fitz.open(file_path) as pdf:
                for page in pdf:
                    for block in page.get_text('dict').get('blocks', []):
                        for line in block.get('lines', []):
                            for span in line.get('spans', []):
                                if span.get('font'):
                                    fonts[span['font'].casefold()] += max(1, len(span.get('text', '').strip()))
                                color = span.get('color')
                                if isinstance(color, int) and color != 0:
                                    colors[f'{color:06X}'] += max(1, len(span.get('text', '').strip()))
        except Exception:
            return None
    else:
        return None

    if colors.get('147D75', 0) + colors.get('147D76', 0) > 0:
        return 'word-teal-professional'
    if colors.get('0070C0', 0) > 0:
        return 'word-resumk-blue'
    if colors.get('1A2A80', 0) > 0:
        return 'word-resumk-navy'
    if fonts.get('tahoma', 0) and ('D9E2F3' in fills or colors.get('707173', 0) > 10):
        return 'word-resumk-arabic'
    if fonts.get('tahoma', 0) and colors.get('595959', 0) > 0:
        return 'word-resumk-classic'
    return None


def style_hints(file_path):
    """Typography/colour/image facts of the original file, used only to pick the
    closest local layout. Never reads CV wording."""
    ext = os.path.splitext(file_path)[1].lower()
    colors, fonts = Counter(), Counter()
    images = 0
    layout = {}
    try:
        if ext == '.docx':
            with ZipFile(file_path) as package:
                root = ET.fromstring(package.read('word/document.xml'))
                images = sum(1 for n in package.namelist() if n.startswith('word/media/'))
            for node in root.iter(W + 'color'):
                v = node.get(W + 'val')
                if v and v.lower() not in ('auto',):
                    colors[v.upper()] += 1
            for node in root.iter(W + 'rFonts'):
                v = node.get(W + 'ascii') or node.get(W + 'hAnsi')
                if v:
                    fonts[v] += 1
        elif ext == '.pdf':
            import fitz
            with fitz.open(file_path) as pdf:
                try:
                    _pg = pdf[0]; _W = _pg.rect.width; _L = []; _ph = False
                    for _b in _pg.get_text('dict').get('blocks', []):
                        for _ln in _b.get('lines', []):
                            _t = ''.join(x['text'] for x in _ln['spans']).strip()
                            if len(_t) >= 3: _L.append((_ln['bbox'][0], _ln['bbox'][2], len(_t)))
                    _tot = sum(z[2] for z in _L) or 1
                    _right = [z for z in _L if z[0] > 0.52 * _W]; _left = [z for z in _L if z[1] < 0.62 * _W and z[0] < 0.3 * _W]
                    _rw = sum(z[2] for z in _right) / _tot; _lw = sum(z[2] for z in _left) / _tot
                    for _im in _pg.get_image_info():
                        _bw = _im['bbox'][2] - _im['bbox'][0]; _bh = _im['bbox'][3] - _im['bbox'][1]
                        if _bw >= 40 and _bh >= 40 and 0.7 <= _bw / _bh <= 1.4: _ph = True
                    layout = {'columns': 2 if (_rw >= 0.2 and _lw >= 0.3) else 1, 'rightShare': round(_rw, 2), 'photo': _ph}
                except Exception:
                    layout = {}
                for page in pdf:
                    images += len(page.get_images(full=True))
                    for block in page.get_text('dict').get('blocks', []):
                        for line in block.get('lines', []):
                            for span in line.get('spans', []):
                                n = max(1, len(span.get('text', '').strip()))
                                if span.get('font'):
                                    fonts[span['font']] += n
                                c = span.get('color')
                                if isinstance(c, int):
                                    colors[f'{c:06X}'] += n
    except Exception:
        return None
    accent = None
    best = 0
    for hexv, weight in colors.items():
        if not re.fullmatch(r'[0-9A-F]{6}', hexv):
            continue
        r, g, b = int(hexv[0:2], 16), int(hexv[2:4], 16), int(hexv[4:6], 16)
        mx, mn = max(r, g, b), min(r, g, b)
        sat = (mx - mn) / mx if mx else 0
        if sat >= 0.25 and mx >= 40 and weight > best:
            accent, best = hexv, weight
    serif_re = re.compile(r'times|georgia|garamond|cambria|palatino|serif|book|minion|naskh|amiri|traditional', re.I)
    sans_re = re.compile(r'sans|arial|helvet|calibri|tahoma|verdana|segoe|cairo|roboto|open|lato|noto sans', re.I)
    serif_w = sum(w for f, w in fonts.items() if serif_re.search(f) and not re.search(r'sans', f, re.I))
    sans_w = sum(w for f, w in fonts.items() if sans_re.search(f))
    return {
        'accent': accent,
        'fonts': [f for f, _ in fonts.most_common(3)],
        'serif': bool(serif_w > sans_w),
        'images': images,
        'layout': layout
    }


_AR_CHAR = re.compile(r'[\u0600-\u06FF]')
_ALEF_VARIANTS = set('\u0627\u0623\u0625\u0622\u0671')

def _skia_fix_arabic_run(chars):
    """Order Arabic glyphs logically: descending x; zero-width chars are
    ligature-final letters Chrome pins at the ligature's right edge; they
    logically follow the mate glyph that shares that edge."""
    keyed = []
    for i, (x0, x1, c) in enumerate(chars):
        if x1 - x0 < 0.01:
            mate = None
            if c in '\u0627\u0623\u0625\u0622':
                # lam-alef ligature: the alef is stored right after its lam glyph
                j = i - 1
                while j >= 0 and chars[j][1] - chars[j][0] < 0.01:
                    j -= 1
                if j >= 0 and chars[j][2] == '\u0644':
                    mate = j
            if mate is None:
                mate = next((j for j, (a0, a1, _c) in enumerate(chars)
                             if j != i and abs(a1 - x0) < 0.01 and a1 - a0 >= 0.01), None)
            if mate is not None and mate > i and c in '\u0627\u0623\u0625\u0622' and chars[mate][2] == '\u0644':
                key = chars[mate][0] - 0.1   # lam-alef ligature printed alef-first: the alef still logically follows its lam
            elif mate is not None and mate > i:
                key = chars[mate][0] + 0.1   # zero-width letter stored BEFORE its carrier glyph is the ligature head (e.g. shin before ra): it precedes the carrier
            else:
                key = chars[mate][0] - 0.1 if mate is not None else x0
        else:
            key = x0
        keyed.append((key, -i if (x1 - x0 < 0.01 and not (mate is not None and mate > i)) else i, c))
    # zero-width members of one ligature cluster are stored in visual (reversed) order: restore logical order
    keyed.sort(key=lambda t: (-t[0], t[1]))
    return ''.join(c for _, _, c in keyed)

def _skia_fix_neutral(text):
    """Digit-bearing neutral runs (percents, amounts) are painted in visual
    order inside RTL spans; reverse at token level. Pure Latin stays as-is."""
    if not re.search(r'\d', text):
        return text
    return ''.join(reversed(re.findall(r'\d+(?:[.,/:\\-]\d+)*|[A-Za-z]+|[^\dA-Za-z]', text)))


_AR_LETTER = __import__('re').compile(r'[\u0621-\u063A\u0641-\u064A\u0671-\u06D3]')
_SKIA_HEADER_FOOTER = __import__('re').compile(
    r'^(\d{1,2}/\d{1,2}/\d{2,4},.*|file://.*|\d+/\d+)$')

def _skia_line_postfix(text):
    """Repair neutral-punctuation placements that visual-order reconstruction
    gets wrong: percent sign belongs after its number in logical order, a
    punctuation mark stranded inside a Latin token span before the letters
    belongs after it, and an Arabic comma mirrored to the wrong side of a
    following Arabic word belongs attached to the preceding word."""
    import re as _re
    text = _re.sub(r'%(\d[\d.,]*)', r'\1%', text)
    text = _re.sub(r'(?<![\w.])([.!؟?,:])([A-Za-z][\w.\-]*)', r'\2\1', text)
    text = _re.sub(r' ،\s*(?=[\u0621-\u064A])', '، ', text)
    text = _re.sub(r'\(([^()\n]*[\u0621-\u064A])\s*([A-Za-z][\w.\-]*) \)', r'(\1) \2', text)   # closing parenthesis stranded after the Latin token that follows an Arabic word
    return text


_HEAD_KW = __import__('re').compile(r'(ملخص|نبذة|الملف الشخصي|تعليم|تعلم|المؤهل|خبر|تدريب|عمل|مشار|مهار|كفاء|شهاد|دورات|لغات|تواصل|اهتمام|هوايات|جوائز|إنجاز|انجاز|تطوع|مراجع|summary|profile|objective|about|education|experience|employment|projects|skills?|certificat|courses|languages|contact|awards|achievements|interests|volunteer|references)', __import__('re').I)

_ORG_TAIL_WORDS = {'engineering','consulting','group','company','solutions','systems','services','technologies','industries','trading','construction','design','studio','labs','ltd','inc','llc','software','associates','partners','contracting'}


_ORPHAN_DATE_RE = re.compile(r'^\s*(?:(?:\d{1,2}/)?20\d{2})\s*[-\u2013\u2014]\s*(?:(?:\d{1,2}/)?20\d{2}|Present|present|Current|current|الآن|حتى الآن|حاليا|حالياً)\s*$')
def _reattach_orphan_dates(paras):
    """Right-aligned date islands can be emitted at the END of the text stream. Put such a date-only line back right after the nearest preceding source line (same page, by the extractor's own line index), but only when it is out of source order. Bounded: date-only lines with a source index, placed after a line that has one."""
    try:
        items = list(paras)
        moved = []
        for idx, t in enumerate(items):
            sr = getattr(t, 'src', None)
            if not sr or not _ORPHAN_DATE_RE.match(str(t)): continue
            prev = [getattr(u, 'src', None) for u in items[:idx] if getattr(u, 'src', None) and u.src[0] == sr[0]]
            if prev and max(x[1] for x in prev) > sr[1]:
                moved.append(idx)
        if not moved: return paras
        mv = [items[k] for k in moved]
        keep = [t for k, t in enumerate(items) if k not in moved]
        for t in mv:
            sr = t.src
            cands = [(jj, u.src[1]) for jj, u in enumerate(keep) if getattr(u, 'src', None) and u.src[0] == sr[0] and u.src[1] < sr[1]]
            if not cands:
                keep.append(t); continue
            jj = max(cands, key=lambda c: c[1])[0]
            keep.insert(jj + 1, t)
        return keep
    except Exception:
        return paras

def _relocate_tail_headings(out):
    """Some print layouts paint the section headings AFTER all body text, so they arrive as a block at the end of the stream and every section looks empty. When the stream ends in a run of >=3 short heading-like lines, put each one back in front of the first body line of its own column that lies at or below it."""
    try:
        def is_head(t):
            t = str(t).strip()
            return 0 < len(t.split()) <= 5 and len(t) <= 45 and bool(_HEAD_KW.search(t)) and not re.search(r'[0-9@:|\u2022]', t)
        n = len(out); e = n
        while e > 0 and n - e < 12 and not is_head(out[e - 1][0]):
            e -= 1          # trailing non-heading lines (a header band painted last) stay at the very end
        k = e
        while k > 0 and is_head(out[k - 1][0]) and hasattr(out[k - 1][0], 'bbox'):
            k -= 1
        if e - k < 3 or k < 3:
            return out
        body = list(out[:k]); heads = list(out[k:e]); trail = list(out[e:])
        res = list(body)
        for h in sorted(heads, key=lambda p: p[0].bbox[1], reverse=True):
            hb = h[0].bbox
            best = None
            for i, (t, _z) in enumerate(res):
                b = getattr(t, 'bbox', None)
                if not b or any(t is hh[0] for hh in heads):
                    continue
                ov = min(b[2], hb[2]) - max(b[0], hb[0])
                if ov < 0.3 * min(b[2] - b[0], hb[2] - hb[0]):
                    continue
                if b[1] >= hb[1] - 2 and (best is None or b[1] < res[best][0].bbox[1] - 0.5):
                    best = i
            if best is None:
                res.append(h)
            else:
                res.insert(best, h)
        return res + trail
    except Exception:
        return out

def reconstruct_skia_rtl_lines(page, with_sizes=False):
    """Rebuild logical-order lines from a Chrome (Skia) print-to-PDF page.
    Returns [(text, dominant_pt_size)] when with_sizes, else [text]."""
    import unicodedata
    out = []
    rd = page.get_text('rawdict')
    _k = -1
    for block in rd['blocks']:
        for line in block.get('lines', []):
            if any(ch['c'].strip() for sp in line['spans'] for ch in sp.get('chars', [])):
                _k += 1
            segs = []
            stream_i = [0]
            def push(minx, maxx, text, size, is_ws):
                segs.append((minx, maxx, text, size, is_ws, stream_i[0]))
                stream_i[0] += 1
            for span in line['spans']:
                size = span.get('size', 0)
                chars = [(ch['bbox'][0], ch['bbox'][2], unicodedata.normalize('NFKC', ch['c']))
                         for ch in span.get('chars', [])]
                if not chars:
                    continue
                if not any(_AR_CHAR.match(c) for _, _, c in chars):
                    raw = ''.join(c for _, _, c in chars)
                    if not raw.strip():
                        xs = [b[0] for b in chars] + [b[1] for b in chars]
                        push(min(xs), max(xs), ' ', size, True)
                        continue
                    # preserve edge whitespace as separators (Latin tokens often
                    # carry their surrounding spaces inside the same span)
                    lead = len(raw) - len(raw.lstrip())
                    trail = len(raw) - len(raw.rstrip())
                    core = raw.strip()
                    ci = 0
                    if lead:
                        xs = [b[0] for b in chars[:lead]] + [b[1] for b in chars[:lead]]
                        push(min(xs), max(xs), ' ', size, True)
                    body = chars[lead:len(chars) - trail if trail else len(chars)]
                    xs = [b[0] for b in body] + [b[1] for b in body]
                    push(min(xs), max(xs), core, size, False)
                    if trail:
                        xs = [b[0] for b in chars[len(chars) - trail:]] + [b[1] for b in chars[len(chars) - trail:]]
                        push(min(xs), max(xs), ' ', size, True)
                    continue
                cur, cur_ar = [], None
                def flush(cur, cur_ar, size):
                    raw = ''.join(c for _, _, c in cur)
                    if cur_ar:
                        t = _skia_fix_arabic_run(cur)
                        if t.strip():
                            xs = [b[0] for b in cur] + [b[1] for b in cur]
                            push(min(xs), max(xs), t, size, False)
                        return
                    # split neutral run at whitespace so real word gaps survive
                    grp, grp_ws = [], None
                    def emit(grp, grp_ws):
                        if not grp:
                            return
                        xs = [b[0] for b in grp] + [b[1] for b in grp]
                        if grp_ws:
                            push(min(xs), max(xs), ' ', size, True)
                        else:
                            push(min(xs), max(xs),
                                 _skia_fix_neutral(''.join(c for _, _, c in grp)), size, False)
                    for ch in cur:
                        ws = ch[2].isspace()
                        if grp_ws is None or ws == grp_ws:
                            grp.append(ch); grp_ws = ws
                        else:
                            emit(grp, grp_ws); grp, grp_ws = [ch], ws
                    emit(grp, grp_ws)
                for ch in chars:
                    a = bool(_AR_CHAR.match(ch[2]))
                    if cur_ar is None or a == cur_ar:
                        cur.append(ch)
                        cur_ar = a
                    else:
                        flush(cur, cur_ar, size)
                        cur, cur_ar = [ch], a
                if cur:
                    flush(cur, cur_ar, size)
            latin = __import__('re').compile(r'[A-Za-z]')
            island_id = [None] * len(segs)
            by_stream = sorted(range(len(segs)), key=lambda i: segs[i][5])
            run = []
            def close_run(run):
                words = [i for i in run if not segs[i][4] and latin.search(segs[i][2])]
                if len(words) < 2:
                    return
                first_w, last_w = run.index(words[0]), run.index(words[-1])
                members = run[first_w:last_w + 1]
                gid = min(members)
                for i in members:
                    island_id[i] = gid
            for i in by_stream:
                if not segs[i][4] and _AR_LETTER.search(segs[i][2]):
                    close_run(run)
                    run = []
                else:
                    run.append(i)
            close_run(run)
            island_max = {}
            for i, gid in enumerate(island_id):
                if gid is not None:
                    island_max[gid] = max(island_max.get(gid, 0), segs[i][1])
            def sort_key(idx):
                seg = segs[idx]
                gid = island_id[idx]
                if gid is not None:
                    return (-island_max[gid], 0, seg[0])
                return (-seg[1], 1, 0)
            if not any(_AR_LETTER.search(sg[2]) for sg in segs):
                order = sorted(range(len(segs)), key=lambda i: segs[i][0])   # no Arabic letter on the line: plain left-to-right
            else:
                order = sorted(range(len(segs)), key=sort_key)
            parts = []
            prev = None
            for idx in order:
                seg = segs[idx]
                if seg[4]:
                    prev = seg
                    continue
                if prev is not None and parts:
                    if prev[4]:
                        parts.append(' ')
                    else:
                        gap = prev[0] - seg[1]
                        if gap > max(0.35 * max(seg[3], prev[3]), 2.0):
                            parts.append(' ')
                parts.append(seg[2])
                prev = seg
            line_txt = ''.join(parts).strip()
            line_txt = _skia_line_postfix(line_txt)
            if line_txt and not _SKIA_HEADER_FOOTER.match(line_txt):
                sizes = [round(sp.get('size', 0), 1) for sp in line['spans']]
                dominant = max(set(sizes), key=sizes.count) if sizes else 0
                _o = _src(line_txt, page.number, _k); _o.bbox = tuple(line.get('bbox', (0, 0, 0, 0)))
                out.append((_o, dominant))
    out = _relocate_tail_headings(out)
    return out if with_sizes else [t for t, _ in out]

PDF_IMPORT_WARNINGS = []
class SrcStr(str):
    """A paragraph that carries the extractor's own source coordinates (page, line index as enumerated by fitz dict). Any derived/merged string is a plain str and has no source."""
    src = None
    dsrc = None
    dsrcs = ()

def _split_nl_paras(paras):
    out = []
    for p0 in paras:
        t = str(p0)
        if '\n' in t:
            sr = getattr(p0, 'src', None)
            for part in t.split('\n'):
                if part.strip():
                    out.append(_src(part, *sr) if sr else part)
        else:
            out.append(p0)
    return out

def _dlist(x):
    r = [tuple(t) for t in (getattr(x, 'dsrcs', ()) or ())]
    d = getattr(x, 'dsrc', None)
    if d and tuple(d) not in r: r.append(tuple(d))
    return r

def _ms(new, *olds):
    acc = []
    for x in olds:
        for t in _dlist(x):
            if t not in acc: acc.append(t)
    if not acc: return new
    o = SrcStr(new); o.dsrcs = tuple(acc); return o

def _msf(new, fmap, *olds):
    """parse30: like _ms, and also records, per field, the extractor source line that field's text was read from (plain extractor lines carry only .src). A folded entry header keeps role/company/city/date bound to their own lines."""
    o = _ms(new, *olds)
    fs = {}
    for f, x in fmap.items():
        sr = getattr(x, 'src', None)
        if sr: fs[f] = tuple(sr)
    if not fs: return o
    if not isinstance(o, SrcStr): o = SrcStr(str(o))
    o.fsrc = fs
    return o

def _keep_src(old, new):
    s = getattr(old, 'src', None)
    d = _dlist(old)
    if not s and not d: return new
    o = _src(new, *s) if s else SrcStr(new)
    if d: o.dsrcs = tuple(d)
    return o

def _src(text, page_no, k):
    o = SrcStr(text); o.src = (page_no, k); return o
def _join_wrapped_header_name(first_page_lines, warnings):
    """Some templates wrap a long name across two visual lines at the document
    top. Join only when BOTH lines share the page's dominant header font size
    (the title line is smaller), both are short pure-Arabic word sequences,
    and flag the join for review instead of silently truncating the family
    name into the job-title field."""
    if len(first_page_lines) < 2:
        return [t for t, _ in first_page_lines]
    (first, s1), (second, s2) = first_page_lines[0], first_page_lines[1]
    max_size = max(sz for _, sz in first_page_lines)
    def pure_ar(line):
        words = line.split()
        return (1 <= len(words) <= 3 and not re.search(r'[0-9@/\\.:%-]', line)
                and all(re.fullmatch(r'[\u0600-\u06FF]+', w) for w in words))
    def pure_lat(line):
        words = line.split()
        return (1 <= len(words) <= 3 and all(re.fullmatch(r"[A-Za-z][A-Za-z'.\u2019-]*", w) for w in words))
    if (abs(s1 - s2) <= 0.5 and s1 >= max_size - 0.5
            and ((pure_ar(first) and pure_ar(second)) or (pure_lat(first) and pure_lat(second)))
            and len(first.split()) + len(second.split()) <= 6):
        warnings.append('name-joined-from-wrapped-lines-review')
        out = [first + ' ' + second] + [t for t, _ in first_page_lines[2:]]
        rest = list(first_page_lines[2:])
    else:
        out = [t for t, _ in first_page_lines]
        rest = list(first_page_lines[1:]) if False else None
    # a job title that wraps onto a second line of the same size ("... &" / "... and") is one title (Latin only)
    try:
        off = 1 if len(out) != len(first_page_lines) else 0
        i = 1 if off else 1
        j = 1 if off else 1
        if off:
            seq = [(t, z) for t, z in first_page_lines[2:]]
            if len(seq) >= 2 and abs(seq[0][1] - seq[1][1]) <= 0.5 and re.search(r'(&|\band|,)\s*$', seq[0][0].strip(), re.I) and not re.search(r'[0-9@]', seq[0][0] + seq[1][0]) and len((seq[0][0] + ' ' + seq[1][0]).split()) <= 8:
                out = [out[0], seq[0][0].strip() + ' ' + seq[1][0].strip()] + [t for t, _ in seq[2:]]
                warnings.append('title-joined-from-wrapped-lines-review')
        else:
            seq = [(t, z) for t, z in first_page_lines[1:]]
            if len(seq) >= 2 and abs(seq[0][1] - seq[1][1]) <= 0.5 and re.search(r'(&|\band|,)\s*$', seq[0][0].strip(), re.I) and not re.search(r'[0-9@]', seq[0][0] + seq[1][0]) and len((seq[0][0] + ' ' + seq[1][0]).split()) <= 8 and seq[0][1] < max_size - 0.5:
                out = [out[0], seq[0][0].strip() + ' ' + seq[1][0].strip()] + [t for t, _ in seq[2:]]
                warnings.append('title-joined-from-wrapped-lines-review')
    except Exception:
        pass
    return out




_STRAY = set('.-_/')
_AR_RE = re.compile(r'[\u0600-\u06FF]')

def _fix_lam_alef(line):
    # some PDF producers store the lam-alef ligature as alef+lam in the text layer
    return re.sub(r'(?<![\u0600-\u06FF])\u0627([\u0627\u0625\u0623\u0622])\u0644', '\u0627\u0644\\1', line)

def _strip_unbalanced(t):
    """parse36: strip separators and only the parentheses that have no partner inside the text ('(APL)' and 'Engineer (Remote)' keep theirs; a stray '(' or ')' at an edge is still removed)"""
    t = t.strip(' \u2014\u2013|')
    t0 = None
    while t0 != t:
        t0 = t
        if t.startswith('(') and t.count('(') > t.count(')'): t = t[1:].strip(' \u2014\u2013|')
        if t.endswith(')') and t.count(')') > t.count('('): t = t[:-1].strip(' \u2014\u2013|')
        if t.startswith('(') and t.endswith(')') and t.count('(') == 1 and t.count(')') == 1: t = t[1:-1].strip(' \u2014\u2013|')
    return t


def _plain_pdf_line_fix(text):
    """Plain-path PDF text repairs that never guess: private-use bullet glyphs (U+F0B7 etc.) are list markers, not content; a space the producer dropped at an Arabic/Latin boundary is restored."""
    t = re.sub(r'[\uf000-\uf8ff]', ' ', text)
    t = re.sub(r'(\d)\s+%', r'\1%', t)
    t = re.sub(r'([\u0621-\u064A]+)(?=[A-Za-z])', lambda m: m.group(1) if m.group(1) == '\u0648' else m.group(1) + ' ', t)
    t = re.sub(r'(?<=[A-Za-z0-9])(?=[\u0621-\u064A])', ' ', t)
    t = re.sub(r'[ \t]{2,}', ' ', t).strip()
    # a skills label split around its Latin value by right-to-left ordering ("التقنية Java :المهارات") is read back as "المهارات التقنية: Java"
    m = re.match(r'^(التقنية|الشخصية|الفنية)\s+(.+?)\s*:\s*(المهارات)$', t)
    if m:
        t = m.group(3) + ' ' + m.group(1) + ': ' + m.group(2)
    else:
        # a table row can put a contact cell and the skills cell on one printed line: the skills cell is its own line
        m2 = re.match(r'^(.*?\d[\d\s]*)\s+(التقنية|الشخصية|الفنية)\s+(.+?)\s*:\s*(المهارات)$', t)
        if m2:
            t = m2.group(1).strip() + '\n' + m2.group(4) + ' ' + m2.group(2) + ': ' + m2.group(3)
    return t

def _raw_line_text(rawline):
    """Line text from glyph boxes: a zero-width alef stored before its lam is one lam-alef ligature, restored to lam+alef by geometry (not by spelling)."""
    out = []
    for sp in rawline.get('spans', []):
        cs = sp.get('chars', [])
        i = 0
        while i < len(cs):
            c = cs[i]['c']; b = cs[i]['bbox']
            if c in '\u0627\u0623\u0625\u0622' and (b[2] - b[0]) < 0.5 and i + 1 < len(cs) and cs[i + 1]['c'] == '\u0644':
                out.append('\u0644'); out.append(c); i += 2; continue
            out.append(c); i += 1
    return ''.join(out)

def _fix_word_ligatures(page, words):
    """A zero-width alef stored before its lam is one lam-alef ligature (geometry, not spelling). Restore lam+alef inside word boxes whose glyph sequence matches the word text one to one."""
    chars = []
    for b in page.get_text('rawdict').get('blocks', []):
        for ln in b.get('lines', []):
            for sp in ln.get('spans', []):
                for c in sp.get('chars', []):
                    chars.append((c['c'], c['bbox']))
    zw = [i for i, (c, b) in enumerate(chars) if c in '\u0627\u0623\u0625\u0622' and (b[2] - b[0]) < 0.5 and i + 1 < len(chars) and chars[i + 1][0] == '\u0644']
    if not zw:
        return words
    out = []
    for w in words:
        t = str(w[4])
        if any(ch in t for ch in '\u0627\u0623\u0625\u0622') and '\u0644' in t:
            inside = [i for i, (c, b) in enumerate(chars) if b[0] >= w[0] - 0.6 and b[2] <= w[2] + 0.6 and b[1] >= w[1] - 1 and b[3] <= w[3] + 1]
            if len(inside) == len(t) and ''.join(chars[i][0] for i in inside) == t:
                lst = list(t)
                for k, i in enumerate(inside[:-1]):
                    if i in zw and inside[k + 1] == i + 1:
                        lst[k], lst[k + 1] = lst[k + 1], lst[k]
                t = ''.join(lst)
        out.append((w[0], w[1], w[2], w[3], t) + tuple(w[5:]))
    return out

def rebuild_pdf_page_lines(page):
    """Rebuild logical lines from word boxes for PDFs whose text layer detaches
    punctuation (dots/hyphens in emails and URLs) into separate boxes.
    Returns None when the page shows no such symptom (caller keeps old path)."""
    words = [w for w in page.get_text('words') if str(w[4]).strip()]
    if not any(w[4] in _STRAY for w in words):
        return None
    try:
        words = _fix_word_ligatures(page, words)
    except Exception:
        pass
    lk = {}; _k = -1
    for bi, b in enumerate(page.get_text('dict').get('blocks', [])):
        for lj, ln in enumerate(b.get('lines', [])):
            if any(x.get('text', '').strip() for x in ln.get('spans', [])):
                _k += 1; lk[(bi, lj)] = _k
    # split page into columns at vertical bands with no text (sidebar vs main), below the header block
    def gaps(ws):
        iv = sorted((w[0], w[2]) for w in ws)
        out, reach = [], iv[0][1]
        for x0, x1 in iv[1:]:
            if x0 - reach >= 12:
                out.append((reach + x0) / 2)
            reach = max(reach, x1)
        return out
    ar_page = sum(1 for w in words if _AR_RE.search(w[4])) > len(words) / 2
    bounds, cutoff = [], None
    for cy0 in sorted({round(w[1]) for w in words}):
        below = [w for w in words if w[1] >= cy0 - 1]
        if len(below) < 12: break
        g = gaps(below)
        if g:
            bounds, cutoff = g, cy0 - 1
            break
    def colof(w):
        if cutoff is not None and w[1] < cutoff:
            return -1
        c = (w[0] + w[2]) / 2
        return sum(1 for x in bounds if c > x)
    colwords = {}
    for w in words:
        colwords.setdefault(colof(w), []).append(w)
    order = [-1] if -1 in colwords else []
    order += sorted([c for c in colwords if c >= 0], reverse=ar_page)
    result = []
    for ci in order:
        result.extend(_rebuild_col(colwords[ci], lk, page.number))
    return [t for t in result if t]

def _join_wrap(base, tok):
    base = base.rstrip()
    m = re.search(r'\s+(:\s*[\u0600-\u06ff][\u0600-\u06ff ]*)$', base)
    if m:  # RTL visual order: label sits at the end, value text before it
        return base[:m.start()] + ' ' + tok + ' ' + m.group(1)
    return base + ' ' + tok


def _rebuild_col(words, lk=None, page_no=None):
    words = list(words)
    words.sort(key=lambda w: ((w[1] + w[3]) / 2, w[0]))
    rows, cur, cy = [], [], None
    for w in words:
        yc = (w[1] + w[3]) / 2
        if cy is None or abs(yc - cy) <= 3.5:
            cur.append(w); cy = yc if cy is None else (cy + yc) / 2
        else:
            rows.append(cur); cur = [w]; cy = yc
    if cur: rows.append(cur)
    cells = []
    for row in rows:
        row.sort(key=lambda w: w[0])
        segs, seg = [], [row[0]]
        for w in row[1:]:
            if w[0] - seg[-1][2] > 22:
                segs.append(seg); seg = [w]
            else:
                seg.append(w)
        segs.append(seg)
        for sg in segs:
            toks = [w[4] for w in sg if not re.fullmatch(r'[\u25CB\u25CF\u25EF]+', w[4])]
            if not toks: continue
            ar = sum(1 for t in toks if _AR_RE.search(t))
            ordered = list(zip(sg, [w[4] for w in sg]))
            ordered = [(w, t) for w, t in ordered if t in toks]
            if ar > len(toks) / 2:
                ordered.sort(key=lambda p: -p[0][0])
                # a run of Latin words inside a right-to-left line reads left to right: restore its own order
                _lt = lambda p: bool(re.search(r'[A-Za-z0-9]', p[1])) and not _AR_RE.search(p[1])
                _res, _i = [], 0
                while _i < len(ordered):
                    if _lt(ordered[_i]):
                        _j = _i
                        while _j < len(ordered) and _lt(ordered[_j]): _j += 1
                        _res.extend(sorted(ordered[_i:_j], key=lambda p: p[0][0])); _i = _j
                    else:
                        _res.append(ordered[_i]); _i += 1
                ordered = _res
            out = ''
            prev_stray = False
            prev_w = None; prev_t = ''; prev_gap = 0.0
            for w, t in ordered:
                is_stray = t in _STRAY
                gap = (w[0] - prev_w[2]) if prev_w is not None else 0.0
                # a lone hyphen printed with real spaces on both sides is a separator ("Role - Company"), not part of a word or address
                sep = ar == 0 and prev_w is not None and ((is_stray and t == '-' and gap >= 1.2) or (prev_stray and prev_t == '-' and gap >= 1.2 and prev_gap >= 1.2))
                if not out: out = t
                elif (is_stray or prev_stray) and not sep: out += t
                else: out += ' ' + t
                prev_stray = is_stray; prev_w = w; prev_t = t; prev_gap = gap
            _BG = re.compile(r'^[\u2022\u25CF\u25CB\u25E6\u25AA\u25A0\u00b7*\-\u2013]+$')
            _ids = {(w[5], w[6]) for w in sg if not _BG.match(w[4])}   # a bullet glyph is its own source line; the entry's source is the text line next to it
            _o = out.strip()
            if lk is not None and len(_ids) == 1 and next(iter(_ids)) in lk:
                _o = _src(_o, page_no, lk[next(iter(_ids))])
            cells.append((((sg[0][1] + sg[0][3]) / 2), max(w[2] for w in sg), _o, min(w[0] for w in sg)))
    # a wrapped continuation of a skills cell (short fragment directly under it, same left edge) belongs to that cell, not to the row's other cells
    _SKL = re.compile(r'^(?:Technical Skills|Skills|Tools|Soft Skills|Languages|\u0627\u0644\u0645\u0647\u0627\u0631\u0627\u062a[^:]{0,20}|\u0627\u0644\u0644\u063a\u0627\u062a)\s*:|:\s*(?:\u0627\u0644\u0645\u0647\u0627\u0631\u0627\u062a[^:]{0,20}|\u0627\u0644\u0644\u063a\u0627\u062a)', re.I)
    _HEAD = re.compile(r'^(?:Summary|Education|Experience|Projects?|Skills|Certifications?|Achievements?|Languages|Contact|Profile|Objective|\u0627\u0644\u0645\u0644\u062e\u0635[^:]{0,20}|\u0627\u0644\u062a\u0639\u0644\u064a\u0645[^:]{0,20}|\u0627\u0644\u062e\u0628\u0631\u0627\u062a?[^:]{0,20}|\u0627\u0644\u0645\u0647\u0627\u0631\u0627\u062a|\u0627\u0644\u0645\u0634\u0627\u0631\u064a\u0639|\u0627\u0644\u0634\u0647\u0627\u062f\u0627\u062a[^:]{0,20})$', re.I)
    cells.sort(key=lambda c: c[0])
    _merged = []
    for c in cells:
        _txt = str(c[2]).strip()
        _tgt = None
        if _txt and ':' not in _txt and len(_txt.split()) <= 3 and not _HEAD.match(_txt):
            for _m in reversed(_merged):
                if 0 < c[0] - _m[0] <= 15 and (abs(c[3] - _m[3]) <= 3 or abs(c[1] - _m[1]) <= 3 or (len(_txt.split()) == 1 and _m[3] - 3 <= c[3] and c[1] <= _m[1] + 3)) and _SKL.search(str(_m[2]).strip()):
                    _tgt = _m; break
        if _tgt is not None:
            _i = _merged.index(_tgt)
            _merged[_i] = (_tgt[0], max(_tgt[1], c[1]), _join_wrap(str(_tgt[2]), _txt), _tgt[3])
        else:
            _merged.append(c)
    cells = _merged
    cells.sort(key=lambda c: (round(c[0] / 3.5), -c[1]))
    return [c[2] for c in cells if c[2]]

def extract_text_from_file(file_path):
    ext = os.path.splitext(file_path)[1].lower()
    paragraphs = []
    PDF_IMPORT_WARNINGS.clear()
    
    if ext == '.docx':
        paragraphs = extract_docx_paragraphs(file_path)
        paragraphs = _relocate_docx_experience(paragraphs)
        try:
            import canon as _canon
            if _canon.needs_canon(paragraphs):
                paragraphs = _canon.canonicalize(paragraphs, _looks_like_person_name)
        except Exception:
            pass
                        
    elif ext == '.pdf':
        try:
            import warnings
            warnings.filterwarnings('ignore')
            try:
                import pymupdf as fitz
            except ImportError:
                import fitz
            doc = fitz.open(file_path)
            producer = (doc.metadata or {}).get('producer') or ''
            if 'Skia' in producer:
                # Chrome/Edge print-to-PDF stores Arabic glyphs in visual order
                # with per-ligature ToUnicode quirks; plain extraction scrambles
                # words. Rebuild logical text from glyph geometry instead.
                page0 = reconstruct_skia_rtl_lines(doc[0], with_sizes=True)
                PDF_IMPORT_WARNINGS.append('chrome-pdf-text-reconstructed')
                # page layouts that draw the header band last (photo banner/arch) emit the name block at the END of the stream: move that trailing block to the front so name/title/contacts are read first
                try:
                    _sz = [z for _, z in page0]
                    if len(_sz) > 6:
                        _mx = max(_sz); _i = next(i for i, z in enumerate(_sz) if z >= _mx - 0.05)
                        if _i > 3 and len(page0) - _i <= 12:
                            page0 = page0[_i:] + page0[:_i]
                            PDF_IMPORT_WARNINGS.append('header-block-moved-first')
                except Exception:
                    pass
                # two-column layouts print the name block in the middle of the stream (after the sidebar): when the largest-type line is a plain person name and is not already first, read it (plus an immediately following short title line in a larger-than-body size) before everything else. Never fires when the block above already moved the header.
                try:
                    if 'header-block-moved-first' not in PDF_IMPORT_WARNINGS and len(page0) > 6:
                        _sz2 = [z for _, z in page0]; _mx2 = max(_sz2); _i2 = next(i for i, z in enumerate(_sz2) if z >= _mx2 - 0.05)
                        _med = sorted(_sz2)[len(_sz2) // 2]
                        if _i2 > 3 and _looks_like_person_name(page0[_i2][0]):
                            _blk = [page0[_i2]]
                            if _i2 + 1 < len(page0):
                                _t, _tz = page0[_i2 + 1]
                                if _tz > _med + 0.4 and len(_t) <= 60 and not re.search(r'[\d@]', _t) and _tz < _mx2:
                                    _blk.append(page0[_i2 + 1])
                            page0 = _blk + page0[:_i2] + page0[_i2 + len(_blk):]
                            PDF_IMPORT_WARNINGS.append('name-block-moved-first')
                except Exception:
                    pass
                paragraphs = _join_wrapped_header_name(page0, PDF_IMPORT_WARNINGS)
                for page in doc[1:]:
                    paragraphs.extend(reconstruct_skia_rtl_lines(page))
            else:
                for page in doc:
                    rebuilt = None
                    try:
                        rebuilt = rebuild_pdf_page_lines(page)
                    except Exception:
                        rebuilt = None
                    if rebuilt and page.number == 0:
                        # two-column layouts: the name block sits mid-stream after the sidebar. When the largest-type line of page 1 is a plain person name and is not among the first lines read, read it (and a directly following short larger-than-body title line) first. Never changes identity: it only reorders lines that already exist.
                        try:
                            _spans = []
                            for _b in page.get_text('dict').get('blocks', []):
                                for _ln in _b.get('lines', []):
                                    _sp = [x for x in _ln.get('spans', []) if x.get('text', '').strip()]
                                    if _sp:
                                        _spans.append((''.join(x['text'] for x in _ln['spans']).strip(), max(x.get('size', 0) for x in _sp)))
                            if len(_spans) > 6:
                                _mx3 = max(z for _, z in _spans); _med3 = sorted(z for _, z in _spans)[len(_spans) // 2]
                                _ni = next(i for i, (_, z) in enumerate(_spans) if z >= _mx3 - 0.05)
                                _nm = _spans[_ni][0]
                                _ri = next((i for i, l in enumerate(rebuilt) if l.strip() == _nm), None)
                                if _ri is not None and _ri > 3 and _looks_like_person_name(_nm):
                                    _blk3 = [rebuilt[_ri]]
                                    if _ni + 1 < len(_spans) and _ri + 1 < len(rebuilt):
                                        _tt, _tz = _spans[_ni + 1]
                                        if _tz > _med3 + 0.4 and _tz < _mx3 and len(_tt) <= 60 and not re.search(r'[\d@]', _tt) and rebuilt[_ri + 1].strip() == _tt:
                                            _blk3.append(rebuilt[_ri + 1])
                                    rebuilt = _blk3 + rebuilt[:_ri] + rebuilt[_ri + len(_blk3):]
                                    PDF_IMPORT_WARNINGS.append('name-block-moved-first')
                        except Exception:
                            pass
                    if rebuilt:
                        # chips/pills (skills printed as separate boxes on one row) are separate text items with a gap: keep that boundary with the double-nbsp separator the skills parser uses
                        try:
                            _it = []
                            for _b in page.get_text('dict').get('blocks', []):
                                for _ln in _b.get('lines', []):
                                    _t = ''.join(x['text'] for x in _ln['spans']).strip()
                                    if _t: _it.append((_t, _ln['bbox'][0], _ln['bbox'][2], _ln['bbox'][1]))
                            _rows = {}
                            for _x in _it: _rows.setdefault(round(_x[3] / 3), []).append(_x)
                            _segs = []
                            for _r0 in _rows.values():
                                _r0.sort(key=lambda z: z[1]); _cs = [_r0[0]]
                                for _z in _r0[1:]:
                                    if _z[1] - _cs[-1][2] > 30: _segs.append(_cs); _cs = [_z]
                                    else: _cs.append(_z)
                                _segs.append(_cs)
                            for _r in _segs:
                                if len(_r) >= 2 and all(len(z[0].split()) <= 4 for z in _r) and all(_r[k + 1][1] - _r[k][2] > 5 for k in range(len(_r) - 1)):
                                    _sp = ' '.join(z[0] for z in _r)
                                    for _ri2, _rl in enumerate(rebuilt):
                                        if _rl.strip() == _sp:
                                            rebuilt[_ri2] = '\u00a0\u00a0'.join(z[0] for z in _r); PDF_IMPORT_WARNINGS.append('chip-row-split'); break
                        except Exception:
                            pass
                        PDF_IMPORT_WARNINGS.append('pdf-punctuation-rebuilt')
                        paragraphs.extend(_keep_src(l, _plain_pdf_line_fix(_fix_lam_alef(l)) if _AR_RE.search(l) else _fix_lam_alef(l)) for l in rebuilt if l.strip() not in ('الجامعة', 'الدرجة', 'المعدل/السنة', 'المعدل / السنة', 'المؤسسة', 'السنة'))
                        paragraphs = _split_nl_paras(paragraphs)
                        continue
                    _k = -1
                    try:
                        _rawb = page.get_text('rawdict').get('blocks', [])
                    except Exception:
                        _rawb = []
                    for _bi, b in enumerate(page.get_text('dict').get('blocks', [])):
                        for _li, ln in enumerate(b.get('lines', [])):
                            sp = [x for x in ln.get('spans', []) if x.get('text', '').strip()]
                            if not sp:
                                continue
                            _k += 1
                            l = ''.join(x['text'] for x in ln['spans']).strip()
                            try:
                                if re.search(r'[\u0600-\u06FF]', l):
                                    _rl = _rawb[_bi]['lines'][_li]
                                    _rt = _raw_line_text(_rl)
                                    if len(_rt.strip()) == len(l):
                                        l = _rt.strip()
                                    l = _plain_pdf_line_fix(l)
                            except Exception:
                                pass
                            if l:
                                paragraphs.append(_src(l, page.number, _k))
            if 'pdf-punctuation-rebuilt' in PDF_IMPORT_WARNINGS:
                try:
                    import canon as _canon
                    if _canon.needs_canon(paragraphs):
                        paragraphs = _canon.canonicalize(paragraphs, _looks_like_person_name)
                        PDF_IMPORT_WARNINGS.append('pdf-canonicalized')
                except Exception:
                    pass
        except Exception:
            import pypdf
            reader = pypdf.PdfReader(file_path)
            for page in reader.pages:
                txt = page.extract_text() or ''
                for line in txt.split('\n'):
                    l = line.strip()
                    if l:
                        paragraphs.append(l)
    elif ext in ['.txt', '.text']:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            for line in f:
                l = line.strip()
                if l:
                    paragraphs.append(l)
    return paragraphs

# Role keywords that mark a line as a job/professional title, never a person name
TITLE_KEYWORDS_RE = re.compile(
    r'(خريج|خريجة|مطوّر|مطور|مطورة|مهندس|مهندسة|أخصائي|أخصائية|اخصائي|متدرب|متدربة|محاسب|محاسبة|مصمم|مصممة|باحث|باحثة|محلل|محللة|مدير|مديرة|طالب|طالبة|معلم|معلمة|مسؤول|مسؤولة|فني|فنية|مشرف|مشرفة'
    r'|developer|engineer|designer|specialist|intern|graduate|analyst|manager|student|accountant|researcher|teacher|officer|supervisor|coordinator|consultant)',
    re.I)

# Words that mark a line as an organization, never a role or person name
COMPANY_MARKERS_RE = re.compile(
    r'(شركة|جمعية|نادي|مؤسسة|جامعة|كلية|معهد|بنك|وزارة|بلدية|مستشفى|مركز|مجموعة|هيئة|سلطة|اتحاد|نقابة|مدرسة'
    r'|university|college|institute|bank|ministry|hospital|municipality|company|corp(?:oration)?|ltd|llc|inc\b|group|center|centre|association)',
    re.I)


KNOWN_CITIES = frozenset({
    'رام الله', 'القدس', 'الخليل', 'نابلس', 'جنين', 'طولكرم', 'قلقيلية',
    'بيت لحم', 'أريحا', 'اريحا', 'سلفيت', 'طوباس', 'غزة',
    'خانيونس', 'رفح', 'دير البلح', 'حيفا', 'يافا', 'الناصرة', 'عكا',
    'طبريا', 'بئر السبع', 'عمان', 'إربد', 'الزرقاء', 'بيروت', 'دمشق',
    'الرياض', 'جدة', 'الدمام', 'دبي', 'أبوظبي', 'الشارقة', 'الدوحة',
    'الكويت', 'المنامة', 'مسقط', 'القاهرة', 'الإسكندرية', 'بغداد',
    'Ramallah', 'Jerusalem', 'Hebron', 'Nablus', 'Jenin', 'Tulkarm',
    'Bethlehem', 'Jericho', 'Gaza', 'Haifa', 'Jaffa', 'Nazareth',
    'Amman', 'Beirut', 'Dubai', 'Riyadh', 'Jeddah', 'Doha', 'Cairo',
})


# Vocabulary from CV-editor UI chrome and document jargon: a line containing
# these words is interface text or a label, never a person name. Needed for
# PDFs printed from an editor page rather than from the CV itself.
EDITOR_CHROME_RE = re.compile(
    r'(سيرة|السيرة|استيراد|توسيع|تعديل|الملف|ملف|المعاينة|معاينة|ارفع|اختيار|تحميل|طباعة|نموذج|نماذج|قالب|قوالب|تخصصات|المعلومات|التواصل|الكامل|استعراض|حفظ|تصدير|تسجيل|الدخول'
    r'|import|upload|choose|file|editor|preview|template|download|print|save|export|login|sign)',
    re.I)


def _looks_like_person_name(line):
    """A header line that reads as a person name: 2-4 alphabetic words,
    no digits, no punctuation-heavy content, no role/org/chrome keywords."""
    line = line.strip()
    words = line.split()
    if not 2 <= len(words) <= 4:
        return False
    if re.search(r'[\d@/\\:：،,;()\[\]•●|—–\-]', line):
        return False
    if TITLE_KEYWORDS_RE.search(line) or COMPANY_MARKERS_RE.search(line) or EDITOR_CHROME_RE.search(line):
        return False
    return all(re.match(r'^[\u0600-\u06FFa-zA-Z]+$', w) for w in words)


# Open-ended range labels: 'now' markers in Arabic and English. 'اآلن' is
# the lam-alef extraction artifact of 'الآن' seen in PDF text layers.
PRESENT_RE = r'(?:حتى\s+(?:الآن|اآلن)|الآن|اآلن|حالياً|حاليا|الحالي(?:ة)?|اليوم|Present|present|Current|current|Now|now)'


def _norm_date_range(text):
    """Normalize a (MM/)YYYY - (MM/)YYYY range into ascending (logical) order.

    RTL PDF text layers (Chrome/Skia) store date islands in visual order,
    which reverses ranges ('2025 - 2021'). A range whose first date is later
    than its second is never a meaningful employment/education span, so
    ordering ascending restores the logical meaning without inventing data.
    Open-ended ranges keep their present-label; a visual-order-reversed
    'present - date' is rewritten as 'date - present'. Non-range input
    passes through unchanged."""
    m = re.match(r'^\s*((?:\d{1,2}/)?20\d{2})\s*([-–—])\s*((?:\d{1,2}/)?20\d{2})\s*$', text)
    if m:
        def _key(d):
            parts = d.split('/')
            return (int(parts[-1]), int(parts[0]) if len(parts) > 1 else 0)
        a, sep, b = m.group(1), m.group(2), m.group(3)
        if _key(a) > _key(b):
            a, b = b, a
        return f'{a} {sep} {b}'
    mp = re.match(r'^\s*(' + PRESENT_RE + r')\s*([-–—])\s*((?:\d{1,2}/)?20\d{2})\s*$', text)
    if mp:
        return f'{mp.group(3)} {mp.group(2)} {mp.group(1)}'
    mn = re.match(r'^\s*((?:\d{1,2}/)?20\d{2})\s*([-–—])\s*(' + PRESENT_RE + r')\s*$', text)
    if mn:
        return f'{mn.group(1)} {mn.group(2)} {mn.group(3)}'
    return text



_EXP_HEAD_RE = re.compile(r'^\s*(work\s+experience|professional\s+experience|experience|employment(\s+history)?|work\s+history|الخبرات?(\s+المهنية|\s+العملية)?)\s*$', re.I)
_EXP_TITLE_RE = re.compile(r'^.{3,80}\s[\u2014\u2013-]\s.{2,60}\s[\u2014\u2013-]\s.{2,40}$')
_EXP_DATE_RE = re.compile(r'^\s*([A-Za-z]{3,9}\.?\s+\d{4}|\d{1,2}/\d{4}|\d{4})\s*[\u2013\u2014-]\s*(Present|Current|Now|[A-Za-z]{3,9}\.?\s+\d{4}|\d{1,2}/\d{4}|\d{4})\s*$', re.I)
def _relocate_docx_experience(paras):
    """Word files whose XML order puts the experience entries AFTER other sections (text boxes / columns): when the Experience heading is followed directly by another section's content and a later block of dated entries (title - company - place, then a date line) exists, move that block (up to the next section heading) to sit right after the Experience heading. Applies only when no dated entry already follows the heading. The paragraph list order changes; no text changes."""
    try:
        items = list(paras)
        h = next((i for i, t in enumerate(items) if _EXP_HEAD_RE.match(str(t))), None)
        if h is None: return paras
        def dated_entry_at(i):
            return i + 1 < len(items) and _EXP_TITLE_RE.match(str(items[i]).strip()) and _EXP_DATE_RE.match(str(items[i + 1]))
        near = items[h + 1:h + 4]
        if any(dated_entry_at(h + 1 + k) for k in range(3)): return paras
        first = next((i for i in range(h + 1, len(items)) if dated_entry_at(i)), None)
        if first is None: return paras
        def is_section_head(t):
            t = str(t).strip()
            return 0 < len(t.split()) <= 4 and len(t) <= 40 and t.upper() == t and bool(re.search(r'[A-Z]', t)) and not re.search(r'[0-9@:|\u2022]', t)
        end = len(items)
        for j in range(first, len(items)):
            if is_section_head(items[j]): end = j; break
        block = items[first:end]
        rest = items[:first] + items[end:]
        return rest[:h + 1] + block + rest[h + 1:]
    except Exception:
        return paras

def parse_resume_paragraphs(paragraphs):
    paragraphs = _reattach_orphan_dates(paragraphs)
    # the placeholder label of an empty photo box is not CV content (older exports printed it into the file)
    paragraphs = [p for p in paragraphs if str(p).strip() not in ('Optional photo', 'صورة اختيارية')]
    full_text = '\n'.join(paragraphs)
    _starts = []; _o = 0
    for _p in paragraphs:
        _starts.append(_o); _o += len(_p) + 1
    field_src = {}   # form field -> index of the paragraph the value was actually read from
    def _para_at(off):
        import bisect
        return max(0, bisect.bisect_right(_starts, off) - 1)
    
    # Detect language
    arabic_chars = len(re.findall(r'[\u0600-\u06FF]', full_text))
    english_chars = len(re.findall(r'[a-zA-Z]', full_text))
    is_ar = arabic_chars >= english_chars
    
    data = {
        'name': '',
        'title': '',
        'email': '',
        'phone': '',
        'city': '',
        'country': '',
        'linkedin': '',
        'github': '',
        'website': '',
        'summary': '',
        'education': [],
        'experience': [],
        'projects': [],
        'skills': {
            'technical': '',
            'tools': '',
            'soft': '',
            'languages': ''
        },
        'certifications': [],
        'achievements': ''
    }
    
    # 1. Contact Info Extraction
    # Email
    email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', full_text)
    if email_match:
        data['email'] = email_match.group(0).strip()
        field_src['inpEmail'] = _para_at(email_match.start())
        
    # Phone
    phone_match = re.search(r'(?:(?:\+|00)?(?:970|972)[\s-]*)?(?:\(\d{3}\)[\s-]*\d{3}[-\s]?\d{4}|0?5[69][-\s]?\d{3}[-\s]?\d{4}|0?5[69]\d{7}|0?[2-9][-\s]?\d{3}[-\s]?\d{4}|\b\d{3}[-\s]?\d{3}[-\s]?\d{4}\b)', full_text)
    if phone_match and not re.fullmatch(r'\s*(?:19|20)\d{2}\s*[-–]\s*(?:19|20)\d{2}\s*', phone_match.group(0)):
        data['phone'] = phone_match.group(0).strip()
        field_src['inpPhone'] = _para_at(phone_match.start())
    # General international numbers: prefer the full number that contains (or replaces) the narrow match.
    _broad = [m for m in re.finditer(r'(?<![\w@.])(\+?\d[\d\s\-().]{7,20}\d)(?![\w@])', full_text)
              if 9 <= len(re.sub(r'\D', '', m.group(1))) <= 15 and not re.search(r'(?:19|20)\d{2}\s*[-–]\s*(?:19|20)\d{2}', m.group(1))]
    if _broad:
        _cur = data['phone']
        _pick = next((m for m in _broad if _cur and _cur.replace(' ', '') in m.group(1).replace(' ', '')), None) or (_broad[0] if not _cur else None)
        if _pick:
            _num = _pick.group(1).strip(' -.')
            # right-to-left PDF text can reverse the groups of a number: '456 123 0568' -> '0568 123 456'
            _g = _num.split()
            if len(_g) >= 2 and not re.match(r'^(?:\+|00|0)', _g[0]) and re.match(r'^(?:\+|00|0)', _g[-1]):
                _num = ' '.join(reversed(_g))
            data['phone'] = _num
            field_src['inpPhone'] = _para_at(_pick.start(1))
        
    # keep the leading '+' the file prints before an international number
    if data.get('phone') and re.match(r'^(?:970|972)', re.sub(r'\s', '', data['phone'])):
        _pm = re.search(r'\+\s*(' + re.escape(data['phone'].split()[0]) + r')\b', full_text)
        if _pm: data['phone'] = '+' + data['phone']
    # LinkedIn
    li_match = re.search(r'(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/([\w\.-]+)', full_text, re.IGNORECASE)
    if li_match:
        data['linkedin'] = 'linkedin.com/in/' + li_match.group(1).strip()
        field_src['inpLinkedin'] = _para_at(li_match.start())
        
    # GitHub
    gh_match = re.search(r'(?:https?:\/\/)?(?:www\.)?github\.com\/([\w\.-]+)', full_text, re.IGNORECASE)
    if gh_match:
        data['github'] = 'github.com/' + gh_match.group(1).strip()
        
    # Location
    city_match = re.search(r'(?:📍|(?:(?m:^)[ \t]*|[|·•][ \t]*)(?:المدينة|العنوان|Location|City)[:：\s]*)\s*([^,\n\r—•]+?)(?:[،,]\s*([^,\n\r—•|]+))?(?:\s*\||\n|$)', full_text)
    if city_match:
        c = city_match.group(1).replace('📍', '').strip()
        if c and not any(k in c.lower() for k in ['email', 'phone', 'http', '@']):
            data['city'] = c
            field_src['inpCity'] = _para_at(city_match.start(1))
            if city_match.group(2):
                data['country'] = city_match.group(2).strip()
    # Reject label-like captures (e.g. UI chrome 'المدينة: ... والدولة:'
    # printed from the editor page) so the header-region scan can run.
    if data['city'] and re.search(r'(?:المدينة|الدولة|العنوان|City|Country)\s*[:：]?\s*$', data['city'], re.I):
        data['city'] = ''
        data['country'] = ''
        field_src.pop('inpCity', None)
    if not data['city']:
        _ctry = (r'United Kingdom|UK|United States|USA|Canada|Australia|Ireland|Germany|France|Spain|Netherlands|Italy|India|Pakistan|Turkey|Palestine|Jordan|Egypt|Lebanon|Syria|Iraq|Saudi Arabia|UAE|United Arab Emirates|Qatar|Kuwait|Bahrain|Oman|Morocco|Tunisia|Algeria|'
                 r'فلسطين|الأردن|مصر|لبنان|سوريا|سورية|العراق|السعودية|الإمارات|قطر|الكويت|البحرين|عمان|المغرب|تونس|الجزائر|تركيا')
        _hdr = '\n'.join(paragraphs[:10])
        _cm = re.search(r'(?:^|[|·•/\n،,]\s*|\s{2,})([A-Z\u0600-\u06FF][\w\u0600-\u06FF\.\' ]{1,28}?)\s*[،,]\s*(' + _ctry + r')\b', _hdr)
        if _cm and not re.search(r'@|http|\d', _cm.group(1)):
            data['city'] = _cm.group(1).strip()
            field_src['inpCity'] = _para_at(_cm.start(1))
            data['country'] = _cm.group(2).strip()
    if not data['city']:
        for _hp in paragraphs[:10]:
            for _seg in re.split(r'\s*[|·•]\s*', _hp):
                if re.fullmatch(r"[A-Z][A-Za-z\.'\- ]{1,30},\s*[A-Z]{2}", _seg.strip()):
                    data['city'] = _seg.strip(); break
            if data['city']: break
    if not data['city']:
        # Prefer a city named in the contact/header region (the first lines,
        # where addresses live) over one mentioned later in experience or
        # education entries. 'القدس' requires it not be part of the
        # university name 'القدس المفتوحة'.
        header_region = '\n'.join(paragraphs[:8])
        for _cname, _cpat in [
            ('رام الله', r'رام\s*الله'), ('الخليل', r'الخليل'), ('نابلس', r'نابلس'),
            ('القدس', r'القدس(?!\s*المفتوحة)'), ('جنين', r'جنين'), ('طولكرم', r'طولكرم'),
            ('بيت لحم', r'بيت\s*لحم'), ('غزة', r'غزة'), ('أريحا', r'[أا]ريحا'),
            ('سلفيت', r'سلفيت'), ('طوباس', r'طوباس'), ('قلقيلية', r'قلقيلية'),
            ('Ramallah', r'Ramallah'), ('Hebron', r'Hebron'), ('Nablus', r'Nablus'),
            ('Jerusalem', r'Jerusalem'), ('Jenin', r'Jenin'), ('Bethlehem', r'Bethlehem'),
            ('Gaza', r'Gaza'),
        ]:
            _hm = re.search(_cpat, header_region)
            if _hm:
                data['city'] = _cname
                field_src['inpCity'] = _para_at(_hm.start())
                data['country'] = 'فلسطين' if is_ar else 'Palestine'
                break
    if not data['city']:
        if 'الخليل' in full_text or 'Hebron' in full_text:
            data['city'] = 'الخليل' if is_ar else 'Hebron'
            data['country'] = 'فلسطين' if is_ar else 'Palestine'
        elif 'رام الله' in full_text or 'Ramallah' in full_text:
            data['city'] = 'رام الله' if is_ar else 'Ramallah'
            data['country'] = 'فلسطين' if is_ar else 'Palestine'
        elif 'نابلس' in full_text or 'Nablus' in full_text:
            data['city'] = 'نابلس' if is_ar else 'Nablus'
            data['country'] = 'فلسطين' if is_ar else 'Palestine'
        elif 'القدس' in full_text or 'Jerusalem' in full_text:
            data['city'] = 'القدس' if is_ar else 'Jerusalem'
            data['country'] = 'فلسطين' if is_ar else 'Palestine'

    # Section Headers keywords
    sec_patterns = {
        'achievements': r'^\s*(?:ACHIEVEMENTS?(?:\s*(?:&|AND)\s*ACTIVITIES)?|ACTIVITIES|AWARDS?(?:\s*(?:&|AND)\s*HONORS?)?|HONORS?|الإنجازات(?:\s*والأنشطة)?|الانجازات(?:\s*والأنشطة)?|الأنشطة|الجوائز(?:\s*والتكريمات)?|VOLUNTEER(?:ING|\s*(?:WORK|EXPERIENCE))?|COMMUNITY\s*(?:SERVICE|INVOLVEMENT)|(?:العمل\s*)?التطوعي|التطوع|الأعمال\s*التطوعية|الخدمة\s*المجتمعية)\s*:?\s*$',
        'contactsec': r'^\s*(?:CONTACT(?:\s*(?:INFO(?:RMATION)?|DETAILS))?|معلومات\s*(?:التواصل|الاتصال)|بيانات\s*(?:التواصل|الاتصال)|التواصل)\s*:?\s*$',
        'summary': r'(?:الملخص\s*المه|الملخص\s*التنفيذي|\bالملخص\b|نبذة\s*(?:مهنية|شخصية|عن\s*نفسي|عني)|الهدف\s*الوظيفي|عن\s*سيرتي|PROFESSIONAL\s*SUMMARY|EXECUTIVE\s*SUMMARY|\bSUMMARY\b|\bPROFILE\b|\bABOUT\s*ME\b|CAREER\s*OBJECTIVE|\bOBJECTIVE\b|PERSONAL\s*STATEMENT|CAREER\s*SUMMARY|\bنبذة\b|\bعني\b)',
        'education': r'(?:التعليم\s*والمؤهلات|التعليم\s*الأكاديمي|المؤهلات\s*(?:العلمية|الأكاديمية)|المستوى\s*التعليمي|المؤهل\s*العلمي|\bالتعليم\b|\bEDUCATION\b|ACADEMIC\s*BACKGROUND|ACADEMIC\s*QUALIFICATIONS|\bQUALIFICATIONS\b|EDUCATION\s*&\s*TRAINING|\bACADEMIC\b|الشهادات\s*الأكاديمية|الدراسة)',
        'experience': r'(?:الخبرات\s*(?:العملية|المهنية|السابقة)|الخبرة\s*(?:العملية|المهنية)|التدريب\s*العملي|\bالخبرات\b|\bالخبرة\b|\bالتدريب\b|\bالخربات\b|WORK\s*EXPERIENCE|PROFESSIONAL\s*EXPERIENCE|\bEXPERIENCE\b|EMPLOYMENT\s*HISTORY|INTERNSHIP\s*EXPERIENCE|WORK\s*HISTORY|\bEMPLOYMENT\b|CAREER\s*HISTORY|PROFESSIONAL\s*BACKGROUND|WORK\s*BACKGROUND|RELEVANT\s*EXPERIENCE|سجل\s*العمل|التاريخ\s*الوظيفي|الخبرات?\s*الوظيفية|الخبرة\s*الوظيفية|الوظائف)',
        'projects': r'(?:المشاريع\s*التطبيقية|مشاريع\s*التخرج|\bالمشاريع\b|KEY\s*PROJECTS|\bPROJECTS\b|CAPSTONE\s*PROJECTS|\bPORTFOLIO\b|\bالمشروعات\b|PERSONAL\s*PROJECTS)',
        'skills': r'(?:المهارات\s*(?:والكفاءات|التخصصية|العامة|الفنية|التقنية)|\bالمهارات\b|CORE\s*COMPETENCIES|KEY\s*SKILLS|SKILLS\s*&\s*COMPETENCIES|\bSKILLS\b|\bCOMPETENCIES\b|\bEXPERTISE\b|TECHNICAL\s*SKILLS\s*$|\bالكفاءات\b|\bالقدرات\b)',
        'certs': r'(?:الشهادات\s*(?:المهنية|والدورات|المعتمدة)|الدورات\s*التدريبية|\bالشهادات\b|CERTIFICATIONS\s*&\s*TRAINING|\bCERTIFICATIONS\b|\bCOURSES\b|\bTRAINING\b|\bCERTIFICATES?\b|\bLICENSES?\b|\bCERTIFICATIONS?\b|الدورات\s*والشهادات|الشهادات\s*والدورات|\bالدورات\b)'
    }

    # Group lines by sections
    sections = {'header': []}
    current_sec = 'header'
    
    # Skill sub-labels (e.g. 'المهارات التقنية:') start with the same words as
    # the skills section header; never let the section matcher eat them.
    skill_sublabel_re = r'^(?:المهارات\s+(?:التقنية|الشخصية|الشخصية\s+والتنظيمية)|الأدوات(?:\s+والبرمجيات)?|اللغات|Technical\s+Skills|Soft\s+Skills|Professional\s+Skills|Tools(?:\s*&\s*(?:Platforms|Software))?|Languages)\s*[:：]'

    for line in paragraphs:
        # Strip control/format characters before anything else: some export
        # paths letter-space styled headers with \x16 between characters,
        # which otherwise defeats section detection for the whole document.
        cleaned_line = re.sub(r'[\x00-\x08\x0b-\x1f\x7f\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]', '', line).strip()
        matched_sec = None
        if re.match(r'^(?:اللغات|LANGUAGES?)\s*:?\s*$', cleaned_line, re.I):
            current_sec = 'langsec'
            sections.setdefault('langsec', [])
            continue
        # a REFERENCES heading closes the previous section: its lines are kept apart (never folded into languages/skills), the source file keeps them untouched
        if re.match(r"^(?:references?|referees?|المراجع|المعرفون)\s*:?\s*$", cleaned_line, re.I):
            current_sec = "refsec"
            sections.setdefault("refsec", [])
            continue
        # Only treat as section header if short and not containing typical field separators
        if len(cleaned_line.split()) <= 10 and not cleaned_line.endswith(('.','۔')) and not ((':' in cleaned_line or '：' in cleaned_line) and len(cleaned_line) > 25) and not re.search(skill_sublabel_re, cleaned_line, re.IGNORECASE):
            for sec_name, pat in sec_patterns.items():
                _m = re.search(pat, cleaned_line, re.IGNORECASE)
                if _m:
                    # a heading is (almost) the whole line: 'Google Data Analytics Certificate (2022)' is an item, not a heading
                    _letters = len(re.sub(r'[^\w]', '', cleaned_line)); _ml = len(re.sub(r'[^\w]', '', _m.group(0)))
                    if len(cleaned_line.split()) > 3 and _ml < 0.5 * _letters:
                        continue
                    # 'Portfolio Website Developer' is a job title, not the PORTFOLIO heading: a role keyword plus extra words around the match means an item line
                    if len(cleaned_line.split()) >= 2 and _ml < 0.6 * _letters and TITLE_KEYWORDS_RE.search(cleaned_line):
                        continue
                    # a line inside this very section that only contains the heading word plus other words ('Mathematics Education' under EDUCATION) is content, not a new heading
                    if sec_name == current_sec and sections.get(sec_name) and len(cleaned_line.split()) >= 2 and _ml < 0.85 * _letters:
                        continue
                    # parse38: inside EDUCATION, a multi-word line whose heading word sits INSIDE the phrase ('Labor and Employment Relations' is a major, not the EMPLOYMENT heading) is content
                    if current_sec == 'education' and sec_name != 'education' and sections.get('education') and len(cleaned_line.split()) >= 3 and _m.start() > 0 and _ml < 0.75 * _letters:
                        continue
                    matched_sec = sec_name
                    break
        if matched_sec:
            current_sec = matched_sec
            if current_sec not in sections:
                sections[current_sec] = []
        else:
            if current_sec not in sections:
                sections[current_sec] = []
            sections[current_sec].append(_keep_src(line, cleaned_line))   # keeps the extractor's own (page, line) when the line is unchanged

    # A labelled skills line printed in the header block (table/sidebar layouts) is skills content, never dropped.
    try:
        _hd = sections.get('header', [])
        _mv = [l for l in _hd if re.search(skill_sublabel_re, str(l).strip(), re.IGNORECASE)]
        if _mv:
            sections['header'] = [l for l in _hd if not any(l is m for m in _mv)]
            sections.setdefault('skills', [])
            sections['skills'] = list(sections['skills']) + _mv
    except Exception:
        pass

    # 2. Name & Title from Header Section
    header_lines = [l for l in sections.get('header', []) if not any(k in l for k in ['@', 'http', '059', '056', '+970', '📍', '📧', '📱', '💼', '💻'])]
    header_lines = [l for l in header_lines if not re.match(r'^\s*(contact|profile|summary|about me|skills|links|languages|education|experience|projects|تواصل|اتصال|نبذة|ملف شخصي)\s*:?\s*$', l, re.I)]
    if header_lines:
        header_candidates = [line for line in header_lines if len(line) <= 90]
        # Mixed layouts can extract the professional title before the name
        # (e.g. a title line rendered above the name). Assign by role: the
        # person-name line becomes the name, the role-keyword line the title,
        # independent of extraction order. Falls back to positional order
        # when no line is recognizable.
        name_idx = next((i for i, l in enumerate(header_candidates) if _looks_like_person_name(l)), None)
        if name_idx is None and header_candidates:
            # A document's first header line made only of 2-4 plain alphabetic words whose only role-like
            # word is a weak one (student/graduate) is a person name; flag it for review.
            _first = header_candidates[0].strip()
            _weak = re.sub(r'\b(student|graduate|طالب|طالبة|خريج|خريجة)\b', '', _first, flags=re.I)
            if (_first == (sections.get('header') or [''])[0].strip() and 2 <= len(_first.split()) <= 4
                    and not re.search(r'[\d@/\\:：،,;()\[\]•●|—–\-]', _first)
                    and not TITLE_KEYWORDS_RE.search(_weak) and _weak != _first
                    and all(re.match(r'^[\u0600-\u06FFa-zA-Z]+$', w) for w in _first.split())):
                name_idx = 0
                PDF_IMPORT_WARNINGS.append('name-guessed-positionally')
        if name_idx is None and len(header_candidates) == 1 and TITLE_KEYWORDS_RE.search(header_candidates[0]):
            # The only header line reads as a role, not a person: leave the
            # name empty for review rather than forcing a wrong identity.
            data['title'] = header_candidates[0].strip()
            PDF_IMPORT_WARNINGS.append('name-not-detected')
        else:
            if name_idx is None:
                name_idx = 0
                if header_candidates:
                    PDF_IMPORT_WARNINGS.append('name-guessed-positionally')
            if header_candidates:
                data['name'] = re.sub(r'^[^\w\s]+', '', header_candidates[name_idx]).strip()
                try:
                    # parse43: a surname wrapped onto its own line ("LANDON" / "WINSLOW" over the job title)
                    _j = name_idx + 1
                    if name_idx == 0 and _j < len(header_candidates) - 1:
                        _a = data['name'].strip(); _b = header_candidates[_j].strip()
                        _one = lambda w: bool(re.fullmatch(r"[A-Z][A-Z\u00C0-\u024F\'.-]+", w))
                        if (len(_a.split()) == 1 and len(_b.split()) == 1 and _one(_a) and _one(_b)
                                and not TITLE_KEYWORDS_RE.search(_b) and TITLE_KEYWORDS_RE.search(header_candidates[_j + 1])):
                            data['name'] = _a + ' ' + _b
                            header_candidates = header_candidates[:_j] + header_candidates[_j + 1:]
                            PDF_IMPORT_WARNINGS.append('name-joined-from-wrapped-lines-review')
                except Exception:
                    pass
                title_idx = next((i for i, l in enumerate(header_candidates) if i != name_idx and TITLE_KEYWORDS_RE.search(l)), None)
                if title_idx is None:
                    title_idx = next((i for i in range(len(header_candidates)) if i != name_idx and len(header_candidates[i].split()) >= 2), None)
                    if title_idx is None: PDF_IMPORT_WARNINGS.append('title-not-detected')
                if title_idx is not None:
                    data['title'] = header_candidates[title_idx].strip()
                    if _looks_like_person_name(header_candidates[title_idx]):
                        # The assigned title itself reads like a person name
                        # (two name-like header lines, or a role with no known
                        # keyword): keep the assignment but flag for review.
                        PDF_IMPORT_WARNINGS.append('title-looks-like-person-name')

    if not data.get('title'):
        # Title sharing a line with contact details ("Role | email | phone"): keep the leading segment only.
        for _l in sections.get('header', []):
            if '|' in _l and re.search(r'@|\+?\d{7,}', _l):
                _seg = _l.split('|')[0].strip()
                if _seg and len(_seg) <= 60 and TITLE_KEYWORDS_RE.search(_seg) and not re.search(r'[@\d]', _seg):
                    data['title'] = _seg
                    break

    # a role wrapped onto a second one-word line ('...Cybersecurity' / 'Specialist') belongs to the title
    try:
        _hl = [re.sub(r'[\u200b\u200e\u200f]', '', l).strip() for l in sections.get('header', [])]
        if data.get('title') and data['title'] in _hl:
            _ti = _hl.index(data['title'])
            if _ti + 1 < len(_hl):
                _nx2 = _hl[_ti + 1]
                if re.fullmatch(r'[A-Za-z][A-Za-z\-]{2,24}', _nx2) and TITLE_KEYWORDS_RE.search(_nx2) and not re.search(r'[.!?]$', data['title']):
                    data['title'] = data['title'] + ' ' + _nx2
    except Exception:
        pass
    # parse45: a role wrapped onto two lines whose FIRST line has no role keyword ('Agile Project' / 'Manager') sits right under the name; the one-word keyword line alone was taken as the title
    try:
        _hl2 = [re.sub(r'[\u200b\u200e\u200f]', '', l).strip() for l in sections.get('header', [])]
        _t0 = (data.get('title') or '').strip()
        _nm0 = (data.get('name') or '').strip()
        if _t0 and len(_t0.split()) == 1 and _t0 in _hl2 and _nm0:
            _ti2 = _hl2.index(_t0)
            if _ti2 >= 2 and _hl2[_ti2 - 2] == _nm0:
                _pv = _hl2[_ti2 - 1]
                if (re.fullmatch(r"[A-Z][A-Za-z\-]{1,20}( [A-Z][A-Za-z\-]{1,20}){0,2}", _pv) and len((_pv + ' ' + _t0).split()) <= 4
                        and not re.match(r'^(contact|profile|summary|about|skills|links|languages|education|experience|projects)', _pv, re.I)):
                    data['title'] = _pv + ' ' + _t0
                    PDF_IMPORT_WARNINGS.append('title-joined-from-wrapped-lines-review')
    except Exception:
        pass
    # city line 'Hebron, West Bank, Palestine': keep the city, country from the same line
    try:
        for _pl2 in paragraphs[:14]:
            _cm2 = re.search(r'(?:^|\s)(' + '|'.join(re.escape(c) for c in KNOWN_CITIES if re.match(r'[A-Za-z]', c)) + r')\s*,\s*([A-Za-z][A-Za-z ,]{2,40})$', str(_pl2).strip())
            if _cm2 and (not data.get('city') or data['city'] in _cm2.group(2) or data['city'] == _cm2.group(1)):
                data['city'] = (_cm2.group(1) + ', ' + _cm2.group(2).strip()).strip(' ,')   # keep the whole printed location
                data['country'] = ''
                break
    except Exception:
        pass
    if data.get('title') and 'title-not-detected' in PDF_IMPORT_WARNINGS:
        PDF_IMPORT_WARNINGS[:] = [w for w in PDF_IMPORT_WARNINGS if w != 'title-not-detected']

    if not data.get('title') and data.get('name'):
        # Two-column layouts list the name twice (sidebar and heading). The short role line right after the
        # LAST occurrence of the name is the title; flagged so the student can review it.
        _norm = lambda s: re.sub(r'\s+', ' ', s or '').strip()
        _pl = [_norm(x) for x in paragraphs]
        _hits = [i for i, x in enumerate(_pl) if x == _norm(data['name'])]
        if len(_hits) >= 2 and _hits[-1] + 1 < len(_pl):
            _cand = _pl[_hits[-1] + 1]
            if (2 <= len(_cand.split()) <= 8 and len(_cand) <= 70 and not re.search(r'[@\d:|]', _cand)
                    and not any(re.search(pt, _cand, re.I) for pt in sec_patterns.values())):
                data['title'] = _cand
                PDF_IMPORT_WARNINGS[:] = [w for w in PDF_IMPORT_WARNINGS if w != 'title-not-detected']
                PDF_IMPORT_WARNINGS.append('title-inferred-from-line-after-name')

    # 3. Summary
    if 'summary' in sections:
        sum_lines = [l for l in sections['summary'] if l and not re.search(r'^(?:📍|📧|📱|💼|💻|email|phone)', l, re.I)]
        data['summary'] = '\n'.join(sum_lines).strip()
    else:
        # Some Word layouts place a short profile paragraph under the name with
        # no section label. Recover it without promoting contact rows or titles.
        profile_lines = [
            line for line in sections.get('header', [])
            if len(line) >= 110
            and not re.search(r'@|https?://|linkedin\.com|github\.com|(?:\+|00)?970|\b05[69]', line, re.I)
        ]
        if profile_lines:
            data['summary'] = '\n'.join(profile_lines).strip()

    # 4. Education
    if 'education' in sections:
        _el0 = sections['education']; _el = []
        for _l0 in _el0:
            _wm = re.match(r'^\s*(?:my\s+)?(?:website|web\s*site|portfolio|site)\s*:?\s*$', _l0, re.I)
            _um = re.match(r'^\s*(https?://\S+|www\.\S+)\s*$', _l0)
            if _wm: continue
            if _um and not data.get('website') and 'linkedin' not in _um.group(1) and 'github' not in _um.group(1):
                data['website'] = _um.group(1).strip(); continue
            _el.append(_l0)
        _chunks, _cur = [], []
        for _i, _l in enumerate(_el):
            _nx = _el[_i + 1] if _i + 1 < len(_el) else ''
            if _cur and '|' not in _l and '|' in _nx and re.search(r'(?:19|20)\d{2}', _nx) and any('|' in x for x in _cur):
                _chunks.append(_cur); _cur = []
            # parse35: a bare abbreviated degree line (B.S. / M.S. / B.A. / MBA ...) alone on its line, after an entry that already printed its own year, starts the next entry
            elif _cur and re.fullmatch(r'\s*(?:[BM]\.\s?[SA]\.?|B\.?Sc\.?|M\.?Sc\.?|MBA|Ph\.?D\.?)\s*', _l) and any(re.search(r'(?:19|20)\d{2}', x) for x in _cur) and len(_cur) >= 2 and re.fullmatch(r'\s*(?:[BM]\.\s?[SA]\.?|B\.?Sc\.?|M\.?Sc\.?|MBA|Ph\.?D\.?)\s*', _cur[0]):
                _chunks.append(_cur); _cur = []
            # parse23: a second degree line starts a second education entry (entries without '|' separators were merged into one, mixing one entry's school with another's degree/year/GPA)
            elif _cur and re.match(r'^\s*(?:Bachelor|Master|Doctor|Ph\.?\s?D|Associate|Diploma|B\.?\s?Sc|M\.?\s?Sc|MBA|بكالوريوس|ماجستير|دبلوم|دكتوراه)', _l, re.I) and any(re.match(r'^\s*(?:Bachelor|Master|Doctor|Ph\.?\s?D|Associate|Diploma|B\.?\s?Sc|M\.?\s?Sc|MBA|بكالوريوس|ماجستير|دبلوم|دكتوراه)', x, re.I) for x in _cur) and '|' not in _l and len(_l) <= 90 and not re.match(r'^\s*[•\u2022\-\*]', _el[_i - 1]) and any(re.search(r'(?:University|College|Institute|Academy|جامعة|كلية|معهد)', x) for x in _cur) and any(re.search(r'(?:University|College|Institute|Academy|جامعة|كلية|معهد|(?:19|20)\d{2})', x) for x in _el[_i:_i + 5]):   # parse38: a degree and major wrapped over up to three lines put the school further down
                _chunks.append(_cur); _cur = []
            # parse40: Word prints 'Title2015 – 2019' with the year glued to the title; a second such titled line (e.g. a certification candidacy) after an entry that already has its own year range is its own education entry
            elif _cur and len(_cur) >= 2 and re.search(r'[A-Za-z)]\s?(?:19|20)\d{2}\s*[–—-]\s*(?:(?:19|20)\d{2}|Present|Current)\s*$', _l) and not re.search(r'\|', _l) and any(re.search(r'[A-Za-z)]\s?(?:19|20)\d{2}\s*[–—-]\s*(?:(?:19|20)\d{2}|Present|Current)\s*$', x) and '|' not in x for x in _cur):
                _chunks.append(_cur); _cur = []
            _cur.append(_l)
        if _cur: _chunks.append(_cur)
        for _chunk in _chunks:
          edu_text = '\n'.join(_chunk)
          edu_item = {'school': '', 'degree': '', 'major': '', 'year': '', 'gpa': '', 'courses': ''}
        
          # School
          _sm0 = re.search(r"[A-Z][\w&.'\-]*(?:[ \t]+[A-Z][\w&.'\-]*)*[ \t]+(?:University|College|Institute|Academy)(?:[ \t]+of[ \t]+[A-Z][\w&.'\-]*(?:[ \t]+(?:and|&)[ \t]+[A-Z][\w&.'\-]*)?)?", edu_text) if not re.search(r'[\u0600-\u06FF]', edu_text.split('\n')[0]) else None
          school_m = re.search(r'(?:جامعة|كلية|معهد|الأكاديمية|ثانوية|مدرسة|University|College|Institute|Academy|High School)\s+[^\n—–,،\(\)|]+', edu_text, re.I)
          if _sm0 and not re.match(r'^\s*(?:University|College|Institute|Academy)\b', _sm0.group(0)):
              edu_item['school'] = _sm0.group(0).strip()
          elif school_m:
              edu_item['school'] = re.split(r'\s*(?:التقدير|المعدل|GPA|Grade|\d)', school_m.group(0), maxsplit=1)[0].strip(" :—–|،,").strip()
          else:
              _sm2 = re.search(r"[A-Z][\w&.'\-]*(?:[ \t]+[A-Z][\w&.'\-]*)*[ \t]+(?:University|College|Institute|Academy)", edu_text)
              if _sm2:
                  edu_item['school'] = _sm2.group(0).strip()
              else:
                  PDF_IMPORT_WARNINGS.append('education-school-not-detected')
            
          # Degree & Major
          deg_m = re.search(r'(?:بكالوريوس|ماجستير|دبلوم|دكتوراه|Bachelor(?:[\'’]s)?(?:\s+degree)?(?:\s+of\s+(?:Science|Arts|Fine\s+Arts|Engineering|Technology|Business\s+Administration|Applied\s+Science|Education|Music|Architecture)\b)?|Master(?:[\'’]s)?(?:\s+degree)?|Diploma|Ph\.?D\.?)\s*(?:في|in|of)?\s*([^\n—–,،\(\)|]*)', edu_text, re.I)
          if deg_m:
              deg_full = deg_m.group(0).strip()
              if 'بكالوريوس' in deg_full:
                  edu_item['degree'] = 'بكالوريوس'
                  edu_item['major'] = deg_m.group(1).replace('أنظمة المعلومات الحاسوبية', 'أنظمة المعلومات الحاسوبية').strip()
              elif 'Bachelor' in deg_full:
                  edu_item['degree'] = 'Bachelor of Science' if 'Science' in deg_full else ("Bachelor's degree" if re.search(r"['’]s", deg_full) else 'Bachelor')
                  # keep the degree words as printed ('Bachelor of Arts', 'Bachelor of Fine Arts'), never shortened to 'Bachelor' with 'of Arts' lost
                  _dg = re.sub(r'\s+(?:in|of)$', '', re.sub(r'\s+', ' ', edu_text[deg_m.start():deg_m.start(1)]).strip())
                  if _dg and _dg.lower().startswith('bachelor') and len(_dg) > len(edu_item['degree']) and edu_item['degree'].lower() in _dg.lower(): edu_item['degree'] = _dg
                  edu_item['major'] = deg_m.group(1).strip()
              edu_item['major'] = re.sub(r'\s*[\(]?20\d{2}(?:\s*[-–—]\s*20\d{2})?[\)]?\s*$', '', edu_item['major']).strip(' —–:')
          else:
              _ab = re.search(r'\b(B\.?\s?Sc\.?|M\.?\s?Sc\.?|B\.?A\.?|M\.?A\.?|MBA|B\.?Eng\.?|BS|MS)\b\s*(?:in|of)?\s*([^\n—–,،\(\)|]*)', edu_text)
              if _ab:
                  edu_item['degree'] = _ab.group(1).strip()
                  edu_item['major'] = re.sub(r'\s*20\d{2}.*$', '', _ab.group(2)).strip(' .—–:')   # the abbreviation's own dot (B.Sc.) is not part of the major
              else:
                  PDF_IMPORT_WARNINGS.append('education-degree-not-detected')
                  _fl = re.sub(r'\s*(?:19|20)\d{2}\s*[–—-]\s*(?:(?:19|20)\d{2}|Present|Current)\s*$', '', _chunk[0]).strip(' ,—–|·')   # parse40: no known degree word: the printed title line is kept as the degree, not dropped
                  if _fl and any('|' in _x for _x in _chunk) and re.search(r'[A-Za-z)]\s?(?:19|20)\d{2}\s*[–—-]', _chunk[0]) and '|' not in _fl and _fl != edu_item['school'] and re.search(r'[A-Za-z]', _fl) and not re.search(r'(?:University|College|Institute|Academy)\b', _fl): edu_item['degree'] = _fl
            
          # 'School, City - Degree,\nMajor': keep the printed school place and the major that follows the comma
          try:
              if deg_m and not edu_item['major']:
                  _after = edu_text[deg_m.end():]
                  _mm2 = re.match(r'\s*[,،]\s*([^\n—–,،\(\)]+)', _after)
                  if _mm2:
                      _mj2 = re.sub(r'\s*(?:19|20)\d{2}\s*$', '', _mm2.group(1)).strip()   # parse40: a year printed right after the major on the same line (Word: 'Industrial Engineering2012') is not part of it
                      if _mj2 and not re.search(r'(?:19|20)\d{2}', _mj2): edu_item['major'] = _mj2
              if edu_item['school']:
                  _pl = re.search(re.escape(edu_item['school']) + r'\s*,\s*([A-Z][A-Za-z .\'\-]{1,30}?)\s+[-–—]\s+(?:Bachelor|Master|Diploma|B\.?Sc|M\.?Sc|Ph)', edu_text)
                  if _pl: edu_item['school'] = edu_item['school'] + ', ' + _pl.group(1).strip()
          except Exception:
              pass
          # "Major - School" on one printed line (the school name may wrap to the next line): move the tail to the school only when the source text itself shows it, never from outside the entry
          try:
              _mj = edu_item['major']
              if _mj and ' - ' in _mj and edu_item['school']:
                  _head, _tail = _mj.rsplit(' - ', 1); _tail = _tail.strip(); _sch = edu_item['school']
                  if _tail and _tail in _sch:
                      edu_item['major'] = _head.strip(' .—–:-')
                  elif _tail and re.search(re.escape(_tail) + r'\s+' + re.escape(_sch), edu_text):
                      edu_item['school'] = (_tail + ' ' + _sch).strip(); edu_item['major'] = _head.strip(' .—–:-')
          except Exception:
              pass
          if not edu_item['degree'] and not edu_item['major']:
              _first = next((x for x in _chunk if '|' not in x and not re.match(r'^(?:التقدير|المعدل|GPA)', x)), '')
              if _first:
                  edu_item['degree'] = _first.strip()
                  # parse35: abbreviated-degree entry ('M.S.' then the major on the next printed line): keep that line as the major when it is plain words (no digits, no school word)
                  try:
                      _fi = _chunk.index(_first)
                      if re.fullmatch(r'(?:[BM]\.\s?[SA]\.?|B\.?Sc\.?|M\.?Sc\.?|MBA|Ph\.?D\.?)', _first.strip()) and _fi + 1 < len(_chunk):
                          _mj2 = _chunk[_fi + 1].strip()
                          if _mj2 and not re.search(r'\d|@', _mj2) and not re.search(r'University|College|Institute|Academy|School|جامعة|كلية|معهد', _mj2, re.I) and len(_mj2) <= 60: edu_item['major'] = _mj2
                  except Exception:
                      pass
          # Year
          _MON = r'(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?'   # parse38: a month-name range ('September 2013 - April 2015') keeps both ends as printed
          year_m = re.search(r'(?:' + _MON + r'\s+)?(?:20)\d{2}\s*[-–—]\s*(?:' + _MON + r'\s+)?(?:(?:20)\d{2}|' + PRESENT_RE + r')', edu_text) or re.search(r'(?:(?:20|٢٠)\d{2}\s*[-–—]\s*(?:(?:20|٢٠)\d{2}|' + PRESENT_RE + r')|(?:20|٢٠)\d{2})', edu_text)
          if year_m:
              edu_item['year'] = _norm_date_range(year_m.group(0).strip())
            
          # GPA
          gpa_m = re.search(r'(?:المعدل(?:\s*التراكمي)?|التقدير(?:\s*العام)?|GPA|Grade|Result|Classification)[:\s]*([0-9.]+\s*%(?:\s*\([^\)]+\))?|[^\n,;|]+)', edu_text, re.I)
          if gpa_m:
              edu_item['gpa'] = gpa_m.group(1).strip()
              _gm = re.fullmatch(r'([A-Za-z][\w-]*)\s+(\d+(?:\.\d+)?\s*%)', edu_item['gpa'])
              if _gm: edu_item['gpa'] = _gm.group(2) + ' ' + _gm.group(1)   # RTL extraction printed the text after the percent before it
              if re.fullmatch(r'\d+(?:\.\d+)?', edu_item['gpa']) and '%' in edu_text:
                  edu_item['gpa'] += '%'   # the source line itself carries the percent sign (printed on the other side of the number in RTL PDFs)
              _bm = re.search(r'(?:^|\s)([^\s|%]+)%\s*(?:المعدل|التقدير)', edu_text)   # RTL PDF extraction prints the trailing text before the label, glued to the percent sign
              if _bm and _bm.group(1) not in edu_item['gpa'] and not re.fullmatch(r'[\d.]+', _bm.group(1)):
                  edu_item['gpa'] = (edu_item['gpa'] + ' ' + _bm.group(1)).strip()
              _tail = edu_text[gpa_m.end():].split('\n')[0].strip(' |،,;-–—')
              if _tail and not re.search(r'(?:19|20)\d{2}', _tail) and edu_item['gpa'] and _tail not in edu_item['gpa']:
                  edu_item['gpa'] = (edu_item['gpa'] + ' ' + _tail).strip()   # free text written after the GPA stays in the field instead of being dropped
          else:
              pct_m = re.search(r'(\d+(?:\.\d+)?)\s*%', edu_text)
              if pct_m:
                  edu_item['gpa'] = pct_m.group(0)
                
          # Courses
          _eb = []
          for _bl in _chunk:
              if re.match(r'^\s*[•\u2022\-\*]', _bl): _eb.append(re.sub(r'^[\s•\u2022\-\*]+', '', _bl).strip())
              elif _eb and not re.search(r'(?:19|20)\d{2}', _bl) and _bl.strip() != edu_item['school']: _eb[-1] += ' ' + _bl.strip()
          courses_m = re.search(r'(?:المساقات(?:\s*المعتمدة)?|المقررات(?:\s*التخصصية)?|Key Courses|Relevant Coursework|Coursework|Courses)[:\s]*([^\n]+)', edu_text, re.I)
          if courses_m:
              edu_item['courses'] = courses_m.group(1).strip()
          elif _eb:
              data.setdefault('education_notes', []).extend(_eb)   # bullets under an education entry are kept as notes, not relabelled as coursework
            
          try:  # parse26: a school name hyphen-wrapped across two printed lines ('University of Wisconsin-' / 'Madison') keeps its second half
              if edu_item['school'].endswith('-'):
                  _wm2 = re.search(re.escape(edu_item['school']) + r'[ \t]*\n[ \t]*([A-Z][A-Za-z.\'\-]*)[ \t]*(?:\n|$)', edu_text)
                  if _wm2 and not re.search(r'\d', _wm2.group(1)): edu_item['school'] = edu_item['school'] + _wm2.group(1)
          except Exception:
              pass
          edu_item['school'] = edu_item['school'].strip(' ·•|,—–')
          try:   # parse41: (1) a school name wrapped over two lines ('Massachusetts Institute' / 'of Technology') keeps both lines; (2) a degree line that holds a school keyword ('High School Diploma') is not the school: the printed 'Gunn High School' line is
              if edu_item['school'] and not re.search(r'[\u0600-\u06FF]', edu_text):
                  _wm41 = re.search(re.escape(edu_item['school']) + r'[ \t]*\n[ \t]*(of[ \t]+[A-Z][\w&.\'\-]*(?:[ \t]+[A-Z][\w&.\'\-]*)?)[ \t]*(?:\n|$)', edu_text)
                  if _wm41: edu_item['school'] = edu_item['school'] + ' ' + _wm41.group(1).strip()
                  if edu_item['degree'] and re.match(r'^\s*(?:High School|Secondary School)\b', edu_item['school'], re.I) and edu_item['school'].lower().startswith(edu_item['degree'].lower()[:12]):
                      _hs = [x.strip() for x in edu_text.split('\n') if re.fullmatch(r"[A-Z][\w&.'\-]*(?:[ \t]+[A-Z][\w&.'\-]*)*[ \t]+(?:High School|Secondary School|Academy|School)", x.strip()) and not re.match(r'^(?:High School|Secondary School)\s+Diploma', x.strip(), re.I)]
                      if len(_hs) == 1: edu_item['school'] = _hs[0]
          except Exception:
              pass
          if edu_item['year'] and edu_item['degree'].endswith(edu_item['year']) and len(edu_item['degree']) > len(edu_item['year']) + 3: edu_item['degree'] = edu_item['degree'][:-len(edu_item['year'])].rstrip(' ,—–-|·')   # parse24: the year printed at the end of the degree line belongs to the year field
          if edu_item['school'] and edu_item['degree'].endswith(edu_item['school']) and len(edu_item['degree']) > len(edu_item['school']) + 3: edu_item['degree'] = edu_item['degree'][:-len(edu_item['school'])].rstrip(' ,—–-|·')   # parse25: 'Degree — School' on one line: the school belongs to the school field
          # parse38: a degree/major wrapped over several lines before the school line keeps every printed line (the wrapped words were dropped before)
          try:
              _L = [x.strip() for x in edu_text.split('\n')]
              _sch = edu_item['school']
              _si = next((i for i, x in enumerate(_L) if _sch and _sch in x), None)
              _di = next((i for i, x in enumerate(_L) if re.match(r'^(?:Bachelor|Master|Doctor|Ph\.?\s?D|Associate|Diploma|B\.?\s?Sc|M\.?\s?Sc|MBA)', x, re.I)), None)
              if _si is not None and _di is not None and _di < _si and edu_item['degree'] and not re.search(r'[\u0600-\u06FF]', edu_text):
                  _have = (edu_item['degree'] + ' ' + edu_item['major']).lower()
                  _ex = [x for x in _L[_di:_si] if x and not re.search(r'[\d|,]', x) and len(x.split()) <= 5 and x.lower() not in _have]
                  if _ex and len(_ex) <= 2: edu_item['major'] = (edu_item['major'] + ' ' + ' '.join(_ex)).strip()
          except Exception: pass
          data['education'].append(edu_item)

    # 5. Experience
    if 'experience' in sections:
        exp_lines = sections['experience']
        exp_lines = [_keep_src(_l, re.sub(r'[\u2060\ufeff]', '', _l)) for _l in exp_lines]   # invisible word-joiners around the dash break date detection
        # PDF text layers (LibreOffice/Skia) can split an inline date range
        # into three island lines: '...05/2023', '-', '01/2023'. Reassemble
        # them into one line so the range parses as a unit.
        _partial_end_re = re.compile(r'(?:\d{1,2}/)?20\d{2}\s*$')
        _dash_only_re = re.compile(r'^\s*[-–—]\s*$')
        _date_only_re = re.compile(r'^\s*(?:(?:\d{1,2}/)?20\d{2}|' + PRESENT_RE + r')\s*$')
        _merged = []
        _i = 0
        while _i < len(exp_lines):
            if (_i + 2 < len(exp_lines)
                    and _partial_end_re.search(exp_lines[_i])
                    and _dash_only_re.match(exp_lines[_i + 1])
                    and _date_only_re.match(exp_lines[_i + 2])):
                _merged.append(_ms(exp_lines[_i].rstrip() + ' - ' + exp_lines[_i + 2].strip(), exp_lines[_i], exp_lines[_i + 1], exp_lines[_i + 2]))
                _i += 3
            else:
                _merged.append(exp_lines[_i])
                _i += 1
        exp_lines = _merged
        _m2 = []; _i = 0
        while _i < len(exp_lines):
            if (_i + 1 < len(exp_lines) and re.search(r"\(?(?:\d{1,2}/)?20\d{2}\s*[-–—]\s*$", exp_lines[_i])
                    and re.match(r"^\s*(?:(?:\d{1,2}/)?20\d{2}|" + PRESENT_RE + r")\s*\)?\s*$", exp_lines[_i + 1])):
                _m2.append(_ms(exp_lines[_i].rstrip() + " " + exp_lines[_i + 1].strip(), exp_lines[_i], exp_lines[_i + 1])); _i += 2
            else:
                _m2.append(exp_lines[_i]); _i += 1
        exp_lines = _m2
        # Enhancv-style entries print Title, Company, then 'date  city' on three lines (no pipes). Fold the three lines into one 'Title | Company | City date' header so the entry parser reads role, company, city and date separately. Only when both lines above the date line are plain non-bullet, non-dated lines.
        _Yd = r'(?:(?:\d{1,2}/)?20\d{2})'
        _dl_re = re.compile(r'^\s*(' + _Yd + r'\s*[-–—]\s*(?:' + _Yd + r'|' + PRESENT_RE + r'))\s+(\S.*)$')
        _bul = ('•', '-', '*', '\u2022', '.', '◦')
        _f3 = []
        for _x in exp_lines:
            _mm = _dl_re.match(_x)
            if (_mm and len(_f3) >= 2 and not _f3[-1].startswith(_bul) and not _f3[-2].startswith(_bul)
                    and 2 <= len(_f3[-1]) <= 90 and 3 <= len(_f3[-2]) <= 90   # parse35: a two-character company (2U)
                    and '|' not in _f3[-1] and '|' not in _f3[-2]
                    and not re.search(r'\d{4}', _f3[-1] + _f3[-2])
                    and not _f3[-2][:1].islower() and not re.search(r'[.!?؟:;,]\s*$', _f3[-2])):
                _c = _f3.pop(); _t = _f3.pop()
                _f3.append(_msf(_t.strip() + ' | ' + _c.strip() + ' | ' + _mm.group(2).strip() + ' ' + _mm.group(1).strip(), {'role': _t, 'company': _c, 'city': _x, 'date': _x}, _t, _c, _x))
                PDF_IMPORT_WARNINGS.append('entry-title-company-date-folded')
            else:
                _f3.append(_x)
        _f4 = []
        _city_like = re.compile(r"^[A-Z][A-Za-z\.'\- ]{1,30},\s*[A-Z][A-Za-z]{1,14}$")
        _Ym = r'(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?' + _Yd
        _dateonly = re.compile(r'^\s*(' + _Ym + r'\s*[-–—]\s*(?:' + _Ym + r'|' + PRESENT_RE + r'))\s*$')
        for _x in _f3:
            _mm = _dateonly.match(_x)
            if (_mm and len(_f4) >= 3 and all(not l.startswith(_bul) and '|' not in l for l in _f4[-3:])
                    and _city_like.match(_f4[-1].strip()) and 2 <= len(_f4[-2]) <= 90 and 3 <= len(_f4[-3]) <= 90
                    and not re.search(r'\d{4}', _f4[-2] + _f4[-3]) and not re.search(r'[.!?؟:;,]\s*$', _f4[-3]) and not _f4[-3][:1].islower()):
                _c = _f4.pop(); _co = _f4.pop(); _t = _f4.pop()
                _f4.append(_msf(_t.strip() + ' | ' + _co.strip() + ' | ' + _c.strip() + ' ' + _mm.group(1).strip(), {'role': _t, 'company': _co, 'city': _c, 'date': _x}, _t, _co, _c, _x))
                PDF_IMPORT_WARNINGS.append('entry-title-company-city-date-folded')
            elif (_city_like.match(_x.strip()) and len(_f4) >= 3 and _dateonly.match(_f4[-1])
                    and all(not l.startswith(_bul) and '|' not in l for l in _f4[-3:-1])
                    and 3 <= len(_f4[-2]) <= 90 and 3 <= len(_f4[-3]) <= 90 and not re.search(r'\d{4}', _f4[-2] + _f4[-3])
                    and not re.search(r'[.!?؟:;,]\s*$', _f4[-3]) and not _f4[-3][:1].islower()):
                _d = _f4.pop(); _co = _f4.pop(); _t = _f4.pop()
                _f4.append(_msf(_t.strip() + ' | ' + _co.strip() + ' | ' + _x.strip() + ' ' + _dateonly.match(_d).group(1).strip(), {'role': _t, 'company': _co, 'city': _x, 'date': _d}, _t, _co, _d, _x))
                PDF_IMPORT_WARNINGS.append('entry-title-company-date-city-folded')
            elif (_mm and len(_f4) >= 2 and _city_like.match(_f4[-1].strip()) and re.search(r'\s[-–]\s', _f4[-2])
                    and not _f4[-2].startswith(_bul) and '|' not in _f4[-2] and 5 <= len(_f4[-2]) <= 90
                    and not re.search(r'\d{4}', _f4[-2]) and not re.search(r'[.!?؟:;,]\s*$', _f4[-2])):
                _c = _f4.pop(); _h = _f4.pop()
                _p1, _p2 = [z.strip() for z in re.split(r'\s+[-–]\s+', _h, maxsplit=1)]
                _role, _comp = (_p2, _p1) if (TITLE_KEYWORDS_RE.search(_p2) and not TITLE_KEYWORDS_RE.search(_p1)) else (_p1, _p2)
                _f4.append(_msf(_role + ' | ' + _comp + ' | ' + _c.strip() + ' ' + _mm.group(1).strip(), {'role': _h, 'company': _h, 'city': _c, 'date': _x}, _h, _c, _x))
                PDF_IMPORT_WARNINGS.append('entry-header-city-date-folded')
            elif (len(_f4) >= 2 and re.match(r'^\s*[A-Z][A-Za-z\.\'\- ]{1,30},\s*[A-Z][A-Za-z]{1,14}\s*\|\s*' + _Ym + r'\s*[-–—]\s*(?:' + _Ym + r'|' + PRESENT_RE + r')\s*$', _x)
                    and all(not l.startswith(_bul) and '|' not in l for l in _f4[-2:])
                    and 3 <= len(_f4[-1]) <= 90 and 3 <= len(_f4[-2]) <= 90
                    and not re.search(r'\d{4}', _f4[-1] + _f4[-2]) and not re.search(r'[.!?؟:;,]\s*$', _f4[-2])):
                _co = _f4.pop(); _t = _f4.pop()
                _cc, _dd = [z.strip() for z in _x.split('|', 1)]
                _f4.append(_msf(_t.strip() + ' | ' + _co.strip() + ' | ' + _cc + ' ' + _dd, {'role': _t, 'company': _co, 'city': _x, 'date': _x}, _t, _co, _x))
                PDF_IMPORT_WARNINGS.append('entry-title-company-citydate-folded')
            elif (len(_f4) >= 1 and re.match(r"^\s*\S.{1,70}?\s*[·•]\s*[A-Z][A-Za-z\.'\- ]{1,30},\s*[A-Z]{2}\s*(?=" + _Ym + r"\s*[-–—])", _x)
                    and not _f4[-1].startswith(_bul) and '|' not in _f4[-1] and 3 <= len(_f4[-1]) <= 90
                    and not re.search(r'\d{4}', _f4[-1]) and not re.search(r'[.!?؟:;,]\s*$', _f4[-1])):
                _gm = re.match(r"^\s*(\S.{1,70}?)\s*[·•]\s*([A-Z][A-Za-z\.'\- ]{1,30},\s*[A-Z]{2})\s*(" + _Ym + r"\s*[-–—]\s*(?:" + _Ym + r"|" + PRESENT_RE + r"))\s*$", _x)
                if _gm:
                    _t = _f4.pop()
                    _f4.append(_msf(_t.strip() + ' | ' + _gm.group(1).strip() + ' | ' + _gm.group(2).strip() + ' ' + _gm.group(3).strip(), {'role': _t, 'company': _x, 'city': _x, 'date': _x}, _t, _x))
                    PDF_IMPORT_WARNINGS.append('entry-title-company-city-gluedate-folded')
                else:
                    _f4.append(_x)
            else:
                _f4.append(_x)
        exp_lines = _f4
        cur_exp = None
        pending_date = ''
        pending_city = ''
        _Y = r'(?:(?:\d{1,2}/|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+|(?:يناير|فبراير|مارس|أبريل|إبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر|كانون\s+(?:الثاني|الأول)|تشرين\s+(?:الأول|الثاني)|شباط|آذار|نيسان|أيار|حزيران|تموز|آب|أيلول)\s+)?(?:20|٢٠)\d{2})'
        _SEP = r'(?:[-–—]|\bto\b|\buntil\b)'   # 'Dec 2022 to Present' is a date range too
        date_range_re = _Y + r'\s*' + _SEP + r'\s*(?:' + _Y + r'|' + PRESENT_RE + r')|(?:' + PRESENT_RE + r')\s*' + _SEP + r'\s*' + _Y
        date_range_re = '(?i:' + date_range_re + ')'
        _sn = {'obj': None, 'val': {}, 'line': None}
        def _flush_src():
            ce = cur_exp; ln = _sn['line']
            if ce is None or ln is None: return
            src = getattr(ln, 'src', None)
            _dl = _dlist(ln)
            base = _sn['val'] if _sn['obj'] is ce else {}
            for _f in ('company', 'role', 'city', 'date'):
                if ce[_f] and ce[_f] != base.get(_f) and _dl:
                    ce.setdefault('_dsrcf', {})[_f] = [list(t) for t in _dl]
            for _f in ('company', 'role', 'city', 'date'):
                if ce[_f] and ce[_f] != base.get(_f) and src:
                    ce.setdefault('_src', {})[_f] = list(src)
            _fsm = getattr(ln, 'fsrc', None)
            if _fsm:
                for _f in ('company', 'role', 'city', 'date'):
                    if ce[_f] and ce[_f] != base.get(_f) and _f in _fsm and _f not in ce.get('_src', {}):
                        ce.setdefault('_src', {})[_f] = list(_fsm[_f])
            _od = base.get('details', ''); _nd = ce['details']
            if _nd != _od and src and _nd.startswith(_od):
                ce.setdefault('_dsrc', []).append(list(src))
            elif _nd != _od: ce.setdefault('_dsrc', []).append(None)
        for _li, line in enumerate(exp_lines):
            _flush_src()
            # a repeated section heading on a continuation page ('EXPERIENCE · CONTINUED') is not part of any entry; the source file keeps it where it is
            if re.match(r'^\s*(?:work\s+)?experience\s*[·|\-–—:]?\s*(?:continued|cont\.?)\s*$', line, re.I):
                continue
            _sn['obj'] = cur_exp; _sn['val'] = dict(cur_exp) if cur_exp else {}; _sn['line'] = line
            # A header line carries a date range or pipe separators; a bare
            # '—' line without dates is a Company — City continuation.
            dm = re.search(date_range_re, line)
            is_head = ('|' in line or dm) and not line.startswith(('•', '-', '*'))
            # General layouts: a short non-bullet line such as 'Role - Company' or 'Role, Company' whose NEXT
            # line carries the date range is an entry header even without a date or pipe of its own.
            _nxt = exp_lines[_li + 1] if _li + 1 < len(exp_lines) else ''
            if pending_date and not dm and not line.startswith(('•', '-', '*', '\u2022', '.')) and len(line.split()) <= 2 and not re.search(r'\d', line) and not COMPANY_MARKERS_RE.search(line):
                pending_city = line.strip(' .|')
                continue
            if pending_date and not is_head and not dm and not line.startswith(('•', '-', '*', '\u2022', '.')) and 4 <= len(line) <= 110:
                is_head = True
            if (not is_head and not line.startswith(('•', '-', '*', '\u2022')) and 4 <= len(line) <= 110
                    and not re.search(r'[.!؟]\s*$', line) and re.search(date_range_re, _nxt) and not re.search(date_range_re, line)
                    and not (cur_exp and cur_exp['details'] and _nxt.count('|') >= 2)):   # parse29: with details already collected, a NEXT line that is itself a full 'Role | Company | City | dates' header means this line is the previous entry's last bullet, not a new entry
                is_head = True
            if is_head and dm:
                # A standalone date-island line (common when PDF extraction
                # splits the date from its header) must not start a new
                # entry: attach it to the current entry, or buffer it for
                # the next one when it precedes its header.
                rest_probe = (line[:dm.start()] + ' ' + line[dm.end():])
                probe_parts = [_strip_unbalanced(p) for p in re.split(r'\s*[|—]\s*', rest_probe)]
                probe_parts = [p for p in probe_parts if p]
                if (cur_exp and not cur_exp['date'] and (cur_exp['role'] or cur_exp['company']) and not cur_exp['details']
                        and len(probe_parts) == 1 and len(probe_parts[0].split()) <= 3 and not COMPANY_MARKERS_RE.search(probe_parts[0])):
                    cur_exp['date'] = _norm_date_range(dm.group(0).strip())
                    if (cur_exp['company'] and not cur_exp['city'] and probe_parts[0].lower() in _ORG_TAIL_WORDS
                            and probe_parts[0] not in KNOWN_CITIES):
                        cur_exp['company'] = cur_exp['company'] + ' ' + probe_parts[0]   # wrapped company name, not a city
                    elif not cur_exp['city']:
                        cur_exp['city'] = probe_parts[0]
                    continue
                if not probe_parts:
                    nd = _norm_date_range(dm.group(0).strip())
                    if cur_exp and not cur_exp['date'] and (cur_exp['role'] or cur_exp['company'] or cur_exp['details']):
                        cur_exp['date'] = nd
                    else:
                        pending_date = nd
                    continue
            # 'Role | dates' on one line and 'Company | City, ST' on the next: the second line completes the same entry (company and city), it is not a new entry
            if is_head and not dm and cur_exp and cur_exp['role'] and cur_exp['date'] and not cur_exp['company'] and not cur_exp['city'] and not cur_exp['details'] and '|' in line and not line.startswith(('•', '-', '*', '\u2022')):
                _cp = [x.strip() for x in re.split(r'\s*\|\s*', line) if x.strip()]
                if len(_cp) == 2 and re.match(r"^[A-Z][A-Za-z.' -]+,\s*[A-Z]{2}$", _cp[1]) and not re.search(r'\d', _cp[0]):
                    cur_exp['company'], cur_exp['city'] = _cp[0], _cp[1]
                    continue
            # 'Role' on its own line, then 'Company - City | dates': the second line completes the same entry (company, city, date); it is not a new entry
            if is_head and dm and cur_exp and cur_exp['role'] and not cur_exp['date'] and not cur_exp['company'] and not cur_exp['city'] and not cur_exp['details'] and not line.startswith(('•', '-', '*', '\u2022')):
                _rest2 = line[:dm.start()] + ' ' + line[dm.end():]
                _cp2 = [_strip_unbalanced(x) for x in re.split(r'\s*[|—–]\s*', _rest2)]; _cp2 = [x for x in _cp2 if x]
                if len(_cp2) == 2 and not re.search(r'\d', _cp2[0]) and not TITLE_KEYWORDS_RE.search(_cp2[0]):
                    cur_exp['company'], cur_exp['city'] = _cp2[0], _cp2[1]
                    cur_exp['date'] = _norm_date_range(dm.group(0).strip())
                    continue
            if is_head:
                if cur_exp and (cur_exp['role'] or cur_exp['company'] or cur_exp['details']):
                    data['experience'].append(cur_exp)
                cur_exp = {'company': '', 'role': '', 'city': '', 'date': '', 'details': ''}
                if pending_date:
                    cur_exp['date'] = pending_date
                    pending_date = ''
                if pending_city:
                    cur_exp['city'] = pending_city
                    pending_city = ''
                rest = line
                if dm:
                    cur_exp['date'] = _norm_date_range(dm.group(0).strip())
                    rest = (rest[:dm.start()] + ' ' + rest[dm.end():])
                parts = [_strip_unbalanced(p) for p in re.split(r'\s*[|—]\s*', rest)]
                parts = [p for p in parts if p]
                if len(parts) >= 3:
                    cur_exp['role'], cur_exp['company'], cur_exp['city'] = parts[0], parts[1], parts[2]
                elif len(parts) == 2:
                    cur_exp['role'], cur_exp['company'] = parts
                elif parts and re.search(r'[ \u00a0\t]{2,}', parts[0]) and len(re.split(r'[ \u00a0\t]{2,}', parts[0])) == 2 and all(len(x.strip()) >= 2 for x in re.split(r'[ \u00a0\t]{2,}', parts[0])):
                    # 'Role   Company' separated only by a run of spaces/tab (the date is already split off): role and company, never one field
                    cur_exp['role'], cur_exp['company'] = [x.strip() for x in re.split(r'[ \u00a0\t]{2,}', parts[0])]
                elif parts:
                    _sp = re.split(r'\s+(?:@|at)\s+|\s+[-–]\s+|[,،]\s+', parts[0], maxsplit=1)
                    if len(_sp) == 2 and len(_sp[0].strip()) >= 2 and len(_sp[1].strip()) >= 2:
                        cur_exp['role'], cur_exp['company'] = _sp[0].strip(), _sp[1].strip()
                    else:
                        cur_exp['role'] = parts[0]
                # 'Company, City, ST' in one cell (no separator before the city): the city and state are the city field, the source line keeps them in place
                if cur_exp['company'] and not cur_exp['city']:
                    _cm = re.match(r'^(.{2,}?),\s*([A-Z][A-Za-z.'' -]{1,30},\s*[A-Z]{2})\s*$', cur_exp['company'])
                    if _cm and not re.search(r'\d', _cm.group(1)):
                        cur_exp['company'], cur_exp['city'] = _cm.group(1).strip(), _cm.group(2).strip()
                # Mixed layouts can put the organization before the role.
                # Swap only when the markers clearly disagree with the
                # positional assignment (org word in role slot AND role
                # keyword in company slot); otherwise leave as extracted.
                if (cur_exp['role'] and cur_exp['company']
                        and COMPANY_MARKERS_RE.search(cur_exp['role'])
                        and TITLE_KEYWORDS_RE.search(cur_exp['company'])
                        and not COMPANY_MARKERS_RE.search(cur_exp['company'])):
                    cur_exp['role'], cur_exp['company'] = cur_exp['company'], cur_exp['role']
            elif '\u00b7' in line and cur_exp and cur_exp['role'] and cur_exp['date'] and not cur_exp['company'] and not cur_exp['city'] and not cur_exp['details'] and not line.startswith(('•', '-', '*', '\u2022')) and len([x for x in re.split(r'\s*\u00b7\s*', line) if x.strip()]) == 2 and not re.search(r'\d', re.split(r'\s*\u00b7\s*', line)[0]) and len(line) <= 90:
                # 'Company  ·  City, ST' directly under 'Role + dates': company and city of the same entry (the source line stays where it is)
                _cp3 = [x.strip() for x in re.split(r'\s*\u00b7\s*', line) if x.strip()]
                cur_exp['company'], cur_exp['city'] = _cp3[0], _cp3[1]
            elif ('—' in line or ' – ' in line) and cur_exp and not cur_exp['company'] and not cur_exp['details']:
                parts = [p.strip() for p in re.split(r'\s*[—–]\s*', line) if p.strip()]
                if parts:
                    cur_exp['company'] = parts[0]
                if len(parts) > 1:
                    cur_exp['city'] = parts[1]
            else:
                # Some templates print the organization and city as bare
                # lines right after the header line, with no '|' or '—'
                # separators. Map them to company/city only under strict
                # guards: entry just started (no details yet), line is not a
                # bullet, organization marker for company, known-city list
                # for city. Anything else stays in details unchanged.
                if cur_exp and not line.startswith(('•', '-', '*', '.', '◦', '\u2022', '\u2023')):
                    bare = line.strip(' .')
                    if not cur_exp['city'] and bare in KNOWN_CITIES:
                        cur_exp['city'] = bare
                        continue
                    if (not cur_exp['details'] and not cur_exp['company'] and 2 <= len(bare) <= 60
                            and COMPANY_MARKERS_RE.search(bare) and not _looks_like_person_name(bare)):
                        cur_exp['company'] = bare
                        continue
                if not cur_exp:
                    cur_exp = {'company': '', 'role': '', 'city': '', 'date': '', 'details': ''}  # never invent a role
                clean_bullet = re.sub(r'^\s*(?:[•\-\*\u2022\u2023\u25E6\u2043\u2219\.\)]+|\d{1,2}[\.\)](?=\s))\s*', '', line).strip()
                if clean_bullet:
                    if (cur_exp['details'] and not re.match(r'^\s*[•\-\*‣◦⁃∙\.\)]|^\s*\d{1,2}[\.\)](?=\s)', line) and (clean_bullet[:1].islower() or cur_exp['details'].split('\n')[-1].split()[-1:] in (['for'],['of'],['to'],['by'],['in'],['and'],['with'],['the'],['a'],['an'],['over'],['across']))
                            and not re.search(r'[.!?؟:;]\s*$', cur_exp['details'].split('\n')[-1])):
                        cur_exp['details'] += ' ' + clean_bullet   # wrapped bullet continuation
                    elif cur_exp['details']:
                        cur_exp['details'] += '\n' + clean_bullet
                    else:
                        cur_exp['details'] = clean_bullet
        _flush_src()
        if cur_exp and (cur_exp['role'] or cur_exp['company'] or cur_exp['details']):
            data['experience'].append(cur_exp)

    # 6. Projects
    if 'projects' in sections:
        proj_lines = sections['projects']
        cur_proj = None
        for line in proj_lines:
            is_head = ('|' in line or '—' in line) and not line.startswith(('•', '-', '*')) and not line.startswith('مشروع')
            if is_head and (not cur_proj or cur_proj['details']):
                if cur_proj and (cur_proj['name'] or cur_proj['details']):
                    data['projects'].append(cur_proj)
                cur_proj = {'name': '', 'role': '', 'tech': '', 'details': ''}
                parts = re.split(r'\s*[|—]\s*', line)
                cur_proj['name'] = parts[0].strip()
                if len(parts) > 1:
                    cur_proj['role'] = parts[1].strip()
            else:
                if not cur_proj:
                    cur_proj = {'name': '', 'role': '', 'tech': '', 'details': ''}
                tech_m = re.match(r'^(?:التقنيات|Core Technologies|Technologies|Technology|Tech Stack|Tech)(?![A-Za-z])\s*:?\s*(.*?)\s*:?\s*$', line)
                if tech_m and ('التقنيات' in line or 'Tech' in line):
                    cur_proj['tech'] = tech_m.group(1).strip()
                else:
                    clean_b = re.sub(r'^[\s•\-\*\u2022\u2023\u25E6\u2043\u2219\d\.\)]+\s*', '', line).strip()
                    if clean_b:
                        if not cur_proj['name']:
                            _pm = re.match(r'^(.{3,60}?)\s*[:：]\s+(.{20,})$', clean_b)
                            if _pm and len(_pm.group(1)) <= 45:
                                cur_proj['name'] = _pm.group(1).strip()
                                cur_proj['details'] = _pm.group(2).strip()
                            else:
                                _nr = re.split(r'\s+–\s+', clean_b)
                                if len(_nr) == 2 and 0 < len(_nr[1].split()) <= 3 and not re.search(r'\d', _nr[1]): cur_proj['name'], cur_proj['role'] = _nr[0].strip(), _nr[1].strip()   # parse27: 'Project – Role' on one line
                                else: cur_proj['name'] = clean_b
                        elif not cur_proj['role'] and not cur_proj['details'] and len(clean_b) <= 60 and not re.search(r'20\d{2}', clean_b) and not line.lstrip().startswith(('•', '-', '*')):
                            cur_proj['role'] = clean_b
                        elif clean_b != cur_proj['name'] and clean_b not in cur_proj['details']:
                            if cur_proj['details']:
                                cur_proj['details'] += '\n' + clean_b
                            else:
                                cur_proj['details'] = clean_b
        if cur_proj and (cur_proj['name'] or cur_proj['details']):
            if not cur_proj['name']:
                cur_proj['name'] = ''  # never invent a project name
            data['projects'].append(cur_proj)

    # 7. Skills
    if 'skills' in sections:
        skills_lines = sections['skills']
        def norm_skill_line(text):
            # Collapse runs of spaces/non-breaking spaces (from tab or chip
            # separators in the source DOCX) to the canonical double-nbsp.
            return re.sub(r'[\u00a0 ]{2,}', '\u00a0\u00a0', text).strip('\u00a0 ')
        skill_label_map = [
            (r'^(?:المهارات التقنية|Technical Skills|Technical\s*:)[:\s]*', 'technical'),
            (r'^(?:الأدوات والبرمجيات|الأدوات|Tools & Platforms|Tools & Software|Tools)[:\s]*', 'tools'),
            (r'^(?:المهارات الشخصية والتنظيمية|المهارات الشخصية|Professional Skills|Soft Skills)[:\s]*', 'soft'),
            (r'^(?:اللغات|Languages)[:\s]*', 'languages'),
        ]
        current_skill_key = None
        for line in skills_lines:
            matched_key = None
            for pattern, key in skill_label_map:
                if re.search(pattern, line, re.I):
                    matched_key = key
                    remainder = norm_skill_line(re.sub(pattern, '', line, flags=re.I))
                    if remainder:
                        data['skills'][key] = remainder
                    current_skill_key = key
                    break
            if matched_key is not None:
                continue
            _gi = skills_lines.index(line) if line in skills_lines else -1
            if (_gi >= 0 and '\u00a0\u00a0' not in line and len(line.split()) <= 4 and re.search(r'(?:Development|Management|Design|Frameworks?|Libraries|Tools|Technologies|Databases?|Security|Cloud|DevOps|Testing|Programming|Skills)$', line.strip(), re.I)
                    and _gi + 1 < len(skills_lines) and '\u00a0\u00a0' in skills_lines[_gi + 1]):
                data.setdefault('skill_groups', []).append(line.strip()); continue   # a group heading, not a skill
            # Unlabeled line: continuation of the most recent label's item
            # list (label-only header line, one item per line in the source),
            # else first unlabeled content is the technical line.
            target = current_skill_key or 'technical'
            if target and line:
                cleaned = norm_skill_line(line)
                _prev = data['skills'][target]
                if _prev and (';' in _prev or ',' in _prev) and not re.search(r'[;,،]\s*$', _prev.replace('\u00a0', ' ')) and re.search(r'[;,،]', cleaned) is not None and '\u00a0\u00a0' not in _prev.split(';')[-1].split(',')[-1] and _prev.split(';')[-1].split(',')[-1].strip() and not re.search(r'[;,،]\s*$', _prev):
                    data['skills'][target] = _prev + ' ' + cleaned   # a wrapped item of a ;/, separated list continues the previous item
                else:
                    data['skills'][target] = (data['skills'][target] + '\u00a0\u00a0' + cleaned) if data['skills'][target] else cleaned

    # Standalone LANGUAGES / اللغات section: keep its lines as the languages skill, never as certificates.
    if sections.get('langsec'):
        _ll = [l.strip() for l in sections['langsec'] if l and l.strip()]
        _lvl = re.compile(r'^(?:native|mother tongue|fluent|advanced|upper[- ]intermediate|intermediate|elementary|basic|beginner|proficient|professional|conversational|bilingual|c[12]|b[12]|a[12])(?:\s+(?:proficiency|level))?$', re.I)
        _pairs = []; _ok = bool(_ll)
        for _i3 in range(0, len(_ll), 2):
            if _i3 + 1 < len(_ll) and _lvl.match(_ll[_i3 + 1]) and not _lvl.match(_ll[_i3]): _pairs.append(_ll[_i3] + ' (' + _ll[_i3 + 1] + ')')
            elif _i3 + 1 >= len(_ll) and not _lvl.match(_ll[_i3]): _pairs.append(_ll[_i3])
            else: _ok = False; break
        lang_text = ', '.join(_pairs) if (_ok and any('(' in x for x in _pairs)) else '\u00a0\u00a0'.join(l for l in sections['langsec'] if l)
        if lang_text and not data['skills'].get('languages'):
            data['skills']['languages'] = lang_text

    if sections.get('achievements'):
        data['achievements'] = '\n'.join(re.sub(r'^[\s•\-\*\u2022\u2023\u25E6\u2043\u2219\uf0b7]+', '', l).strip() for l in sections['achievements'] if l and l.strip())

    # 8. Certifications
    if 'certs' in sections:
        certs_lines = sections['certs']
        _cm_lines = []
        _wrapjoin = {}
        try:
            # parse44: a PDF certificate that wraps onto a second printed line is ONE entry. Decided from the printed line pitch (a wrapped line sits ~1.16-1.23 font sizes below, a new list entry >=1.4), only for consecutive lines at the same left edge
            _fp = globals().get('file_path')
            if _fp and str(_fp).lower().endswith('.pdf'):
                import fitz as _fz2
                _norm2 = lambda t: re.sub(r'\s+', ' ', t or '').strip()
                _pos = {}
                with _fz2.open(_fp) as _d2:
                    for _pi, _pg2 in enumerate(_d2):
                        for _b2 in _pg2.get_text('dict').get('blocks', []):
                            for _l2 in _b2.get('lines', []):
                                _t2 = _norm2(''.join(x['text'] for x in _l2['spans']))
                                if _t2 and _l2['spans']: _pos.setdefault(_t2, []).append((_pi, _l2['bbox'][0], _l2['bbox'][1], _l2['spans'][0]['size']))
                _prevp = None
                for _ix, _cl0 in enumerate(certs_lines):
                    _c0 = _pos.get(_norm2(_cl0)); 
                    if _c0 and len(_c0) == 1 and _prevp is not None and _ix > 0:
                        _a, _b = _prevp, _c0[0]
                        if _a[0] == _b[0] and abs(_a[1] - _b[1]) <= 6 and 0 < _b[2] - _a[2] <= 1.3 * _b[3]: _wrapjoin[_ix] = True
                    _prevp = _c0[0] if (_c0 and len(_c0) == 1) else None
        except Exception:
            _wrapjoin = {}
        for _ix, _cl in enumerate(certs_lines):
            _ct = _cl.strip()
            if _cm_lines and _wrapjoin.get(_ix):
                _cm_lines[-1] = _cm_lines[-1].rstrip() + ('' if re.search(r'\w-\s*$', _cm_lines[-1]) else ' ') + _ct
                continue
            if _cm_lines and _ct and (_ct.startswith('(') or (len(_ct.split()) == 1 and len(_ct) <= 12 and len(_cm_lines[-1]) >= 20 and not re.search(r'20\d{2}', _ct))
                                      or re.search(r'(?:\b(?:from|of|and|for|the|in|at|by|with)|[:,&-])\s*$', _cm_lines[-1])):
                _cm_lines[-1] = _cm_lines[-1].rstrip() + ('' if re.search(r'\w-\s*$', _cm_lines[-1]) else ' ') + _ct   # a wrapped certificate line continues the previous one
            else:
                _cm_lines.append(_cl)
        certs_lines = _cm_lines
        for line in certs_lines:
            clean_c = re.sub(r'^[\s•\-\*\u2022\u2023\u25E6\u2043\u2219\d\.\)]+\s*', '', line).strip()
            if clean_c:
                year_m = re.search(r'\b(20\d{2})\b', clean_c)
                yr = year_m.group(1) if year_m else ''
                name = re.sub(r'\s*\(?20\d{2}\)?\s*', '', clean_c).strip()
                name = re.sub(r'\s*[-–—|,]+\s*$', '', name).strip()   # separator left dangling after the year was lifted out
                parts = re.split(r'\s*[|—–]\s*', name)
                cert_name = parts[0].strip()
                issuer = parts[1].strip() if len(parts) > 1 else ''
                data['certifications'].append({'name': cert_name, 'issuer': issuer, 'year': yr})

    # parse33: layouts that print 'Role <date>' and then 'Company <same date>' as two lines of ONE job were read as two entries
    # (role-only row + company-as-role row). Merge ONLY when the whole experience list follows that pairing exactly:
    # every pair is (no company, no city, no details, role, date) + (no company, no city, details, name, the SAME date),
    # and the two source paragraphs are adjacent. Anything else is left untouched.
    def _merge_role_company_pairs(exps):
        try:
            n = len(exps)
            if n < 4 or n % 2:
                return exps
            def _para(e, k):
                v = (e.get('_dsrcf') or {}).get(k) or []
                return v[0][1] if v and v[0] and len(v[0]) > 1 and isinstance(v[0][1], int) else None
            for i in range(0, n, 2):
                a_, b_ = exps[i], exps[i + 1]
                if a_.get('company') or b_.get('company') or a_.get('city') or b_.get('city'):
                    return exps
                if a_.get('details') or not b_.get('details'):
                    return exps
                if not a_.get('role') or not b_.get('role') or not a_.get('date') or a_.get('date') != b_.get('date'):
                    return exps
                pa, pb = _para(a_, 'role'), _para(b_, 'role')
                if pa is None or pb is None or pb != pa + 1:
                    return exps
            out = []
            for i in range(0, n, 2):
                a_, b_ = exps[i], exps[i + 1]
                fa, fb = a_.get('_dsrcf') or {}, b_.get('_dsrcf') or {}
                m = dict(b_)
                m['company'] = b_['role']
                m['role'] = a_['role']
                m['date'] = a_['date']
                m['_dsrcf'] = {'role': fa.get('role') or [], 'company': fb.get('role') or [], 'date': (fa.get('date') or []) + (fb.get('date') or [])}
                out.append(m)
            return out
        except Exception:
            return exps
    if data.get('experience'):
        data['experience'] = _merge_role_company_pairs(data['experience'])

    exp_src = []
    for _e in data.get('experience') or []:
        exp_src.append({'fields': _e.pop('_src', {}), 'details': _e.pop('_dsrc', []), 'dfields': _e.pop('_dsrcf', {})})
    return {
        'success': True,
        'expSrc': exp_src,
        'language': 'ar' if is_ar else 'en',
        'data': data,
        'fieldSrc': field_src
    }

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(json.dumps({'success': False, 'error': 'No file path provided'}))
        sys.exit(1)
    file_path = sys.argv[1]
    if file_path.lower().endswith('.docx'):
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import zip_guard
        bad = zip_guard.check_zip(file_path, strict=False)
        if bad:
            print(json.dumps({'success': False, 'error': 'unsafe or invalid DOCX: ' + bad}))
            sys.exit(3)
    paras = extract_text_from_file(file_path)
    _dprov = None
    if file_path.lower().endswith('.docx'):
        import hashlib
        _dprov = {'sha1': hashlib.sha1(open(file_path, 'rb').read()).hexdigest(), 'lines': [{'t': str(p), 's': ([list(t) for t in p.dsrcs] if getattr(p, 'dsrcs', None) else ([list(p.dsrc)] if getattr(p, 'dsrc', None) else []))} for p in paras]}
    res = parse_resume_paragraphs(paras)
    if _dprov: res['_docxProv'] = _dprov
    # parse34: a Word entry whose role line has NO date was read as an empty row (role text parked in details, no source) followed by a
    # row with the company in the role field and the city in the company field. Repair ONLY that exact signature, and only when the source
    # paragraphs prove it: the role text is exactly one source paragraph, the next paragraph is the line both company and city came from.
    try:
        if _dprov and isinstance(res.get('data'), dict):
            _ex, _es = res['data'].get('experience') or [], res.get('expSrc') or []
            _pl = {}
            for _ln in _dprov['lines']:
                if _ln.get('s') and len(_ln['s'][0]) > 1 and isinstance(_ln['s'][0][1], int):
                    _pl.setdefault(_ln['s'][0][1], []).append(_ln)
            def _pidx(e_s, k):
                v = ((e_s or {}).get('dfields') or {}).get(k) or []
                return v[0][1] if v and v[0] and len(v[0]) > 1 and isinstance(v[0][1], int) else None
            _o2, _s2, _i = [], [], 0
            while _i < len(_ex):
                a = _ex[_i]
                b = _ex[_i + 1] if _i + 1 < len(_ex) else None
                ok = False
                if b is not None and len(_es) == len(_ex):
                    at = (a.get('details') or '').strip()
                    if (not a.get('company') and not a.get('role') and not a.get('city') and not a.get('date') and at and '\n' not in at and len(at) <= 80
                            and not re.search(r'[.!?]\s*$', at) and TITLE_KEYWORDS_RE.search(at)
                            and not b.get('city') and not b.get('date') and b.get('role') and b.get('company') and b.get('details')
                            and not TITLE_KEYWORDS_RE.search(b['role'])
                            and _pidx(_es[_i + 1], 'role') is not None and _pidx(_es[_i + 1], 'role') == _pidx(_es[_i + 1], 'company')):
                        pb = _pidx(_es[_i + 1], 'role')
                        ca = _pl.get(pb - 1, [])
                        if len(ca) == 1 and ca[0]['t'].strip() == at and len(_pl.get(pb, [])) == 1 and b['role'] in _pl[pb][0]['t'] and b['company'] in _pl[pb][0]['t']:
                            m = dict(b); m['role'] = at; m['company'] = b['role']; m['city'] = b['company']
                            e2 = dict(_es[_i + 1]); df = dict(e2.get('dfields') or {})
                            df['role'] = [list(ca[0]['s'][0])]; df['company'] = _es[_i + 1]['dfields']['role']; df['city'] = _es[_i + 1]['dfields']['company']
                            e2['dfields'] = df
                            _o2.append(m); _s2.append(e2); _i += 2; ok = True
                if not ok:
                    _o2.append(a)
                    if len(_es) == len(_ex): _s2.append(_es[_i])
                    _i += 1
            if len(_o2) != len(_ex):
                res['data']['experience'] = _o2; res['expSrc'] = _s2
    except Exception:
        pass
    def _pua(x):
        # private-use glyphs (symbol-font bullets such as U+F0B7) are list markers, never field content
        if isinstance(x, str):
            y = re.sub(r'^[ \t]*[\uf000-\uf8ff][ \t]*', '', x, flags=re.M)
            y = re.sub(r'[ \t]*[\uf000-\uf8ff]+[ \t]*', ' ', y)
            return y.strip()
        if isinstance(x, list): return [_pua(v) for v in x]
        if isinstance(x, dict): return {k: _pua(v) for k, v in x.items()}
        return x
    if isinstance(res.get('data'), dict):
        res['data'] = _pua(res['data'])
    try:
        # parse47: a PDF degree printed over two lines at wrap pitch ("Master of Human Resource" / "Management") is ONE degree, not degree + major. Decided from the printed geometry: same left edge, same page, line pitch <= 1.3 font sizes (a separate major line sits >= 1.4 sizes below). Only fires when both strings are unique lines in the PDF.
        if file_path.lower().endswith('.pdf') and isinstance(res.get('data'), dict) and any((_e.get('degree') and _e.get('major')) for _e in (res['data'].get('education') or []) if isinstance(_e, dict)):
            import fitz as _fz3
            _nz = lambda t: re.sub(r'\s+', ' ', t or '').strip()
            _pp = {}
            with _fz3.open(file_path) as _d3:
                for _pi3, _pg3 in enumerate(_d3):
                    for _b3 in _pg3.get_text('dict').get('blocks', []):
                        for _l3 in _b3.get('lines', []):
                            _t3 = _nz(''.join(x['text'] for x in _l3['spans']))
                            if _t3 and _l3['spans']: _pp.setdefault(_t3, []).append((_pi3, _l3['bbox'][0], _l3['bbox'][1], _l3['spans'][0]['size']))
            for _e in res['data'].get('education') or []:
                if not isinstance(_e, dict): continue
                _dg, _mj = _nz(_e.get('degree')), _nz(_e.get('major'))
                if _dg and _mj and len(_pp.get(_dg, [])) == 1 and len(_pp.get(_mj, [])) == 1:
                    _a3, _b3 = _pp[_dg][0], _pp[_mj][0]
                    if _a3[0] == _b3[0] and abs(_a3[1] - _b3[1]) <= 6 and 0 < _b3[2] - _a3[2] <= 1.3 * _b3[3]:
                        _e['degree'] = _dg + ' ' + _mj
                        _e['major'] = ''
                        PDF_IMPORT_WARNINGS.append('degree-joined-from-wrapped-lines-review')
    except Exception:
        pass
    try:
        for _e in (res.get('data') or {}).get('experience', []) or []:
            for _k in ('company', 'role', 'city'):
                if isinstance(_e.get(_k), str): _e[_k] = _e[_k].strip(' ,،;|-–—')
    except Exception:
        pass
    # Hyperlink annotations (PDF) carry the real URL behind a text label such as 'LinkedIn': keep it unaltered in the empty profile field.
    try:
        if file_path.lower().endswith('.pdf') and isinstance(res.get('data'), dict):
            import fitz as _fz
            _uris = [l.get('uri') for _p in _fz.open(file_path) for l in _p.get_links() if l.get('uri')]
            for _u in _uris:
                if 'linkedin.com' in _u and not res['data'].get('linkedin'): res['data']['linkedin'] = _u
                elif 'github.com' in _u and not res['data'].get('github'): res['data']['github'] = _u
                elif not any(k in _u for k in ('linkedin.com', 'github.com', 'mailto:', 'tel:')) and not res['data'].get('website'): res['data']['website'] = _u
            # parse39 (PDF only): the header's location line can be ordered after the last job by the text extractor; it then ends that job's details as a stray bullet. Its own source line number lies far BEFORE the job's other lines (it is a header line), so it is moved to the profile city (its real place), never dropped.
            try:
                _d39 = res['data']; _ex39 = _d39.get('experience') or []; _es39 = res.get('expSrc') or []
                for _i39, _e39 in enumerate(_ex39):
                    _ln = [x for x in str(_e39.get('details', '')).split('\n')]
                    _src = (_es39[_i39] or {}).get('details') if _i39 < len(_es39) and isinstance(_es39[_i39], dict) else None
                    if len(_ln) >= 3 and _src and len(_src) == len(_ln) + (len(_src) - len(_ln)) and isinstance(_src[-1], (list, tuple)) and len(_src[-1]) == 2:
                        _last = _ln[-1].strip(); _first_src = [t for t in _src[:-1] if isinstance(t, (list, tuple)) and len(t) == 2 and t[0] == _src[-1][0]]
                        if _last and _first_src and _src[-1][1] < min(t[1] for t in _first_src) - 5 and re.fullmatch(r"[A-Z][A-Za-z .'\-]{1,30},\s*[A-Z]{2}", _last) and _last != (_e39.get('city') or '').strip() and str(_d39.get('city') or '').strip() in ('', _last):
                            _d39['city'] = _last; _d39.pop('city_candidate', None); _p39city = _last
                            _e39['details'] = '\n'.join(_ln[:-1]); _src.pop()
            except Exception:
                pass
            # parse31b (PDF only): a profile city that appears in no header line (before the first section heading) may be a job location; it is not auto-filled, it is offered as a candidate for review. The source line in the job entry is untouched.
            try:
                _SEC_HEAD = re.compile(r'^\s*(?:work\s+experience|professional\s+experience|experience|employment(?:\s+history)?|education|skills|projects|summary|profile|الخبرات?(?:\s+العملية)?|الخبرة(?:\s+العملية)?|التعليم|المؤهلات(?:\s+العلمية)?|المهارات|المشاريع)\s*:?\s*$', re.I)
                _hl = []
                for _hp0 in paras[:10]:
                    if _SEC_HEAD.match(str(_hp0)): break
                    _hl.append(str(_hp0))
                _c = res['data'].get('city')
                if isinstance(_c, str) and _c.strip() and not any(_c.strip() in _h for _h in _hl) and _c.strip() != locals().get('_p39city'):
                    res['data']['city_candidate'] = _c.strip()
                    res['data']['city'] = ''
                    if res['data'].get('country'): res['data']['country_candidate'] = res['data']['country']; res['data']['country'] = ''
                    if isinstance(res.get('field_src'), dict): res['field_src'].pop('inpCity', None)
            except Exception:
                pass
            # education lines that fit no education field (e.g. the school's city) stay visible for review
            _ed = res['data'].get('education') or []
            if len(_ed) >= 1:   # parse35: also with several entries
                _flat = json.dumps(res['data'], ensure_ascii=False)
                for _l in paras:
                    _t = _l.strip() if isinstance(_l, str) else ''
                    _cands = [_t] + ([x.strip() for x in _t.split('|')] if '|' in _t and len(_t) < 120 and any(re.search(re.escape(str(e.get('school') or 'x@@')), _t) for e in _ed) else [])   # parse40: 'School  |  City, ST' on one printed line
                    for _t2 in _cands[(0 if _cands[0] != _t or '|' not in _t else 1):]:
                        if re.fullmatch(r"[A-Z][A-Za-z .'\-]{1,30},\s*[A-Z]{2}", _t2) and _t2 not in _flat:
                            res['data'].setdefault('education_notes', []).append(_t2); break
    except Exception:
        pass
    try:   # parse40 (Word): the school's city printed on the school line ('School  |  City, ST') is kept as that degree's location note, as the PDF path does
        if file_path.lower().endswith('.docx') and isinstance(res.get('data'), dict):
            _ed = res['data'].get('education') or []
            _flat = json.dumps(_ed, ensure_ascii=False)
            for _l in paras:
                _t = _l.strip() if isinstance(_l, str) else ''
                if '|' not in _t or len(_t) > 120: continue
                if not any(str(e.get('school') or '') and str(e.get('school')) in _t for e in _ed): continue
                for _t2 in [x.strip() for x in _t.split('|')]:
                    if re.fullmatch(r"[A-Z][A-Za-z .'\-]{1,30},\s*[A-Z]{2}", _t2) and _t2 not in _flat:
                        res['data'].setdefault('education_notes', []).append(_t2); break
    except Exception:
        pass
    res['templateId'] = template_from_style(file_path)
    res['styleHints'] = style_hints(file_path)
    # Keep the source wording available to the studio copilot for review. Bound
    # the payload so unusually large files cannot inflate chat requests.
    res['sourceText'] = '\n'.join(paras)[:18000]
    if PDF_IMPORT_WARNINGS:
        res['warnings'] = list(PDF_IMPORT_WARNINGS)
    print(json.dumps(res, ensure_ascii=False, indent=2))
