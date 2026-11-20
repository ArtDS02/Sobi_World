"""Small evidence helpers for the forest-3d pilot (docs/agent-loop/forest-3d STATE "Brief U3b" 4): no game code, images in, images
and numbers out (Pillow only).

  python scripts/art/forest3d/evidence.py strip --dir <walk dir of NNNN.jpg> --count 8 --out <walk_strip.jpg>
      eight frames picked evenly over the walk, in a 2 x 4 sheet (each 800 x 450, its frame number in the corner).
  python scripts/art/forest3d/evidence.py gray --shot <png> --out <png>
      the shot in grey (luma), to read the paths by value alone.
  python scripts/art/forest3d/evidence.py wind --a <png> --b <png> [--box x,y,w,h]
      the sway between two shots 0.5 s apart: per 24 px block with texture, the horizontal shift (-10..10 px) that matches best;
      reported for crown-green blocks and for the rest (ground, trunks: should not move). [--center dx --range r] searches
      dx-r..dx+r instead (the parallax pair of a camera pan: crowns shift more than the ground).
  python scripts/art/forest3d/evidence.py crown --shot <png> [--box x,y,w,h]
      the crowns' lit and shaded sides: luma of the brightest and darkest fifth of the crown-green pixels, and their ratio.
"""
import argparse
import glob
import os
import statistics

from PIL import Image, ImageDraw


def strip(a):
    frames = sorted(glob.glob(os.path.join(a.dir, '*.jpg')))
    if not frames:
        raise SystemExit(f'no frames in {a.dir}')
    n = a.count
    picks = [frames[round(i * (len(frames) - 1) / (n - 1))] for i in range(n)]
    w, h = 800, 450
    cols = 2
    rows = (n + cols - 1) // cols
    sheet = Image.new('RGB', (w * cols, h * rows), (0, 0, 0))
    for i, f in enumerate(picks):
        im = Image.open(f).convert('RGB').resize((w, h))
        d = ImageDraw.Draw(im)
        d.rectangle((0, 0, 120, 26), fill=(0, 0, 0))
        d.text((6, 6), os.path.basename(f), fill=(255, 255, 255))
        sheet.paste(im, ((i % cols) * w, (i // cols) * h))
    sheet.save(a.out, quality=88)
    print(f'{len(frames)} frames, picked {[os.path.basename(p) for p in picks]} -> {a.out}')


def gray(a):
    Image.open(a.shot).convert('L').save(a.out)
    print(f'grey -> {a.out}')


def wind(a):
    ia = Image.open(a.a).convert('RGB')
    ib = Image.open(a.b).convert('RGB')
    if a.box:
        x, y, w, h = map(int, a.box.split(','))
        ia = ia.crop((x, y, x + w, y + h))
        ib = ib.crop((x, y, x + w, y + h))
    W, H = ia.size
    la, lb = ia.convert('L').load(), ib.convert('L').load()
    ca = ia.load()
    B, R = 24, a.range
    C = a.center
    crown, rest = [], []
    lo, hi = max(0, -(C - R)), max(0, C + R)
    for by in range(0, H - B, B):
        for bx in range(lo, W - B - hi, B):
            vals = [la[bx + i, by + j] for j in range(0, B, 2) for i in range(0, B, 2)]
            if statistics.pstdev(vals) < 12:
                continue
            best, best_dx = None, 0
            for dx in range(C - R, C + R + 1):
                s = 0
                for j in range(0, B, 2):
                    for i in range(0, B, 2):
                        s += abs(la[bx + i, by + j] - lb[bx + i + dx, by + j])
                if best is None or s < best:
                    best, best_dx = s, dx
            r = g = b = 0
            for j in range(0, B, 4):
                for i in range(0, B, 4):
                    p = ca[bx + i, by + j]
                    r, g, b = r + p[0], g + p[1], b + p[2]
            green = g > r * 1.15 and g > b * 1.3
            (crown if green else rest).append(abs(best_dx) if C == 0 else best_dx)
    def stats(xs):
        if not xs:
            return 'none'
        xs = sorted(xs)
        return f'{len(xs)} blocks, moved {sum(1 for v in xs if abs(v) >= 1)} ; median {xs[len(xs) // 2]} px, p10 {xs[int(len(xs) * 0.1)]} px, p90 {xs[int(len(xs) * 0.9)]} px, max {xs[-1]} px'
    print(f'crown-green blocks: {stats(crown)}')
    print(f'other blocks: {stats(rest)}')


def crown(a):
    im = Image.open(a.shot).convert('RGB')
    if a.box:
        x, y, w, h = map(int, a.box.split(','))
        im = im.crop((x, y, x + w, y + h))
    lum = []
    for (r, g, b) in im.getdata():
        if g > r * 1.15 and g > b * 1.3 and g > 40:
            lum.append(0.2126 * r + 0.7152 * g + 0.0722 * b)
    lum.sort()
    n = len(lum)
    k = max(1, n // 5)
    dark = sum(lum[:k]) / k
    lit = sum(lum[-k:]) / k
    print(f'crown-green px {n}: lit fifth {lit:.1f}, shaded fifth {dark:.1f}, ratio {lit / max(1e-6, dark):.2f}')


def main():
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('strip')
    s.add_argument('--dir', required=True)
    s.add_argument('--count', type=int, default=8)
    s.add_argument('--out', required=True)
    s = sub.add_parser('gray')
    s.add_argument('--shot', required=True)
    s.add_argument('--out', required=True)
    s = sub.add_parser('wind')
    s.add_argument('--a', required=True)
    s.add_argument('--b', required=True)
    s.add_argument('--box', default='')
    s.add_argument('--center', type=int, default=0)
    s.add_argument('--range', type=int, default=10)
    s = sub.add_parser('crown')
    s.add_argument('--shot', required=True)
    s.add_argument('--box', default='')
    a = p.parse_args()
    {'strip': strip, 'gray': gray, 'wind': wind, 'crown': crown}[a.cmd](a)


if __name__ == '__main__':
    main()
