# How far the colours of a game shot are from the measured scene spec (docs/agent-loop/forest-3d/design.md §C.6): the shot's pixels
# are sorted into grass, path, water and crown by hue (warm = path, blue-cyan = water, green = grass or crown, whichever spec mean is
# nearer), and each class's mean colour is compared with the share-weighted mean of the spec's clusters, as CIE76 delta E (Lab, D65).
# A `--box x,y,w,h` limits the shot to a window. Tooling only (PIL + numpy).
# Usage: python scripts/art/forest3d/palette_delta.py --shot <shot png> --spec docs/maps/diorama/spec/map_forest_edge_A.json [--box x,y,w,h]
import argparse
import json

import numpy as np
from PIL import Image


def lab(rgb):
    c = np.asarray(rgb, np.float64) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    xyz = c @ np.array([[0.4124, 0.2126, 0.0193], [0.3576, 0.7152, 0.1192], [0.1805, 0.0722, 0.9505]])
    xyz = xyz / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def spec_mean(entries):
    if not entries:
        return None
    rgb = np.array([[int(e["hex"][i:i + 2], 16) for i in (1, 3, 5)] for e in entries], np.float64)
    wt = np.array([e["share"] for e in entries])
    return (rgb * wt[:, None]).sum(0) / wt.sum()


def hexof(rgb):
    return "#" + "".join(f"{int(round(v)):02x}" for v in rgb)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--shot", required=True)
    ap.add_argument("--spec", required=True)
    ap.add_argument("--box", default="")
    a = ap.parse_args()
    with open(a.spec, encoding="utf8") as f:
        spec = json.load(f)["classes"]
    im = Image.open(a.shot).convert("RGB")
    if a.box:
        x, y, w, h = (int(v) for v in a.box.split(","))
        im = im.crop((x, y, x + w, y + h))
    p = np.asarray(im).reshape(-1, 3).astype(np.float64)
    r, g, b = p[:, 0], p[:, 1], p[:, 2]
    lum = (p @ np.array([0.2126, 0.7152, 0.0722])) / 255
    want = {
        "grass": spec_mean(spec["grass"]),
        "path": spec_mean(spec["path"]),
        "water": spec_mean(spec["water"] + spec["waterDeep"]),
        "crown": spec_mean(spec["crownDark"] + spec["crownMid"] + spec["crownLight"]),
    }
    green = (g >= r) & (g > b + 10) & (lum > 0.08)
    to_grass = np.linalg.norm(p - want["grass"], axis=1) < np.linalg.norm(p - want["crown"], axis=1)
    masks = {"grass": green & to_grass, "crown": green & ~to_grass, "path": (r > g) & (g > b) & (r - b > 40) & (lum > 0.3), "water": (b > r + 15) & (b >= g - 25)}
    worst = 0.0
    for k in ("grass", "path", "water", "crown"):
        m = masks[k]
        if m.sum() < 200 or want[k] is None:
            print(f"{k}: too few pixels ({int(m.sum())})")
            continue
        got = p[m].mean(0)
        de = float(np.linalg.norm(lab(got) - lab(want[k])))
        worst = max(worst, de)
        print(f"{k}: shot {hexof(got)} spec {hexof(want[k])} dE {de:.1f} ({int(m.sum())} px)")
    print(f"worst dE {worst:.1f} (pass <= 12)")


if __name__ == "__main__":
    main()
