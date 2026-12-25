# Crops of the area pictures' trees (design3-trees.md §A4 command 1): each box cut from its picture (64 px per tile), saved 4×
# (nearest) with its crown mask beside it, and measured (tree_metrics.py): crown width / height in tiles, trunk shown and thick,
# three crown tones (k-means: light / mid / dark), rim teeth, deep notches, sunlit flecks, the dark band, the ink. The final boxes
# go into the JSON too. Tooling only (PIL, numpy, OpenCV).
# Usage: python scripts/art/forest3d/tree_crops.py --out art_inbox/agent-loop/forest-3d/D3 --json <R>/tree_ref.json
#        [--box name=x,y,w,h ...  (override a box)]
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

from tree_metrics import measure

ROOT = Path("art_inbox/agent-loop/forest-3d")
# name: (picture, x, y, w, h) — px of the source picture (design3-trees.md §A4, adjusted so the crown lies whole in its box).
BOXES = {
    "A_T1": ("D/ref_A.png", 995, 455, 265, 285),
    "A_T2": ("D/ref_A.png", 595, 640, 285, 320),
    "A_cluster": ("D/ref_A.png", 405, 265, 630, 695),
    "edge_solo": ("D2/ref_edge_full.png", 715, 397, 366, 398),
    "edge_small": ("D2/ref_edge_full.png", 1185, 1542, 262, 278),
    "edge_north": ("D2/ref_edge_full.png", 1463, 0, 652, 445),
    "deep_pine": ("D2/ref_deep_full.png", 2957, 1185, 342, 508),
    "deep_roots": ("D2/ref_deep_full.png", 3307, 350, 334, 143),
    "deep_broad": ("D2/ref_deep_full.png", 2647, 612, 294, 501),
    "hollow": ("D2/ref_hollow_full.png", 572, 787, 398, 421),
}
PPT = 64
# Crops whose crown runs into its neighbours by colour: the rim is counted on the crown parted by its ink (tree_metrics.split_crown).
SPLIT = {"A_T2"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--json", required=True)
    ap.add_argument("--box", action="append", default=[])
    a = ap.parse_args()
    boxes = dict(BOXES)
    for b in a.box:
        name, v = b.split("=")
        x, y, w, h = (int(t) for t in v.split(","))
        boxes[name] = (boxes[name][0], x, y, w, h)
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    result = {"ppt": PPT, "crops": {}}
    for name, (pic, x, y, w, h) in boxes.items():
        im = Image.open(ROOT / pic).convert("RGB").crop((x, y, x + w, y + h))
        rgb = np.asarray(im)
        m, crown, trunk = measure(rgb, PPT, split=name in SPLIT)
        im.resize((w * 4, h * 4), Image.NEAREST).save(out / f"{name}.png")
        vis = rgb.copy()
        vis[crown] = (vis[crown] * 0.4 + np.array([255, 0, 255]) * 0.6).astype(np.uint8)
        if trunk is not None:
            vis[trunk] = (vis[trunk] * 0.4 + np.array([0, 160, 255]) * 0.6).astype(np.uint8)
        Image.fromarray(vis).save(out / f"{name}_mask.png")
        m["box"] = [x, y, w, h]
        m["picture"] = pic
        result["crops"][name] = m
        print(name, json.dumps(m))
    Path(a.json).parent.mkdir(parents=True, exist_ok=True)
    Path(a.json).write_text(json.dumps(result, indent=1) + "\n", encoding="utf-8")
    print(a.json)


if __name__ == "__main__":
    main()
