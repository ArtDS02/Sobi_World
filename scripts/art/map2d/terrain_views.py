"""What terrain.py measures on the painting (colour fit of the walk area, road widths) and its overlay picture.
Pillow only.
"""

import math
from collections import namedtuple
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

import profiles
import terrain_grid

Box = namedtuple("Box", "id x y w h")


def tiles_of(o):
    return [(x, y) for y in range(o.y, o.y + o.h) for x in range(o.x, o.x + o.w)]


def share(mask, of):
    total = of.histogram()[255]
    hit = ImageChops.multiply(mask, of).histogram()[255]
    return hit, total, 100 * hit / max(1, total)


def pixel_fit(scene, fine):
    """Item 1: how much of the walk area is painted earth, and how much of the blocked land outside the water is."""
    spec = scene.data["walk"]
    size = (scene.size[0] // 2, scene.size[1] // 2)
    r, g, b = scene.ground.resize(size, Image.Resampling.LANCZOS).split()
    earth = ImageChops.subtract(r, g).point(lambda v: 255 if v > spec["earth_red_over_green"] else 0)
    wet = ImageChops.subtract(b, r).point(lambda v: 255 if v > spec["water_blue_over_red"] else 0)
    decks = terrain_grid.polygon_mask(size, spec["bridges"])  # the painting under a deck is water: left out
    traced = terrain_grid.polygon_mask(size, spec["areas"])
    cells = Image.new("L", (len(fine[0]), len(fine)), 0)
    cells.putdata([255 if c == "1" else 0 for row in fine for c in row])
    final = cells.resize(size, Image.Resampling.NEAREST)
    lines = ["[1] painting colour classes (earth: red-green > %d, water: blue-red > %d); bridge decks left out"
             % (spec["earth_red_over_green"], spec["water_blue_over_red"])]
    for label, walk_mask in (("traced areas", traced), ("10 px grid after footings", final)):
        go = ImageChops.subtract(walk_mask, decks)
        stop = ImageChops.subtract(ImageChops.subtract(ImageChops.invert(walk_mask), decks), wet)
        for name, mask, good in (("walk area is earth", go, lambda p: p >= 90), ("blocked, outside water, is earth", stop, lambda p: p <= 10)):
            hit, total, pct = share(earth, mask)
            lines.append(f"  {'PASS' if good(pct) else 'FAIL'} {label:26s} {name:33s} {pct:5.1f} % ({hit} / {total} px)")
    return lines


def segment_distance(p, a, b):
    ax, ay, bx, by = *a, *b
    t = max(0, min(1, ((p[0] - ax) * (bx - ax) + (p[1] - ay) * (by - ay)) / max(1e-9, (bx - ax) ** 2 + (by - ay) ** 2)))
    return math.dist(p, (ax + t * (bx - ax), ay + t * (by - ay)))


def clearance(ground, road, tile):
    """The biggest k such that a k x k block of walkable tiles can slide along the road (4-way steps, near the line)."""
    line = road["line"]

    def near(x, y, k, points, limit):
        c = ((x + k / 2) * tile, (y + k / 2) * tile)
        return (math.dist(c, points[0]) if len(points) == 1 else min(segment_distance(c, a, b) for a, b in zip(points, points[1:]))) <= limit * tile

    best = 0
    for k in range(1, 8):
        free = {(x, y) for x, y in ground if all((x + i, y + j) in ground for i in range(k) for j in range(k)) and near(x, y, k, line, 3)}
        todo = [p for p in free if near(*p, k, line[:1], 2.5)]
        seen = set(todo)
        while todo:
            x, y = todo.pop()
            for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if n in free and n not in seen:
                    seen.add(n)
                    todo.append(n)
        if not any(near(*p, k, line[-1:], 2.5) for p in seen):
            break
        best = k
    return best


def narrowest(fine, road, cell, tile):
    """Narrowest cross-section on the 10 px grid: the longest open run on each normal of the road line (within 4 tiles)."""
    best = (99.0, None)
    for a, b in zip(road["line"], road["line"][1:]):
        length = math.dist(a, b)
        nx, ny = -(b[1] - a[1]) / length, (b[0] - a[0]) / length
        for s in range(0, int(length), 10):
            px, py = a[0] + (b[0] - a[0]) * s / length, a[1] + (b[1] - a[1]) * s / length
            run = widest = 0
            for off in range(-4 * tile, 4 * tile + 1, 2):
                x, y = int((px + nx * off) // cell), int((py + ny * off) // cell)
                run = run + 2 if 0 <= y < len(fine) and 0 <= x < len(fine[0]) and fine[y][x] == "1" else 0
                widest = max(widest, run)
            if widest / tile < best[0]:
                best = (widest / tile, (round(px), round(py)))
    return best


def road_widths(scene, area, ground, fine):
    lines = ["[2] road widths in tiles"]
    for road in scene.data["walk"]["roads"]:
        k = clearance(ground, road, area["tile"])
        width, at = narrowest(fine, road, scene.data["walk"]["cell"], area["tile"])
        good = k >= road["min_tiles"] and width >= road["min_tiles"]
        lines.append(f"  {'PASS' if good else 'FAIL'} {road['id']:13s} 40 px terrain: a {k}x{k} block passes end to end; "
                     f"10 px grid: narrowest {width:.2f} tiles at game px {at} (needs >= {road['min_tiles']})")
    return lines


def composite(pack):
    """The full picture of an exported pack: ground and every placed piece, without creatures and hidden covers."""
    spec = profiles.read_json(Path(pack) / "scene.json", "pack scene.json")
    full = Image.open(Path(pack) / spec["files"]["nen"]).convert("RGBA")
    placed = [p for p in spec["pieces"] if not (p.get("variantOf") or p.get("monster") or p.get("hiddenCover"))]
    for p in sorted(placed, key=lambda p: (p["layer"], p["y"], p.get("order", 0))):
        layer = Image.new("RGBA", full.size, (0, 0, 0, 0))
        layer.paste(Image.open(Path(pack) / spec["files"][p["key"]]).convert("RGBA"),
                    (round(p["x"] - p["ax"]), round(p["y"] - p["ay"])))
        full = Image.alpha_composite(full, layer)
    return full


def overlay(base, area, found, moves, ground, opened, closed, tiles=None, zoom=1):
    """The review picture over `base` (game size): the 40 px grid the game will walk, the changed tiles and every
    maps.json object; `tiles` = [x0, y0, x1, y1] cuts a part, drawn `zoom` times as large."""
    t = area["tile"]
    x0, y0, x1, y1 = tiles or (0, 0, area["cols"], area["rows"])
    s = t * zoom
    size = ((x1 - x0) * s, (y1 - y0) * s)
    base = base.convert("RGBA").crop((x0 * t, y0 * t, x1 * t, y1 * t)).resize(size, Image.Resampling.LANCZOS)

    def px(x, y):
        return (x - x0) * s, (y - y0) * s

    def square(pen, x, y, fill, outline=None, width=1):
        left, top = px(x, y)
        pen.rectangle([left, top, left + s - 1, top + s - 1], fill=fill, outline=outline, width=width)

    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    pen = ImageDraw.Draw(layer)
    changed = set(opened) | set(closed)
    for y in range(y0, y1):
        for x in range(x0, x1):
            if (x, y) not in changed:
                square(pen, x, y, (190, 255, 200, 58) if (x, y) in ground else (0, 0, 0, 92))
    for x, y in opened:
        square(pen, x, y, (40, 255, 70, 88), (150, 255, 160, 255), 2 * zoom)
    for x, y in closed:
        square(pen, x, y, (255, 25, 25, 66), (255, 90, 90, 255), 2 * zoom)
        pen.line([*px(x + 0.2, y + 0.8), *px(x + 0.8, y + 0.2)], fill=(255, 150, 150, 255), width=2 * zoom)
    for x in range(x0, x1 + 1):
        pen.line([px(x, y0), px(x, y1)], fill=(255, 255, 255, 70))
    for y in range(y0, y1 + 1):
        pen.line([px(x0, y), px(x1, y)], fill=(255, 255, 255, 70))
    for x, y in ground:  # the edge of the new walkable terrain
        for n, ends in (((x - 1, y), ((x, y), (x, y + 1))), ((x + 1, y), ((x + 1, y), (x + 1, y + 1))),
                        ((x, y - 1), ((x, y), (x + 1, y))), ((x, y + 1), ((x, y + 1), (x + 1, y + 1)))):
            if n not in ground:
                pen.line([px(*ends[0]), px(*ends[1])], fill=(255, 255, 255, 245), width=2 * zoom)
    base = Image.alpha_composite(base, layer)
    pen = ImageDraw.Draw(base)
    font = ImageFont.load_default(size=15 + 4 * (zoom - 1))
    small = ImageFont.load_default(size=13 + 3 * (zoom - 1))
    if zoom > 1:  # tile numbers on the crops
        tiny = ImageFont.load_default(size=13)
        for y in range(y0, y1):
            for x in range(x0, x1):
                left, top = px(x, y)
                pen.text((left + 4, top + 3), f"{x},{y}", font=tiny, fill=(225, 225, 225, 255),
                         stroke_width=1, stroke_fill=(0, 0, 0, 255))

    def box(o, colour, width, inset=2):
        left, top = px(o.x, o.y)
        right, bottom = px(o.x + o.w, o.y + o.h)
        pen.rectangle([left + inset, top + inset, right - inset - 1, bottom - inset - 1], outline=colour, width=width * zoom)

    def label(o, text, colour, below=False, face=small):
        left, top = px(o.x, o.y)
        right, bottom = px(o.x + o.w, o.y + o.h)
        if left >= size[0] or top >= size[1] or right <= 0 or bottom <= 0:
            return
        x = max(2, min(left + 3, size[0] - pen.textlength(text, font=face) - 2))
        y = bottom + 2 if below or top < 18 * zoom else top - 17 * zoom
        pen.text((x, y), text, font=face, fill=colour, stroke_width=3, stroke_fill=(0, 0, 0, 255))

    for cover in area.get("covers", []):
        o = Box(cover["id"], cover["x"], cover["y"], cover["w"], cover["h"])
        box(o, (205, 130, 255, 255), 2)
        label(o, o.id, (225, 175, 255, 255))
    for o in found:
        if o.kind == "arrival" or o.id in moves:
            continue  # an arrival normally sits on a named spawn; moved objects are drawn below
        wrong = not all(tile in ground for tile in tiles_of(o))
        colour = (255, 40, 40, 255) if wrong else (255, 225, 90, 255) if o.kind == "gate" else (255, 255, 255, 255)
        box(o, colour, 4 if wrong else 2)
        label(o, o.id, colour, below=o.kind == "spawnPoint")
    for o in found:
        if o.id not in moves:
            continue
        to = moves[o.id]
        box(o, (255, 165, 0, 255), 3)
        box(to, (0, 235, 255, 255), 3, inset=5)
        ends = [px(o.x + o.w / 2, o.y + o.h / 2), px(to.x + to.w / 2, to.y + to.h / 2)]
        pen.line(ends, fill=(0, 235, 255, 255), width=3 * zoom)
        r = 5 * zoom
        pen.ellipse([ends[1][0] - r, ends[1][1] - r, ends[1][0] + r, ends[1][1] + r], fill=(0, 235, 255, 255))
        label(o, f"{o.id} OLD {o.x},{o.y}", (255, 175, 30, 255), below=True, face=font)
        label(to, f"{o.id} NEW {to.x},{to.y}", (0, 235, 255, 255), face=font)
    if not tiles:
        key = "light: walkable   dark: blocked   green frame: blocked -> walkable   red slash: walkable -> blocked   " \
              "yellow: gate   orange: old place   cyan: proposed place"
        pen.rectangle([0, size[1] - 26, pen.textlength(key, font=font) + 16, size[1]], fill=(0, 0, 0, 215))
        pen.text((8, size[1] - 22), key, font=font, fill=(255, 255, 255, 255))
    return base.convert("RGB")
