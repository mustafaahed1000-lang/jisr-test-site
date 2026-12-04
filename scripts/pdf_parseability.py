import sys, json
import fitz
path = sys.argv[1]
out = {'pages': 0, 'chars': 0, 'images': 0, 'blocks': 0, 'columnRisk': False, 'fonts': [], 'text': '', 'presentationForms': 0, 'pageDetails': []}
with fitz.open(path) as pdf:
    out['pages'] = len(pdf)
    fonts = set(); texts = []; sorted_texts = []
    for page in pdf:
        d = page.get_text('dict')
        w = page.rect.width
        blocks = [b for b in d.get('blocks', []) if b.get('type') == 0]
        imgs = [b for b in d.get('blocks', []) if b.get('type') == 1]
        out['images'] += len(page.get_images(full=True)) or len(imgs)
        out['blocks'] += len(blocks)
        lines = [l for b in blocks for l in b.get('lines', [])]
        left = sum(1 for l in lines if l['bbox'][2] < w * 0.5)
        right = sum(1 for l in lines if l['bbox'][0] > w * 0.5)
        if left >= 4 and right >= 4:
            out['columnRisk'] = True
        for b in blocks:
            for l in b.get('lines', []):
                for s in l.get('spans', []):
                    if s.get('font'): fonts.add(s['font'])
        texts.append(page.get_text('text'))
        sorted_texts.append(page.get_text('text', sort=True))
        out['pageDetails'].append({'blocks': len(blocks), 'images': len(imgs), 'leftBlocks': left, 'rightBlocks': right})
    full = '\n'.join(texts)
    out['chars'] = len(full.strip())
    out['presentationForms'] = sum(1 for c in full if 0xFB50 <= ord(c) <= 0xFDFF or 0xFE70 <= ord(c) <= 0xFEFF)
    out['text'] = full[:30000]
    out['textSorted'] = '\n'.join(sorted_texts)[:30000]
    out['fonts'] = sorted(fonts)[:12]
print(json.dumps(out, ensure_ascii=False))
