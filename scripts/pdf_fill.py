import sys, json, fitz
d = fitz.open(sys.argv[1]); n = len(d); out = {'pages': n, 'fill': []}
for p in d:
    h = p.rect.height; b = 0
    for blk in p.get_text('blocks'):
        if blk[3] > b and (blk[4] or '').strip(): b = blk[3]
    for dr in p.get_drawings():
        r = dr.get('rect')
        if r is not None and r.height > 0 and r.y1 > b and r.y1 <= h: b = max(b, r.y1) if (dr.get('fill') is not None or dr.get('color') is not None) and r.height < h * 0.9 else b
    out['fill'].append(round(b / h, 3))
print(json.dumps(out))
