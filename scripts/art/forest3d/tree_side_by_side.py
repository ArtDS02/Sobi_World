# The code-built trees beside the area pictures' trees at the same scale (design3-trees.md §A4 command 4): per pair one row — the
# picture's crop, then the game kind's variants (scale shots of geoTurntable.ts --ppt, all at the same px per tile, each on its
# own ground) — written as one JPEG, and a JSON with the same numbers for both (tree_metrics.py; the game's crown from its exact
# mask pass), the CIEDE2000 of each crown tone (light / mid / dark) game vs picture, the silhouette IoU between a kind's variants
# (scaled to one height, bottom centres aligned) and the bush against the oak. Tooling only (PIL, numpy, OpenCV).
# Usage: python scripts/art/forest3d/tree_side_by_side.py --game <R>/scale --ref art_inbox/agent-loop/forest-3d/D3
#        --pairs "oak:A_T1,grove:A_T2" --out <R>/trees_compare.jpg --json <R>/trees_compare.json [--ref-json <R>/tree_ref.json]
import argparse
import itertools
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
from tree_crops import BOXES, PPT, ROOT, SPLIT  # noqa: E402
from tree_metrics import de2000, iou, measure, silhouette  # noqa: E402

SCALE = 2  # display: 128 px per tile


def game_shots(game, kind):
    out = []
    for f in sorted(Path(game).glob(f"{kind}_v*_y0_day.png")):
        if f.name.endswith("_mask.png"):
            continue
        rgb = np.asarray(Image.open(f).convert("RGB")).copy()
        mf = f.with_name(f.name.replace(".png", "_mask.png"))
        # The mask pass: red = the whole object, green = its crown.
        mk = np.asarray(Image.open(mf).convert("RGB")) if mf.exists() else None
        given = (mk[..., 1] > 127, mk[..., 0] > 127) if mk is not None else None
        out.append((f.name, rgb, given))
    return out


def checks(kind, g, r, dens=None):
    """U3c v3 checks 1–6 of a game shot against its picture crop (Chỉ đạo 2026-11-23 numbers, v3 rulers): tooth density within
    ± 30 % of the picture's (`dens` a (lo, hi) band instead: the oak's two pictures, ± 25 % round them); the dark band ± 0.05 and
    the flecks ± 0.06 of the picture's."""
    rd = r.get("teethDensity", 0)
    lo, hi = dens if dens else (0.7 * rd, 1.3 * rd)
    out = {
        "1teeth": lo <= g.get("teethDensity", 0) <= hi,
        "1notches": g.get("notches", 0) >= r.get("notches", 0) - 1,
        "2innerInk": g.get("innerInk", 1) <= r.get("innerInk", 0) + 0.03,
        "3midJump": g.get("midJump", 99) <= 12,
        "4shade": g.get("shadeHue", 0) >= 0.85 and g.get("veryDark", 1) <= 0.03,
        "5ink": g.get("inkPx", 9) <= 1.5 and 12 <= g.get("inkL", 0) <= 30 and g.get("inkChroma", 0) >= 10,
        "6dE": bool(g.get("dE")) and max(g["dE"]) <= (12 if kind == "pine" else 10),
        "6fleck": abs(g.get("fleck", 0) - r.get("fleck", 0)) <= 0.06,
        "6band": abs(g.get("darkBand", 0) - r.get("darkBand", 0)) <= 0.05,
        "6meanL": g.get("meanL", 0) >= r.get("meanL", 0) - 5,
    }
    return {k: bool(v) for k, v in out.items()}


def label(im, text):
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 8 + 7 * len(text), 18], fill=(0, 0, 0))
    d.text((4, 3), text, fill=(255, 255, 255))
    return im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--game", required=True)
    ap.add_argument("--ref", required=True)
    ap.add_argument("--pairs", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--json", required=True)
    ap.add_argument("--ref-json", default="")
    a = ap.parse_args()
    boxes = dict(BOXES)
    if a.ref_json and Path(a.ref_json).exists():
        for n, c in json.loads(Path(a.ref_json).read_text(encoding="utf-8"))["crops"].items():
            boxes[n] = (c["picture"], *c["box"])
    rows, result = [], {"ppt": PPT, "pairs": [], "kinds": {}, "densityBands": {}}
    masks = {}
    refs = {}
    for pair in a.pairs.split(","):
        kind, ref = pair.split(":")
        pic, x, y, w, h = boxes[ref]
        rim = Image.open(ROOT / pic).convert("RGB").crop((x, y, x + w, y + h))
        refs[pair] = (rim, measure(np.asarray(rim), PPT, split=ref in SPLIT)[0])
    # A kind with two pictures (the oak: A_T1, edge_solo) is checked on the band between their tooth densities ± 25 %.
    bands = {}
    for pair, (_, rm) in refs.items():
        bands.setdefault(pair.split(":")[0], []).append(rm.get("teethDensity", 0))
    bands = {k: (round(0.75 * min(v), 2), round(1.25 * max(v), 2)) for k, v in bands.items() if len(v) > 1}
    result["densityBands"] = bands
    for pair in a.pairs.split(","):
        kind, ref = pair.split(":")
        rim, rm = refs[pair]
        w, h = rim.size
        shots = game_shots(a.game, kind)
        games = []
        first = kind not in masks
        for name, rgb, given in shots:
            gm, crown, _ = measure(rgb, PPT, *(given or (None, None)), shade_hue=rm.get("darkHue"))
            dE = [round(de2000(g["lab"], r["lab"]), 1) for g, r in zip(gm["tones"], rm["tones"])] if "tones" in gm and "tones" in rm else []
            gm["dE"] = dE
            gm["checks"] = checks(kind, gm, rm, bands.get(kind))
            gm["file"] = name
            games.append(gm)
            if first:
                masks.setdefault(kind, []).append(silhouette(given[1] if given is not None else crown))
        result["pairs"].append({"kind": kind, "ref": ref, "refNumbers": rm, "game": games})
        cells = [label(rim.resize((w * SCALE, h * SCALE), Image.LANCZOS), f"ref {ref}")]
        for (name, rgb, _), gm in zip(shots, games):
            im = Image.fromarray(rgb)
            cells.append(label(im.resize((im.width * SCALE, im.height * SCALE), Image.LANCZOS), f"{name[:-4]} dE {'/'.join(map(str, gm['dE']))}"))
        rows.append(cells)
        print(kind, ref, "ref", {k: rm.get(k) for k in ("crownW", "crownH", "trunkShown", "teeth", "teethDensity", "notches", "fleck", "darkBand", "innerInk", "darkHue", "meanL")})
        for gm in games:
            print("  ", gm["file"], {k: gm.get(k) for k in ("crownW", "crownH", "crownHW", "trunkShown", "trunkCrown", "footTrunk", "teeth", "teethDensity", "notches", "fleck", "darkBand", "innerInk", "midJump", "midPatches", "shadeHue", "shadeHueMed", "veryDark", "inkPx", "inkL", "inkChroma", "meanL", "dE")}, "FAIL", [k for k, v in gm["checks"].items() if not v])
    for kind, ms in masks.items():
        pairs = {f"{i}-{j}": round(iou(ms[i], ms[j]), 3) for i, j in itertools.combinations(range(len(ms)), 2)}
        result["kinds"][kind] = {"iouPairs": pairs}
        print(kind, "IoU between variants", pairs)
    if "bush" in masks and "oak" in masks:
        result["bushOakIoU"] = round(iou(masks["bush"][0], masks["oak"][0]), 3)
        print("bush vs oak IoU", result["bushOakIoU"])
    gap = 10
    width = max(sum(c.width for c in r) + gap * (len(r) - 1) for r in rows)
    height = sum(max(c.height for c in r) for r in rows) + gap * (len(rows) - 1)
    sheet = Image.new("RGB", (width, height), (24, 24, 24))
    yy = 0
    for r in rows:
        xx = 0
        for c in r:
            sheet.paste(c, (xx, yy))
            xx += c.width + gap
        yy += max(c.height for c in r) + gap
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    sheet.save(a.out, quality=88)
    Path(a.json).write_text(json.dumps(result, indent=1, default=float) + "\n", encoding="utf-8")
    print(a.out)


if __name__ == "__main__":
    main()
