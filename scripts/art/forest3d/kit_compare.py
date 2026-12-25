# A kit sheet beside its reference crops (docs/agent-loop/forest-3d/design5-lookdev.md §A7, after design4.md §A4 command 4): per
# kind one row — its crops (kit_crops.py) then every variant's sheet cell (scripts/maps/kitSheet.ts) — as one JPEG, and a JSON
# with the same numbers for crop and game. The lookdev crops carry no 64 px tile grid: each is scaled to the game cells' median
# crown width ("fit": "width") before it is measured, so both are measured at the same size. Numbers (puff_metrics.py): visible
# puffs, puff size over the crown width, inner ink, rim ripples, five k-means tones (ΔE2000 and area share against the lookdev
# table), largest one-tone patch, brightest L*, bare trunk share, ground shadow ratio and sun spots; plus tree_metrics.py's crown
# size, trunk foot and ink. The game's crown is its id mask (the exact silhouette) less the bark. Tooling only (PIL, numpy, OpenCV).
# Usage: python scripts/art/forest3d/kit_compare.py --sheet <R>/sheet/sheet_<id>.json --refs art_inbox/agent-loop/forest-3d/lookdev/crops
#        --out <R>/compare_<id>.jpg --json <R>/compare_<id>.json [--time day]
import argparse
import itertools
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
from puff_metrics import LOOKDEV, fit_width, game_crown, ground_shadow, hex_lab, lookdev_masks, puff_metrics  # noqa: E402
from tree_metrics import iou, measure, silhouette  # noqa: E402

KEYS = ("puffs", "puffPerWidth", "innerInk", "ripples", "maxL", "bigPatch", "bareShare", "toneShare", "dE", "shadowRatio", "spots", "spotDia")


def label(im, text):
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 8 + 6 * len(text), 16], fill=(0, 0, 0))
    d.text((4, 2), text, fill=(255, 255, 255))
    return im


def mean_of(rs, key):
    xs = [r[key] for r in rs if r.get(key) is not None]
    return float(np.mean(xs)) if xs else None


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
    result = {"sheet": sj["sheet"], "time": a.time, "pitch": sj.get("pitch"), "adapter": sj.get("adapter"), "ppt": ppt, "kinds": {}}
    rows = []
    for kind in kinds:
        cells = [c for c in sj["cells"] if c["time"] == a.time and c["kind"] == kind]
        games, sil, row_g, widths = [], [], [], []
        for c in cells:
            rgb = np.asarray(Image.open(base / c["files"]["png"]).convert("RGB")).copy()
            idm = np.asarray(Image.open(base / c["files"]["mask"]).convert("RGB")).astype(int)
            whole = (idm[..., 0] > 127) & (idm[..., 1] < 128) & (idm[..., 2] < 128)
            crown = game_crown(rgb, whole)
            trunk = whole & ~crown
            m, _, _ = measure(rgb, ppt, crown, whole)
            g = {"v": c["v"], "sizeTiles": c["size"], "tris": c["tris"]}
            g.update({k: m.get(k) for k in ("crownW", "crownH", "footTrunk", "trunkThick", "inkPx", "inkL", "inkChroma")})
            g.update(puff_metrics(rgb, crown, kind, trunk, whole))
            g.update(ground_shadow(rgb, whole, ppt))
            xs = np.nonzero(crown)[1]
            if len(xs):
                widths.append(int(xs.max() - xs.min() + 1))
            games.append(g)
            sil.append(silhouette(whole))
            row_g.append(label(Image.fromarray(rgb), f"{kind} v{c['v']} cục {g.get('puffs')} mực {g.get('innerInk')} dE {'/'.join(map(str, g.get('dE', [])))}"))
        fit = int(np.median(widths)) if widths else 200
        ref_out, row = {}, []
        for name in cells[0].get("refs", []):
            f = refs / f"{name}.png"
            if not f.exists():
                continue
            rgb, k = fit_width(np.asarray(Image.open(f).convert("RGB")), fit)
            crown, trunk = lookdev_masks(rgb)
            nums = {"scale": round(k, 3), "fitWidth": fit}
            nums.update(puff_metrics(rgb, crown, kind, trunk))
            nums.update(ground_shadow(rgb, crown | trunk, ppt))
            ref_out[name] = nums
            row.append(label(Image.fromarray(rgb), f"mẫu {name} cục {nums.get('puffs')}"))
        pairs = {f"{i}-{j}": round(iou(sil[i], sil[j]), 3) for i, j in itertools.combinations(range(len(sil)), 2)}
        rs = list(ref_out.values())
        check = {}
        # design5 C1b-3a checks (on the p38 row): 1 puffs ± 30 %, 2 puff size ± 30 %, 4 inner ink ± 40 % (oak: L2_render),
        # 5 maxL ≤ L*(T1) + 5 and bigPatch ≤ 1.3 × crop, 6 ripples ± 30 %, 3 every tone ΔE ≤ 8 and its share ± 8 points.
        key_ref = [ref_out["L2_render"]] if kind == "oak" and "L2_render" in ref_out else rs
        for key, band, src in (("puffs", 0.3, rs), ("puffPerWidth", 0.3, rs), ("innerInk", 0.4, key_ref), ("ripples", 0.3, rs)):
            pm = mean_of(src, key)
            if pm is None:
                continue
            check[f"ref_{key}"] = round(pm, 4)
            check[f"{key}Pass"] = sum(1 for g in games if g.get(key) is not None and pm * (1 - band) <= g[key] <= pm * (1 + band))
        pb = mean_of(rs, "bigPatch")
        if pb is not None:
            check["ref_bigPatch"] = round(pb, 3)
            check["bigPatchPass"] = sum(1 for g in games if g.get("bigPatch", 1) <= 1.3 * pb)
        if kind in LOOKDEV:
            t1 = float(hex_lab(LOOKDEV[kind][0][0])[0])
            check["maxL_cap"] = round(t1 + 5, 1)
            check["maxLPass"] = sum(1 for g in games if g.get("maxL", 999) <= t1 + 5)
            check["dEPass"] = sum(1 for g in games if g.get("dE") and max(g["dE"]) <= 8)
            check["sharePass"] = sum(1 for g in games if g.get("shareDiff") and max(abs(x) for x in g["shareDiff"]) <= 8)
        result["kinds"][kind] = {"refs": ref_out, "game": games, "iouVariants": pairs, "vsRef": check}
        print(kind, "fit", fit, "refs", {n: {k: r.get(k) for k in ("puffs", "puffPerWidth", "innerInk", "ripples", "bigPatch")} for n, r in ref_out.items()})
        for g in games:
            print("  v", g["v"], {k: g.get(k) for k in ("tris",) + KEYS + ("shareDiff", "footTrunk", "inkPx", "inkL")})
        print("  check", check)
        print("  IoU", pairs)
        rows.append(row + row_g)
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
