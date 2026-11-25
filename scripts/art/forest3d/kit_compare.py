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
import math
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
from tree_metrics import de2000, iou, lab_of, measure, silhouette  # noqa: E402



# Leaf clusters are counted as the crown's light tops: local maxima of the L* blurred by PEAK_SIGMA of the crown's width, standing
# PEAK_PROM L* over the darkest point within PEAK_WIN of the width (C1b: tuned on the picture crops first — A_T1 18, A_T2 13,
# A_cluster 15, edge_small 12 —, the old gap-parted areas read only 3–7 clusters on the picture).
PEAK_SIGMA = 0.025
PEAK_WIN = 0.10
PEAK_PROM = 3.0


def cluster_peaks(lum, crown, w):
    lb = cv2.GaussianBlur(lum.astype(np.float32), (0, 0), max(1.0, PEAK_SIGMA * w))
    k = int(max(3, round(PEAK_WIN * w))) | 1
    ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
    inner = cv2.erode(crown.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    pk = (lb >= cv2.dilate(lb, ker) - 1e-3) & (lb - cv2.erode(lb, ker) >= PEAK_PROM) & inner
    n, lab, stats, cents = cv2.connectedComponentsWithStats(pk.astype(np.uint8), 8)
    return [tuple(cents[i]) for i in range(1, n)]


# C1b v2 (Chỉ đạo): the picture draws no bush, so the bushes' colour is held to the small tree's crop (edge_moss left out of ΔE).
TONES_FROM = {"bush": "edge_small", "bushL": "edge_small"}


def leaf_cells(rgb, crown):
    """Clusters (light tops), cluster size / crown width, gap share, the largest one-tone patch, the clusters on the rim and the
    p99 L* step of a crown."""
    ys, xs = np.nonzero(crown)
    if len(xs) < 50:
        return {}
    w = xs.max() - xs.min() + 1
    lum = lab_of(rgb)[..., 0]
    k = int(max(5, min(31, (0.12 * w) // 2 * 2 + 1)))
    med = cv2.medianBlur(np.clip(lum * 2.55, 0, 255).astype(np.uint8), k).astype(float) / 2.55
    gap = crown & (lum < med - 6)
    peaks = cluster_peaks(lum, crown, w)
    # Cluster size: the crown's area per cluster, as a diameter.
    size = 2 * math.sqrt(crown.sum() / max(1, len(peaks)) / math.pi) / w
    # One-tone patches (design4 check 3, "no balloon"): the crown's L* in three equal-count bands, the largest connected patch of one band.
    q = np.percentile(lum[crown], [33.3, 66.6])
    band = np.digitize(lum, q)
    big = 0
    for b in range(3):
        m = (crown & (band == b)).astype(np.uint8)
        n, _, st, _ = cv2.connectedComponentsWithStats(m, 4)
        if n > 1:
            big = max(big, int(st[1:, cv2.CC_STAT_AREA].max()))
    dist = cv2.distanceTransform(crown.astype(np.uint8), cv2.DIST_L2, 3)
    on_rim = sum(1 for (x, y) in peaks if dist[int(round(y)), int(round(x))] <= 0.12 * w)
    inside = crown[:, 1:] & crown[:, :-1]
    step = np.abs(np.diff(lum, axis=1))[inside]
    return {
        "clusters": len(peaks),
        "clusterPerWidth": round(size, 3),
        "gapShare": round(float(gap.sum() / crown.sum()), 3),
        "bigPatch": round(big / float(crown.sum()), 3),
        "rimClusters": on_rim,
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
            nums = {k: m.get(k) for k in ("crownW", "crownH", "fleck", "darkBand", "meanL", "teeth", "darkHue", "inkPx", "inkL", "inkChroma")}
            nums["tones"] = m.get("tones")
            nums.update(leaf_cells(rgb, crown) if crown is not None else {})
            ref_out[name] = nums
            first_tones = first_tones or m.get("tones")
            row.append(label(Image.fromarray(rgb), f"tranh {name}"))
        if kind in TONES_FROM and (refs / f"{TONES_FROM[kind]}.png").exists():
            first_tones = measure(np.asarray(Image.open(refs / f"{TONES_FROM[kind]}.png").convert("RGB")), ppt)[0].get("tones")
        games, sil = [], []
        for c in cells:
            rgb = np.asarray(Image.open(base / c["files"]["png"]).convert("RGB")).copy()
            idm = np.asarray(Image.open(base / c["files"]["mask"]).convert("RGB")).astype(int)
            whole = (idm[..., 0] > 127) & (idm[..., 1] < 128) & (idm[..., 2] < 128)
            crown = leafy(rgb, whole)
            m, crown_m, _ = measure(rgb, ppt, crown, whole)
            g = {"v": c["v"], "sizeTiles": c["size"], "tris": c["tris"]}
            g.update({k: m.get(k) for k in ("crownW", "crownH", "fleck", "darkBand", "meanL", "teeth", "footTrunk", "trunkThick", "darkHue", "shadeHueMed", "inkPx", "inkL", "inkChroma", "midJump")})
            g["tones"] = m.get("tones")
            g.update(leaf_cells(rgb, crown_m if crown_m is not None else crown))
            if first_tones and m.get("tones"):
                g["dE"] = [round(de2000(x["lab"], y["lab"]), 1) for x, y in zip(m["tones"], first_tones)]
            games.append(g)
            sil.append(silhouette(whole))
            row.append(label(Image.fromarray(rgb), f"{kind} v{c['v']} cụm {g.get('clusters')} khe {g.get('gapShare')} dE {'/'.join(map(str, g.get('dE', [])))}"))
        pairs = {f"{i}-{j}": round(iou(sil[i], sil[j]), 3) for i, j in itertools.combinations(range(len(sil)), 2)}
        # design4 C1b checks 1–2: the game within ± 30 % of the picture measured by the same script (the picture wins).
        pc = [r["clusters"] for r in ref_out.values() if r.get("clusters")]
        ps = [r["clusterPerWidth"] for r in ref_out.values() if r.get("clusterPerWidth")]
        check = {}
        if pc:
            pm = float(np.mean(pc))
            check["pictureClusters"] = round(pm, 1)
            check["clustersBand"] = [round(pm * 0.7, 1), round(pm * 1.3, 1)]
            check["clustersPass"] = sum(1 for g in games if pm * 0.7 <= g.get("clusters", 0) <= pm * 1.3)
        if ps:
            sm = float(np.mean(ps))
            check["pictureSize"] = round(sm, 3)
            check["sizePass"] = sum(1 for g in games if sm * 0.7 <= g.get("clusterPerWidth", 0) <= sm * 1.3)
        # C1b v2 check 3: largest one-tone patch ≤ picture + 5 points, gaps and flecks = picture ± 5 points; check 5: shade hue =
        # picture's ± 15° (pine: deep_pine's dark tone).
        def mean_of(key):
            xs = [r[key] for r in ref_out.values() if r.get(key) is not None]
            return float(np.mean(xs)) if xs else None
        for key, lo, hi in (("bigPatch", None, 0.05), ("gapShare", -0.05, 0.05), ("fleck", -0.05, 0.05), ("darkHue", -15, 15)):
            pm = mean_of(key)
            if pm is None:
                continue
            check[f"picture_{key}"] = round(pm, 3)
            check[f"{key}Pass"] = sum(1 for g in games if g.get(key) is not None and (lo is None or g[key] >= pm + lo) and g[key] <= pm + hi)
        if kind in TONES_FROM:
            check["tonesFrom"] = TONES_FROM[kind]
        result["kinds"][kind] = {"refs": ref_out, "game": games, "iouVariants": pairs, "vsPicture": check}
        print("  vs picture", check)
        rows.append(row)
        print(kind, "refs", {n: {k: r.get(k) for k in ("clusters", "clusterPerWidth", "gapShare", "fleck", "bigPatch")} for n, r in ref_out.items()})
        for g in games:
            print("  v", g["v"], {k: g.get(k) for k in ("sizeTiles", "tris", "clusters", "clusterPerWidth", "gapShare", "fleck", "bigPatch", "rimClusters", "teeth", "footTrunk", "darkHue", "inkPx", "inkL", "inkChroma", "stepL99", "dE")})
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
