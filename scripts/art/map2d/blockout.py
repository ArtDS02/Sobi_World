# Terrain-only blockout of any Adventure map, read straight from content/adventure/maps.json: the layout guide a painter
# follows for the one continuous ground painting (docs/maps/MAP_2D_STANDARD.md §5). Two pictures per map:
#   so-do/<map>.png       painter's guide: terrain colours only, softened uneven edges, no text, grid or objects
#   so-do-kiem/<map>.png  check overlay: the guide under a tile grid, coordinates and every gameplay object of maps.json
# Unlike forest_deep_blockout.py (a hand-drawn new layout), this keeps the current gameplay layout tile for tile.
# Run: py scripts/art/map2d/blockout.py --out <dir> [--maps id,id] [--px 32]
import argparse
import json
import math
import os
import random

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
MAPS = os.path.join(ROOT, "content", "adventure", "maps.json")

# Tile character -> terrain class. Walkable: path, floor, high, stairs. Bridges are separate sprites: water in the guide.
CLASS_OF = {",": "path", ".": "floor", "c": "floor", "^": "high", "s": "stairs", "F": "cliff", "#": "blocked",
            "~": "water", "=": "water", "w": "fall"}
COLOURS = {
    "path": (206, 178, 140),
    "floor": (158, 134, 104),
    "high": (150, 150, 104),
    "stairs": (226, 140, 70),
    "cliff": (70, 44, 34),
    "water": (66, 108, 160),
    "fall": (160, 214, 240),
}
BLOCKED = {"forest": (62, 92, 66), "mountain": (92, 84, 100), "ruins": (104, 92, 84), "coast": (60, 96, 92)}
LAVA = (214, 84, 40)  # the mountain zone's '~' is lava
THIN = {"cliff", "stairs", "fall"}  # one-tile features keep a sharper blur or they vanish
ORDER = ["blocked", "cliff", "floor", "high", "path", "stairs", "water", "fall"]


def zone_of(m):
    return m["zoneId"].replace("zone_", "")


def colour(cls, zone):
    if cls == "blocked":
        return BLOCKED.get(zone, BLOCKED["forest"])
    if cls == "water" and zone == "mountain":
        return LAVA
    return COLOURS[cls]


def noise_field(w, h, seed, cell):
    """Smooth value noise in [-1, 1], to make softened edges uneven instead of evenly wavy."""
    rnd = random.Random(seed)
    gw, gh = w // cell + 2, h // cell + 2
    small = Image.new("L", (gw, gh))
    small.putdata([rnd.randint(0, 255) for _ in range(gw * gh)])
    big = small.resize((gw * cell, gh * cell), Image.BICUBIC).crop((0, 0, w, h))
    return big


def guide(m, px):
    cols, rows, zone = m["cols"], m["rows"], zone_of(m)
    w, h = cols * px, rows * px
    masks = {}
    for cls in ORDER:
        tile = Image.new("L", (cols, rows))
        tile.putdata([255 if CLASS_OF.get(c, "blocked") == cls else 0 for row in m["terrain"] for c in row])
        if tile.getbbox() is None:
            continue
        masks[cls] = tile.resize((w, h), Image.NEAREST).filter(ImageFilter.GaussianBlur(px * (0.3 if cls in THIN else 0.7)))
    seed = sum(ord(ch) for ch in m["id"])
    out = Image.new("RGB", (w, h), colour("blocked", zone))
    best = Image.new("L", (w, h), 0)
    for i, cls in enumerate(ORDER):
        if cls not in masks:
            continue
        wob = noise_field(w, h, seed + i, max(8, px * 2))
        # score = 70 % softened mask + 30 % slow noise: edges move by up to about half a tile, unevenly
        score = ImageChops.add(masks[cls].point(lambda v: int(v * 0.7)), wob.point(lambda v: int(v * 0.3)))
        win = ImageChops.subtract(score, best).point(lambda v: 255 if v > 0 else 0)
        out.paste(colour(cls, zone), mask=win)
        best = ImageChops.lighter(best, score)
    # drop specks smaller than about half a tile
    return out.filter(ImageFilter.ModeFilter(px // 3 | 1))


def font(size):
    for name in ("arial.ttf", "DejaVuSans.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def check(m, base, px):
    cols, rows = m["cols"], m["rows"]
    img = Image.blend(base, Image.new("RGB", base.size, (255, 255, 255)), 0.35)
    d = ImageDraw.Draw(img)
    f, fs = font(max(10, px // 2)), font(max(9, px // 3))
    for x in range(cols + 1):
        d.line([(x * px, 0), (x * px, rows * px)], fill=(0, 0, 0) if x % 4 == 0 else (150, 150, 150), width=1)
    for y in range(rows + 1):
        d.line([(0, y * px), (cols * px, y * px)], fill=(0, 0, 0) if y % 4 == 0 else (150, 150, 150), width=1)
    for x in range(0, cols, 4):
        d.text((x * px + 2, 2), str(x), fill=(0, 0, 0), font=fs)
    for y in range(4, rows, 4):
        d.text((2, y * px + 2), str(y), fill=(0, 0, 0), font=fs)

    def box(x, y, bw, bh, col, label, width=3):
        d.rectangle([x * px, y * px, (x + bw) * px - 1, (y + bh) * px - 1], outline=col, width=width)
        if label:
            d.text((x * px + 3, y * px + 2), label, fill=col, font=fs)

    def dot(x, y, col, label, r=0.45):
        cx, cy = (x + 0.5) * px, (y + 0.5) * px
        d.ellipse([cx - r * px, cy - r * px, cx + r * px, cy + r * px], fill=col, outline=(0, 0, 0))
        if label:
            d.text((cx + r * px + 2, cy - px * 0.3), label, fill=(0, 0, 0), font=fs)

    for row_i, row in enumerate(m["terrain"]):
        for col_i, c in enumerate(row):
            if c == "=":
                d.rectangle([col_i * px, row_i * px, (col_i + 1) * px - 1, (row_i + 1) * px - 1], outline=(120, 60, 20), width=2)
    for c in m.get("covers", []):
        box(c["x"], c["y"], c["w"], c["h"], (120, 0, 160), "khu an (" + c["look"] + ")", 4)
    for g in m.get("gates", []):
        box(g["x"], g["y"], g["w"], g["h"], (200, 0, 0), "cong " + g["element"], 4)
    for e in m.get("exits", []):
        box(e["x"], e["y"], e["w"], e["h"], (0, 0, 200), "loi ra " + e["kind"] + (" khoa" if e.get("lock") else ""), 4)
    for p in m.get("props", []):
        box(p["x"], p["y"], 3, 3, (90, 50, 0), "vat moc", 3)
    rank_r = {"boss": 1.6, "subboss": 1.2, "mutant": 1.0, "elite": 0.8, "special": 0.9}
    for g in m.get("groups", []):
        dot(g["x"], g["y"], (230, 40, 40) if g["kind"] != "normal" else (240, 140, 140),
            g["kind"] if g["kind"] != "normal" else "", rank_r.get(g["kind"], 0.4))
    for c in m.get("chests", []):
        dot(c["x"], c["y"], (240, 200, 0), "ruong " + c["type"], 0.35)
    for s in m.get("springs", []):
        dot(s["x"], s["y"], (0, 200, 220), "suoi hoi", 0.4)
    for n in m.get("npcs", []):
        dot(n["x"], n["y"], (0, 160, 0), "npc", 0.4)
    for lo in m.get("lore", []):
        dot(lo["x"], lo["y"], (120, 120, 120), "bia", 0.35)
    for p in m.get("puzzles", []):
        dot(p["x"], p["y"], (255, 120, 0), "do " + p.get("element", ""), 0.4)
    for n in m.get("nodes", []):
        dot(n["x"], n["y"], (150, 220, 90), n["kind"], 0.3)
    if m.get("portal"):
        dot(m["portal"]["x"], m["portal"]["y"], (160, 90, 255), "portal", 0.5)
    sp = m.get("spawn")
    if sp:
        dot(sp["x"], sp["y"], (255, 255, 255), "xuat phat", 0.4)
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--maps", default="")
    ap.add_argument("--px", type=int, default=32)
    ap.add_argument("--draft", default="", help="maps_draft.json of atlas.py: its terrain, exits and spawns win")
    ap.add_argument("--atlas", default="", help="world_atlas.json: also compose every guide into atlas.png")
    a = ap.parse_args()
    data = json.load(open(MAPS, encoding="utf-8"))
    maps = data if isinstance(data, list) else data.get("maps", list(data.values()))
    if a.draft:
        draft = json.load(open(a.draft, encoding="utf-8"))
        maps = [dict(m, **draft[m["id"]]) if m["id"] in draft else m for m in maps]
    want = set(filter(None, a.maps.split(",")))
    os.makedirs(os.path.join(a.out, "so-do"), exist_ok=True)
    os.makedirs(os.path.join(a.out, "so-do-kiem"), exist_ok=True)
    for m in maps:
        if want and m["id"] not in want:
            continue
        g = guide(m, a.px)
        g.save(os.path.join(a.out, "so-do", m["id"] + ".png"))
        check(m, g, a.px).save(os.path.join(a.out, "so-do-kiem", m["id"] + ".png"))
        print(m["id"], g.size)
    if a.atlas:
        compose(json.load(open(a.atlas, encoding="utf-8")), {m["id"]: m for m in maps}, a.out, a.px)


def compose(atlas, by_id, out, px, tp=8):
    """All guides on the world grid at `tp` px per tile, with map names, borders and link marks: atlas.png."""
    ms = atlas["maps"]
    W = max(v["x"] + v["cols"] for v in ms.values()) * tp
    H = max(v["y"] + v["rows"] for v in ms.values()) * tp
    img = Image.new("RGB", (W + 2 * tp, H + 2 * tp), (24, 22, 30))
    d = ImageDraw.Draw(img)
    f = font(max(12, tp * 2))
    for mid, v in ms.items():
        g = Image.open(os.path.join(out, "so-do", mid + ".png")).resize((v["cols"] * tp, v["rows"] * tp), Image.LANCZOS)
        img.paste(g, (v["x"] * tp + tp, v["y"] * tp + tp))
    for mid, v in ms.items():
        x0, y0 = v["x"] * tp + tp, v["y"] * tp + tp
        d.rectangle([x0, y0, x0 + v["cols"] * tp - 1, y0 + v["rows"] * tp - 1], outline=(255, 255, 255), width=2)
        d.text((x0 + 6, y0 + 4), v["name"] + (" (khoa)" if v["locked"] else ""), fill=(255, 255, 255), font=f,
               stroke_width=2, stroke_fill=(0, 0, 0))
    for ln in atlas["links"]:
        a, sa, t, w = ms[ln["a"]], ln["side_a"], ln["world_start"], ln["w"]
        if sa in "EW":
            x = (a["x"] + (a["cols"] if sa == "E" else 0)) * tp + tp
            d.rectangle([x - tp, t * tp + tp, x + tp, (t + w) * tp + tp], fill=(255, 220, 0))
        else:
            y = (a["y"] + (a["rows"] if sa == "S" else 0)) * tp + tp
            d.rectangle([t * tp + tp, y - tp, (t + w) * tp + tp, y + tp], fill=(255, 220, 0))
    img.save(os.path.join(out, "atlas.png"))
    print("atlas", img.size)


if __name__ == "__main__":
    main()
