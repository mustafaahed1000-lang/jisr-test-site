import re
SEC = [
 ('contact', r'^(معلومات\s*التواصل|بيانات\s*التواصل|التواصل|contact)'),
 ('summary', r'^(الملخص|نبذة|ملخص|summary|profile|about)'),
 ('education', r'^(التعليم|المؤهلات|education)'),
 ('experience', r'^(الخبرة|الخبرات|experience|work)'),
 ('projects', r'^(المشاريع|projects)'),
 ('skills', r'^(المهارات|skills)'),
 ('languages', r'^(اللغات|languages)'),
 ('refsec', r'^(references?|referees?|المراجع|المعرفون)\s*$'),
 ('interests', r'^(الاهتمامات|الهوايات|interests|hobbies)'),
 ('certs', r'^(الشهادات|الدورات|certific|الإنجازات|الانجازات|achievements)'),
]
DOTS = re.compile(r'\s*[●○•◦■□★☆▪▫]{3,}\s*$|\s*[●○]+\s*$')
BUL = re.compile(r'^[•\-–·]\s*')
YEAR = re.compile(r'(19|20)\d{2}')
class PStr(str):
    dsrcs = ()
def _srcs(x):
    r = list(getattr(x, 'dsrcs', ()) or ())
    d = getattr(x, 'dsrc', None)
    if d: r.append(tuple(d))
    return r
def D(text, *srcs):
    # a derived line keeps the source coordinates of every line it was built from (provenance only, text unchanged)
    o = PStr(text); acc = []
    for x in srcs:
        for t in _srcs(x):
            if t not in acc: acc.append(t)
    o.dsrcs = tuple(acc); return o
def sec_of(line):
    t = line.strip()
    if len(t) > 40 or ':' in t or '|' in t: return None
    if t.endswith('.'): return None  # a wrapped sentence tail like 'projects.' is not a heading
    for k, rx in SEC:
        if re.match(rx, t, re.I): return k
    return None
def is_dates(s): return bool(YEAR.search(s)) and len(re.sub(r'[\d\s\-–/.:آلان]|Present|present', '', s)) < 4
def canonicalize(paras, looks_like_name):
    head, secs, order, cur = [], {}, [], None
    for l in paras:
        k = sec_of(l)
        if k:
            cur = k
            if k not in secs: secs[k] = []; order.append(k)
            continue
        (head if cur is None else secs[cur]).append(l)
    if not secs: return paras
    out = []
    ni = next((i for i, l in enumerate(head) if looks_like_name(l)), 0 if head else None)
    name = head[ni] if ni is not None else ''
    title = head[ni + 1] if ni is not None and ni + 1 < len(head) else ''
    if name: out.append(name)
    if title: out.append(title)
    c = secs.get('contact', [])
    if not c and ni is not None:
        # no contact section: the lines right after the name/title are the contact block, never dropped
        _tail = head[ni + 2:]
        c = [D(p.strip(), x) for x in _tail for p in re.split(r'\s*\|\s*', x) if p.strip()]
    emails = [x for x in c if '@' in x]; urls = [x for x in c if re.search(r'linkedin|github|\.com|\.ps', x, re.I) and '@' not in x]
    phones = [x for x in c if re.search(r'\d{3}', x) and x not in urls and '@' not in x]
    others = [x for x in c if x not in emails + urls + phones]
    phones = [D(re.sub(r'(?<=\d)[\s\-](?=\d)', '', re.sub(r'\s*\([^)]*وهم[^)]*\)', '', p)).strip(), p) for p in phones]
    _cs = [*others[:1], *phones, *emails, *urls]
    cl = '  |  '.join(_cs)
    if cl: out.append(D(cl, *_cs))
    def sec(h, lines): 
        if lines: out.append(h); out.extend(lines)
    sec('الملخص المهني', secs.get('summary', []))
    ed = secs.get('education', [])
    if len(ed) >= 6 and re.match(r'^(الجامعة|المؤسسة|المدرسة|university|school)', ed[0], re.I) and (len(ed) - 3) % 3 == 0:
        rows = ed[3:]; res = []
        for i in range(0, len(rows), 3):
            sch, deg, gy = rows[i:i + 3]
            g, _, y = gy.partition(' / ')
            if not y and is_dates(g): g, y = '', g
            res.append(deg); res.append(D(sch + ('  |  ' + y if y else ''), sch, gy))
            if g: res.append(D('التقدير: ' + g, gy))
        ed = res
    sec('التعليم والمؤهلات الأكاديمية', ed)
    ex = secs.get('experience', []); res = []; i = 0
    while i < len(ex):
        a = ex[i]; b = ex[i + 1] if i + 1 < len(ex) else ''
        if not BUL.match(a) and '|' not in a and '|' in b and YEAR.search(b.rpartition('|')[2]) and not BUL.match(b):
            comp, _, dts = b.rpartition('|'); res += [D(a + '  |  ' + dts.strip(), a, b), D(comp.strip(), b)]; i += 2
        else: res.append(a); i += 1
    sec('الخبرات المهنية والتدريب', res)
    pj = secs.get('projects', [])
    if pj and not any(BUL.match(x) for x in pj) and len(pj) % 2 == 0:
        pj = [D(x + '  |', x) if n % 2 == 0 else D('•  ' + x, x) for n, x in enumerate(pj)]
    sec('المشاريع التطبيقية ومشروع التخرج', pj)
    sk = [D(DOTS.sub('', x).strip(), x) for x in secs.get('skills', [])]
    sk = [x for x in sk if x]
    if sk: out += ['المهارات والكفاءات', 'المهارات التقنية:', D('\xa0\xa0\xa0\xa0'.join(sk), *sk)]
    lg = secs.get('languages', [])
    if lg:
        if not sk: out.append('المهارات والكفاءات')
        out.append(D('اللغات: ' + '\xa0•\xa0'.join(lg), *lg))
    it = secs.get('interests', [])
    if it:
        if not sk and not lg: out.append('المهارات والكفاءات')
        out.append(D('الاهتمامات: ' + '\xa0•\xa0'.join(it), *it))
    ce = secs.get('certs', []); res = []
    for x in ce:
        if res and is_dates(x) and '|' not in res[-1]: res[-1] = D(res[-1] + '  |  ' + x, res[-1], x)
        else: res.append(x)
    sec('الشهادات والدورات المعتمدة', res)
    return out

def needs_canon(paras):
    keys = [k for k in (sec_of(l) for l in paras) if k]
    if not keys: return False
    first_real = next((k for k in keys if k not in ('contact',)), None)
    sidebar_first = keys[0] in ('contact', 'skills', 'languages', 'interests')
    table_edu = any(re.match(r'^(الجامعة|المؤسسة|المدرسة)$', l.strip()) for l in paras)
    return sidebar_first or table_edu
