"""Compares the ground the party can walk on (content/adventure/walk.json) with what the maps paint, map by map, and draws it.

  py scripts/maps/walkAudit.py <out folder> [map ...]
Writes <map>.jpg (green: the feet can be there, red: blocked where the painting looks open, blue: walkable but painted solid,
cyan: the cells a guard or a gate holds past its tiles, yellow: walkable but too narrow for the body, white line: the edge of the ground, magenta: creatures) and audit.json.
Numbers are cells of 10 px in patches of at least 12 cells (a third of a tile is the finest one feels)."""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

import walkGrid as wg
import walkPack as wp

LEAST = 12


def patches(mask, least=LEAST):
    lab, n = nd.label(mask)
    if not n:
        return mask, []
    size = nd.sum(mask, lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i, s in enumerate(size) if s >= least])
    spots = [(int(s), *[int(v) for v in c]) for i, (s, c) in enumerate(zip(size, nd.center_of_mass(mask, lab, range(1, n + 1)))) if s >= least]
    return keep, sorted(spots, reverse=True)


def audit(area, walk):
    pack, g = wg.build(area, wp.areas())
    stand = wg.fit(walk)
    near = nd.binary_dilation(stand, iterations=8)
    empty, spots = patches(nd.binary_opening(g["ground"] & ~g["covered"] & ~g["feet"] & ~walk, np.ones((3, 3))) & near | (g["orphan"] & ~walk), 6)
    solid, solids = patches(walk & ~g["ground"])
    narrow, _ = patches(walk & ~stand)
    broken = nd.binary_opening(g["decks"] & ~g["feet"] & ~walk, np.ones((3, 3)))
    numbers = dict(empty=int(empty.sum()), solid=int(solid.sum()), narrow=int(narrow.sum()), bridge=int(broken.sum()), wall=int(g["orphan"].sum()))
    return pack, dict(empty=empty, solid=solid, narrow=narrow, stand=stand), dict(**numbers, lost=[s[0] for s in wg.lost(area, walk)[0]], spots=spots[:12], solids=solids[:12])


def board(area, pack, walk, m, picture, seams=()):
    t = 5  # px of a cell on the board
    img = picture.resize((pack.shape[1] * t, pack.shape[0] * t)).convert("RGB")
    a = np.asarray(img, dtype=float).copy()
    big = lambda g: np.repeat(np.repeat(g, t, 0), t, 1)
    for mask, colour, k in ((m["stand"], (40, 230, 70), 0.2), (~walk, (30, 0, 10), 0.35), (m["narrow"], (255, 235, 0), 0.4), (m["empty"], (255, 0, 0), 0.6), (m["solid"], (40, 90, 255), 0.6)):
        sel = big(mask)
        a[sel] = a[sel] * (1 - k) + np.array(colour) * k
    held = np.zeros(walk.shape, bool)
    for cells in dict(seams).values():
        for x, y in cells:
            held[y, x] = True
    a[big(held)] = (0, 220, 255)
    line = big(walk)
    edge = line ^ nd.binary_erosion(line)
    a[edge] = (255, 255, 255)
    out = Image.fromarray(a.astype(np.uint8))
    pen = ImageDraw.Draw(out)
    for gr in area["groups"]:
        x, y = (v * 20 + 10 for v in (gr["x"], gr["y"]))
        pen.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(255, 0, 255))
    return out


def decode(rows, cols):
    out, last = [], None
    for word in rows:
        if word == "" and last is not None:
            out.append(last)
            continue
        line, on = [], False
        for i in range(0, len(word), 2):
            line += [on] * int(word[i : i + 2], 36)
            on = not on
        last = line
        out.append(line)
    return np.array(out, bool)


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    areas = wp.areas()
    grids = json.loads(wg.OUT.read_text(encoding="utf-8"))["maps"]
    got = {}
    for name in sys.argv[2:] or areas:
        area = areas[name]
        walk = decode(grids[name]["rows"], area["cols"] * area["tile"] // wp.CELL)
        pack, masks, numbers = audit(area, walk)
        shot = out / f"{name}.png"  # a composed picture made before, if any; else the bare ground
        board(area, pack, walk, masks, Image.open(shot) if shot.is_file() else pack.picture("nen"), grids[name]["seams"]).save(out / f"{name}.jpg", quality=88)
        got[name] = numbers
        print(name, {k: v for k, v in numbers.items() if not k.startswith("s") or k == "solid"}, numbers["spots"][:4], flush=True)
    (out / "audit.json").write_text(json.dumps(got, indent=1), encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
