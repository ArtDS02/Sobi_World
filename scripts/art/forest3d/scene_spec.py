# The scene spec of a frame of a painted area (docs/agent-loop/forest-3d/design.md §A): reads the area's Gemini master picture
# (64 px per tile) and the live terrain of content/adventure/maps.json, and measures, on the frame's tiles, the colours the 3D
# geometry must use: per tile the mean colour, per material class (grass, path, water, crowns, trunk, rock, fern, flower, ink…)
# three k-means clusters with their share. Writes the spec JSON, the frame's crop of the master (the reference picture) and the
# generated palette module of the geometry (src/areas/adventure/scene/diorama/geo/palette.ts). Same input, same bytes out.
# Tooling only (PIL + numpy).
# Usage: python scripts/art/forest3d/scene_spec.py --master <master png> --map map_forest_edge --frame 34,17,25,15
#        --out docs/maps/diorama/spec/map_forest_edge_A.json --crop-out <ref png> --ts src/areas/adventure/scene/diorama/geo/palette.ts
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

REPO = Path(__file__).resolve().parents[3]
PX = 64
WALK = set(".,=^sc")
CLASSES = ["grass", "path", "water", "waterDeep", "rim", "crownDark", "crownMid", "crownLight", "trunk", "rock", "fern", "flower", "ink", "groundShadow"]


def kmeans3(pix):
    """Three clusters of RGB pixels, seeded at the 1/6, 3/6, 5/6 brightness quantiles: deterministic."""
    if len(pix) < 30:
        return []
    step = max(1, len(pix) // 60000)
    p = pix[::step].astype(np.float64)
    lum = p @ np.array([0.2126, 0.7152, 0.0722])
    order = np.argsort(lum, kind="stable")
    c = np.stack([p[order[int(len(p) * q)]] for q in (1 / 6, 3 / 6, 5 / 6)])
    for _ in range(16):
        d = ((p[:, None, :] - c[None, :, :]) ** 2).sum(-1)
        lab = d.argmin(1)
        for k in range(3):
            if (lab == k).any():
                c[k] = p[lab == k].mean(0)
    d = ((p[:, None, :] - c[None, :, :]) ** 2).sum(-1)
    lab = d.argmin(1)
    out = []
    for k in range(3):
        n = int((lab == k).sum())
        if n:
            rgb = np.clip(np.round(c[k]), 0, 255).astype(int)
            out.append({"hex": "#%02x%02x%02x" % tuple(rgb), "share": round(n / len(p), 3)})
    out.sort(key=lambda e: (-e["share"], e["hex"]))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--master", required=True)
    ap.add_argument("--map", required=True)
    ap.add_argument("--frame", required=True, help="x,y,w,h in tiles")
    ap.add_argument("--out", required=True)
    ap.add_argument("--crop-out", required=True)
    ap.add_argument("--ts", required=True)
    a = ap.parse_args()
    fx, fy, fw, fh = (int(v) for v in a.frame.split(","))
    maps = json.loads((REPO / "content" / "adventure" / "maps.json").read_text(encoding="utf8"))["maps"]
    m = next(x for x in maps if x["id"] == a.map)
    terrain = m["terrain"]
    src = Image.open(REPO / a.master).convert("RGB")
    crop = src.crop((fx * PX, fy * PX, (fx + fw) * PX, (fy + fh) * PX))
    Path(REPO / a.crop_out).parent.mkdir(parents=True, exist_ok=True)
    crop.save(REPO / a.crop_out, optimize=False)
    img = np.asarray(crop).astype(np.int32)
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
    mx, mn = img.max(-1), img.min(-1)
    sat = mx - mn
    code = lambda x, y: terrain[y][x] if 0 <= y < m["rows"] and 0 <= x < m["cols"] else "#"
    codes = np.array([[code(fx + tx, fy + ty) for tx in range(fw)] for ty in range(fh)])
    cpx = np.repeat(np.repeat(codes, PX, 0), PX, 1)
    near = lambda x, y, pred: any(pred(code(x + dx, y + dy)) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
    rim_t = np.array([[code(fx + tx, fy + ty) in WALK and near(fx + tx, fy + ty, lambda c: c == "~") for tx in range(fw)] for ty in range(fh)])
    edge_t = np.array([[code(fx + tx, fy + ty) == "#" and near(fx + tx, fy + ty, lambda c: c in WALK) for tx in range(fw)] for ty in range(fh)])
    rim_px = np.repeat(np.repeat(rim_t, PX, 0), PX, 1)
    edge_px = np.repeat(np.repeat(edge_t, PX, 0), PX, 1)
    ink_thr = float(np.quantile(lum, 0.02))
    ink = lum <= ink_thr
    green = (g >= r) & (g > b + 10)
    warm = (r > g) & (g > b) & (r - b > 40)
    blue = (b > r + 15) & (b >= g - 25)
    hue = np.degrees(np.arctan2(np.sqrt(3) * (g - b), 2 * r - g - b)) % 360
    is_ = lambda chars: np.isin(cpx, list(chars))
    water = is_("~") & blue
    wmed = float(np.median(lum[water])) if water.any() else 0.5
    crown = is_("#") & green & ~ink
    cl = lum[crown]
    t1, t2 = (np.quantile(cl, [1 / 3, 2 / 3]) if cl.size else (0.3, 0.6))
    masks = {
        "grass": is_(".") & green & (lum >= 0.33) & ~ink,
        "path": is_(",") & warm & (lum >= 0.4),
        "water": water & (lum >= wmed),
        "waterDeep": water & (lum < wmed),
        "rim": rim_px & (r > b + 30) & (g > b + 30) & (g >= r - 10) & (lum > 0.4),
        "crownDark": crown & (lum < t1),
        "crownMid": crown & (lum >= t1) & (lum < t2),
        "crownLight": crown & (lum >= t2),
        "trunk": is_("#") & warm & (lum > 0.12) & (lum < 0.45),
        "rock": is_(".,#") & (sat < 22) & (lum > 0.35) & (lum < 0.8),
        "fern": edge_px & green & (hue >= 105) & (hue <= 160) & (sat > 40) & ~ink,
        "flower": is_(".") & (((r > g + 20) & (b > g)) | ((lum > 0.82) & (sat < 50)) | ((r > 200) & (g > 170) & (b < 110))),
        "ink": ink,
        "groundShadow": is_(".,") & (lum > ink_thr) & (lum < 0.3),
    }
    classes = {k: kmeans3(img[masks[k]]) for k in CLASSES}
    tiles = []
    for ty in range(fh):
        for tx in range(fw):
            cell = img[ty * PX:(ty + 1) * PX, tx * PX:(tx + 1) * PX].reshape(-1, 3).mean(0)
            rgb = np.clip(np.round(cell), 0, 255).astype(int)
            tiles.append({"x": fx + tx, "y": fy + ty, "t": codes[ty, tx], "rgb": "#%02x%02x%02x" % tuple(rgb), "lum": round(float((0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255), 3)})
    spec = {"mapId": a.map, "frame": [fx, fy, fw, fh], "px": PX, "master": a.master.replace("\\", "/"), "tiles": tiles, "classes": classes}
    Path(REPO / a.out).parent.mkdir(parents=True, exist_ok=True)
    (REPO / a.out).write_text(json.dumps(spec, indent=1) + "\n", encoding="utf8", newline="\n")
    lines = [
        "// GENERATED by scripts/art/forest3d/scene_spec.py from the measured colours of the area's master picture (frame",
        f"// {fx},{fy} {fw}x{fh} of {a.map}); do not edit by hand, run the script again. Per material class: the k-means clusters, most",
        "// common first (docs/agent-loop/forest-3d/design.md §A). Colours are sRGB hex.",
        "export const PALETTE = {",
    ]
    for k in CLASSES:
        vals = ", ".join("0x" + e["hex"][1:] for e in classes[k])
        lines.append(f"  {k}: [{vals}],")
    lines += ["} as const;", "", "export type PaletteClass = keyof typeof PALETTE;", ""]
    Path(REPO / a.ts).parent.mkdir(parents=True, exist_ok=True)
    (REPO / a.ts).write_text("\n".join(lines), encoding="utf8", newline="\n")
    for k in CLASSES:
        print(f"{k}: {' '.join(e['hex'] + '(' + str(e['share']) + ')' for e in classes[k])}")


if __name__ == "__main__":
    main()
