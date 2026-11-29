"""The 40 px terrain rows of terrain.py, from the walk block of a scene. Pillow only. In this order:

1. A tile is walkable when at least 10 of its 16 sub cells of 10 px are (areas + bridges - cuts - piece footings).
2. Pins: the 40 px grid loses small footings, so a footing of a solid block shape ("pin_min_rx" in the asset profile)
   also blocks the tile that holds most of it, and any other tile holding a fifth of it.
3. A piece that pictures a maps.json prop (its "prop" field) is left out of both rules on that prop's own tiles
   (at the place walk.moves proposes): the prop blocks them in the game, and the terrain under it stays walkable.
4. Spurs: a walkable tile with fewer than two walkable neighbours is blocked (one pass over the result of 1-3).
"""

from collections import namedtuple

from PIL import Image, ImageDraw

import profiles
import walk

TILE_CELLS = 10  # walkable sub cells a tile needs, out of 16 (40 px tile, 10 px cells)
PIN_SHARE = 0.20
# rows: terrain strings; fine: the 10 px grid; water: water sub cells per tile; pinned, spurs: tiles blocked by rule 2, 4
Grid = namedtuple("Grid", "rows fine water pinned spurs")


def tile_counts(rows, per_tile):
    """How many sub cells of each tile are '1'."""
    return [[sum(rows[y * per_tile + j][x * per_tile + i] == "1" for j in range(per_tile) for i in range(per_tile))
             for x in range(len(rows[0]) // per_tile)] for y in range(len(rows) // per_tile)]


def polygon_mask(size, polygons):
    mask = Image.new("L", size, 0)
    pen = ImageDraw.Draw(mask)
    for poly in polygons:
        pen.polygon([tuple(p) for p in poly], fill=255)
    return mask


def inside(poly, x, y):
    hit = False
    for (ax, ay), (bx, by) in zip(poly, poly[1:] + poly[:1]):
        if (ay > y) != (by > y) and x < ax + (y - ay) * (bx - ax) / (by - ay):
            hit = not hit
    return hit


def oval_shares(cx, cy, rx, ry, tile):
    """{tile: share of the ellipse that lies in it}, sampled every game px."""
    found, total = {}, 0
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            if ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1:
                key = (x // tile, y // tile)
                found[key] = found.get(key, 0) + 1
                total += 1
    return {key: n / total for key, n in found.items()}


def pins(scene, entries, tile):
    """[(piece, tile)] of rule 2."""
    out = []
    for e in entries:
        for oval, k in walk.piece_footings(scene, e):
            if "pin_min_rx" in k and oval[2] >= k["pin_min_rx"]:
                shares = oval_shares(*oval, tile)
                main = max(shares, key=shares.get)
                out += [(e, key) for key, share in shares.items() if key == main or share >= PIN_SHARE]
    return out


def prop_tiles(scene, area, props):
    """{prop id: its tiles, at the place walk.moves proposes when it names one}."""
    to = {m["id"]: m["to"] for m in scene.data["walk"].get("moves", []) if "to" in m}
    found = {}
    for p in area["props"]:
        x, y = to.get(p["prop"], (p["x"], p["y"]))
        size = props[p["prop"]]
        found[p["prop"]] = {(x + i, y + j) for i in range(size["w"]) for j in range(size["h"])}
    return found


def generate(scene, area, props, walkable):
    spec, tile = scene.data["walk"], area["tile"]
    size = (scene.size[0] // 2, scene.size[1] // 2)
    if size != (area["cols"] * tile, area["rows"] * tile):
        raise profiles.ProfileError(f"scene is {size} game px, the area is {area['cols']}x{area['rows']} tiles of {tile}")
    cell, per = spec["cell"], tile // spec["cell"]
    entries = scene.closed_view() + scene.only_open()
    own = prop_tiles(scene, area, props)

    def fine_grid(pieces):
        # gates open: a gate is an object of the game that blocks its own tiles, the terrain under it stays walkable
        return walk.grid(walk.walk_image(scene, size, list(walk.footprints(scene, pieces)), True), cell)

    fine = fine_grid(entries)
    counts = tile_counts(fine, per)
    for prop, tiles in own.items():
        if any(e.get("prop") == prop for e in entries):
            bare = tile_counts(fine_grid([e for e in entries if e.get("prop") != prop]), per)
            for x, y in tiles:
                counts[y][x] = bare[y][x]
    pinned = {key for e, key in pins(scene, entries, tile) if key not in own.get(e.get("prop"), ())}
    go = {(x, y) for y in range(area["rows"]) for x in range(area["cols"])
          if counts[y][x] * 16 >= TILE_CELLS * per * per}
    pinned &= go
    go -= pinned
    spurs = {(x, y) for x, y in go if sum(n in go for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))) < 2}
    go -= spurs
    water = tile_counts(walk.grid(polygon_mask(size, spec["water"]), cell), per)
    rows = []
    for y, old in enumerate(area["terrain"]):
        row = ""
        for x, was in enumerate(old):
            if (x, y) in go:
                on_deck = any(inside(b, (x + 0.5) * tile, (y + 0.5) * tile) for b in spec["bridges"])
                row += "=" if on_deck else was if was in walkable else ","
            else:
                row += was if was not in walkable else "~" if water[y][x] * 2 >= per * per else "#"
        rows.append(row)
    return Grid(rows, fine, water, pinned, spurs)
