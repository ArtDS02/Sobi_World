"""The walk grid of a scene, and the path check on an exported pack.

Grid: the areas traced on the painting plus the bridge decks (game px), minus the footing of every standing piece.
"cuts" are taken out of them (a bridge rail, a root). A seal band blocks a mouth until one segment breaks; "gates"
bands block their mouths in the closed grid only.

Check a pack:  py scripts/art/map2d/walk.py --pack <dir> --scene <scene.json>
Reads only the pack's scene.json for the grid and the start; the places and what is expected of them come from the
scene profile ("walk" -> "checks"). Exit code 1 when a place is not as expected, 2 when something cannot be read.
It walks cell to cell, not with the game's feet box, so a one-cell gap counts as open.
"""

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps

import profiles
import shadows


def body_bases(scene, e, share):
    """shadows.footing, once for every separate body of one picture (a ring of stones): (left, right, ground)."""
    alpha = scene.sprite(e).getchannel("A")
    flip = ImageOps.mirror if e.get("lat") else (lambda image: image)  # the boxes are read on the unmirrored picture
    x0, y0 = e["chan"][0] - e["neo_px"][0], e["chan"][1] - e["neo_px"][1]
    for body in shadows.bodies(flip(alpha), scene.rule(e["file"])["parts"]):
        solid = flip(body).point(lambda v: 255 if v > 128 else 0)
        box = solid.getbbox()
        if box:
            low = solid.crop((0, box[3] - max(6, int((box[3] - box[1]) * share)), solid.width, box[3])).getbbox()
            yield x0 + low[0], x0 + low[2], y0 + box[3]


def piece_footings(scene, e):
    """((cx, cy, rx, ry) in game px, block shape) for each footing of a standing piece."""
    shape = scene.rule(e["file"]).get("block")
    if e["lop"] != 2 or shape is None:
        return
    k = scene.assets["blocks"][shape]
    bases = body_bases(scene, e, 0.14) if k.get("per_body") else [shadows.footing(scene, e, 0.14)[:3]]
    for left, right, ground in bases:
        cx, half = (left + right) / 4, (right - left) / 4
        yield (cx, ground / 2 - k["up"], max(k["min_rx"], half * k["rx"]), k["ry"]), k


def footprints(scene, entries):
    """Ellipses (cx, cy, rx, ry) in game px that standing pieces and monsters block."""
    for e in entries:
        for oval, _ in piece_footings(scene, e):
            yield oval
    for monster in scene.monsters:
        if monster.get("block"):
            yield tuple(monster["block"])


def walk_image(scene, size, blocked, broken_open):
    spec = scene.data["walk"]
    mask = Image.new("L", size, 0)
    pen = ImageDraw.Draw(mask)
    for poly in spec["areas"] + spec.get("bridges", []):
        pen.polygon([tuple(p) for p in poly], fill=255)
    for cx, cy, rx, ry in blocked:
        pen.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=0)
    for cut in spec.get("cuts", []):
        pen.polygon([tuple(p) for p in cut["poly"]], fill=0)
    seal = spec.get("seal")
    if seal:
        pen.rectangle(tuple(seal["band"]), fill=0)
        if broken_open:
            x = broken_seal_piece(scene)["chan"][0] / 2
            y0, y1 = seal["mouth_y"]
            pen.rectangle([x - seal["gap_half_width"], y0, x + seal["gap_half_width"], y1], fill=255)
    if not broken_open:
        for gate in spec.get("gates", []):
            x0, y0, x1, y1 = gate["band"]  # the band's right and lower edges lie outside it
            pen.rectangle([x0, y0, x1 - 1, y1 - 1], fill=0)
    return mask


def broken_seal_piece(scene):
    number = scene.data["walk"]["seal"]["broken"]
    found = next((e for e in scene.pieces if e.get("ban_vo") and int(e["id"].rsplit("-", 1)[1]) == number), None)
    if found is None:
        raise profiles.ProfileError(f"walk.seal.broken = {number}, but no piece with a broken picture has that number")
    return found


def grid(mask, cell):
    """Rows of '1' walkable / '0' blocked, one cell = `cell` game px (walkable when most of it is)."""
    small = mask.resize((mask.width // cell, mask.height // cell), Image.Resampling.BOX)
    px = small.load()
    return ["".join("1" if px[x, y] > 150 else "0" for x in range(small.width)) for y in range(small.height)]


def reachable(rows, cell, start, goal):
    def open_cell(x, y):
        return 0 <= y < len(rows) and 0 <= x < len(rows[0]) and rows[y][x] == "1"

    first = (int(start[0] // cell), int(start[1] // cell))
    if not open_cell(*first):
        return False
    seen, todo = {first}, [first]
    while todo:
        x, y = todo.pop()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if (nx, ny) not in seen and open_cell(nx, ny):
                seen.add((nx, ny))
                todo.append((nx, ny))
    return (int(goal[0] // cell), int(goal[1] // cell)) in seen


def check_pack(pack, checks):
    """Prints one line per place and returns the number of places that are not as expected."""
    if not checks:
        raise profiles.ProfileError("the scene profile lists no walk.checks")
    failed = 0
    for item in checks:
        got = [reachable(pack[key], pack["cell"], pack["start"], item["at"]) for key in ("walk", "walkOpen")]
        want = [item["closed"], item["open"]]
        ok = got == want
        failed += not ok
        note = "ok" if ok else f"FAIL expected closed={want[0]} open={want[1]}"
        print(f"{item['label']:16s} closed={got[0]!s:5s} open={got[1]!s:5s} {note}")
    print(f"walk check: {len(checks)} places, {failed} failing")
    return failed


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--pack", required=True, type=Path)
    parser.add_argument("--scene", required=True, type=Path)
    args = parser.parse_args()
    try:
        pack = profiles.read_json(args.pack / "scene.json", "pack scene.json")
        checks = profiles.read_json(args.scene, "scene profile")["walk"]["checks"]
        return 1 if check_pack(pack, checks) else 0
    except KeyError as error:
        print(f"error: missing field {error}", file=sys.stderr)
        return 2
    except profiles.ProfileError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
