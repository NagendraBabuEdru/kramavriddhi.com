"""One sheet per unit from the pictures of pics.js, five cards per row. Not published.   python learn/_src/draft/sheet.py <picture folder> <width of the phone> <width of the sheet>"""
import sys, pathlib, json, collections
from PIL import Image, ImageDraw
F, css, OW = pathlib.Path(sys.argv[1]), float(sys.argv[2]), int(sys.argv[3]); U = collections.defaultdict(list)
for t in F.glob('*.json'): U[t.stem.rsplit('.', 1)[0]].append(int(t.stem.rsplit('.', 1)[1]))
cw = OW // 5 - 8
for u, parts in sorted(U.items()):
    rows = []
    for n in sorted(parts):
        im = Image.open(F / f'{u}.{n}.jpg').convert('RGB'); z = im.width / css; row = []
        for k, top, h in json.loads((F / f'{u}.{n}.json').read_text()):
            c = im.crop((0, max(0, int((top - 4) * z)), im.width, min(im.height, int((top + h + 6) * z)))); row.append((k, c.resize((cw, round(c.height * cw / c.width)), Image.LANCZOS)))
        rows.append(row)
    H = sum(max(i.height for _, i in r) + 20 for r in rows); s = Image.new('RGB', (5 * (cw + 8), H), '#777'); d = ImageDraw.Draw(s); y = 0
    for r in rows:
        for k, (n, im) in enumerate(r): d.text((k * (cw + 8) + 4, y + 4), f'{u}.{n}', fill='white'); s.paste(im, (k * (cw + 8), y + 20))
        y += max(i.height for _, i in r) + 20
    s.save(F / f'sheet_{u}.jpg', quality=84); print(u, s.size)
