# Terrain-only blockout of the whole 64 x 36 Deep Forest map, the layout guide for the continuous ground painting.
# No text, no grid, no standing objects in the painter's image. Gameplay objects are read from maps.json and only
# used to verify the layout (reachability, locked pockets, room for each group) and to draw the check overlay.
# Run: py scripts/art/map2d/forest_deep_blockout.py   (exit code 1 when a check fails)
import json
import math
import os
import sys
from collections import deque

from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
OUT = os.path.join(ROOT, "art_inbox", ".codex", "map-2d", "tham-chieu")
MAP_ID = "map_forest_deep"
COLS, ROWS, T, SS = 64, 36, 40, 2
PAD = 1  # tiles drawn beyond each edge, cropped after the warp

GRASS = (62, 92, 66)      # blocked: dense low greenery
PATH = (206, 178, 140)    # walkable: packed earth road, guard yard
FOREST = (158, 134, 104)  # walkable: forest floor of clearings, pockets and the hidden area
WATER = (66, 108, 160)    # river and pond
BANK = (70, 44, 34)       # low earth bank, blocks the way

# Shapes in tile coordinates. Draw order: forest floor, roads, banks, water.
FLOORS = {
    "start": [(1.2, 17.2), (8, 16.2), (15, 17), (19.8, 19), (19.6, 25.5), (15, 27.4), (5, 27.2), (1.2, 24)],
    "north_west": [(13.6, 11.2), (20, 10.2), (26, 11.4), (25, 16.8), (20, 18.4), (14.2, 17.4)],
    "mound": [(9.2, 2.2), (15, 1.4), (22.6, 2.4), (23.2, 6.6), (18, 7.4), (10.4, 7.2), (8.6, 5)],
    "north_bank": [(27, 7.4), (35.8, 6.8), (35.8, 11), (31, 11.4), (27, 11)],
    "vines_neck": [(30.1, 4.2), (33.9, 4.2), (33.9, 8), (30.1, 8)],
    "vines_pocket": [(27.2, 1), (35.6, 0.9), (36, 4.4), (33.9, 4.9), (30.1, 4.9), (27, 4.2)],
    "pond_east": [(34.4, 12.2), (40, 11.2), (43.4, 13), (43, 20), (34, 20), (32.4, 17.6), (34.6, 15)],
    "south_clearing": [(28, 20), (40, 20), (41, 25), (37, 27.2), (29.4, 26.6)],
    "sleep": [(40, 21.5), (47.4, 22), (48, 27.4), (42, 28.6), (39.6, 25.6)],
    "lower_bank": [(25, 23), (30.6, 23.4), (31.4, 30), (29.4, 33.4), (24.6, 33), (24.4, 28)],
    "north_east": [(42.4, 6.2), (53, 5.2), (55, 9), (54, 13.6), (46, 14), (42.6, 11.4)],
    "east_meadow": [(49.6, 13), (60.8, 11.4), (61.8, 18), (60.4, 23), (52, 23.4), (49, 19)],
    "hidden_neck": [(54, 22), (57.4, 22), (57.4, 25.6), (54, 25.6)],
    "hidden": [(52, 24.8), (60, 24.6), (61.2, 28), (60, 31.6), (53, 31.8), (51.2, 28)],
    "boulder_neck": [(6.1, 26.4), (11.9, 26.4), (11.9, 30.2), (6.1, 30.2)],
    "boulder_pocket": [(5, 29.9), (13.4, 30), (14, 33.4), (10, 34.4), (5.2, 33.6)],
}
YARDS = {
    # room for the elite that guards the east exit (at least 6 x 5)
    "elite_yard": [(53.8, 4.8), (62.2, 4.6), (62.6, 10.6), (55, 11.4), (53.4, 8)],
}
ROADS = {  # (centre line, width in tiles)
    "main": ([(-2, 21.4), (8, 21.3), (16, 21.1), (24.5, 21.2), (31, 21.4), (38, 21.4), (43, 20), (49, 18.2),
              (53.6, 15.4), (55.4, 11.4), (57.6, 8.4), (60.5, 7.5), (66, 7.5)], 4.8),
    "north": ([(16.5, 20.5), (17.6, 16.4), (19.8, 13), (24, 10.2), (29, 9.1), (35.5, 8.7), (42, 8.7), (49, 9.8),
               (55.5, 9)], 4.0),
    "mound_ramp": ([(19.2, 13.4), (16.6, 11.2), (16.1, 8.6), (16.1, 5.6)], 3.6),
    "south_exit": ([(39, 21.4), (43.6, 25.4), (43.8, 29.6), (45, 33), (45, 38)], 4.6),
}
BANKS = [
    # south face of the old mound, split by the ramp
    [(8.4, 6.9), (14, 7.5), (14, 8.6), (9, 8.2)],
    [(18.2, 7.5), (23.4, 6.7), (23.6, 7.8), (18.2, 8.7)],
]
POND = (30.6, 14.6, 3.5, 2.7)  # cx, cy, rx, ry
STREAMS = [
    ([(40.2, -2), (39.5, 3.6), (38.8, 7), (38.5, 10.2), (36.6, 12.4), (33, 13.9), (31, 14.4)], 3.0),
    ([(29.6, 15.6), (26.4, 17.2), (24.8, 19.4), (24.6, 21.4), (24.2, 23.6), (22.4, 26.6), (21.8, 30), (22.4, 38)], 3.8),
]
# Bridges are separate sprites: walkable in the check, never painted.
BRIDGES = {"main": (21.6, 19.2, 27.8, 23.4), "north": (36.0, 7.0, 41.4, 10.4)}


def stroke(d, points, width, fill, scale):
    pts = [scale(p) for p in points]
    w = int(width * T * SS)
    d.line(pts, fill=fill, width=w, joint="curve")
    for x, y in pts:
        d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=fill)


def render():
    img = Image.new("RGB", ((COLS + 2 * PAD) * T * SS, (ROWS + 2 * PAD) * T * SS), GRASS)
    d = ImageDraw.Draw(img)

    def scale(p):
        return ((p[0] + PAD) * T * SS, (p[1] + PAD) * T * SS)

    for shape in FLOORS.values():
        d.polygon([scale(p) for p in shape], fill=FOREST)
    for line, width in ROADS.values():
        stroke(d, line, width, PATH, scale)
    for shape in YARDS.values():
        d.polygon([scale(p) for p in shape], fill=PATH)
    for shape in BANKS:
        d.polygon([scale(p) for p in shape], fill=BANK)
    for line, width in STREAMS:
        stroke(d, line, width, WATER, scale)
    cx, cy, rx, ry = POND
    d.ellipse([*scale((cx - rx, cy - ry)), *scale((cx + rx, cy + ry))], fill=WATER)
    return img


def warp(img):
    """Gentle low-frequency waves so the painter does not copy ruler-straight edges."""
    w, h = img.size
    cell = T * SS // 4

    def src(x, y):
        u, v = x / (T * SS) - PAD, y / (T * SS) - PAD
        dx = 0.15 * math.sin(v * 1.7 + 0.8) + 0.08 * math.sin(v * 3.1 + u * 0.6)
        dy = 0.15 * math.sin(u * 1.5 + 2.1) + 0.08 * math.sin(u * 2.9 + v * 0.7)
        return x + dx * T * SS, y + dy * T * SS

    mesh = []
    for y0 in range(0, h, cell):
        for x0 in range(0, w, cell):
            x1, y1 = min(x0 + cell, w), min(y0 + cell, h)
            quad = [c for p in ((x0, y0), (x0, y1), (x1, y1), (x1, y0)) for c in src(*p)]
            mesh.append(((x0, y0, x1, y1), quad))
    return img.transform(img.size, Image.MESH, mesh, Image.BILINEAR, fillcolor=GRASS)


def finish(img):
    cut = PAD * T * SS
    return img.crop((cut, cut, cut + COLS * T * SS, cut + ROWS * T * SS)).resize((COLS * T, ROWS * T), Image.LANCZOS)


def walk_grid(img, bridges=BRIDGES):
    """One cell per tile, sampled at the tile centre of the final blockout."""
    grid = []
    for y in range(ROWS):
        row = []
        for x in range(COLS):
            px = img.getpixel((x * T + T // 2, y * T + T // 2))
            near = min((GRASS, PATH, FOREST, WATER, BANK), key=lambda c: sum((a - b) ** 2 for a, b in zip(c, px)))
            on_bridge = any(x0 <= x + 0.5 <= x1 and y0 <= y + 0.5 <= y1 for x0, y0, x1, y1 in bridges.values())
            row.append(near in (PATH, FOREST) or (near == WATER and on_bridge))
        grid.append(row)
    return grid


def flood(grid, start, closed):
    seen = {start}
    queue = deque([start])
    while queue:
        x, y = queue.popleft()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < COLS and 0 <= ny < ROWS and (nx, ny) not in seen and grid[ny][nx] and (nx, ny) not in closed:
                seen.add((nx, ny))
                queue.append((nx, ny))
    return seen


def cells(r):
    return [(x, y) for y in range(r["y"], r["y"] + r.get("h", 1)) for x in range(r["x"], r["x"] + r.get("w", 1))]


def free_rect(grid, at, w, h):
    """True when some w x h walkable rectangle covers the tile `at`."""
    ax, ay = at
    for x0 in range(ax - w + 1, ax + 1):
        for y0 in range(ay - h + 1, ay + 1):
            if x0 >= 0 and y0 >= 0 and x0 + w <= COLS and y0 + h <= ROWS and all(
                    grid[y][x] for y in range(y0, y0 + h) for x in range(x0, x0 + w)):
                return True
    return False


def check(grid, dry, m):
    problems = []
    targets = {"spawn": (m["spawn"]["x"], m["spawn"]["y"]), "portal": (m["portal"]["x"], m["portal"]["y"])}
    for key in ("spawns", "groups", "chests", "springs", "npcs", "lore"):
        for o in m[key]:
            targets[o["id"]] = (o["x"], o["y"])
    for e in m["exits"]:
        for i, c in enumerate(cells(e)):
            targets[f"{e['id']}#{i}"] = c
    for p in m["props"]:
        targets[p["prop"]] = (p["x"], p["y"])
    for name, (x, y) in targets.items():
        if not grid[y][x]:
            problems.append(f"{name} at {(x, y)} is on blocked ground")

    start = targets["spawn"]
    gates = {g["id"]: set(cells(g)) for g in m["gates"]}
    open_all = flood(grid, start, set())
    for name, at in targets.items():
        if at not in open_all:
            problems.append(f"{name} at {at} cannot be reached with every gate open")
    behind = {"gate_f2_vines": "chest_f2_vines", "gate_f2_boulder": "chest_f2_boulder"}
    for gate, chest in behind.items():
        if targets[chest] in flood(grid, start, gates[gate]):
            problems.append(f"{chest} is reachable while {gate} is closed (the pocket leaks)")
    locked = flood(grid, start, set().union(*gates.values()))
    for name, at in targets.items():
        if at not in locked and name not in behind.values():
            problems.append(f"{name} at {at} is cut off by the closed gates")

    for g in m["groups"]:
        w, h = (6, 5) if g["kind"] == "elite" else (3, 3)
        if not free_rect(grid, (g["x"], g["y"]), w, h):
            problems.append(f"{g['id']} has no free {w} x {h} room")

    # the river must cut the map: without the bridges the west bank cannot reach the east exit
    if any(at in flood(dry, start, set()) for name, at in targets.items() if name.startswith("exit_f2_east")):
        problems.append("the east exit is reachable without any bridge (the river leaks)")

    # the hidden area must lie under its cover
    cover = set(cells(m["covers"][0]))
    if targets["chest_f2_hidden"] not in cover:
        problems.append("chest_f2_hidden is outside cover_f2_a")
    return problems, targets


def overlay(img, grid, m, targets):
    base = img.convert("RGBA").resize((1920, 1080), Image.LANCZOS)
    layer = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    s = 30
    for y in range(ROWS):
        for x in range(COLS):
            if not grid[y][x]:
                d.rectangle([x * s, y * s, x * s + s - 1, y * s + s - 1], fill=(200, 40, 40, 45))
    for x in range(0, COLS + 1, 4):
        d.line([(x * s, 0), (x * s, 1080)], fill=(255, 255, 255, 60))
        d.text((x * s + 2, 2), str(x), fill=(255, 255, 255, 255))
    for y in range(0, ROWS + 1, 4):
        d.line([(0, y * s), (1920, y * s)], fill=(255, 255, 255, 60))
        d.text((2, y * s + 2), str(y), fill=(255, 255, 255, 255))
    for key, colour in (("gates", (240, 200, 40, 255)), ("covers", (170, 90, 220, 255)), ("exits", (255, 255, 255, 255))):
        for r in m[key]:
            d.rectangle([r["x"] * s, r["y"] * s, (r["x"] + r["w"]) * s, (r["y"] + r["h"]) * s], outline=colour, width=3)
            d.text((min(r["x"] * s + 3, 1780), r["y"] * s - 12), r["id"], fill=colour)
    for x0, y0, x1, y1 in BRIDGES.values():
        d.rectangle([x0 * s, y0 * s, x1 * s, y1 * s], outline=(120, 240, 240, 255), width=3)
    for name, (x, y) in targets.items():
        if "#" in name:
            continue
        cx, cy = x * s + s // 2, y * s + s // 2
        d.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=(255, 255, 255, 255), outline=(0, 0, 0, 255))
        d.text((cx + 8, cy - 6), name, fill=(255, 255, 255, 255))
    return Image.alpha_composite(base, layer).convert("RGB")


def main():
    with open(os.path.join(ROOT, "content", "adventure", "maps.json"), encoding="utf-8") as f:
        data = json.load(f)
    maps = data if isinstance(data, list) else data.get("maps", list(data.values()))
    m = next(x for x in maps if x["id"] == MAP_ID)
    out = finish(warp(render()))
    grid = walk_grid(out)
    problems, targets = check(grid, walk_grid(out, {}), m)
    os.makedirs(OUT, exist_ok=True)
    out.save(os.path.join(OUT, "so-do-rung-sau.png"))
    overlay(out, grid, m, targets).save(os.path.join(OUT, "so-do-rung-sau-kiem.png"))
    walkable = sum(map(sum, grid))
    print(f"blockout {out.size}, walkable {walkable} / {COLS * ROWS} tiles, {len(targets)} targets checked")
    for p in problems:
        print("FAIL", p)
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
