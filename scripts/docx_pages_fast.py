import sys, json, base64
try:
    import pymupdf as fitz
except ImportError:
    import fitz
doc = fitz.open(sys.argv[1])
if doc.page_count > 12:
    print(json.dumps({"success": False, "error": "too many pages"})); sys.exit(0)
pages = []
for pg in doc:
    pix = pg.get_pixmap(matrix=fitz.Matrix(1.6, 1.6), alpha=False)
    pages.append({"w": pg.rect.width, "h": pg.rect.height, "png": base64.b64encode(pix.tobytes("jpeg", jpg_quality=82)).decode(), "spans": [], "images": []})
print(json.dumps({"success": True, "pages": pages}))
