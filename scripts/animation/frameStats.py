# Objective checks on a capture folder from shots.ts (docs/animation/V6_R4_STANDARD.md §7): for every <id>_<ms>.png prints the mean
# brightness (L, 0-255) and mean HSV saturation, then flags frames whose saturation drops below 80 % of the key's median (washed
# out). Brightness alone is not flagged: the end frames brighten when the staging tint lifts. A washed frame is the usual sign of a
# halo held through the hit-stop or of stacked additive layers; the standard allows at most one flagged frame per key, right after the
# last strike, and only for T4. Usage:
#   python -I scripts/animation/frameStats.py <capture dir> <id> [<id> ...]
# Exit code 1 when any key has more flagged frames than allowed (1 for T4 keys, else 0) — the T4 allowance is passed with --t4.
import glob
import os
import re
import statistics
import sys

from PIL import Image, ImageStat


def stats(path):
    im = Image.open(path).convert('RGB')
    lum = sum(ImageStat.Stat(im).mean) / 3
    sat = ImageStat.Stat(im.convert('HSV')).mean[1]
    return lum, sat


def main(argv):
    if len(argv) < 2:
        print(__doc__ or 'usage: frameStats.py <dir> <id> [<id> ...] [--t4 id,id]')
        return 2
    folder = argv[0]
    t4 = set()
    rest = []
    i = 1
    while i < len(argv):
        if argv[i] == '--t4' and i + 1 < len(argv):
            t4.update(argv[i + 1].split(','))
            i += 2
        else:
            rest.append(argv[i])
            i += 1
    bad = False
    for key in rest:
        files = sorted(
            (int(m.group(1)), f)
            for f in glob.glob(os.path.join(folder, key + '_*.png'))
            if (m := re.search(re.escape(key) + r'_(\d+)\.png$', os.path.basename(f)))
        )
        if not files:
            print(f'{key}: no frames in {folder}')
            bad = True
            continue
        rows = [(ms, *stats(f)) for ms, f in files]
        med_l = statistics.median(r[1] for r in rows)
        med_s = statistics.median(r[2] for r in rows)
        flagged = []
        print(f'{key}: median L {med_l:.0f} - median sat {med_s:.0f}')
        for ms, lum, sat in rows:
            washed = sat < med_s * 0.8
            flagged += [ms] if washed else []
            print(f'  {ms:>5} ms  L {lum:5.0f}  sat {sat:5.0f}  {"WASHED" if washed else ""}')
        allowed = 1 if key in t4 else 0
        if len(flagged) > allowed:
            bad = True
            print(f'  -> {len(flagged)} washed frame(s) {flagged}, allowed {allowed}: fix the halo / additive stack')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
