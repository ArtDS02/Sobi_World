# A kit sheet beside the area pictures (docs/agent-loop/forest-3d/design4.md §A4 command 4): per kind one row — its picture crops
# (kit_crops.py, 64 px per tile) then every variant's sheet cell (scripts/maps/kitSheet.ts, day) — as one JPEG, and a JSON with
# the same numbers for picture and game: leaf clusters (connected lighter areas of the crown parted by its dark gaps), cluster size
# over the crown width, gap share, fleck share, the three crown tones and their CIEDE2000 to the picture's, the cell size in tiles,
# the silhouette IoU between the variants and the p99 L* step between neighbouring crown pixels. The game's crown is its id mask
# (the object's exact silhouette) where the colour is leaf green. Tooling only (PIL, numpy, OpenCV).
# Usage: python scripts/art/forest3d/kit_compare.py --sheet <R>/sheet/sheet_<id>.json --refs art_inbox/agent-loop/forest-3d/D4
#        --out <R>/compare_<id>.jpg --json <R>/compare_<id>.json [--time day]
import argparse
import itertools
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
from tree_metrics import de2000, iou, lab_of, measure, silhouette  # noqa: E402



def leaf_cells(rgb, crown):
    """Clusters, cluster size / crown width, gap share and the p99 L* step of a crown."""
    ys, xs = np.nonzero(crown)
    if len(xs) < 50:
        return {}
    w = xs.max() - xs.min() + 1
    lum = lab_of(rgb)[..., 0]
    k = int(max(5, min(31, (0.12 * w) // 2 * 2 + 1)))
    med = cv2.medianBlur(np.clip(lum * 2.55, 0, 255).astype(np.uint8), k).astype(float) / 2.55
    gap = crown & (lum < med - 6)
    body = cv2.erode((crown & ~gap).astype(np.uint8), np.ones((3, 3), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(body, 8)
    least = (0.05 * w) ** 2
    areas = [int(stats[i, cv2.CC_STAT_AREA]) for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] >= least]
    inside = crown[:, 1:] & crown[:, :-1]
    step = np.abs(np.diff(lum, axis=1))[inside]
    return {
        "clusters": len(areas),
        "clusterPerWidth": round(float(np.median(np.sqrt(areas)) / w), 3) if areas else 0,
        "gapShare": round(float(gap.sum() / crown.sum()), 3),
        "stepL99": round(float(np.percentile(step, 99)), 1) if step.size else 0,
    }


def leafy(rgb, whole):
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV_FULL).astype(float)
    hue = hsv[..., 0] * 360 / 256
    return whole & (hue >= 60) & (hue <= 170) & (hsv[..., 1] / 255 > 0.25)


def label(im, text):
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 8 + 6 * len(text), 16], fill=(0, 0, 0))
    d.text((4, 2), text, fill=(255, 255, 255))
    return im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sheet", required=True)
    ap.add_argument("--refs", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--json", required=True)
    ap.add_argument("--time", default="day")
    a = ap.parse_args()
    sj = json.loads(Path(a.sheet).read_text(encoding="utf-8"))
    base = Path(a.sheet).parent
    refs = Path(a.refs)
    ppt = sj["ppt"]
    kinds = []
    for c in sj["cells"]:
        if c["time"] == a.time and c["kind"] not in kinds:
            kinds.append(c["kind"])
    result = {"sheet": sj["sheet"], "time": a.time, "adapter": sj.get("adapter"), "ppt": ppt, "kinds": {}}
    rows = []
    for kind in kinds:
        cells = [c for c in sj["cells"] if c["time"] == a.time and c["kind"] == kind]
        ref_out, row = {}, []
        first_tones = None
        for name in cells[0].get("refs", []):
            f = refs / f"{name}.png"
            if not f.exists():
                continue
            rgb = np.asarray(Image.open(f).convert("RGB"))
            m, crown, _ = measure(rgb, ppt)
            nums = {k: m.get(k) for k in ("crownW", "crownH", "fleck", "darkBand", "meanL")}
            nums["tones"] = m.get("tones")
            nums.update(leaf_cells(rgb, crown) if crown is not None else {})
            ref_out[name] = nums
            first_tones = first_tones or m.get("tones")
            row.append(label(Image.fromarray(rgb), f"tranh {name}"))
        games, sil = [], []
        for c in cells:
            rgb = np.asarray(Image.open(base / c["files"]["png"]).convert("RGB")).copy()
            idm = np.asarray(Image.open(base / c["files"]["mask"]).convert("RGB")).astype(int)
            whole = (idm[..., 0] > 127) & (idm[..., 1] < 128) & (idm[..., 2] < 128)
            crown = leafy(rgb, whole)
            m, crown_m, _ = measure(rgb, ppt, crown, whole)
            g = {"v": c["v"], "sizeTiles": c["size"], "tris": c["tris"]}
            g.update({k: m.get(k) for k in ("crownW", "crownH", "fleck", "darkBand", "meanL")})
            g["tones"] = m.get("tones")
            g.update(leaf_cells(rgb, crown_m if crown_m is not None else crown))
            if first_tones and m.get("tones"):
                g["dE"] = [round(de2000(x["lab"], y["lab"]), 1) for x, y in zip(m["tones"], first_tones)]
            games.append(g)
            sil.append(silhouette(whole))
            row.append(label(Image.fromarray(rgb), f"{kind} v{c['v']} cụm {g.get('clusters')} khe {g.get('gapShare')} dE {'/'.join(map(str, g.get('dE', [])))}"))
        pairs = {f"{i}-{j}": round(iou(sil[i], sil[j]), 3) for i, j in itertools.combinations(range(len(sil)), 2)}
        result["kinds"][kind] = {"refs": ref_out, "game": games, "iouVariants": pairs}
        rows.append(row)
        print(kind, "refs", {n: {k: r.get(k) for k in ("clusters", "clusterPerWidth", "gapShare", "fleck")} for n, r in ref_out.items()})
        for g in games:
            print("  v", g["v"], {k: g.get(k) for k in ("sizeTiles", "tris", "clusters", "clusterPerWidth", "gapShare", "fleck", "stepL99", "dE")})
        print("  IoU", pairs)
    gap = 8
    width = max(sum(c.width for c in r) + gap * (len(r) - 1) for r in rows)
    height = sum(max(c.height for c in r) for r in rows) + gap * (len(rows) - 1)
    sheet = Image.new("RGB", (width, height), (24, 24, 24))
    y = 0
    for r in rows:
        x = 0
        for c in r:
            sheet.paste(c, (x, y))
            x += c.width + gap
        y += max(c.height for c in r) + gap
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    sheet.save(a.out, quality=88)
    Path(a.json).write_text(json.dumps(result, indent=1, default=float) + "\n", encoding="utf-8")
    print(a.out)


if __name__ == "__main__":
    main()
