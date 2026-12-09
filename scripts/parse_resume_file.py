"""Universal resume parser and layout-blueprint extractor for DOCX and PDF (Arabic RTL & English LTR)."""
import base64
import io
import json
import os
import re
import sys
import unicodedata
from collections import Counter
from zipfile import ZipFile
from xml.etree import ElementTree as ET

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='strict')

W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
V_NS = 'urn:schemas-microsoft-com:vml'
A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main'
W = '{' + W_NS + '}'
R = '{' + R_NS + '}'

AR_PRES_RE = re.compile(r'[\uFB50-\uFDFF\uFE70-\uFEFF]')
AR_RE = re.compile(r'[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]')
DIACRITIC_ONLY_RE = re.compile(r'^[\u064B-\u065F\u0670\u200b-\u200f\ufeff\s]+$')
# Strip C0/DEL control chars (e.g. \x01) some PDF producers inject around glyphs (LibreOffice Arabic runs) so names/fields never carry them.
CTRL_CHARS_RE = re.compile(r'[\x00-\x08\x0b-\x1f\x7f]')
BULLET_PREFIX_RE = re.compile(r'^[\s•\-\*\u2022\u2023\u25E6\u2043\u2219\uf0b7]+')
DATE_RANGE_RE = re.compile(
    r'(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?'
    r'(?:\d{1,2}/)?(?:19|20)\d{2}(?:[-/]\d{1,2})?\s*(?:[-–—~·]|to|إلى|حتى)\s*'
    r'(?:(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?'
    r'(?:\d{1,2}/)?(?:19|20)\d{2}(?:[-/]\d{1,2})?|Present|Current|Now|Expected|حتى الآن|الآن|حاليًا|حالياً)'
    r'|\b(?:\d{1,2}/)?(?:19|20)\d{2}\b',
    re.IGNORECASE,
)

EMAIL_RE = re.compile(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}')
PHONE_RE = re.compile(
    r'(?:(?:\+|00)\s*(?:970|972|966|971|962|20|44|1)[-\s.]*(?:\(0\)\s*)?|(?:970|972|966|971|962)[-\s.]+)?'
    r'(?:0?5\d{2}[-\s.]?\d{3}[-\s.]?\d{3,4}|0?5\d[-\s.]?\d{3,4}[-\s.]?\d{3,4}|\(?\d{3}\)?[-\s.]?\d{3}[-\s.]\d{3,4}|\d{2,4}[-\s.]\d{3}[-\s.]\d{3,4}|\d{7,12})'
)
LINKEDIN_RE = re.compile(r'(?:https?://)?(?:www\.)?linkedin\.com/in/[\w.%-]+', re.IGNORECASE)
GITHUB_RE = re.compile(r'(?:https?://)?(?:www\.)?github\.com/[\w.%-]+', re.IGNORECASE)
URL_RE = re.compile(r'https?://[^\s<>"\)\]]+', re.IGNORECASE)

CHROME_NOISE_RE = re.compile(
    r'^(?:\d{1,2}/\d{1,2}/\d{2,4},?\s+\d{1,2}:\d{2}\s*(?:AM|PM)?\b.*'
    r'|file:///.*'
    r'|\d+\s*/\s*\d+)$',
    re.IGNORECASE,
)

SECTION_PATTERNS = {
    'summary': re.compile(
        r'^(?:الملخص\s*(?:المهني|التنفيذي|العام)?|نبذة\s*(?:مهنية|شخصية|عن\s*نفسي|عني)?|الهدف\s*الوظيفي|عن\s*سيرتي'
        r'|PROFESSIONAL\s+SUMMARY|EXECUTIVE\s+SUMMARY|CAREER\s+OBJECTIVE|SUMMARY|PROFILE|ABOUT\s+ME|OBJECTIVE)$',
        re.IGNORECASE,
    ),
    'education': re.compile(
        r'^(?:التعليم(?:\s+والمؤهلات(?:\s+الأكاديمية)?)?|التعليم\s+الأكاديمي|المؤهلات(?:\s+(?:العلمية|الأكاديمية))?'
        r'|EDUCATION(?:\s*&\s*QUALIFICATIONS)?|ACADEMIC\s+BACKGROUND|ACADEMIC\s+QUALIFICATIONS)$',
        re.IGNORECASE,
    ),
    'experience': re.compile(
        r'^(?:الخبرات(?:\s+(?:العملية|المهنية|والتدريب|السابقة))*|الخبرة(?:\s+(?:العملية|المهنية))*|التدريب(?:\s+(?:العملي|الميداني))?'
        r'|(?:WORK|PROFESSIONAL|RELEVANT|PRACTICAL)?\s*EXPERIENCE|EMPLOYMENT(?:\s+HISTORY)?|CAREER\s+HISTORY|INTERNSHIPS?)$',
        re.IGNORECASE,
    ),
    'projects': re.compile(
        r'^(?:المشاريع(?:\s+(?:التطبيقية|البرمجية|المالية|العلمية|ومشروع\s+التخرج))*|مشاريع\s+التخرج|أبرز\s+المشاريع'
        r'|(?:KEY|APPLIED|SELECTED|ACADEMIC|CAPSTONE)?\s*PROJECTS)$',
        re.IGNORECASE,
    ),
    'skills': re.compile(
        r'^(?:المهارات(?:\s+(?:والكفاءات|التخصصية|التقنية|الفنية|المالية|والمحاسبية|المهنية|الشخصية|العامة))*|الكفاءات'
        r'|(?:TECHNICAL|CORE|KEY|PROFESSIONAL)?\s*SKILLS(?:\s*&\s*COMPETENCIES)?|COMPETENCIES|CORE\s+COMPETENCIES)$',
        re.IGNORECASE,
    ),
    'certs': re.compile(
        r'^(?:الشهادات(?:\s+(?:المهنية|والدورات(?:\s+المعتمدة)?|واللغات|المعتمدة))*|الدورات(?:\s+التدريبية)?'
        r'|CERTIFICATIONS?(?:\s*&\s*(?:TRAINING|COURSES|LANGUAGES|LICENSES))?|CERTIFICATES?(?:\s*&\s*LANGUAGES)?|TRAINING|COURSES|LICENSES)$',
        re.IGNORECASE,
    ),
    'achievements': re.compile(
        r'^(?:الإنجازات(?:\s+والأنشطة)?|الجوائز\s+والإنجازات|الأنشطة\s+والمبادرات|العمل\s+التطوعي'
        r'|ACHIEVEMENTS?(?:\s*&\s*ACTIVITIES)?|AWARDS?(?:\s*&\s*HONORS)?|HONORS|VOLUNTEER(?:ING)?|EXTRACURRICULAR)$',
        re.IGNORECASE,
    ),
    'languages': re.compile(r'^(?:اللغات|LANGUAGES)$', re.IGNORECASE),
    'contact': re.compile(r'^(?:معلومات\s+الاتصال|التواصل|الروابط|CONTACT(?:\s+INFORMATION)?|LINKS)$', re.IGNORECASE),
}


def empty_resume_data():
    return {
        'name': '',
        'title': '',
        'email': '',
        'phone': '',
        'city': '',
        'country': '',
        'linkedin': '',
        'github': '',
        'website': '',
        'photoDataUrl': '',
        'summary': '',
        'achievements': '',
        'education': [],
        'experience': [],
        'projects': [],
        'skills': {'technical': '', 'tools': '', 'soft': '', 'languages': ''},
        'skillGroups': [],
        'languageLevels': [],
        'certifications': [],
        'customSections': [],
    }


def _strip_bilingual_paren(text):
    """Turn 'الملخص المهني (PROFESSIONAL SUMMARY)' or 'Contact (التواصل)' into clean heading text."""
    return re.sub(r'\s*[\(\[]\s*[A-Za-z &/\-]+\s*[\)\]]\s*', ' ', text).strip()


def match_section_heading(line_text, is_styled_heading=False):
    raw = re.sub(r'^[\s:：\-–—•\d.]+|[\s:：\-–—]+$', '', line_text or '').strip()
    if not raw or len(raw) > 85 or '@' in raw or 'http' in raw.lower():
        return None
    words = raw.split()
    if len(words) > 9:
        return None
    # Strip trailing parenthetical translations like "الخبرات العملية (WORK EXPERIENCE)"
    candidates = [raw]
    stripped = _strip_bilingual_paren(raw)
    if stripped and stripped != raw:
        candidates.append(stripped)
    paren_match = re.search(r'\(([^)]+)\)', raw)
    if paren_match:
        candidates.append(paren_match.group(1).strip())

    for cand in candidates:
        for sec_key, pat in SECTION_PATTERNS.items():
            if pat.match(cand):
                return sec_key

    # Allow relaxed startsWith matching only when styled as heading or very short standalone label
    if is_styled_heading or len(words) <= 4:
        low = raw.lower()
        for sec_key, prefixes in (
            ('summary', ('professional summary', 'executive summary', 'summary', 'profile', 'career objective', 'الملخص المهني', 'نبذة مهنية', 'نبذة عني', 'الملخص')),
            ('experience', ('work experience', 'professional experience', 'experience', 'employment history', 'الخبرات العملية', 'الخبرات المهنية', 'الخبرات والتدريب', 'الخبرات')),
            ('education', ('education', 'academic', 'التعليم والمؤهلات', 'التعليم الأكاديمي', 'المؤهلات العلمية', 'التعليم')),
            ('projects', ('capstone project', 'key projects', 'projects', 'المشاريع', 'مشاريع التخرج')),
            ('skills', ('technical skills', 'skills', 'competencies', 'المهارات', 'الكفاءات')),
            ('certs', ('certifications', 'certificates', 'courses', 'training', 'الشهادات', 'الدورات')),
            ('achievements', ('achievements', 'awards', 'activities', 'الإنجازات', 'الجوائز', 'الأنشطة')),
            ('languages', ('languages', 'اللغات')),
            ('contact', ('contact information', 'contact', 'معلومات الاتصال', 'الروابط')),
        ):
            if any(low == p or low.startswith(p + ' ') or low.startswith(p + '&') for p in prefixes):
                return sec_key
    return None


def is_neutral_hex(hex_color):
    if not hex_color or len(hex_color) != 6:
        return True
    try:
        r, g, b = int(hex_color[0:2], 16), int(hex_color[2:4], 16), int(hex_color[4:6], 16)
    except ValueError:
        return True
    mx, mn = max(r, g, b), min(r, g, b)
    if mx > 242 and mn > 242:
        return True
    if mx < 38:
        return True
    return (mx - mn) < 22


def pick_primary_accent(color_weights, fallback='1E293B'):
    vivid = [(c, w) for c, w in color_weights.items() if not is_neutral_hex(c) and c not in ('0000EE', '0563C1', '1155CC')]
    if vivid:
        vivid.sort(key=lambda kv: -kv[1])
        return '#' + vivid[0][0]
    return '#' + fallback


# ---------------------------------------------------------------------------
# Visual RTL Arabic BiDi fixer (handles Skia/Chrome presentation forms)
# ---------------------------------------------------------------------------
AR_VARIANTS_TRANS = str.maketrans({
    '\u06cc': '\u064a',  # Farsi/Urdu Yeh -> Arabic Yeh
    '\u06d2': '\u064a',  # Yeh Barree -> Arabic Yeh
    '\u06be': '\u0647',  # Heh Doachashmee -> Arabic Heh
    '\u06c1': '\u0647',  # Heh Goal -> Arabic Heh
    '\u06a9': '\u0643',  # Keheh -> Arabic Kaf
})


def _reorder_visitor_row_rtl(chunks, pills_scaled=None):
    """Reorder a visual row of pypdf visitor_text chunks from LTR emission order into logical RTL reading order."""
    # Each chunk: {'x': float, 'y': float, 'text': str, 'has_ar': bool, 'pill_idx': int|None}
    # Merge adjacent chunks carefully from reversed visual (right-to-left) sequence.
    if not chunks:
        return '', False
    expanded = []
    for ch in chunks:
        txt_norm = ch['text'].translate(AR_VARIANTS_TRANS)
        # Split combined Chrome RTL separator+plus chunks like '+ · ' into ('+', ' · ') so '+' stays attached to digits!
        m_sp = re.match(r'^(\+\s*)([·•|])(\s*.*)$', txt_norm)
        if m_sp:
            expanded.append({**ch, 'text': m_sp.group(1), 'has_ar': False})
            rest_sp = (m_sp.group(2) + m_sp.group(3)).strip()
            if rest_sp:
                expanded.append({**ch, 'text': rest_sp, 'has_ar': bool(AR_RE.search(rest_sp))})
        else:
            expanded.append({**ch, 'text': txt_norm, 'has_ar': bool(AR_RE.search(txt_norm))})
    chunks = expanded
    has_ar_row = any(c['has_ar'] for c in chunks)
    has_pills_row = any(c['pill_idx'] is not None for c in chunks)

    # For pure LTR English rows (like skill pills row 'JavaScript / TypeScript   Python   SQL...'), keep left-to-right or right-to-left separated by pills
    rev = list(reversed(chunks))
    trans = str.maketrans('()[]{}<>', ')(][}{><')

    # Group contiguous non-Arabic chunks (numbers, phone '+ 970 599 123 456', English terms) so LTR runs stay LTR unless separated into distinct pills!
    # Wait: multi-chunk phone numbers or dates were emitted left-to-right in visual order too!
    out_parts = []
    i = 0
    while i < len(rev):
        cur = rev[i]
        t = cur['text']
        # Collect contiguous pure-LTR alphanumeric chunks within the SAME pill (e.g. '2023 - 2024', '+ 970 599', 'Node.js')
        is_ltr_tok = bool(re.search(r'[A-Za-z0-9]', t) and not AR_RE.search(t))
        if is_ltr_tok or (t.strip() in ('+', '-', '–', '/') and i + 1 < len(rev) and re.search(r'[A-Za-z0-9]', rev[i + 1]['text'])):
            ltr_run = [cur]
            j = i + 1
            while j < len(rev):
                nxt = rev[j]
                same_pill = (cur['pill_idx'] == nxt['pill_idx'])
                nxt_ltr = bool(re.search(r'[A-Za-z0-9]', nxt['text']) and not AR_RE.search(nxt['text']))
                nxt_joiner = nxt['text'].strip() in ('+', '-', '–', '/', '.', '%')
                if same_pill and (nxt_ltr or nxt_joiner):
                    ltr_run.append(nxt)
                    j += 1
                else:
                    break
            # Put multi-token LTR run back in original visual left-to-right order (reversed(ltr_run))
            if len(ltr_run) > 1:
                # If RTL-mirrored phone sequence has '+' on the rightmost token (x largest), keep rev order ('+970 599 123 456')!
                has_rtl_plus = any('+' in x['text'] for x in ltr_run[:2]) and all(not re.search(r'[A-Za-z]', x['text']) for x in ltr_run)
                ordered_ltr = ltr_run if has_rtl_plus else list(reversed(ltr_run))
                run_txt = ' '.join(x['text'].strip() for x in ordered_ltr if x['text'].strip())
                run_txt = re.sub(r'\+\s+(\d)', r'+\1', run_txt)
                run_txt = re.sub(r'(\d)\s*%', r'\1%', run_txt)
                out_parts.append((cur['pill_idx'], run_txt))
            else:
                txt1 = t.strip()
                out_parts.append((cur['pill_idx'], txt1))
            i = j
            continue

        # Mirror brackets for RTL Arabic tokens
        st = t.strip()
        if st in ('(', ')', '[', ']', '{', '}', '<', '>'):
            st = st.translate(trans)
        else:
            st = st.translate(trans)
        out_parts.append((cur['pill_idx'], st))
        i += 1

    # Assemble string: insert ' · ' between distinct pills, no space when joining single broken Arabic letter ('جِ' + 'سرْ') or punctuation
    assembled = ''
    prev_pill = None
    prev_raw = ''
    for pill_idx, ptxt in out_parts:
        if not ptxt:
            continue
        if not assembled:
            assembled = ptxt
        elif has_pills_row and prev_pill is not None and pill_idx is not None and prev_pill != pill_idx:
            assembled += ' · ' + ptxt
        elif has_pills_row and prev_pill != pill_idx and (prev_pill is not None or pill_idx is not None):
            assembled += ' · ' + ptxt
        elif len(prev_raw) == 1 and AR_RE.search(prev_raw) and AR_RE.search(ptxt[0]):
            assembled += ptxt
        elif len(prev_raw) >= 2 and AR_RE.search(prev_raw[-1]) and len(ptxt) <= 4 and ptxt.endswith(('ْ', 'ٌ', 'ٍ', 'ً')) and AR_RE.search(ptxt[0]):
            assembled += ptxt
        elif ptxt in ('.', '،', ':', '؛', '!', '?', '%', ')', ']'):
            assembled += ptxt
        elif prev_raw in ('(', '['):
            assembled += ptxt
        else:
            assembled += ' ' + ptxt
        prev_pill = pill_idx
        prev_raw = ptxt

    assembled = re.sub(r'\s+', ' ', assembled).strip()
    assembled = re.sub(r'\(\s+([^)]+?)\s+\)', r'(\1)', assembled)
    assembled = re.sub(r'(\d+(?:\.\d+)?)\s+%', r'\1%', assembled)
    assembled = re.sub(r'\+\s+(\d{3,})', r'+\1', assembled)
    return assembled, has_pills_row


def fix_visual_arabic_line(raw):
    has_pres = bool(AR_PRES_RE.search(raw))
    s = unicodedata.normalize('NFKC', raw).replace('\u200b', '').replace('\ufeff', '').translate(AR_VARIANTS_TRANS)
    if not has_pres:
        return re.sub(r'\s{2,}', ' ', s).strip()
    s = re.sub(r'(?<=\d)(?=[\u0600-\u06FF])|(?<=[\u0600-\u06FF])(?=(?:19|20)\d{2})', ' ', s)
    s = re.sub(r'((?:19|20)\d{2}(?:-\d{2})?)\s*[-–]\s*((?:19|20)\d{2}(?:-\d{2})?|Present|الآن)', r'\2–\1', s)
    s = re.sub(r'\s+', ' ', s).strip()
    tokens = s.split(' ')
    trans = str.maketrans('()[]{}<>', ')(][}{><')
    out = []
    i = len(tokens) - 1
    while i >= 0:
        tok = tokens[i]
        if not tok:
            i -= 1
            continue
        if re.search(r'[A-Za-z0-9]', tok) and not AR_RE.search(tok):
            ltr_run = []
            while i >= 0 and tokens[i] and re.search(r'[A-Za-z0-9]', tokens[i]) and not AR_RE.search(tokens[i]):
                ltr_run.append(tokens[i])
                i -= 1
            out.append(' '.join(reversed(ltr_run)))
        else:
            t = tok.translate(trans)
            if len(t) > 1 and t[0] in '.،:؛' and AR_RE.search(t):
                t = t[1:] + t[0]
            out.append(t)
            i -= 1
    fixed = re.sub(r'\s+', ' ', ' '.join(out)).strip()
    def _norm_chron(m):
        y1, y2 = m.group(1), m.group(2)
        return f'{y2} - {y1}' if y1 > y2 else f'{y1} - {y2}'
    fixed = re.sub(r'\b((?:19|20)\d{2}(?:-\d{2})?)\s*[–-]\s*((?:19|20)\d{2}(?:-\d{2})?)\b', _norm_chron, fixed)
    return fixed


# ---------------------------------------------------------------------------
# DOCX Extraction & Structural Map
# ---------------------------------------------------------------------------
_LO_PRODUCER_RE = re.compile(r'libreoffice|openoffice', re.I)
_LO_KEEP_RE = re.compile(r'[^\w\u0621-\u064A\u0671-\u06D3]+', re.UNICODE)


def _lo_letters(s):
    """Letters+digits only: diacritics/spaces/punct excluded so tanween or
    neutral placement never decides the geometry consistency verdict."""
    return _LO_KEEP_RE.sub('', s or '')


def _lo_entry_consistent(entry, get_display):
    """True when x-sorting this entry's chars reproduces the bidi visual form of
    its text, i.e. MuPDF char bboxes are trustworthy for this line."""
    t = entry['text']
    if not AR_RE.search(t):
        return True
    xs = ''.join(ch for _, ch in sorted(entry['chars'], key=lambda p: p[0][0]))
    try:
        v = get_display(t, base_dir='R')
    except Exception:
        return False
    return _lo_letters(xs) == _lo_letters(v)


def _lo_fix_mirrored_parens(s):
    """On inverted RTL lines brackets arrive mirrored (')...('); swap each such pair."""
    out = list(s)
    closes = {')': '(', ']': '[', '}': '{'}
    opens = {'(': ')', '[': ']', '{': '}'}
    while True:
        close = None
        for j, ch in enumerate(out):
            if ch in closes:
                close = j
                break
        if close is None:
            break
        pair = closes[out[close]]
        open_idx = None
        for j in range(close + 1, len(out)):
            if out[j] == pair:
                open_idx = j
                break
            if out[j] in closes:
                break
        if open_idx is None:
            break
        out[close] = pair
        out[open_idx] = opens[pair]
    return ''.join(out)


def _lo_postfix(s):
    # drop diacritics stranded between digits ('1ً 20' -> '120')
    s = re.sub(r'(\d)[\u064B-\u0652\u0670]+ ?(?=\d)', r'\1', s)
    # unglue Arabic<->digits ('من5' -> 'من 5')
    s = re.sub(r'([\u0621-\u064A\u064B-\u0652])(?=\d)', r'\1 ', s)
    s = re.sub(r'(\d)(?=[\u0621-\u064A])', r'\1 ', s)
    # '%30' -> '30%' and '35 %' -> '35% ' (Arabic percent hugs the number)
    s = re.sub(r'% *(\d+)', r'\1%', s)
    s = re.sub(r'(\d) +%', r'\1% ', s)
    # '99%.2' -> '99.2%' and '99.2.%' -> '99.2%.' (decimal split around the % run)
    s = re.sub(r'(\d+)%\.(\d+)', r'\1.\2%', s)
    s = re.sub(r'(\d)\.%', r'\1%.', s)
    s = _lo_fix_mirrored_parens(s)
    s = re.sub(r' {2,}', ' ', s).strip()
    # collapse space before sentence-final punctuation ('كسول .' -> 'كسول.')
    s = re.sub(r' +([.،؛])', r'\1', s)
    return s


def _lo_reorder_page_lines(page, page_lines):
    """LibreOffice Arabic PDFs emit punctuation/number runs as separate text objects
    and PyMuPDF orders those fragments inconsistently within a visual line (periods
    at line start, mid-line swaps). When every fragment's char geometry is
    bidi-consistent, rebuild the visual line at char level (x-sorted chars -> UBA ->
    logical order). When any fragment's geometry is inconsistent (synthesized bboxes
    on some justified lines), keep MuPDF's own order for that line instead."""
    try:
        from bidi.algorithm import get_display
    except Exception:
        return page_lines
    if not any(l.get('isRtl') for l in page_lines):
        return page_lines
    try:
        raw = page.get_text('rawdict')
    except Exception:
        return page_lines
    rd = []
    for blk in raw.get('blocks', []):
        if blk.get('type', 0) != 0:
            continue
        for ln in blk.get('lines', []):
            chars = [(c['bbox'], c['c']) for sp in ln.get('spans', []) for c in sp.get('chars', []) if c.get('c')]
            if chars:
                rd.append({
                    'yc': (ln['bbox'][1] + ln['bbox'][3]) / 2.0,
                    'x0': ln['bbox'][0], 'x1': ln['bbox'][2],
                    'chars': chars,
                    'text': ''.join(ch for _, ch in chars),
                })
    if not rd:
        return page_lines
    # Band fragments into visual lines by y-center
    rd.sort(key=lambda e: (e['yc'], e['x0']))
    bands = []
    for e in rd:
        for band in bands:
            if abs(band[0] - e['yc']) <= 3.0:
                band[1].append(e)
                band[0] = (band[0] * band[2] + e['yc']) / (band[2] + 1)
                band[2] += 1
                break
        else:
            bands.append([e['yc'], [e], 1])
    # Split each band into x-contiguous sub-bands (protects two-column layouts and tables)
    subs = []
    for yc, ents, _ in bands:
        ents.sort(key=lambda e: e['x0'])
        cur = []
        cur_x1 = None
        gap_thresh = max(20.0, 0.12 * float(page.rect.width or 595.0))
        for e in ents:
            if cur and e['x0'] - cur_x1 > gap_thresh:
                subs.append(cur)
                cur = []
            cur.append(e)
            cur_x1 = max(cur_x1 or e['x1'], e['x1'])
        if cur:
            subs.append(cur)
    for ents in subs:
        text_all = ''.join(e['text'] for e in ents)
        if not AR_RE.search(text_all):
            continue
        def _lvl(e):
            t = e['text']
            for ch in t:
                if AR_RE.search(ch):
                    return 1
            for ch in t:
                if ch.isalnum():
                    return 2
            return None
        # entry-level text: MuPDF's internal order per entry, entries ordered by
        # the UBA level-reversal (visual sequence -> logical sequence)
        seq = [[e, _lvl(e)] for e in sorted(ents, key=lambda e: e['x1'])]
        prev = 1
        for it in seq:
            if it[1] is None:
                it[1] = prev
            prev = it[1]
        highest = max(l for _, l in seq)
        lowest_odd = min(l for _, l in seq if l % 2 == 1)
        for lvl in range(highest, lowest_odd - 1, -1):
            i = 0
            while i < len(seq):
                if seq[i][1] >= lvl:
                    j = i
                    while j + 1 < len(seq) and seq[j + 1][1] >= lvl:
                        j += 1
                    seq[i:j + 1] = list(reversed(seq[i:j + 1]))
                    i = j + 1
                else:
                    i += 1
        m_text = ''.join(e['text'] for e, _ in seq)
        anomalous = lambda s: bool(re.match(r'^\s*[.،؛:!؟)%]', s or ''))
        if all(_lo_entry_consistent(e, get_display) for e in ents):
            # char-level: rebuild visual string from x-sorted chars, invert bidi
            allchars = [c for e in ents for c in e['chars']]
            v = ''.join(ch for _, ch in sorted(allchars, key=lambda p: p[0][0]))
            try:
                r_text = get_display(v, base_dir='R')
            except Exception:
                r_text = m_text
            # A leading sentence mark is never valid logical text: some producers
            # give punctuation chars synthesized bboxes on the wrong side. Prefer
            # whichever variant does not start with punctuation.
            if anomalous(r_text) and not anomalous(m_text):
                corrected = _lo_postfix(m_text)
            else:
                corrected = _lo_postfix(r_text)
        else:
            corrected = _lo_postfix(m_text)
        if not corrected.strip():
            continue
        sb_x0 = min(e['x0'] for e in ents)
        sb_x1 = max(e['x1'] for e in ents)
        sb_yc = sum(e['yc'] for e in ents) / len(ents)
        members = [l for l in page_lines
                   if abs(((l['y0'] + l['y1']) / 2.0) - sb_yc) <= 3.5
                   and l['x1'] >= sb_x0 - 2 and l['x0'] <= sb_x1 + 2]
        if not members:
            continue
        dominant = max(members, key=lambda l: len((l.get('text') or '').strip()))
        dominant['text'] = corrected
        dominant['isRtl'] = bool(AR_RE.search(corrected))
        dominant['hasBullet'] = bool(BULLET_PREFIX_RE.match(corrected))
        dominant['isStyledHeading'] = match_section_heading(corrected, dominant.get('isBold')) is not None
        for l in members:
            if l is not dominant:
                l['text'] = ''
    return [l for l in page_lines if (l.get('text') or '').strip()]


def _docx_para_text(paragraph):
    pieces = []
    for node in paragraph.iter():
        if node.tag == W + 't' and node.text:
            pieces.append(node.text)
        elif node.tag == W + 'tab':
            pieces.append('  ')
        elif node.tag == W + 'br':
            pieces.append('\n')
    return ''.join(pieces).strip()


def _docx_para_meta(paragraph, styles_map, col_role='body', tbl_info=None, para_idx=0):
    pPr = paragraph.find(W + 'pPr')
    style_id = ''
    is_rtl = False
    has_border = False
    shading_hex = ''
    align = ''
    has_bullet = False
    space_after = 0
    if pPr is not None:
        ps = pPr.find(W + 'pStyle')
        if ps is not None:
            style_id = ps.get(W + 'val') or ''
        if pPr.find(W + 'bidi') is not None:
            is_rtl = True
        if pPr.find(W + 'numPr') is not None or 'list' in style_id.lower():
            has_bullet = True
        pBdr = pPr.find(W + 'pBdr')
        if pBdr is not None and (pBdr.find(W + 'bottom') is not None or pBdr.find(W + 'top') is not None):
            has_border = True
        shd = pPr.find(W + 'shd')
        if shd is not None:
            fv = (shd.get(W + 'fill') or '').replace('#', '').upper()
            if fv and fv != 'AUTO':
                shading_hex = fv
        jc = pPr.find(W + 'jc')
        if jc is not None:
            align = jc.get(W + 'val') or ''
        sp = pPr.find(W + 'spacing')
        if sp is not None and sp.get(W + 'after'):
            try:
                space_after = int(sp.get(W + 'after'))
            except ValueError:
                pass

    fonts, sizes, colors, bold_chars, total_chars = Counter(), Counter(), Counter(), 0, 0
    for r in paragraph.findall('.//' + W + 'r'):
        t_txt = ''.join(t.text or '' for t in r.findall(W + 't'))
        w = max(1, len(t_txt.strip()))
        rPr = r.find(W + 'rPr')
        is_b = False
        if rPr is not None:
            b_el = rPr.find(W + 'b')
            bcs_el = rPr.find(W + 'bCs')
            if (b_el is not None and (b_el.get(W + 'val') or '').lower() not in ('0', 'false', 'off')) or \
               (bcs_el is not None and (bcs_el.get(W + 'val') or '').lower() not in ('0', 'false', 'off')):
                is_b = True
            rf = rPr.find(W + 'rFonts')
            if rf is not None:
                fname = rf.get(W + 'cs') or rf.get(W + 'ascii') or rf.get(W + 'hAnsi')
                if fname:
                    fonts[fname] += w
            sz = rPr.find(W + 'sz')
            if sz is None:
                sz = rPr.find(W + 'szCs')
            if sz is not None and sz.get(W + 'val'):
                try:
                    sizes[round(int(sz.get(W + 'val')) / 2.0, 1)] += w
                except ValueError:
                    pass
            col = rPr.find(W + 'color')
            if col is not None:
                cv = (col.get(W + 'val') or '').replace('#', '').upper()
                if cv and cv != 'AUTO':
                    colors[cv] += w
            if rPr.find(W + 'rtl') is not None:
                is_rtl = True
        total_chars += w
        if is_b:
            bold_chars += w

    style_defaults = styles_map.get(style_id, {})
    font_name = fonts.most_common(1)[0][0] if fonts else style_defaults.get('font', '')
    font_size = sizes.most_common(1)[0][0] if sizes else style_defaults.get('size', 11.0)
    color_hex = colors.most_common(1)[0][0] if colors else style_defaults.get('color', '0F172A')
    is_bold = (bold_chars / max(1, total_chars)) >= 0.55 or style_defaults.get('bold', False) or style_id.lower() in ('title', 'heading1', 'heading2')

    return {
        'id': f'p_{para_idx}',
        'text': '',
        'styleName': style_id,
        'isStyledHeading': style_id.lower() in ('heading1', 'heading2', 'heading3', 'title') or has_border,
        'isBold': bool(is_bold),
        'fontSizePt': font_size,
        'fontFamily': font_name,
        'colorHex': color_hex,
        'shadingHex': shading_hex,
        'hasBorder': has_border,
        'isRtl': is_rtl,
        'align': align,
        'hasBullet': has_bullet,
        'spaceAfter': space_after,
        'colRole': col_role,
        'tblInfo': tbl_info,
    }


def extract_docx_full(file_path):
    records = []
    hyperlinks = []
    color_weights = Counter()
    font_weights = Counter()
    photo_data_url = ''
    has_tables = False
    has_columns = False
    col_widths_pct = [100]
    page_margins_twips = {}

    with ZipFile(file_path) as pkg:
        # Read relationships for hyperlinks & images
        rels = {}
        if 'word/_rels/document.xml.rels' in pkg.namelist():
            try:
                rels_root = ET.fromstring(pkg.read('word/_rels/document.xml.rels'))
                for rel in rels_root:
                    rid = rel.get('Id')
                    target = rel.get('Target') or ''
                    rtype = rel.get('Type') or ''
                    if rid:
                        rels[rid] = {'target': target, 'type': rtype}
                        if 'hyperlink' in rtype and target:
                            hyperlinks.append(target)
            except ET.ParseError:
                pass

        # Extract styles.xml defaults
        styles_map = {}
        doc_default_font = ''
        doc_default_size = 11.0
        doc_rtl_default = False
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
                    if dd.find('.//' + W + 'bidi') is not None or dd.find('.//' + W + 'rtl') is not None:
                        doc_rtl_default = True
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

        # Embedded portrait/profile photo detection
        media_files = [n for n in pkg.namelist() if n.startswith('word/media/')]
        try:
            from PIL import Image
            best_img_bytes = None
            best_score = -1
            for mf in media_files:
                raw_img = pkg.read(mf)
                try:
                    im = Image.open(io.BytesIO(raw_img))
                    w_px, h_px = im.size
                    if min(w_px, h_px) < 48 or max(w_px, h_px) > 2800:
                        continue
                    ratio = w_px / max(1, h_px)
                    if 0.55 <= ratio <= 1.6:
                        sc = min(w_px, h_px)
                        if sc > best_score:
                            best_score = sc
                            ext = os.path.splitext(mf)[1].lower().lstrip('.')
                            mime = 'jpeg' if ext in ('jpg', 'jpeg') else ('png' if ext == 'png' else ext)
                            best_img_bytes = f'data:image/{mime};base64,' + base64.b64encode(raw_img).decode('ascii')
                except Exception:
                    continue
            if best_img_bytes:
                photo_data_url = best_img_bytes
        except Exception:
            pass

        # Parse document.xml body structure cleanly
        root = ET.fromstring(pkg.read('word/document.xml'))
        body = root.find(W + 'body')
        para_idx = 0

        def add_paragraph(p, role='body', tbl_info=None):
            nonlocal para_idx
            # Avoid nested textbox wrapper duplicates
            if any(c is not p and c.tag == W + 'p' for c in p.iter()):
                return
            txt = _docx_para_text(p)
            if not txt:
                return
            meta = _docx_para_meta(p, styles_map, col_role=role, tbl_info=tbl_info, para_idx=para_idx)
            para_idx += 1
            if doc_rtl_default and not meta['isRtl'] and AR_RE.search(txt):
                meta['isRtl'] = True
            for ln in [x.strip() for x in txt.splitlines() if x.strip()]:
                rec = dict(meta)
                rec['text'] = ln
                rec['hasBullet'] = meta['hasBullet'] or bool(BULLET_PREFIX_RE.match(ln))
                records.append(rec)
                if rec['fontFamily']:
                    font_weights[rec['fontFamily']] += len(ln)
                if rec['colorHex'] and not is_neutral_hex(rec['colorHex']):
                    color_weights[rec['colorHex']] += len(ln) * (2 if rec['isBold'] else 1)

        if body is not None:
            for child in body:
                if child.tag == W + 'p':
                    add_paragraph(child, role='body')
                elif child.tag == W + 'tbl':
                    has_tables = True
                    rows = child.findall(W + 'tr')
                    grid = child.find(W + 'tblGrid')
                    grid_cols = [int(c.get(W + 'w') or 0) for c in (grid.findall(W + 'gridCol') if grid is not None else [])]
                    bidi_visual = child.find('.//' + W + 'bidiVisual') is not None
                    num_cols = max((len(r.findall(W + 'tc')) for r in rows), default=1)
                    if num_cols == 2:
                        has_columns = True
                        if len(grid_cols) == 2 and sum(grid_cols) > 0:
                            tot = sum(grid_cols)
                            col_widths_pct = [round(grid_cols[0] * 100 / tot), round(grid_cols[1] * 100 / tot)]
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
                            for r_idx, row in enumerate(rows):
                                cells = row.findall(W + 'tc')
                                if c_idx >= len(cells):
                                    continue
                                cell = cells[c_idx]
                                if id(cell) in seen_tcs:
                                    continue
                                seen_tcs.add(id(cell))
                                role = f'col{logical_col}'
                                for p in cell.findall(W + 'p'):
                                    add_paragraph(p, role=role, tbl_info={'cols': num_cols, 'col': logical_col, 'row': r_idx})
                    else:
                        for r_idx, row in enumerate(rows):
                            cells = row.findall(W + 'tc')
                            for c_idx, cell in enumerate(cells):
                                if id(cell) in seen_tcs:
                                    continue
                                seen_tcs.add(id(cell))
                                logical_col = (1 - c_idx) if (num_cols == 2 and bidi_visual) else c_idx
                                role = 'body' if num_cols == 1 else f'col{logical_col}'
                                for p in cell.findall(W + 'p'):
                                    add_paragraph(p, role=role, tbl_info={'cols': num_cols, 'col': logical_col, 'row': r_idx})
                elif child.tag == W + 'sectPr':
                    mar = child.find(W + 'pgMar')
                    if mar is not None:
                        for k in ('top', 'right', 'bottom', 'left'):
                            if mar.get(W + k):
                                try:
                                    page_margins_twips[k] = int(mar.get(W + k))
                                except ValueError:
                                    pass

        # Also read paragraphs hosted inside Word Drawing Text Boxes (skipping mc:Fallback clones to avoid duplication)
        if body is not None:
            def _walk_txbx(node):
                tag = node.tag
                if tag.endswith('}Fallback'):
                    return
                if tag == W + 'txbxContent':
                    for p in node.findall(W + 'p'):
                        add_paragraph(p, role='body')
                    return
                for ch in node:
                    _walk_txbx(ch)
            _walk_txbx(body)

        # Read headers/footers if any text exists
        for hf in ('word/header1.xml', 'word/footer1.xml'):
            if hf in pkg.namelist():
                try:
                    hf_root = ET.fromstring(pkg.read(hf))
                    for p in hf_root.findall('.//' + W + 'p'):
                        add_paragraph(p, role='hf')
                except ET.ParseError:
                    pass

    accent = pick_primary_accent(color_weights)
    primary_font = font_weights.most_common(1)[0][0] if font_weights else (doc_default_font or 'Arial')
    blueprint = {
        'sourceType': 'docx',
        'columns': 2 if has_columns else 1,
        'colWidthsPct': col_widths_pct,
        'palette': {
            'accentColor': accent,
            'nameColor': next((r['colorHex'] for r in records if r['text']), '0F172A'),
            'headingColor': accent.lstrip('#'),
            'bodyColor': '1E293B',
            'mutedColor': '475569',
        },
        'typography': {
            'headingFont': primary_font,
            'bodyFont': primary_font,
            'bodySizePt': doc_default_size,
        },
        'header': {'hasPhoto': bool(photo_data_url), 'photoShape': 'rect', 'photoSide': 'right'},
        'canReconstructLayout': True,
        'isScannedImageOnly': False,
        'fallbackUsed': False,
    }
    meta = {
        'fileType': 'docx',
        'pageCount': None,
        'hasImages': bool(photo_data_url or media_files),
        'hasTables': has_tables,
        'possibleColumns': has_columns,
        'extractable': bool(records),
        'isScannedImageOnly': False,
        'canReconstructLayout': True,
        'detectedFonts': [f for f, _ in font_weights.most_common(6)],
        'detectedColors': ['#' + c for c, _ in color_weights.most_common(6)],
    }
    return records, hyperlinks, photo_data_url, blueprint, meta, []


# ---------------------------------------------------------------------------
# PDF Extraction, BiDi Reconstruction & Visual Design Blueprint
# ---------------------------------------------------------------------------
def _clean_pdf_font_name(raw_font):
    name = str(raw_font or '').strip()
    if '+' in name:
        name = name.split('+', 1)[1]
    base = re.sub(r'-(?:Bold|Regular|Medium|SemiBold|Light|Italic|Oblique).*$', '', name, flags=re.IGNORECASE)
    return base or name or 'Inter'


def _extract_pdf_photo(doc):
    """Find best candidate portrait/header image once (never repeats page 2 copy)."""
    if not len(doc):
        return '', 'rect', 'right'
    page0 = doc[0]
    pw, ph = page0.rect.width, page0.rect.height
    drawings = page0.get_drawings()
    # Look for circular clip / ellipse bounding boxes near top half
    candidates = []
    for img_info in page0.get_images(full=True):
        xref = img_info[0]
        rects = page0.get_image_rects(xref)
        if not rects:
            continue
        r = rects[0]
        if r.width < 36 or r.height < 36:
            continue
        if r.width > pw * 0.85 and r.height > ph * 0.85:
            continue
        ratio = r.width / max(1.0, r.height)
        if not (0.5 <= ratio <= 1.8):
            continue
        try:
            extracted = doc.extract_image(xref)
            img_bytes = extracted.get('image')
            ext = extracted.get('ext', 'png').lower()
            if not img_bytes:
                continue
            from PIL import Image
            im = Image.open(io.BytesIO(img_bytes))
            if min(im.size) < 48:
                continue
            shape = 'rect'
            if abs(r.width - r.height) <= 10:
                # Near-square portrait frame on CV header is commonly circle/rounded
                for dr in drawings:
                    dr_rect = dr.get('rect')
                    if dr_rect and abs(dr_rect.x0 - r.x0) < 12 and abs(dr_rect.y0 - r.y0) < 12:
                        if any(item[0] == 'c' for item in dr.get('items', [])):
                            shape = 'circle'
                            break
                if shape == 'rect' and doc.metadata.get('creator', '').lower() == 'enhancv':
                    shape = 'circle'
            side = 'right' if (r.x0 + r.x1) / 2 >= pw * 0.5 else 'left'
            score = (1000 if r.y0 < ph * 0.4 else 200) + min(r.width, r.height)
            data_url = f'data:image/{ext};base64,' + base64.b64encode(img_bytes).decode('ascii')
            candidates.append((score, data_url, shape, side))
        except Exception:
            continue
    if not candidates:
        return '', 'rect', 'right'
    candidates.sort(key=lambda c: -c[0])
    _, uri, shape, side = candidates[0]
    return uri, shape, side


def _detect_column_split(lines, page_width, start_y=0.0):
    """Find a clean vertical gutter splitting a page into left and right columns."""
    mid_lines = [l for l in lines if not l['isBannerCandidate'] and l['y0'] >= start_y - 2]
    if len(mid_lines) < 6:
        mid_lines = [l for l in lines if not l['isBannerCandidate']]
    if len(mid_lines) < 6:
        return None
    best_x = None
    best_score = -1
    for pct in range(25, 76, 2):
        split_x = page_width * (pct / 100.0)
        crossing = sum(1 for l in mid_lines if l['x0'] < split_x - 8 and l['x1'] > split_x + 8)
        left_cnt = sum(1 for l in mid_lines if l['x1'] <= split_x + 8)
        right_cnt = sum(1 for l in mid_lines if l['x0'] >= split_x - 8)
        if crossing <= 1 and left_cnt >= 3 and right_cnt >= 3:
            sc = min(left_cnt, right_cnt) * 10 - crossing * 30 - abs(pct - 50)
            if sc > best_score:
                best_score = sc
                best_x = split_x
    return best_x


def extract_pdf_full(file_path):
    import fitz
    import pypdf

    doc = fitz.open(file_path)
    reader = pypdf.PdfReader(file_path)
    page_count = len(doc)

    photo_url, photo_shape, photo_side = _extract_pdf_photo(doc)
    hyperlinks = []
    font_weights = Counter()
    color_weights = Counter()
    pill_boxes_total = 0
    dashed_dividers_total = 0
    rule_colors = Counter()
    dot_rating_groups = 0
    layout_fills = {'headerBannerBg': '', 'headerIsDark': False, 'sidebarBg': '', 'sidebarIsDark': False, 'sidebarSide': ''}
    review_items = []
    all_visual_lines = []
    col_split_ratio = None
    is_two_col = False
    is_rtl_doc = False
    lo_arabic_doc = bool(_LO_PRODUCER_RE.search(doc.metadata.get('producer') or ''))

    # Inspect pypdf pages for Arabic Presentation Forms
    pypdf_fixed_lines_by_page = []
    for pg_idx in range(page_count):
        raw_pg_text = ''
        try:
            raw_pg_text = reader.pages[pg_idx].extract_text() or ''
        except Exception:
            raw_pg_text = ''
        has_pres = bool(AR_PRES_RE.search(raw_pg_text))
        if has_pres:
            fixed = [fix_visual_arabic_line(ln) for ln in raw_pg_text.splitlines() if ln.strip()]
            fixed = [ln for ln in fixed if not CHROME_NOISE_RE.match(ln)]
            pypdf_fixed_lines_by_page.append((True, fixed))
        else:
            pypdf_fixed_lines_by_page.append((False, []))

    total_clean_chars = 0
    total_images_count = 0

    for pg_idx, page in enumerate(doc):
        pw, ph = page.rect.width, page.rect.height
        total_images_count += len(page.get_images())
        # Detect machine-generated broken artifact page (e.g. "حقول معدّلة")
        pg_plain = page.get_text() or ''
        if pg_idx > 0 and re.search(r'(?:^|\n)\s*(?:حقول\s*معدّ?لة|Modified\s+Fields)\s*(?:\n|$)', pg_plain):
            review_items.append({
                'id': f'artifact_p{pg_idx + 1}',
                'kind': 'artifact_page',
                'label': f'صفحة {pg_idx + 1} تحتوي مخرجات غير منتظمة (حقول معدّلة)',
                'text': pg_plain.strip()[:600],
            })
            continue

        # Collect URI links
        for link in page.get_links():
            uri = link.get('uri') or ''
            if uri:
                hyperlinks.append(uri)

        # Analyze vector drawings for pill boxes, rules, dashed lines, language dots
        drawings = page.get_drawings()
        page_pills = []
        small_circles = []
        for dr in drawings:
            r = dr.get('rect')
            if not r:
                continue
            w, h = r.width, r.height
            color_rgb = dr.get('color') or dr.get('fill')
            hex_c = ''
            if color_rgb and len(color_rgb) >= 3:
                hex_c = ''.join(f'{max(0, min(255, int(round(c * 255)))):02X}' for c in color_rgb[:3])
            # Detect large colored header banners & full-height colored sidebars on page 1
            fill_rgb = dr.get('fill')
            if pg_idx == 0 and fill_rgb and len(fill_rgb) >= 3:
                f_hex = ''.join(f'{max(0, min(255, int(round(c * 255)))):02X}' for c in fill_rgb[:3])
                if f_hex not in ('FFFFFF', 'FEFEFE', 'FDFDFD'):
                    r_v, g_v, b_v = int(f_hex[0:2], 16), int(f_hex[2:4], 16), int(f_hex[4:6], 16)
                    luma = 0.299 * r_v + 0.587 * g_v + 0.114 * b_v
                    # Full-width top header banner OR colored top header box inside sidebar
                    if w >= pw * 0.72 and 44 <= h <= ph * 0.36 and r.y0 <= ph * 0.14:
                        layout_fills['headerBannerBg'] = '#' + f_hex
                        layout_fills['headerIsDark'] = luma < 155
                        if not is_neutral_hex(f_hex):
                            color_weights[f_hex] += 180
                    elif pw * 0.18 <= w <= pw * 0.48 and 42 <= h <= ph * 0.32 and r.y0 <= ph * 0.16 and luma < 225:
                        if not layout_fills['headerBannerBg']:
                            layout_fills['headerBannerBg'] = '#' + f_hex
                            layout_fills['headerIsDark'] = luma < 155
                            if not is_neutral_hex(f_hex):
                                color_weights[f_hex] += 140
                    # Full-height or tall colored sidebar column
                    elif pw * 0.18 <= w <= pw * 0.46 and h >= ph * 0.50:
                        layout_fills['sidebarBg'] = '#' + f_hex
                        layout_fills['sidebarIsDark'] = luma < 155
                        layout_fills['sidebarSide'] = 'left' if (r.x0 + r.x1) / 2 < pw * 0.5 else 'right'
                        layout_fills['_sidebarSplitX'] = float(r.x1 if layout_fills['sidebarSide'] == 'left' else r.x0)
                        if not is_neutral_hex(f_hex):
                            color_weights[f_hex] += 180
            # Horizontal rules
            if w > pw * 0.20 and h <= 4.5:
                if dr.get('dashes') and dr['dashes'] not in ('[] 0', ''):
                    dashed_dividers_total += 1
                elif hex_c and hex_c != 'FFFFFF':
                    rule_colors[hex_c] += 1
                    if not is_neutral_hex(hex_c):
                        color_weights[hex_c] += 60
            # Pill rectangles around skills (typically small rounded/stroked boxes)
            elif 18 <= w <= 220 and 11 <= h <= 30:
                page_pills.append(r)
                pill_boxes_total += 1
                if hex_c and not is_neutral_hex(hex_c):
                    color_weights[hex_c] += 12
            # Circular dots (like language proficiency ratings)
            elif 4 <= w <= 13 and 4 <= h <= 13 and abs(w - h) <= 2:
                small_circles.append((r.x0, r.y0))
                if hex_c and not is_neutral_hex(hex_c):
                    color_weights[hex_c] += 8
        if len(small_circles) >= 5:
            dot_rating_groups += len(small_circles) // 5

        has_pres, fixed_ar_lines = pypdf_fixed_lines_by_page[pg_idx]
        # Extract span lines from PyMuPDF
        raw_spans_lines = []
        blocks = page.get_text('dict').get('blocks', [])
        for blk in blocks:
            if blk.get('type') != 0:
                continue
            for ln in blk.get('lines', []):
                spans = [sp for sp in ln.get('spans', []) if CTRL_CHARS_RE.sub('', sp.get('text', '').replace('\u200b', '')).strip()]
                if not spans:
                    continue
                x0 = min(sp['bbox'][0] for sp in spans)
                y0 = min(sp['bbox'][1] for sp in spans)
                x1 = max(sp['bbox'][2] for sp in spans)
                y1 = max(sp['bbox'][3] for sp in spans)
                raw_joined = ''
                last_x1 = None
                for sp in spans:
                    stxt = CTRL_CHARS_RE.sub('', sp['text'].replace('\u200b', ''))
                    sp['text'] = stxt
                    if last_x1 is not None and sp['bbox'][0] - last_x1 > sp['size'] * 0.18 and not raw_joined.endswith(' ') and not stxt.startswith(' '):
                        raw_joined += ' '
                    raw_joined += stxt
                    last_x1 = sp['bbox'][2]
                raw_joined = raw_joined.strip()
                if not raw_joined or DIACRITIC_ONLY_RE.match(raw_joined) or CHROME_NOISE_RE.match(raw_joined):
                    continue
                if (y0 < ph * 0.04 or y1 > ph * 0.96) and (re.search(r'\b\d{1,2}:\d{2}\s*(?:AM|PM)\b', raw_joined) or 'file:///' in raw_joined or re.match(r'^\d+/\d+$', raw_joined)):
                    continue

                dominant_span = max(spans, key=lambda s: len(s['text'].strip()))
                font_name = _clean_pdf_font_name(dominant_span.get('font', ''))
                font_size = round(float(dominant_span.get('size', 10.0)), 1)
                col_int = int(dominant_span.get('color', 0))
                col_hex = f'{col_int:06X}'
                total_len = sum(len(s.get('text', '').strip()) for s in spans)
                bold_len = sum(
                    len(s.get('text', '').strip())
                    for s in spans
                    if re.search(r'bold|black|heavy|semibold|medium', str(s.get('font', '')), re.I)
                )
                is_bold = (bold_len / max(1, total_len)) >= 0.72

                font_weights[font_name] += len(raw_joined)
                if not is_neutral_hex(col_hex):
                    color_weights[col_hex] += len(raw_joined) * (2 if is_bold else 1)

                inside_pills = []
                if page_pills:
                    for pbox in page_pills:
                        if abs((pbox.y0 + pbox.y1) / 2 - (y0 + y1) / 2) <= max(10.0, font_size) and pbox.x0 - 6 <= (x0 + x1) / 2 <= pbox.x1 + 6:
                            inside_pills.append(pbox)

                raw_spans_lines.append({
                    'page': pg_idx,
                    'x0': x0, 'y0': y0, 'x1': x1, 'y1': y1,
                    'text': raw_joined,
                    'spans': spans,
                    'fontFamily': font_name,
                    'fontSizePt': font_size,
                    'colorHex': col_hex,
                    'isBold': is_bold,
                    'isStyledHeading': match_section_heading(raw_joined, is_bold and font_size >= 10.0) is not None,
                    'hasBorder': False,
                    'isRtl': bool(AR_RE.search(raw_joined) or AR_PRES_RE.search(raw_joined)),
                    'hasBullet': bool(BULLET_PREFIX_RE.match(raw_joined)),
                    'isBannerCandidate': False,
                    'inPill': bool(inside_pills),
                    'colRole': 'body',
                    'pw': pw,
                    'ph': ph,
                })

        if lo_arabic_doc:
            raw_spans_lines = _lo_reorder_page_lines(page, raw_spans_lines)

        # First section heading Y position helps separate full-width top header from column body
        first_sec_y = min(
            (l['y0'] for l in raw_spans_lines if match_section_heading(l['text'], l['isBold']) is not None),
            default=ph * 0.25,
        )
        # Split lines that sit in different columns BEFORE merging same-Y fragments!
        split_x = _detect_column_split(raw_spans_lines, pw, first_sec_y)
        raw_spans_lines.sort(key=lambda l: (round(l['y0'] / 3.0), l['x0']))

        # Merge horizontally adjacent fragments sharing the SAME visual row & same column side (e.g. '•' + 'Smooth animations', dates + location, skill pills)
        pg_lines = []
        for ln in raw_spans_lines:
            if not pg_lines:
                pg_lines.append(ln)
                continue
            prev = pg_lines[-1]
            same_row = abs(prev['y0'] - ln['y0']) <= max(3.5, prev['fontSizePt'] * 0.45)
            same_side = True
            if split_x is not None and ln['y0'] >= first_sec_y - 2:
                prev_left = prev['x1'] <= split_x + 12
                cur_left = ln['x1'] <= split_x + 12
                same_side = (prev_left == cur_left)
            if same_row and same_side:
                if BULLET_PREFIX_RE.match(prev['text']) and len(prev['text'].strip()) <= 2:
                    prev['hasBullet'] = True
                    prev['text'] = prev['text'].strip() + ' ' + ln['text']
                elif prev['inPill'] or ln['inPill']:
                    # Separate adjacent pills with ' · '
                    prev['text'] = prev['text'] + ' · ' + ln['text']
                    prev['inPill'] = True
                else:
                    sep = '  ' if (ln['x0'] - prev['x1']) > prev['fontSizePt'] * 0.8 else ' '
                    prev['text'] = prev['text'] + sep + ln['text']
                prev['x0'] = min(prev['x0'], ln['x0'])
                prev['x1'] = max(prev['x1'], ln['x1'])
                prev['isStyledHeading'] = match_section_heading(prev['text'], prev['isBold']) is not None
            else:
                pg_lines.append(ln)

        # If Chrome/Skia presentation forms detected, use pypdf visitor_text (exact ligatures + visual coordinates + pill separation!)
        if has_pres:
            is_rtl_doc = True
            vis_chunks = []
            orphan_chunks = []
            try:
                def _visitor(text, cm, tm, fontDict, fontSize):
                    raw_t = (text or '').replace('\u200b', '').replace('\ufeff', '')
                    if not raw_t.strip():
                        return
                    norm_t = unicodedata.normalize('NFKC', raw_t).translate(AR_VARIANTS_TRANS)
                    sx = abs(cm[0]) if cm and len(cm) >= 4 and abs(cm[0]) > 0.05 else 0.75
                    sy = abs(cm[3]) if cm and len(cm) >= 4 and abs(cm[3]) > 0.05 else sx
                    eff_fs = round(float(fontSize or 11) * sy, 1)
                    # Skip Chrome/Skia phantom micro-scaled transformed spans (e.g. sy=0.24 bleed across columns)
                    # or microscopic invisible text (<2.5pt), while preserving legitimate small text at normal scale.
                    if eff_fs < 2.5 or (sy < 0.35 and (eff_fs < 5.0 or '\n' in norm_t)):
                        return
                    # Convert visitor CSS coords to PDF point coordinates matching fitz page_pills
                    x_pt = float(tm[4]) * sx
                    y_pt = float(tm[5]) * sy
                    # pypdf reports an identity Tm for runs positioned by accumulated Td/TJ
                    # advances (mixed-direction phone/email/date runs in Chrome PDFs). Park
                    # them; their true boxes are recovered from matching fitz spans below.
                    if not x_pt and not y_pt:
                        orphan_chunks.append({'fs': eff_fs, 'text': norm_t, 'has_ar': bool(AR_RE.search(norm_t))})
                        return
                    vis_chunks.append({
                        'x': x_pt, 'y': y_pt,
                        'vx': float(tm[4]), 'vy': float(tm[5]),
                        'fs': eff_fs,
                        'text': norm_t,
                        'has_ar': bool(AR_RE.search(norm_t)),
                    })
                reader.pages[pg_idx].extract_text(visitor_text=_visitor)
            except Exception:
                vis_chunks = []

            if vis_chunks:
                # Rescue positionless LTR chunks (phone/email/dates): match their text to a
                # fitz span on this page and borrow that span's box so they land in the row.
                if orphan_chunks:
                    # raw_spans_lines (pre-merge): row merging drops merged-in spans' lists,
                    # and with them exactly the contact/date boxes we need here.
                    flat_spans = [sp for pl in raw_spans_lines for sp in pl.get('spans', [])]
                    used_span_ids = set()
                    for och in orphan_chunks:
                        needle = (och['text'] or '').strip()
                        if not needle:
                            continue
                        for sp in flat_spans:
                            if id(sp) in used_span_ids:
                                continue
                            stxt = (sp.get('text') or '')
                            if needle in stxt or needle in stxt.replace(' ', ''):
                                used_span_ids.add(id(sp))
                                bx = sp.get('bbox', (40.0, 40.0, 60.0, 52.0))
                                och['x'] = float(bx[0])
                                och['y'] = float(bx[1])
                                och['vx'] = float(bx[0]) / 0.75
                                och['vy'] = float(bx[1]) / 0.75
                                och['pill_idx'] = None
                                vis_chunks.append(och)
                                break
                # Re-attach orphan diacritics (like lone 'ِ' emitted 8-12pt off baseline onto previous chunk)
                attached_chunks = []
                orphan_diacritics = []
                for ch in vis_chunks:
                    if DIACRITIC_ONLY_RE.match(ch['text']):
                        orphan_diacritics.append(ch)
                    else:
                        ch['pill_idx'] = None
                        if page_pills:
                            # Right-edge RTL text coordinate matches leftmost or rightmost span within pill box
                            best_p_idx = None
                            best_p_dist = 999
                            for p_idx, pbox in enumerate(page_pills):
                                if pbox.y0 - 7 <= ch['y'] <= pbox.y1 + 7:
                                    if pbox.x0 - 10 <= ch['x'] <= pbox.x1 + 10:
                                        dist = abs((pbox.x0 + pbox.x1) / 2 - ch['x'])
                                        if dist < best_p_dist:
                                            best_p_dist = dist
                                            best_p_idx = p_idx
                            ch['pill_idx'] = best_p_idx
                        attached_chunks.append(ch)
                for dch in orphan_diacritics:
                    # Find nearest chunk by (dy <= 16, dx)
                    best_c = min(
                        (c for c in attached_chunks if abs(c['vy'] - dch['vy']) <= 18),
                        key=lambda c: abs(c['vx'] - dch['vx']) + abs(c['vy'] - dch['vy']) * 0.5,
                        default=None,
                    )
                    if best_c is not None and not best_c['text'].endswith(dch['text'].strip()):
                        best_c['text'] = best_c['text'].rstrip() + dch['text'].strip()

                # Partition chunks by column boundary BEFORE grouping into visual rows so 2-column RTL PDFs never glue sidebar + main text!
                eff_split_x = split_x or layout_fills.get('_sidebarSplitX')
                if eff_split_x and pw * 0.22 <= eff_split_x <= pw * 0.78:
                    left_ch = [c for c in attached_chunks if c['x'] <= eff_split_x + 4]
                    right_ch = [c for c in attached_chunks if c['x'] > eff_split_x + 4]
                    if len(left_ch) >= 4 and len(right_ch) >= 4:
                        is_two_col = True
                        col_split_ratio = [round(eff_split_x * 100 / pw), round((pw - eff_split_x) * 100 / pw)]
                        # Put sidebar column first when it's on the right in RTL so person Name/Title/Contacts appear at top!
                        col_groups = [('col1', right_ch), ('col0', left_ch)] if layout_fills.get('sidebarSide') == 'right' else [('col0', left_ch), ('col1', right_ch)]
                    else:
                        col_groups = [('body', attached_chunks)]
                else:
                    col_groups = [('body', attached_chunks)]

                rebuilt = []
                for col_role, grp_chunks in col_groups:
                    vis_rows = []
                    for ch in grp_chunks:
                        # Skip Chrome PDF header/footer noise band
                        if ch['vy'] < 18 or ch['vy'] > 1060:
                            continue
                        placed = False
                        for row in reversed(vis_rows[-6:]):
                            if abs(row['vy'] - ch['vy']) <= 5.5:
                                row['chunks'].append(ch)
                                placed = True
                                break
                        if not placed:
                            vis_rows.append({'vy': ch['vy'], 'y_pt': ch['y'], 'chunks': [ch]})
                    vis_rows.sort(key=lambda r: r['vy'])

                    for r_idx, row in enumerate(vis_rows):
                        line_txt, has_pills_row = _reorder_visitor_row_rtl(row['chunks'], page_pills)
                        # Remove Chrome print header timestamp/title trailing or leading
                        line_txt = re.sub(r'\b\d{1,2}/\d{1,2}/\d{2,4},?\s+\d{1,2}:\d{2}\s*(?:AM|PM)?\b', '', line_txt, flags=re.I).strip()
                        line_txt = re.sub(r'^السيرة\s+الذاتية\s*-\s*[^\n]+$', '', line_txt).strip()
                        if not line_txt or CHROME_NOISE_RE.match(line_txt) or DIACRITIC_ONLY_RE.match(line_txt):
                            continue
                        if 'file:///' in line_txt or re.match(r'^(?:AM|PM)\s*$', line_txt, re.I):
                            continue
                        # Match closest fitz line by Y (preferring same column side) to preserve color/bold/fontSizePt
                        same_side_refs = [
                            pl for pl in pg_lines
                            if col_role == 'body'
                            or (col_role == 'col0' and pl['x1'] <= (eff_split_x or pw) + 16)
                            or (col_role == 'col1' and pl['x0'] >= (eff_split_x or 0) - 16)
                        ] or pg_lines
                        ref = min(same_side_refs, key=lambda pl: abs(pl['y0'] - row['y_pt']), default={}) if same_side_refs else {}
                        total_clean_chars += len(line_txt)
                        is_sec_cand = match_section_heading(line_txt, True) is not None
                        rebuilt.append({
                            'page': pg_idx,
                            'x0': ref.get('x0', 40.0), 'y0': row['y_pt'],
                            'x1': ref.get('x1', pw - 40.0), 'y1': row['y_pt'] + 12.0,
                            'text': line_txt,
                            'fontFamily': ref.get('fontFamily', 'IBM Plex Sans Arabic'),
                            'fontSizePt': ref.get('fontSizePt', max(c['fs'] for c in row['chunks'])),
                            'colorHex': ref.get('colorHex', '0F172A'),
                            'isBold': ref.get('isBold', False) or is_sec_cand or (col_role != 'col0' and r_idx <= 1),
                            'isStyledHeading': is_sec_cand,
                            'hasBorder': is_sec_cand,
                            'isRtl': True,
                            'hasBullet': bool(BULLET_PREFIX_RE.match(line_txt)),
                            'inPill': has_pills_row or (pill_boxes_total > 3 and not is_sec_cand),
                            'colRole': col_role,
                            'pw': pw, 'ph': ph,
                        })
                all_visual_lines.extend(rebuilt)
                continue

        # Standard LTR / clean PDF column assignment (using first_sec_y so full header above columns is never split!)
        if split_x:
            is_two_col = True
            col_split_ratio = [round(split_x * 100 / pw), round((pw - split_x) * 100 / pw)]
            banner_top, col0, col1, footer = [], [], [], []
            for l in pg_lines:
                if l['y0'] < first_sec_y - 2 and pg_idx == 0:
                    l['colRole'] = 'banner'
                    banner_top.append(l)
                elif l['y0'] > ph * 0.90 and ('website' in l['text'].lower() or 'http' in l['text'].lower()):
                    l['colRole'] = 'footer'
                    footer.append(l)
                elif l['x1'] <= split_x + 12:
                    l['colRole'] = 'col0'
                    col0.append(l)
                else:
                    l['colRole'] = 'col1'
                    col1.append(l)
            banner_top.sort(key=lambda l: (l['y0'], l['x0']))
            col0.sort(key=lambda l: (l['y0'], l['x0']))
            col1.sort(key=lambda l: (l['y0'], l['x0']))
            footer.sort(key=lambda l: (l['y0'], l['x0']))
            ordered = banner_top + col0 + col1 + footer
        else:
            # Handle inline section headings like 'Professional Summary Highly motivated...' or 'Education Bachelor of...'
            expanded = []
            for l in pg_lines:
                inline_m = re.match(
                    r'^(Professional\s+Summary|Executive\s+Summary|Summary|Work\s+Experience|Experience|Technical\s+Skills|Skills|Education|Key\s+Projects|Projects|Certifications(?:\s*&\s*(?:Courses|Training))?|Achievements(?:\s*&\s*Activities)?)\s*(?=[A-Z])',
                    l['text'],
                )
                first_sp = l.get('spans', [{}])[0] if l.get('spans') else {}
                first_sp_bold = bool(re.search(r'bold|black|heavy|semibold', str(first_sp.get('font', '')), re.I))
                first_sp_txt = first_sp.get('text', '').strip()
                if inline_m and (first_sp_bold or first_sp_txt.lower() == inline_m.group(1).lower()) and len(l['text']) > len(inline_m.group(1)) + 3:
                    h_ln = dict(l)
                    h_ln['text'] = inline_m.group(1).strip()
                    h_ln['isStyledHeading'] = True
                    r_ln = dict(l)
                    r_ln['text'] = l['text'][inline_m.end():].strip()
                    r_ln['isBold'] = False
                    r_ln['isStyledHeading'] = False
                    expanded.extend([h_ln, r_ln])
                else:
                    expanded.append(l)
            ordered = sorted(expanded, key=lambda l: (round(l['y0'] / 3.0), l['x0']))

        for l in ordered:
            total_clean_chars += len(l['text'])
            all_visual_lines.append(l)

    is_scanned = (total_clean_chars < 60 and total_images_count >= 1)
    if is_scanned:
        review_items.append({
            'id': 'ocr_needed',
            'kind': 'ocr_needed',
            'label': 'ملف PDF ممسوح ضوئيًا كصورة',
            'text': 'لم يتم العثور على طبقة نصية كافية داخل الـ PDF. يُنصح باستخدام ملف PDF نصي أو Word أو تفعيل القالب البديل وتعبئة الحقول.',
        })

    accent = pick_primary_accent(color_weights)
    body_sizes = Counter(l['fontSizePt'] for l in all_visual_lines if not l['isBold'] and len(l['text']) > 25)
    body_pt = body_sizes.most_common(1)[0][0] if body_sizes else 9.5
    name_pt = max((l['fontSizePt'] for l in all_visual_lines[:5]), default=20.0)
    heading_fonts = [l['fontFamily'] for l in all_visual_lines if l['isBold'] and l['fontSizePt'] >= body_pt]
    heading_font = Counter(heading_fonts).most_common(1)[0][0] if heading_fonts else (font_weights.most_common(1)[0][0] if font_weights else 'Inter')
    body_font = font_weights.most_common(1)[0][0] if font_weights else heading_font

    skills_style = 'inline'
    if pill_boxes_total >= 4:
        skills_style = 'categorized-pills' if is_two_col else 'pills'

    blueprint = {
        'sourceType': 'pdf',
        'columns': 2 if is_two_col else 1,
        'colWidthsPct': col_split_ratio or [100],
        'palette': {
            'accentColor': accent,
            'nameColor': '#' + (all_visual_lines[0]['colorHex'] if all_visual_lines else '0F172A'),
            'headingColor': '#' + (next((c for c, _ in rule_colors.most_common(2) if c != 'FFFFFF'), '0F172A')),
            'bodyColor': '#1E293B',
            'mutedColor': '#475569',
            'ruleColor': '#' + (rule_colors.most_common(1)[0][0] if rule_colors else accent.lstrip('#')),
        },
        'typography': {
            'headingFont': heading_font,
            'bodyFont': body_font,
            'nameSizePt': name_pt,
            'secHeadingSizePt': max(10.0, round(body_pt + 2.0, 1)),
            'bodySizePt': body_pt,
        },
        'header': {
            'align': 'right' if is_rtl_doc else 'left',
            'hasRuleAfter': bool(rule_colors) and not is_two_col,
            'hasPhoto': bool(photo_url),
            'photoShape': photo_shape,
            'photoSide': photo_side,
        },
        'sectionHeaderStyle': {
            'underline': 'solid' if (rule_colors or is_two_col) else 'none',
            'uppercase': any(l['text'].isupper() and len(l['text']) > 3 for l in all_visual_lines if match_section_heading(l['text'])),
        },
        'itemDivider': 'dashed' if dashed_dividers_total >= 2 else 'none',
        'skillsStyle': skills_style,
        'languagesStyle': 'dots' if dot_rating_groups >= 1 else 'inline',
        'layoutFills': layout_fills,
        'columnSections': {'col0': [], 'col1': []},
        'sectionOrder': [],
        'isScannedImageOnly': is_scanned,
        'canReconstructLayout': not is_scanned,
        'fallbackUsed': is_scanned,
    }
    meta = {
        'fileType': 'pdf',
        'pageCount': page_count,
        'hasImages': total_images_count > 0,
        'hasTables': False,
        'possibleColumns': is_two_col,
        'extractable': total_clean_chars >= 60,
        'isScannedImageOnly': is_scanned,
        'canReconstructLayout': not is_scanned,
        'textLength': total_clean_chars,
        'detectedFonts': [f for f, _ in font_weights.most_common(6)],
        'detectedColors': ['#' + c for c, _ in color_weights.most_common(6)],
    }
    return all_visual_lines, hyperlinks, photo_url, blueprint, meta, review_items


# ---------------------------------------------------------------------------
# Semantic Structuring (Zero Hallucination, Multi-Column & Typography Aware)
# ---------------------------------------------------------------------------
def structure_resume(records, hyperlinks, photo_url, blueprint, review_items):
    data = empty_resume_data()
    data['photoDataUrl'] = photo_url or ''

    full_lines = [r['text'] for r in records if r.get('text')]
    full_text = '\n'.join(full_lines)
    ar_chars = len(AR_RE.findall(full_text))
    en_chars = len(re.findall(r'[A-Za-z]', full_text))
    is_ar = ar_chars >= en_chars
    lang = 'ar' if is_ar else 'en'

    # 1. Contact Info Extraction (including clickable URI links from PDF/DOCX rels)
    combined_link_text = full_text + '\n' + '\n'.join(hyperlinks or [])
    m_email = EMAIL_RE.search(combined_link_text)
    if m_email:
        data['email'] = m_email.group(0).strip()

    # Check header lines first for cleaner phone match before body digits
    top_text = '\n'.join(full_lines[:22])
    norm_top_phone = re.sub(r'(\d{2,4})\+', r'+\1', top_text)
    m_phone = PHONE_RE.search(norm_top_phone) or PHONE_RE.search(re.sub(r'(\d{2,4})\+', r'+\1', full_text))
    if m_phone:
        ph_clean = re.sub(r'\s+', ' ', m_phone.group(0)).strip()
        if ph_clean.endswith('+'):
            ph_clean = '+' + ph_clean[:-1].strip()
        ph_clean = re.sub(r'^\+\s+(\d)', r'+\1', ph_clean)
        data['phone'] = ph_clean

    m_li = LINKEDIN_RE.search(combined_link_text)
    if m_li:
        data['linkedin'] = re.sub(r'^https?://(?:www\.)?', '', m_li.group(0).rstrip('/'), flags=re.I)

    m_gh = GITHUB_RE.search(combined_link_text)
    if m_gh:
        data['github'] = re.sub(r'^https?://(?:www\.)?', '', m_gh.group(0).rstrip('/'), flags=re.I)

    for u in URL_RE.findall(combined_link_text):
        low = u.lower()
        if any(skip in low for skip in ('linkedin.com', 'github.com', 'enhancv.com', 'adobe.com', 'w3.org')):
            continue
        if not data['website']:
            data['website'] = u.rstrip('.,)')

    # City/Country from explicit label or header contact line ONLY (never guess!)
    loc_m = re.search(
        r'(?:📍|\b(?:City|Location|Address|المدينة|الموقع|العنوان)\s*[:：])\s*([^\n\r|·•📧📱💼💻✉️🔗]+)',
        top_text,
        re.IGNORECASE,
    )
    if loc_m:
        raw_loc = re.sub(r'[📍✉️📧📱💼💻🔗]', '', loc_m.group(1)).strip(' ،,|·-')
        parts = [p.strip() for p in re.split(r'[,،]', raw_loc) if p.strip() and '@' not in p and 'http' not in p]
        if parts:
            data['city'] = parts[0]
            if len(parts) > 1:
                data['country'] = ', '.join(parts[1:])
    else:
        for city_pat, c_val, co_val in (
            (r'\bHebron,\s*West Bank,\s*Palestine\b', 'Hebron, West Bank', 'Palestine'),
            (r'\bHebron,\s*Palestine\b', 'Hebron', 'Palestine'),
            (r'\bRamallah,\s*Palestine\b', 'Ramallah', 'Palestine'),
            (r'\bNablus,\s*Palestine\b', 'Nablus', 'Palestine'),
            (r'\bJerusalem,\s*Palestine\b', 'Jerusalem', 'Palestine'),
            (r'\bGaza,\s*Palestine\b', 'Gaza', 'Palestine'),
            (r'\bBethlehem,\s*Palestine\b', 'Bethlehem', 'Palestine'),
            (r'الخليل\s*[،,]\s*فلسطين', 'الخليل', 'فلسطين'),
            (r'رام الله\s*[،,]\s*فلسطين', 'رام الله', 'فلسطين'),
            (r'نابلس\s*[،,]\s*فلسطين', 'نابلس', 'فلسطين'),
            (r'القدس\s*[،,]\s*فلسطين', 'القدس', 'فلسطين'),
            (r'غزة\s*[،,]\s*فلسطين', 'غزة', 'فلسطين'),
            (r'بيت لحم\s*[،,]\s*فلسطين', 'بيت لحم', 'فلسطين'),
        ):
            if re.search(city_pat, top_text, re.I):
                data['city'] = c_val
                data['country'] = co_val
                break
        if not data['city']:
            # Match standalone city only on an explicit contact separator line in the header
            for hline in full_lines[:8]:
                if any(tok in hline for tok in ('@', '·', '|', '+970', '05')):
                    for sc in ('القدس', 'رام الله', 'الخليل', 'نابلس', 'بيت لحم', 'غزة', 'جنين', 'طولكرم', 'قلقيلية', 'أريحا', 'Ramallah', 'Hebron', 'Nablus', 'Jerusalem', 'Bethlehem', 'Gaza', 'Jenin', 'Amman', 'Dubai', 'Riyadh'):
                        if re.search(r'(?:^|[\s·|,،])' + re.escape(sc) + r'(?:$|[\s·|,،])', hline, re.I):
                            data['city'] = sc
                            break
                if data['city']:
                    break

    # 2. Segment lines into Sections preserving column placement & exact section order
    section_buckets = {'header': []}
    custom_buckets = []
    cur_sec = 'header'
    cur_col = 'banner'
    custom_active = None
    col0_secs, col1_secs, sec_order = [], [], []

    for rec in records:
        txt = rec['text'].strip()
        if not txt:
            continue
        role = rec.get('colRole', 'body')
        if role != cur_col and role in ('col0', 'col1', 'footer'):
            # Reset active section when switching columns so column A's last section never bleeds into column B before column B's first header
            cur_col = role
            if role == 'footer':
                cur_sec = 'footer'
                section_buckets.setdefault('footer', [])
                custom_active = None
        matched = match_section_heading(txt, is_styled_heading=rec.get('isStyledHeading', False))
        if matched == 'contact' and cur_sec == 'header':
            cur_sec = 'header'
            custom_active = None
            continue
        if matched:
            cur_sec = matched
            custom_active = None
            section_buckets.setdefault(cur_sec, [])
            if matched not in ('header', 'contact', 'footer'):
                blueprint.setdefault('sectionTitles', {}).setdefault(matched, txt.strip())
            if cur_sec not in ('header', 'contact', 'footer'):
                if cur_sec not in sec_order:
                    sec_order.append(cur_sec)
                if role == 'col0' and cur_sec not in col0_secs:
                    col0_secs.append(cur_sec)
                elif role == 'col1' and cur_sec not in col1_secs:
                    col1_secs.append(cur_sec)
            continue

        # Detect genuinely top-level custom section headings ONLY if outside active item/skill/lang streams & matching clear extra section pattern
        EXTRA_SEC_RE = re.compile(
            r'^(?:Volunteer(?:ing)?|Community\s+Service|Publications?|References?|Interests?|Hobbies|Memberships?|Activities|Awards?|Honors|Other|Additional\s+Info(?:rmation)?'
            r'|الأعمال\s+التطوعية|التطوع|المنشورات|الأبحاث|المعرفون|الهوايات|الاهتمامات|معلومات\s+إضافية)$',
            re.IGNORECASE,
        )
        if EXTRA_SEC_RE.match(txt.rstrip(':：').strip()) and not rec.get('hasBullet'):
            custom_active = {'title': txt.rstrip(':：').strip(), 'items': []}
            custom_buckets.append(custom_active)
            cur_sec = 'custom'
            continue

        if cur_sec == 'custom' and custom_active is not None:
            custom_active['items'].append(txt)
        else:
            section_buckets.setdefault(cur_sec, []).append(rec)

    if blueprint.get('columns') == 2:
        blueprint['columnSections'] = {'col0': col0_secs, 'col1': col1_secs}
    blueprint['sectionOrder'] = sec_order

    # 3. Name & Title from Header (strictly from real header lines, never URLs/phones/labels)
    header_clean = []
    for rec in section_buckets.get('header', []):
        t = rec['text'].strip()
        if not t:
            continue
        if re.match(r'^(?:Email|Phone|WhatsApp|Location|LinkedIn|GitHub|Portfolio|Instagram|Web|Website)\s*:', t, re.I):
            continue
        if re.search(r'@|https?://|linkedin\.com|github\.com|\+?\d{3}[-\s]?\d{4}', t, re.I):
            m_lead = re.split(r'\s{2,}|\s+(?=[A-Za-z0-9._%+-]+@|\+?\d{3}|[(]\d{3}[)])', t, maxsplit=1)
            lead = (m_lead[0] or '').strip(' ·|-,')
            if lead and 2 <= len(lead.split()) <= 5 and not re.search(r'[@\d:/]', lead):
                rec_copy = dict(rec)
                rec_copy['text'] = lead
                header_clean.append(rec_copy)
            continue
        if re.search(r'^[📍📧📱💼💻🔗✉️📞🌐\s]+$', t):
            continue
        header_clean.append(rec)

    if header_clean:
        name_idx = 0
        if len(header_clean) >= 2:
            biggest_idx = max(range(min(4, len(header_clean))), key=lambda idx: header_clean[idx].get('fontSizePt', 10))
            if header_clean[biggest_idx].get('fontSizePt', 10) >= header_clean[0].get('fontSizePt', 10) + 4:
                name_idx = biggest_idx
        top_name = re.sub(r'^[\s•·\-|—_:]+|[\s•·\-|—_:]+$', '', header_clean[name_idx]['text']).strip() if len(header_clean[name_idx]['text']) > 2 else header_clean[name_idx]['text']
        rest_header = header_clean[name_idx + 1:]
        if rest_header and len(top_name.split()) == 1 and len(rest_header[0]['text'].split()) <= 2:
            fs0 = header_clean[name_idx].get('fontSizePt', 10)
            fs1 = rest_header[0].get('fontSizePt', 10)
            nxt_t = rest_header[0]['text'].strip()
            if abs(fs0 - fs1) <= 1.5 and fs0 >= 15.5 and not match_section_heading(nxt_t) and not re.search(r'[@\d]|executive|engineer|developer|manager|analyst|teacher|officer|specialist', nxt_t, re.I):
                top_name = f'{top_name} {nxt_t}'.strip()
                rest_header = rest_header[1:]
        data['name'] = re.sub(r'\s+', ' ', top_name.replace('\xa0', ' ')).strip()
        used_extra = 1 + (len(header_clean) - 1 - len(rest_header))
        if rest_header:
            title_parts = []
            max_y_gap = rest_header[0]['fontSizePt'] * 1.9
            prev_y = rest_header[0]['y0'] if 'y0' in rest_header[0] else None
            for hrec in rest_header[:4]:
                ht = re.sub(r'\b(?:LinkedIn|GitHub)\b', '', hrec['text']).strip()
                if not ht or len(ht) > 95 or ht == data['city']:
                    used_extra += 1
                    continue
                if re.match(r'^(?:[A-Z][a-zA-Z\s.]+,\s*[A-Z]{2}(?:\s+\d{5})?|City,\s*State(?:\s+ZIP\s+Code)?)$', ht, re.I):
                    if not data['city'] and 'city, state' not in ht.lower():
                        data['city'] = ht
                    used_extra += 1
                    continue
                cur_y = hrec.get('y0')
                if title_parts and prev_y is not None and cur_y is not None and (cur_y - prev_y) > max_y_gap:
                    break
                if hrec['fontSizePt'] != rest_header[0]['fontSizePt'] and title_parts and abs(hrec['fontSizePt'] - rest_header[0]['fontSizePt']) > 1.2:
                    break
                title_parts.append(ht)
                used_extra += 1
                prev_y = cur_y
            data['title'] = ' '.join(title_parts).strip()
            extra_header_prose = [r['text'] for r in header_clean[used_extra:] if len(r['text']) >= 85]
            if extra_header_prose and not section_buckets.get('summary'):
                data['summary'] = '\n'.join(extra_header_prose)

    # 4. Summary
    if section_buckets.get('summary'):
        data['summary'] = '\n'.join(r['text'] for r in section_buckets['summary']).strip()

    # 5. Education (multi-degree aware, zero fake defaults!)
    if section_buckets.get('education'):
        ed_recs = section_buckets['education']
        # Split into groups when unbulleted bold/distinct degree heading appears after previous details
        groups = []
        cur = []
        for rec in ed_recs:
            t = rec['text'].strip()
            prev_joined = ' '.join(r['text'].strip() for r in cur).lower() if cur else ''
            looks_new_deg = bool(
                not rec.get('hasBullet')
                and (rec.get('isBold') or len(t.split()) <= 12)
                and not prev_joined.endswith(('pursuing a', 'a', 'the', 'in', 'في', 'على'))
                and re.match(r'^(?:B\.?S\.?c?\.?|M\.?S\.?c?\.?|Bachelor|Master|Diploma|Ph\.?D|بكالوريوس|ماجستير|دبلوم|دكتوراه)\b', t, re.I)
            )
            if looks_new_deg and cur and any(re.search(r'university|college|جامعة|كلية|20\d{2}', r['text'], re.I) for r in cur):
                groups.append(cur)
                cur = [rec]
            else:
                cur.append(rec)
        if cur:
            groups.append(cur)

        for grp in groups:
            ed_text = '\n'.join(r['text'] for r in grp)
            ed_text = re.sub(r'-\n[ \t]*', '-', ed_text)
            ed_text = re.sub(r',\n[ \t]*', ', ', ed_text)
            ed_text = re.sub(r'\bBusiness\n[ \t]*Administration\b', 'Business Administration', ed_text, flags=re.I)
            ed_text = re.sub(r'([a-z\)])(Al-Quds|University|College|Institute|Academy|جامعة)', r'\1\n\2', ed_text)
            item = {'school': '', 'degree': '', 'major': '', 'year': '', 'gpa': '', 'courses': ''}
            sch_m = re.search(
                r'(?:جامعة|كلية|معهد|أكاديمية|Al-Quds[ \t]+Open[ \t]+University'
                r'|(?:University|College|Institute|Academy)[ \t]+(?:(?:of|for|at|in)[ \t]+)?[A-Z][A-Za-z0-9\'\-., ]+'
                r'|(?:[A-Z][A-Za-z\'\-]+(?:[ \t]+[A-Z][A-Za-z\'\-]+)*)[ \t]+(?:University|College|Institute|Academy))(?:(?![ \t]+[-—–][ \t]+)(?![ \t]+(?:19|20)\d{2}\b)(?![ \t]+\d{1,2}(?:\.\d+)?\s*%?)(?!\s*\((?:امتياز|ممتاز|جيد|Honors?|Distinction))[^\n|،·—])*',
                ed_text,
            )
            if sch_m:
                sch_clean = sch_m.group(0)
                sch_clean = DATE_RANGE_RE.sub('', sch_clean)
                sch_clean = re.sub(r'\b(?:19|20)\d{2}\b', '', sch_clean)
                sch_clean = re.sub(r'\b\d{1,2}\.\d{1,2}\s*%?', '', sch_clean)
                sch_clean = re.sub(r'\b\d{1,3}\s*%', '', sch_clean)
                sch_clean = re.sub(r'\(\s*(?:امتياز|ممتاز|جيد\s*جداً|جيد|Honors?|Distinction|Cum\s+Laude)\s*\)', '', sch_clean, flags=re.I)
                sch_clean = re.sub(r'\s{2,}', ' ', sch_clean).strip(' —–|-،·.,:()')
                item['school'] = sch_clean
            deg_m = re.search(
                r'(بكالوريوس|ماجستير|دبلوم|دكتوراه|Bachelor(?:\'s)?(?:[ \t]+(?:degree[ \t]+)?(?:of|in)[ \t]+[A-Za-z \(\)&]+(?:,[ \t]*[A-Za-z \(\)&]+)?)?|B\.?S\.?c?\.?(?:[ \t]+in[ \t]+[A-Za-z \(\)&]+)?|Master(?:\'s)?(?:[ \t]+(?:of|in)[ \t]+[A-Za-z \(\)&]+)?|Diploma|Ph\.?D\.?)',
                ed_text,
                re.I,
            )
            if deg_m:
                raw_deg = deg_m.group(0).strip()
                if ',' in raw_deg:
                    bpart, mpart = [x.strip() for x in raw_deg.split(',', 1)]
                    # Avoid capturing university/college name after comma as major (e.g. 'Bachelor of Science in CS, Birzeit University')
                    if re.search(r'\b(?:University|College|Institute|Academy)\b|جامعة|كلية', mpart, re.I) or (item['school'] and mpart.lower() in item['school'].lower()):
                        raw_deg = bpart
                    else:
                        item['degree'] = bpart
                        item['major'] = mpart
                if not item['degree']:
                    in_split = re.split(r'\s+(?:في|in|of)\s+', raw_deg, maxsplit=1, flags=re.I)
                    item['degree'] = in_split[0].strip()
                    if len(in_split) > 1:
                        cand_m = in_split[1].strip()
                        # Handle 'Bachelor of Science in Computer Science' cleanly
                        inner_in = re.split(r'\s+in\s+', cand_m, maxsplit=1, flags=re.I)
                        if len(inner_in) > 1 and inner_in[0].strip().lower() in ('science', 'arts', 'engineering', 'commerce', 'business'):
                            item['degree'] = f"{item['degree']} of {inner_in[0].strip()}"
                            item['major'] = inner_in[1].strip()
                        elif cand_m.lower() in ('science', 'arts', 'engineering', 'commerce') and '\n' in ed_text[deg_m.end():]:
                            item['degree'] = raw_deg
                        else:
                            item['major'] = cand_m
                    if not item['major']:
                        after_lines = [ln.strip() for ln in ed_text[deg_m.end():].split('\n') if ln.strip()]
                        rest = after_lines[0] if (not ed_text[deg_m.end():].startswith('\n') and after_lines) else ''
                        if not rest and after_lines:
                            nxt_ln = after_lines[0]
                            if not DATE_RANGE_RE.search(nxt_ln) and nxt_ln != item['school'] and not re.search(r'^(?:University|College|Institute|جامعة|كلية)|,\s*[A-Z]{2}$', nxt_ln):
                                rest = nxt_ln
                        maj = rest.split('|')[0].split('—')[0].split('·')[0].strip(' -–—()')
                        maj = re.sub(r'^(?:في|in|of)\s+', '', maj, flags=re.I).strip()
                        if maj and not re.search(r'university|جامعة|20\d{2}', maj, re.I) and len(maj) <= 75:
                            item['major'] = maj
            if not item['major']:
                after_deg = re.search(r'(?:في|in)\s+([^\n|—–·\d]{3,65})', ed_text, re.I)
                if after_deg:
                    item['major'] = after_deg.group(1).strip()

            # Join two separate YYYY · YYYY tokens when compact format used '2020 · 2024', and normalize RTL reversed ranges ('2022 - 2018' -> '2018 - 2022')
            yr_m = DATE_RANGE_RE.search(ed_text)
            if yr_m:
                yr_val = yr_m.group(0).strip()
                after_yr = ed_text[yr_m.end():].strip()
                second_yr = re.match(r'^·\s*((?:19|20)\d{2})\b', after_yr)
                if second_yr and '-' not in yr_val and '–' not in yr_val:
                    yr_val = f"{yr_val} - {second_yr.group(1)}"
                rev_pair = re.match(r'^((?:19|20)\d{2})\s*[-–—]\s*((?:19|20)\d{2})$', yr_val)
                if rev_pair and int(rev_pair.group(1)) > int(rev_pair.group(2)):
                    yr_val = f"{rev_pair.group(2)} - {rev_pair.group(1)}"
                item['year'] = yr_val

            # Extract GPA strictly: NEVER treat a 4-digit graduation year (e.g. '2018%') as a GPA!
            def _is_valid_gpa_text(val_txt):
                s = str(val_txt or '').strip()
                if not s:
                    return False
                pct_m = re.search(r'(\d+(?:\.\d+)?)\s*%', s)
                if pct_m:
                    num = float(pct_m.group(1))
                    return 0.0 < num <= 100.0
                scale_m = re.search(r'(\d+(?:\.\d+)?)\s*/\s*(\d+(?:\.\d+)?)', s)
                if scale_m:
                    num, den = float(scale_m.group(1)), float(scale_m.group(2))
                    return 0.0 < num <= den and den <= 100.0
                # Reject bare 4-digit years (1900-2099)
                if re.search(r'\b(?:19|20)\d{2}\b', s):
                    return False
                num_m = re.search(r'\b(\d+(?:\.\d+)?)\b', s)
                if num_m:
                    num = float(num_m.group(1))
                    return 0.0 < num <= 100.0
                return bool(re.search(r'ممتاز|امتياز|جيد\s*جداً|Honors?|Distinction', s, re.I))

            gpa_m = re.search(r'(?:GPA|Grade|المعدل(?:\s*التراكمي)?|التقدير(?:\s*العام)?)\s*[:：]?\s*([^\n;|·]+)', ed_text, re.I)
            if gpa_m and _is_valid_gpa_text(gpa_m.group(1)):
                item['gpa'] = gpa_m.group(1).strip(' .')
            else:
                # Strip date range first so a year like '2018' next to an RTL-misplaced '%' is never read as '2018%'
                ed_no_yr = DATE_RANGE_RE.sub(' ', ed_text)
                ed_no_yr = re.sub(r'\b(?:19|20)\d{2}\b', ' ', ed_no_yr)
                rate_m = re.search(
                    r'(?:\b(?:100(?:\.0+)?|[1-9]?\d(?:\.\d+)?)\s*%(?:\s*\([^\)]+\))?|\bمعدل\s*تراكمي\s*(?:ممتاز|جيد\s*جداً|جيد))',
                    ed_no_yr,
                )
                if rate_m and _is_valid_gpa_text(rate_m.group(0)):
                    item['gpa'] = re.sub(r'\s+%', '%', rate_m.group(0)).strip()
                else:
                    # Handle RTL split where decimal GPA (e.g. '91.4') and rating ('(امتياز)' / '(Honors)') got separated by the year range
                    dec_m = re.search(r'\b([4-9]\d(?:\.\d{1,2})?)\b', ed_no_yr)
                    hon_m = re.search(r'\(\s*(امتياز|ممتاز|جيد\s*جداً|جيد|Honors?|Distinction)\s*\)', ed_no_yr, re.I)
                    if dec_m and (hon_m or '%' in ed_no_yr):
                        item['gpa'] = f"{dec_m.group(1)}%" + (f" ({hon_m.group(1)})" if hon_m else '')
                    elif dec_m and re.search(r'\b(?:GPA|المعدل|التقدير)\b', ed_text, re.I):
                        item['gpa'] = f"{dec_m.group(1)}%"

            crs_m = re.search(r'(?:Relevant\s+Coursework|Coursework|Courses|Key\s+Skills\s+Gained|المساقات(?:\s*المعتمدة|\s*التخصصية)?|شملت\s+الدراسة)\s*[:：.]?\s*([^\n]+(?:\n(?![A-Z][a-z]+:)[^\n]+)?)', ed_text, re.I)
            if crs_m:
                item['courses'] = re.sub(r'\s*\n\s*', ' ', crs_m.group(1)).strip(' :.')

            # Check remaining prose / bullets in education (only bullets/multi-line notes, never duplicating GPA/courses)
            extra_ed_lines = []
            for r in grp:
                rt = BULLET_PREFIX_RE.sub('', r['text']).strip()
                if not rt or rt == item['school'] or (item['year'] and rt == item['year']):
                    continue
                if 'شملت الدراسة' in rt or 'Relevant Coursework' in rt or 'Grade:' in rt or 'التقدير:' in rt:
                    continue
                if r.get('hasBullet') or (len(rt) > 45 and not DATE_RANGE_RE.search(rt) and item['school'] not in rt and item['degree'] not in rt):
                    if rt not in (item['courses'] or ''):
                        extra_ed_lines.append(rt)
            if extra_ed_lines and not item['courses']:
                item['courses'] = ' '.join(extra_ed_lines)
            if not item['courses'] and not item['school'] and not item['degree']:
                item['school'] = grp[0]['text']
                if len(grp) > 1:
                    item['courses'] = ' '.join(r['text'] for r in grp[1:])
            item['major'] = re.sub(r'\s*[·|—\(]+$', '', item['major']).strip()
            item['major'] = re.split(r'\s*(?:\bat\b|\nAl-|جامعة)\s*', item['major'], maxsplit=1)[0].strip()
            item['major'] = re.sub(r'\s*\n+\s*', ' ', item['major']).strip()
            item['major'] = re.sub(r'\)(Al|[A-Z][a-z]+)$', ')', item['major']).strip()
            if item['major'] and item['major'].count('(') > item['major'].count(')'):
                item['major'] += ')'
            if item['school'] and len(item['school']) > 120:
                item['school'] = item['school'].split('·')[0].strip()
            data['education'].append(item)

    # 6. Experience (typographic + separator boundary detection — NEVER splits wrapped bullets!)
    if section_buckets.get('experience'):
        exp_recs = section_buckets['experience']
        exp_body_fs = blueprint.get('typography', {}).get('bodySizePt', 10.5) or 10.5
        entries = []
        cur = None

        for idx, rec in enumerate(exp_recs):
            txt = rec['text'].strip()
            is_bul = rec.get('hasBullet') or bool(BULLET_PREFIX_RE.match(txt))
            if is_bul:
                clean_b = BULLET_PREFIX_RE.sub('', txt).strip()
                if cur is None:
                    cur = {'company': '', 'role': '', 'city': '', 'date': '', 'details': ''}
                if clean_b:
                    cur['details'] = (cur['details'] + '\n' + clean_b).strip()
                continue

            has_date = bool(DATE_RANGE_RE.search(txt))
            # Single-line 'Role · YYYY-MM · YYYY-MM · Description' or 'Role | Company | Date'
            has_dot_sep = (' · ' in txt) and has_date and len(txt.split(' · ')) >= 2
            has_pipe_sep = ('|' in txt or '—' in txt or has_dot_sep) and len(txt.split()) <= 45 and (has_date or not txt.endswith('.'))
            loc_wo_date = re.sub(DATE_RANGE_RE, '', txt).strip(' |·—,-📍📅') if has_date else ''
            is_meta_row = (
                cur is not None
                and not cur['details']
                and (not cur['date'] or re.fullmatch(r'(?:19|20)\d{2}', cur['date']))
                and has_date
                and len(loc_wo_date.split()) <= 7
                and not re.search(r'\b(?:developer|engineer|intern|accountant|specialist|manager|analyst|designer|officer|director|teacher|recruiter|متدرب|محاسب|مطور|مدير|مهندس)\b', loc_wo_date, re.I)
            )
            # Colored subheading right below role without '|' or date (like Enhancv blue '#008CFF' Company Name)
            is_colored_sub = (
                cur is not None
                and not cur['details']
                and not cur['company']
                and not has_pipe_sep
                and not has_date
                and (rec.get('isBold') or rec.get('fontSizePt', 10) >= exp_body_fs + 0.8)
                and not is_neutral_hex(rec.get('colorHex', ''))
                and len(txt.split()) <= 10
            )
            prev_was_detail = cur is not None and bool(cur['details'])
            is_larger_role_heading = (rec.get('fontSizePt', 10) >= exp_body_fs + 1.5 and (not cur or prev_was_detail or not is_neutral_hex(rec.get('colorHex', '')) == False))
            is_primary_entry_head = (
                (rec.get('isBold') or is_larger_role_heading)
                and len(txt) <= 85
                and len(txt.split()) <= 11
                and not txt[0].islower()
                and not txt.endswith(('.', ',', ':'))
                and not re.match(r'^(?:Company Name|Self|in the text|Features|Design|Performance|Total Hours|Certification|Topics Covered|Key\s+Achievements?|Responsibilities)\b', txt, re.I)
                and (is_neutral_hex(rec.get('colorHex', '')) or is_larger_role_heading)
            )
            is_single_line_role_date = (
                prev_was_detail
                and has_date
                and bool(cur and cur.get('date'))
                and len(txt.split()) <= 14
                and not re.search(r'[.!?]$', txt)
                and len(loc_wo_date.split()) >= 2
            )
            starts_new = False

            if cur is None:
                starts_new = True
            elif is_meta_row or is_colored_sub:
                starts_new = False
            elif has_dot_sep and (prev_was_detail or (has_date and cur.get('date'))):
                starts_new = True
            elif has_pipe_sep and (prev_was_detail or (has_date and cur.get('date'))):
                starts_new = True
            elif is_primary_entry_head and prev_was_detail:
                starts_new = True
            elif is_single_line_role_date:
                starts_new = True

            if starts_new:
                if cur and (cur['role'] or cur['company'] or cur['details']):
                    entries.append(cur)
                cur = {'company': '', 'role': '', 'city': '', 'date': '', 'details': ''}
                if has_dot_sep or '|' in txt or '—' in txt or (' · ' in txt and len(txt.split()) <= 25) or (has_date and len(txt.split()) <= 16):
                    # Handle dual '2023-08 · 2024-09' date format cleanly first
                    work_line = re.sub(r'\b((?:19|20)\d{2}(?:-\d{2})?)\s*·\s*((?:19|20)\d{2}(?:-\d{2})?)\b', r'\1 - \2', txt)
                    dm = DATE_RANGE_RE.search(work_line)
                    line_wo_date = work_line
                    if dm:
                        cur['date'] = dm.group(0).strip(' ()|·—')
                        line_wo_date = (work_line[:dm.start()] + '  ' + work_line[dm.end():]).strip(' ()|·—')
                    # Split by explicit separators '|', '—', '·' OR double-whitespace/tab columns
                    parts = [p.strip(' ()') for p in re.split(r'\s*[|—·]\s*|\s{2,}|\t+', line_wo_date) if p.strip(' ()')]
                    if parts:
                        cur['role'] = parts[0]
                    if len(parts) >= 2:
                        if len(parts) >= 3:
                            cur['company'] = parts[1]
                            if len(parts[2]) > 55:
                                cur['details'] = parts[2]
                            else:
                                cur['city'] = parts[2]
                        elif len(parts[1]) > 75 and not cur['details']:
                            cur['details'] = parts[1]
                        else:
                            cur['company'] = parts[1]
                    if len(parts) >= 4:
                        cur['details'] = (cur['details'] + '\n' + ' '.join(parts[3:])).strip()
                else:
                    cur['role'] = txt
            else:
                clean_line = txt.lstrip('📅📍').strip()
                dm = DATE_RANGE_RE.search(clean_line)
                if cur and not cur['details'] and dm and (not cur['date'] or is_meta_row):
                    cur['date'] = dm.group(0).strip()
                    rest_loc = (clean_line[:dm.start()] + clean_line[dm.end():]).strip(' |·—,-📍📅')
                    if rest_loc and '·' in rest_loc and not cur['company']:
                        lp = [x.strip() for x in rest_loc.split('·') if x.strip()]
                        cur['company'] = lp[0]
                        if len(lp) > 1 and not cur['city']:
                            cur['city'] = lp[1]
                    elif rest_loc and not cur['city'] and not cur['company']:
                        if re.match(r'^[A-Za-z\u0600-\u06FF\s]+,\s*[A-Za-z\u0600-\u06FF\s]{2,15}$', rest_loc):
                            cur['city'] = rest_loc
                        else:
                            cur['company'] = rest_loc
                    elif rest_loc and not cur['city']:
                        cur['city'] = rest_loc
                    elif rest_loc and not cur['company']:
                        cur['company'] = rest_loc
                elif cur and not cur['company'] and not cur['details'] and len(clean_line) <= 75 and not clean_line.endswith('.'):
                    if '—' in clean_line:
                        p2 = re.split(r'\s*—\s*', clean_line)
                        cur['company'] = p2[0].strip()
                        if len(p2) > 1 and not cur['city']:
                            cur['city'] = p2[1].strip()
                    else:
                        cur['company'] = clean_line
                else:
                    if cur is None:
                        cur = {'company': '', 'role': '', 'city': '', 'date': '', 'details': ''}
                    if cur['details'] and not cur['details'].endswith(('.', '!', '؟')):
                        cur['details'] = cur['details'] + ' ' + txt
                    else:
                        cur['details'] = (cur['details'] + '\n' + txt).strip()

        if cur and (cur['role'] or cur['company'] or cur['details']):
            entries.append(cur)

        for ent in entries:
            if re.search(r'\b(?:course|training\s+certificate)\b|دورة\s+تدريبية', ent['role'], re.I) and not any(c['name'] == ent['role'] for c in data['certifications']):
                review_items.append({
                    'id': f'ambig_{len(review_items)}',
                    'kind': 'ambiguous_entry',
                    'label': f'بند «{ent["role"]}» مصنف ضمن الخبرات في الملف الأصلي وقد يناسب الشهادات',
                    'text': f"{ent['role']} — {ent['company']} ({ent['date']})",
                })
            data['experience'].append(ent)

    # 7. Projects
    if section_buckets.get('projects'):
        proj_recs = section_buckets['projects']
        cur = None
        for rec in proj_recs:
            txt = rec['text'].strip()
            is_bul = rec.get('hasBullet') or bool(BULLET_PREFIX_RE.match(txt))
            if is_bul:
                cb = BULLET_PREFIX_RE.sub('', txt).strip()
                if cur is None:
                    cur = {'name': '', 'role': '', 'tech': '', 'details': ''}
                if cb:
                    cur['details'] = (cur['details'] + '\n' + cb).strip()
                continue
            if re.match(r'^(?:التقنيات|Technologies|Core\s+Technologies|Tech)\s*[:：]', txt, re.I):
                if cur is None:
                    cur = {'name': '', 'role': '', 'tech': '', 'details': ''}
                cur['tech'] = re.sub(r'^(?:التقنيات|Technologies|Core\s+Technologies|Tech)\s*[:：]\s*', '', txt, flags=re.I).strip()
                continue
            is_colored_role = cur is not None and not cur['role'] and not cur['details'] and rec.get('isBold') and not is_neutral_hex(rec.get('colorHex', ''))
            if is_colored_role:
                cur['role'] = txt
                continue
            has_single_dot_proj = (' · ' in txt) and len(txt.split(' · ')[0].split()) <= 14
            has_single_colon_proj = (':' in txt and not txt.lower().startswith('http')) and len(txt.split(':')[0].split()) <= 12
            has_colon_desc = has_single_dot_proj or has_single_colon_proj or (('|' in txt or '—' in txt) and not txt.endswith('.'))
            is_new = cur is None or (cur['details'] and ((rec.get('isBold') and not txt.endswith('.') and len(txt.split()) <= 14) or has_colon_desc))
            if is_new:
                if cur and (cur['name'] or cur['details']):
                    data['projects'].append(cur)
                cur = {'name': '', 'role': '', 'tech': '', 'details': ''}
                if '|' in txt or '—' in txt:
                    parts = [p.strip() for p in re.split(r'\s*[|—]\s*', txt, maxsplit=1)]
                    cur['name'] = parts[0]
                    if len(parts) > 1:
                        cur['role'] = parts[1]
                elif ' · ' in txt:
                    parts = [p.strip() for p in txt.split(' · ', 1)]
                    cur['name'] = parts[0]
                    if len(parts) > 1:
                        cur['details'] = parts[1]
                elif ':' in txt and not txt.lower().startswith('http'):
                    p0, p1 = txt.split(':', 1)
                    if re.search(r'مشروع|project|capstone', p0, re.I) and len(p1.strip()) <= 60 and '|' in p1:
                        cur['name'] = txt
                    elif len(p1.strip()) > 20 or len(p0.split()) >= 3:
                        cur['name'] = p0.strip()
                        if p1.strip():
                            cur['details'] = p1.strip()
                    else:
                        cur['name'] = txt
                else:
                    cur['name'] = txt
            else:
                if cur['details'] and not cur['details'].endswith('.'):
                    cur['details'] += ' ' + txt
                else:
                    cur['details'] = (cur['details'] + '\n' + txt).strip()
        if cur and (cur['name'] or cur['details']):
            data['projects'].append(cur)

    # 8. Skills & Skill Groups
    if section_buckets.get('skills'):
        sk_recs = section_buckets['skills']
        cur_group = None
        pending_bucket = None  # 'technical' | 'tools' | 'soft' | 'languages'
        flat_tech = []
        for rec in sk_recs:
            txt = rec['text'].strip()
            if not txt:
                continue
            if re.match(r'^(?:المهارات\s+(?:التقنية|التخصصية)|Technical\s+Skills|Accounting\s*&\s*Audit)\s*[:：]?$', txt, re.I) or \
               (re.match(r'^(?:المهارات\s+(?:التقنية|التخصصية)|Technical\s+Skills|Accounting\s*&\s*Audit)\s*[:：]', txt, re.I)):
                val = re.sub(r'^(?:المهارات\s+(?:التقنية|التخصصية)|Technical\s+Skills|Accounting\s*&\s*Audit)\s*[:：]?\s*', '', txt, flags=re.I).strip()
                if val:
                    pending_bucket = None
                    data['skills']['technical'] = (data['skills']['technical'] + ', ' + val).strip(', ')
                else:
                    pending_bucket = 'technical'
                    cur_group = {'label': txt.rstrip(':：'), 'items': []}
                    data['skillGroups'].append(cur_group)
                continue
            if re.match(r'^(?:الأدوات(?:\s+والبرمجيات)?|Tools(?:\s*&\s*(?:Platforms|Technologies|Software|Methods))?|Databases)\s*[:：]?', txt, re.I):
                val = re.sub(r'^(?:الأدوات(?:\s+والبرمجيات)?|Tools(?:\s*&\s*(?:Platforms|Technologies|Software|Methods))?|Databases)\s*[:：]?\s*', '', txt, flags=re.I).strip()
                if val:
                    pending_bucket = None
                    if ':' in txt:
                        lbl = txt.split(':', 1)[0].strip()
                        data['skillGroups'].append({'label': lbl, 'items': [x.strip() for x in re.split(r'[·•,،;]+', val) if x.strip()]})
                    data['skills']['tools'] = (data['skills']['tools'] + ', ' + val).strip(', ')
                else:
                    pending_bucket = 'tools'
                    cur_group = {'label': txt.rstrip(':：'), 'items': []}
                    data['skillGroups'].append(cur_group)
                continue
            if re.match(r'^(?:المهارات\s+(?:الشخصية|القيادية)(?:\s+والتنظيمية)?|Soft\s+Skills|Professional\s+Skills)\s*[:：]?', txt, re.I):
                val = re.sub(r'^(?:المهارات\s+(?:الشخصية|القيادية)(?:\s+والتنظيمية)?|Soft\s+Skills|Professional\s+Skills)\s*[:：]?\s*', '', txt, flags=re.I).strip()
                if val:
                    pending_bucket = None
                    data['skills']['soft'] = (data['skills']['soft'] + ', ' + val).strip(', ')
                else:
                    pending_bucket = 'soft'
                    cur_group = {'label': txt.rstrip(':：'), 'items': []}
                    data['skillGroups'].append(cur_group)
                continue
            if re.match(r'^(?:اللغات|Languages)\s*[:：]?', txt, re.I):
                val = re.sub(r'^(?:اللغات|Languages)\s*[:：]?\s*', '', txt, flags=re.I).strip()
                if val:
                    pending_bucket = None
                    data['skills']['languages'] = (data['skills']['languages'] + ' · ' + val).strip(' ·')
                else:
                    pending_bucket = 'languages'
                continue

            if pending_bucket is not None:
                items_p = [x.strip() for x in re.split(r'\s*(?:\xa0{2,}| {2,}|·|•|,|،|;)\s*', txt) if x.strip()]
                joined_p = ('، ' if is_ar else ', ').join(items_p)
                if cur_group is not None:
                    cur_group['items'].extend(items_p)
                if pending_bucket == 'languages':
                    data['skills']['languages'] = (data['skills']['languages'] + ' · ' + joined_p).strip(' ·')
                else:
                    data['skills'][pending_bucket] = (data['skills'][pending_bucket] + (', ' if not is_ar else '، ') + joined_p).strip(', ،')
                pending_bucket = None
                continue

            # Bold colored category header (e.g. "Frontend Development", "Backend Development")
            if (rec.get('isBold') and not is_neutral_hex(rec.get('colorHex', '')) and len(txt.split()) <= 5 and ':' not in txt):
                cur_group = {'label': txt, 'items': []}
                data['skillGroups'].append(cur_group)
                continue

            # Inline "Category Name: item1, item2, ..."
            if ':' in txt and not txt.lower().startswith('http') and len(txt.split(':', 1)[0].split()) <= 5:
                cat, rest = [x.strip() for x in txt.split(':', 1)]
                items = [x.strip() for x in re.split(r'\s*(?:·|•|,|،|;|\u00a0{2,})\s*', rest) if x.strip()]
                if items:
                    cur_group = {'label': cat, 'items': items}
                    data['skillGroups'].append(cur_group)
                    flat_tech.extend(items)
                else:
                    cur_group = {'label': cat, 'items': []}
                    data['skillGroups'].append(cur_group)
                continue

            # Split multi-item tokens or individual pills
            items = [x.strip() for x in re.split(r'\s*(?:·|•|,|،|\t+|\u00a0{2,}| {2,})\s*', txt) if x.strip()]
            if cur_group is not None:
                cur_group['items'].extend(items)
            flat_tech.extend(items)

        if not data['skills']['technical'] and flat_tech:
            dedup = list(dict.fromkeys(flat_tech))
            data['skills']['technical'] = (', ' if not is_ar else '، ').join(dedup)
        elif data['skills']['technical'] and flat_tech:
            existing_set = set(re.split(r'\s*(?:,|،|·|•|;)\s*', data['skills']['technical']))
            extras = [x for x in flat_tech if x not in existing_set]
            if extras:
                data['skills']['technical'] += (', ' if not is_ar else '، ') + (', ' if not is_ar else '، ').join(dict.fromkeys(extras))

    # 9. Dedicated Languages section (with proficiency levels for dots!)
    if section_buckets.get('languages'):
        lrecs = section_buckets['languages']
        lang_pairs = []
        i = 0
        while i < len(lrecs):
            lt = lrecs[i]['text'].strip()
            if i + 1 < len(lrecs) and re.match(r'^(?:Native|Fluent|Advanced|Intermediate|Beginner|Basic|Proficient|Mother\s+Tongue|اللغة\s+الأم|ممتاز|جيد\s*جداً|متقدم|متوسط|مبتدئ)$', lrecs[i + 1]['text'].strip(), re.I):
                lvl = lrecs[i + 1]['text'].strip()
                score_map = {'native': 5, 'fluent': 5, 'mother tongue': 5, 'اللغة الأم': 5, 'ممتاز': 5, 'advanced': 4, 'proficient': 4, 'متقدم': 4, 'intermediate': 3, 'متوسط': 3, 'basic': 2, 'beginner': 1}
                sc = score_map.get(lvl.lower(), 3)
                data['languageLevels'].append({'name': lt, 'level': lvl, 'score': sc})
                lang_pairs.append(f'{lt} ({lvl})')
                i += 2
            else:
                lang_pairs.append(lt)
                i += 1
        if lang_pairs:
            existing_langs = data['skills']['languages']
            joined = (' · ' if is_ar else ', ').join(lang_pairs)
            data['skills']['languages'] = (existing_langs + ' · ' + joined).strip(' ·') if existing_langs else joined

    # 10. Certifications & Training (also extracts embedded language lines cleanly!)
    if section_buckets.get('certs'):
        for rec in section_buckets['certs']:
            txt = BULLET_PREFIX_RE.sub('', rec['text']).strip()
            if not txt:
                continue
            if txt.startswith('✓') or re.search(r'100/100|ATS|هيكل قياسي', txt):
                continue
            if re.match(r'^(?:اللغة\s+العربية|اللغة\s+الإنجليزية|اللغات|Arabic|English|Languages)\s*[:：]', txt, re.I):
                clean_l = re.sub(r'^(?:اللغات|Languages)\s*[:：]\s*', '', txt, flags=re.I).strip()
                data['skills']['languages'] = (data['skills']['languages'] + ' · ' + clean_l).strip(' ·')
                continue
            yr_m = re.search(r'\b(20\d{2})\b', txt)
            yr = yr_m.group(1) if yr_m else ''
            no_yr = re.sub(r'\s*[|—–-]?\s*\(?(?:20\d{2})\)?\s*$', '', txt).strip()
            parts = [p.strip() for p in re.split(r'\s*[|—–]\s*', no_yr) if p.strip()]
            data['certifications'].append({
                'name': parts[0] if parts else no_yr,
                'issuer': ' — '.join(parts[1:]) if len(parts) > 1 else '',
                'year': yr,
            })

    # 11. Achievements
    if section_buckets.get('achievements'):
        lines = [BULLET_PREFIX_RE.sub('', r['text']).strip() for r in section_buckets['achievements']]
        data['achievements'] = '\n'.join(l for l in lines if l)

    # 12. Custom / Footer sections preserved so nothing drops silently
    for cb in custom_buckets:
        if cb['items']:
            data['customSections'].append(cb)
            review_items.append({
                'id': f'custom_{len(review_items)}',
                'kind': 'unmapped_section',
                'label': f'قسم إضافي محفوظ من الملف الأصلي: «{cb["title"]}»',
                'text': '\n'.join(cb['items'][:4]),
            })

    # Clean blank education placeholders if empty
    data['education'] = [ed for ed in data['education'] if any(ed.values())]

    return lang, data, blueprint, review_items


def _sniff_file_ext(file_path):
    ext = os.path.splitext(file_path)[1].lower()
    if ext in ('.docx', '.pdf', '.txt', '.text'):
        return ext
    try:
        with open(file_path, 'rb') as f:
            magic = f.read(8)
        if magic.startswith(b'PK\x03\x04'):
            return '.docx'
        if magic.startswith(b'%PDF'):
            return '.pdf'
    except OSError:
        pass
    return ext


def parse_file(file_path):
    ext = _sniff_file_ext(file_path)
    if ext == '.docx':
        records, hyperlinks, photo_url, blueprint, meta, review_items = extract_docx_full(file_path)
    elif ext == '.pdf':
        records, hyperlinks, photo_url, blueprint, meta, review_items = extract_pdf_full(file_path)
    elif ext in ('.txt', '.text'):
        with open(file_path, encoding='utf-8', errors='ignore') as f:
            raw_lines = [l.strip() for l in f if l.strip()]
        records = [{'text': l, 'isStyledHeading': False, 'isBold': False, 'fontSizePt': 10.5, 'fontFamily': 'Arial', 'colorHex': '0F172A', 'isRtl': bool(AR_RE.search(l)), 'hasBullet': bool(BULLET_PREFIX_RE.match(l)), 'colRole': 'body'} for l in raw_lines]
        hyperlinks, photo_url, review_items = [], '', []
        blueprint = {'sourceType': 'txt', 'columns': 1, 'colWidthsPct': [100], 'palette': {'accentColor': '#15803D'}, 'typography': {}, 'header': {}, 'canReconstructLayout': True, 'isScannedImageOnly': False, 'fallbackUsed': False}
        meta = {'fileType': 'txt', 'pageCount': 1, 'hasImages': False, 'hasTables': False, 'possibleColumns': False, 'extractable': bool(records), 'isScannedImageOnly': False, 'canReconstructLayout': True, 'textLength': sum(len(l) for l in raw_lines)}
    else:
        return {'success': False, 'error': f'صيغة الملف غير مدعومة: {ext}'}

    lang, data, blueprint, review_items = structure_resume(records, hyperlinks, photo_url, blueprint, review_items)
    # Remove any photoDataUrl leak from review/text if needed; store cleanly
    source_text = '\n'.join(r['text'] for r in records if r.get('text'))[:24000]
    meta['textLength'] = len(source_text)
    meta['wordCount'] = len(source_text.split())

    # Closest template suggestion (used ONLY if fallback is triggered or when switching templates)
    accent_u = blueprint.get('palette', {}).get('accentColor', '').upper()
    if '147D75' in accent_u or '147D76' in accent_u:
        tpl_id = 'word-teal-professional'
    elif '0070C0' in accent_u or '008CFF' in accent_u:
        tpl_id = 'word-resumk-blue'
    elif '1A2A80' in accent_u:
        tpl_id = 'word-resumk-navy'
    elif blueprint.get('columns') == 2:
        tpl_id = 'tech'
    elif lang == 'ar':
        tpl_id = 'word-resumk-arabic'
    else:
        tpl_id = 'word-resumk-classic'

    return {
        'success': True,
        'fileType': ext.lstrip('.'),
        'language': lang,
        'templateId': tpl_id,
        'data': data,
        'designBlueprint': blueprint,
        'sourceMetadata': meta,
        'reviewItems': review_items,
        'sourceText': source_text,
    }


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(json.dumps({'success': False, 'error': 'No file path provided'}))
        sys.exit(1)
    result = parse_file(sys.argv[1])
    print(json.dumps(result, ensure_ascii=False, indent=2))
