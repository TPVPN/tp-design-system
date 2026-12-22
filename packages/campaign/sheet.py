"""Contact sheet of a skin's stills: python3 sheet.py <skin> [out.jpg]"""
import sys, pathlib
from PIL import Image
d = pathlib.Path(__file__).parent / 'dist' / sys.argv[1]; H = 620
rows = [['story', 'xhs', 'print', 'wechat-card', 'square'], ['wide', 'wechat-cover'], ['wechat-follow', 'wechat-divider', 'wechat-thumb']]
R = []
for r, h in zip(rows, (H, 460, 300)):
    ims = [Image.open(d / f'{n}.png') for n in r if (d / f'{n}.png').exists()]
    ims = [i.resize((round(i.width * h / i.height), h), Image.LANCZOS) if n.width / n.height < 4 else i.resize((900, 167)) for i, n in zip(ims, ims)]
    w = sum(i.width + 14 for i in ims); s = Image.new('RGB', (w, h), '#777'); x = 0
    for i in ims: s.paste(i, (x, 0)); x += i.width + 14
    R.append(s)
W = max(r.width for r in R); o = Image.new('RGB', (W, sum(r.height + 14 for r in R)), '#777'); y = 0
for r in R: o.paste(r, (0, y)); y += r.height + 14
o.save(sys.argv[2] if len(sys.argv) > 2 else f'/tmp/sheet-{sys.argv[1]}.jpg', quality=86); print(o.size)
