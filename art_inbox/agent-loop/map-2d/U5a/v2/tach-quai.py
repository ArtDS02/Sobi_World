# grayscale separation of each creature from the ground around it, on a 1920-wide overview
import sys, json
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter, ImageStat
pack = Path(r'E:\AI_Project\Sobi_World\Sobi_World\art_inbox\.codex\map-2d\rung-sau-goi')
d = json.loads((pack / 'scene.json').read_text())
R = Image.Resampling.LANCZOS
imgs = [Image.open(a).convert('L') for a in sys.argv[1:]]
for m in d['monsters']:
    p = next(x for x in d['pieces'] if x['key'] == m['key'])
    a = Image.new('L', (d['width'], d['height']))
    a.paste(Image.open(pack / 'vat' / (m['key'] + '.png')).getchannel('A'), (round(p['x'] - p['ax']), round(p['y'] - p['ay'])))
    a = a.resize((1920, 1080), R).point(lambda v: 255 if v > 128 else 0)
    box = a.getbbox(); box = (box[0] - 20, box[1] - 20, box[2] + 20, box[3] + 20)
    a = a.crop(box)
    ring = ImageChops.subtract(a.filter(ImageFilter.MaxFilter(25)), a.filter(ImageFilter.MaxFilter(7)))
    row = []
    for g in imgs:
        c = g.crop(box)
        base = ImageStat.Stat(c, ring).median[0]
        diff = ImageChops.difference(c, Image.new('L', c.size, base))
        row.append((round(ImageStat.Stat(diff, a).mean[0], 1), base))
    print(m['id'], p['key'], 'mean |creature - ground median| (ground):', row)
