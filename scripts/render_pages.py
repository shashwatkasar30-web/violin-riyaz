"""Render the Tantu Lipi scan into public/tantu/pNNN.jpg.  Usage: python scripts/render_pages.py <book.pdf>"""
import sys, pathlib, pymupdf
out = pathlib.Path(__file__).resolve().parent.parent / "public" / "tantu"
out.mkdir(parents=True, exist_ok=True)
doc = pymupdf.open(sys.argv[1])
for i, page in enumerate(doc):
    z = 1400 / page.rect.width
    page.get_pixmap(matrix=pymupdf.Matrix(z, z)).save(out / f"p{i+1:03d}.jpg", jpg_quality=72)
print(doc.page_count, "pages ->", out)
