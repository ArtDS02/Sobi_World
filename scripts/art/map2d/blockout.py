# Terrain-only blockout of any Adventure map, read straight from content/adventure/maps.json: the layout guide a painter
# follows for the one continuous ground painting (docs/maps/MAP_2D_STANDARD.md §5). Two pictures per map:
#   so-do/<map>.png       painter's guide: terrain colours only, softened uneven edges, no text, grid or objects
#   so-do-kiem/<map>.png  check overlay: the guide under a tile grid, coordinates and every gameplay object of maps.json
# Unlike forest_deep_blockout.py (a hand-drawn new layout), this keeps the current gameplay layout tile for tile.
# With --new (maps_new.json of newmaps.py) the draft maps of the new zones join. A landmark and a bridge are separate sprites
# placed later, so the painter's guide shows a landmark footprint as flat floor and a bridge as water. The review pictures
# (so-do-kiem, sheet.png of the new maps with --sheet, atlas.png) instead show bridges in wood and each landmark as a bright
# block with its name, plus yellow marks at the exits that join a neighbour.
# Run: py scripts/art/map2d/blockout.py --out <dir> [--maps id,id] [--px 32] [--draft f] [--new f] [--atlas f] [--sheet]
import argparse
from concurrent.futures import ProcessPoolExecutor
import json
import os
import random

from PIL import Image, ImageChops, ImageDraw, ImageFilter

from blockout_compose import compose, font, sheet
from newmaps_necks import LOCKED, pockets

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
    "bridge": (150, 90, 36),
}
LANDMARK = (236, 72, 168)  # review pictures only: the landmark block
BLOCKED = {"forest": (62, 92, 66), "mountain": (92, 84, 100), "ruins": (104, 92, 84), "coast": (60, 96, 92),
           "turtle": (112, 74, 60), "storm": (120, 126, 150), "sleepless": (52, 44, 84), "darklamp": (90, 86, 70)}
LAVA = (214, 84, 40)  # the mountain zone's '~' is lava
WATER_OF = {"mountain": LAVA, "turtle": (70, 178, 172), "storm": (206, 216, 232), "sleepless": (112, 120, 228), "darklamp": (84, 156, 214)}
THIN = {"cliff", "stairs", "fall"}  # one-tile features keep a sharper blur or they vanish
ORDER = ["blocked", "cliff", "floor", "high", "path", "stairs", "water", "fall", "bridge"]


def zone_of(m):
    return m["zoneId"].replace("zone_", "")


def colour(cls, zone):
    if cls == "blocked":
        return BLOCKED.get(zone, BLOCKED["forest"])
    if cls == "water" and zone in WATER_OF:
        return WATER_OF[zone]
    return COLOURS[cls]


def noise_field(w, h, seed, cell):
    """Smooth value noise in [-1, 1], to make softened edges uneven instead of evenly wavy."""
    rnd = random.Random(seed)
    gw, gh = w // cell + 2, h // cell + 2
    small = Image.new("L", (gw, gh))
    small.putdata([rnd.randint(0, 255) for _ in range(gw * gh)])
    big = small.resize((gw * cell, gh * cell), Image.BICUBIC).crop((0, 0, w, h))
    return big


def lm_cells(lm):
    return {(lm["x"] + i, lm["y"] + j) for i in range(lm["w"]) for j in range(lm["h"])} if lm else set()


def classes(m, lm, review):
    """Terrain class per tile. Guide: landmark footprint = floor, bridge = water. Review: bridge = wood."""
    foot = lm_cells(lm)
    out = []
    for y, row in enumerate(m["terrain"]):
        for x, c in enumerate(row):
            if (x, y) in foot and not review:
                out.append("floor")
            elif c == "=" and review:
                out.append("bridge")
            else:
                out.append(CLASS_OF.get(c, "blocked"))
    return out


def guide(m, px, lm=None, review=False, sharp=False):
    cols, rows, zone = m["cols"], m["rows"], zone_of(m)
    w, h = cols * px, rows * px
    masks = {}
    cls_of = classes(m, lm, review)
    for cls in ORDER:
        tile = Image.new("L", (cols, rows))
        tile.putdata([255 if k == cls else 0 for k in cls_of])
        if tile.getbbox() is None:
            continue
        radius = 0.3 if cls in THIN else 0.7
        if sharp and cls in ("water", "bridge"):
            radius = 0.19
        masks[cls] = tile.resize((w, h), Image.NEAREST).filter(ImageFilter.GaussianBlur(px * radius))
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
    out = out.filter(ImageFilter.ModeFilter(px // 3 | 1))
    if m["id"] not in LOCKED:
        # A one-tile channel can lose the mask vote to dry land. Preserve the full span
        # under bridges and each shared water outlet on both guides, before labels.
        for y, row in enumerate(m["terrain"]):
            for x, cell in enumerate(row):
                edge = x in (0, cols - 1) or y in (0, rows - 1)
                if cell != "=" and not (edge and cell == "~"):
                    continue
                cls = cls_of[y * cols + x]
                mid = (x * px + px // 2, y * px + px // 2)
                if out.getpixel(mid) != colour(cls, zone):
                    # Use the sharp mask for this layer, retaining irregular shorelines.
                    if sharp:
                        raise ValueError(f"{m['id']}: missing {cls} at ({x},{y})")
                    return guide(m, px, lm, review, sharp=True)
    if review and lm:  # the landmark as a crisp bright block, outlined
        ImageDraw.Draw(out).rectangle([lm["x"] * px, lm["y"] * px, (lm["x"] + lm["w"]) * px - 1, (lm["y"] + lm["h"]) * px - 1],
                                      fill=LANDMARK, outline=(40, 0, 30), width=max(2, px // 8))
    return out


def label(img, lm, scale, size):
    """Write the landmark name next to its block on a scaled review picture (scale = picture px per tile)."""
    d, f = ImageDraw.Draw(img), font(size)
    x, y = lm["x"] * scale, (lm["y"] + lm["h"]) * scale + 2
    tw = d.textlength(lm["nameVi"], font=f)
    x = min(max(2, x), img.width - tw - 2)
    if y + size + 2 > img.height:
        y = lm["y"] * scale - size - 4
    d.text((x, y), lm["nameVi"], fill=(255, 255, 255), font=f, stroke_width=2, stroke_fill=(60, 0, 40))


def mark_pockets(m, d, px, face):
    """Hatch only the exact side-pocket cells of the review overlay."""
    if m["id"] in LOCKED:
        return
    for cells, _, _, _, _ in pockets(m):
        for x, y in sorted(cells):
            left, top = x * px, y * px
            r = px - 1
            for i in range(2, 2 * r, max(4, px // 4)):
                a, b = max(1, i - r), min(r, i - 1)
                d.line((left + a, top + i - a, left + b, top + i - b), fill=(75, 41, 119))
        cx = sum(x for x, y in cells) / len(cells)
        cy = sum(y for x, y in cells) / len(cells)
        x, y = min(cells, key=lambda p: ((p[0] - cx)**2 + (p[1] - cy)**2, p))
        d.text(((x + .5) * px, (y + .6) * px), "phụ", fill="white", stroke_width=2,
               stroke_fill=(75, 41, 119), anchor="mm", font=face)


def check(m, base, px, lm=None):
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

    mark_pockets(m, d, px, fs)

    def box(x, y, bw, bh, col, label, width=3):
        d.rectangle([x * px, y * px, (x + bw) * px - 1, (y + bh) * px - 1], outline=col, width=width)
        if label:
            d.text((x * px + 3, y * px + 2), label, fill=col, font=fs)

    def dot(x, y, col, label, r=0.45):
        cx, cy = (x + 0.5) * px, (y + 0.5) * px
        d.ellipse([cx - r * px, cy - r * px, cx + r * px, cy + r * px], fill=col, outline=(0, 0, 0))
        if label:
            d.text((cx + r * px + 2, cy - px * 0.3), label, fill=(0, 0, 0), font=fs)

    for c in m.get("covers", []):
        box(c["x"], c["y"], c["w"], c["h"], (120, 0, 160), "khu an (" + c["look"] + ")", 4)
    for g in m.get("gates", []):
        box(g["x"], g["y"], g["w"], g["h"], (200, 0, 0), "cong " + g["element"], 4)
    for e in m.get("exits", []):
        box(e["x"], e["y"], e["w"], e["h"], (0, 0, 200), "loi ra " + e["kind"] + (" khoa" if e.get("lock") else ""), 4)
    for p in m.get("props", []):
        box(p["x"], p["y"], 3, 3, (90, 50, 0), "vat moc", 3)
    if lm:  # a new map's landmark is a solid block of the terrain: box it with its name
        box(lm["x"], lm["y"], lm["w"], lm["h"], (200, 0, 120), "VAT MOC " + lm["nameVi"], 5)
        for e in m.get("exits", []):
            d.rectangle([(e["x"] - 1) * px, (e["y"] - 1) * px, (e["x"] + e["w"] + 1) * px - 1, (e["y"] + e["h"] + 1) * px - 1],
                        outline=(255, 220, 0), width=6)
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


def render_one(args):
    m, lm, px, out = args
    mid = m["id"]
    g = guide(m, px, lm)
    g.save(os.path.join(out, "so-do", mid + ".png"))
    r = guide(m, px, lm, review=True) if lm or any("=" in row for row in m["terrain"]) else g
    check(m, r, px, lm).save(os.path.join(out, "so-do-kiem", mid + ".png"))
    atlas_view = r
    if mid == "map_forest_deep":
        # Atlas only: the approved painting carries the stream to its north edge (H6).
        # Never change the locked terrain, its clean guide or its reference image.
        terrain = m["terrain"].copy()
        terrain[0] = terrain[0][:38] + "~~~" + terrain[0][41:]
        atlas_view = guide(dict(m, terrain=terrain), px, review=True)
    thumb = atlas_view.resize((m["cols"] * 8, m["rows"] * 8), Image.LANCZOS)
    tile = r.resize((520, round(r.height * 520 / r.width)), Image.LANCZOS)
    if lm:
        label(tile, lm, 520 / m["cols"], 15)
    return mid, g.size, thumb, tile


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--maps", default="")
    ap.add_argument("--px", type=int, default=32)
    ap.add_argument("--draft", default="", help="maps_draft.json of atlas.py: its terrain, exits and spawns win")
    ap.add_argument("--atlas", default="", help="world_atlas.json: also compose every guide into atlas.png")
    ap.add_argument("--new", default="", help="maps_new.json of newmaps.py: the new maps join (landmarks_new.json beside it)")
    ap.add_argument("--sheet", action="store_true", help="also write sheet.png, a contact sheet of the new maps")
    a = ap.parse_args()
    data = json.load(open(MAPS, encoding="utf-8"))
    maps = data if isinstance(data, list) else data.get("maps", list(data.values()))
    if a.draft:
        draft = json.load(open(a.draft, encoding="utf-8"))
        maps = [dict(m, **draft[m["id"]]) if m["id"] in draft else m for m in maps]
    marks, new_ids = {}, set()
    if a.new:
        added = json.load(open(a.new, encoding="utf-8"))["maps"]
        maps = maps + added
        new_ids = {m["id"] for m in added}
        marks = {x["map"]: x for x in json.load(open(os.path.join(os.path.dirname(a.new), "landmarks_new.json"), encoding="utf-8"))["landmarks"]}
    want = set(filter(None, a.maps.split(",")))
    os.makedirs(os.path.join(a.out, "so-do"), exist_ok=True)
    os.makedirs(os.path.join(a.out, "so-do-kiem"), exist_ok=True)
    small, tiles = {}, {}  # review pictures scaled for atlas.png (8 px per tile) and for sheet.png (520 px wide)
    jobs = [(m, marks.get(m["id"]), a.px, a.out) for m in maps if not want or m["id"] in want]
    # Independent maps, stable input order for composition. Bound the workers to limit peak memory.
    with ProcessPoolExecutor(max_workers=min(4, os.cpu_count() or 1)) as pool:
        for mid, size, thumb, tile in pool.map(render_one, jobs):
            small[mid] = thumb
            if mid in new_ids:
                tiles[mid] = tile
            print(mid, size)
    if a.sheet and new_ids:
        sheet([m for m in maps if m["id"] in tiles], tiles, a.out)
    if a.atlas:
        compose(json.load(open(a.atlas, encoding="utf-8")), {m["id"]: m for m in maps}, small, marks, a.out)


if __name__ == "__main__":
    main()
