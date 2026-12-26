"""The ground the party can walk on, cut to the painting of every layered map (content/adventure/walk.json, cells of 10 px).

The tiles of maps.json say what is a way and what is a wall, but they are 40 px wide: a rock drawn in the corner of a tile blocked
all of it, and half a bridge was shut. This reads the shipped packs and cuts the same ground to what is drawn: the tiles that are
ways, grown to where the painted ground really ends, less the foot (never the crown) of every tree, rock, wall and rail that stands
there. What the tiles keep apart (a sealed area, a guarded mouth) stays apart: where the painted ground runs past the ends of a
guard's tiles or of a gate, the cells between ("seams") belong to that guard or gate and open with it. Needs numpy, scipy, pillow.

  py scripts/maps/walkGrid.py            every map, writes content/adventure/walk.json
  py scripts/maps/walkGrid.py map_x ...  only these, the others are kept
Run it after maps.json (tiles, gates, guards, things) or a pack changed; look at the outcome with scripts/maps/walkAudit.py.
"""

import heapq
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy import ndimage as nd

import walkPack as wp

CELL = wp.CELL
GROW = 40  # cells: how far past its tiles a way may follow the painted ground
OUT = Path("content/adventure/walk.json")
CROSS = nd.generate_binary_structure(2, 1)
BODY = np.ones((2, 3), bool)  # the feet box (28 x 14 px) in cells


def grow(way, room, labels):
    """`way` spread into `room`; the cells that would join two parts `labels` keeps apart come back as the seam between them."""
    owner = np.where(way, labels, 0)
    seam = np.zeros(way.shape, bool)
    for _ in range(GROW):
        big = nd.grey_dilation(owner, footprint=CROSS)
        low = nd.grey_erosion(np.where(owner > 0, owner, 1 << 20), footprint=CROSS)
        near = (owner == 0) & room & (big > 0) & ~seam
        seam |= near & (low != big)
        owner = np.where(near & (low == big), big, owner)
        for dy, dx in ((0, 1), (1, 0)):  # two parts that came to touch in this very step
            a, b = owner[: way.shape[0] - dy, : way.shape[1] - dx], owner[dy:, dx:]
            clash = (a > 0) & (b > 0) & (a != b)
            late = clash & ~way[dy:, dx:]
            b[late] = 0
            seam[dy:, dx:] |= late
            early = clash & ~late & ~way[: way.shape[0] - dy, : way.shape[1] - dx]
            a[early] = 0
            seam[: way.shape[0] - dy, : way.shape[1] - dx] |= early
    return owner > 0, seam


def fit(walk):
    """Only the cells the party's body fits on."""
    return nd.binary_opening(np.pad(walk, 2, mode="edge"), BODY)[2:-2, 2:-2]


def spots(area):
    """What the party must be able to get to: (id, x, y, cells it may stay away from it)."""
    out = [(g["id"], g["x"], g["y"], 0) for g in area["groups"]] + [(e["id"], e["x"], e["y"], 0) for e in area["exits"]]
    out += [(o["id"], o["x"], o["y"], 4) for key in ("chests", "nodes", "puzzles", "springs", "npcs", "lore") for o in area[key]]
    out += [(f"cover {c['id']}", c["x"] + c["w"] // 2, c["y"] + c["h"] // 2, 8) for c in area["covers"]]
    return out


def lost(area, walk):
    """The spots no longer joined to the way in for a body as big as the feet box, and the ground that body can get over."""
    k = area["tile"] // CELL
    lab, _ = nd.label(nd.binary_erosion(np.pad(walk, 2, mode="edge"), BODY)[2:-2, 2:-2])
    x, y = area["spawn"]["x"], area["spawn"]["y"]
    near = set(np.unique(lab[max(0, y * k - 4) : (y + 1) * k + 4, max(0, x * k - 4) : (x + 1) * k + 4])) - {0}
    home = nd.binary_dilation(np.pad(np.isin(lab, list(near)), 2), BODY)[2:-2, 2:-2] & walk
    return [s for s in spots(area) if not home[max(0, s[2] * k - s[3]) : (s[2] + 1) * k + s[3], max(0, s[1] * k - s[3]) : (s[1] + 1) * k + s[3]].any()], home


def carve(walk, way, home, x, y):
    """Opens the cheapest lane (a body wide) over the tiles that are ways, from `home` to the middle of tile (x, y)."""
    goal = (y * 4 + 2, x * 4 + 2)
    best, back, todo = {goal: 0}, {}, [(0, goal)]
    while todo:
        cost, at = heapq.heappop(todo)
        if cost > best[at]:
            continue
        if home[at]:
            lane = np.zeros(walk.shape, bool)
            while at in back:
                lane[at] = True
                at = back[at]
            return walk | (nd.binary_dilation(lane, np.ones((7, 7))) & way)
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            to = (at[0] + dy, at[1] + dx)
            if 0 <= to[0] < walk.shape[0] and 0 <= to[1] < walk.shape[1] and way[to]:
                then = cost + (1 if walk[to] else 25)
                if then < best.get(to, 1 << 30):
                    best[to], back[to] = then, at
                    heapq.heappush(todo, (then, to))
    return walk


def landings(area, areas):
    """Where a party can appear: the tiles it starts on, comes in by and steps out of the portal on."""
    out = [(p["x"], p["y"]) for p in (area["spawn"], *area.get("spawns", []))]
    return out + [(e["arriveX"], e["arriveY"]) for o in areas.values() for e in o["exits"] if e["to"] == area["id"] and "arriveX" in e]


def holders(area):
    """Who holds which tiles: gates and the creatures on guard."""
    out = [(g["id"], [(x, y) for y in range(g["y"], g["y"] + g["h"]) for x in range(g["x"], g["x"] + g["w"])]) for g in area["gates"]]
    return out + [(g["id"], [tuple(c) for c in g["guard"]["cells"]]) for g in area["groups"] if g.get("guard")]


def share_seams(area, seam, shape):
    """Each stretch of the seam goes to the holder it runs on from; {id: cells}, and what belongs to nobody (a plain invisible wall)."""
    k = area["tile"] // CELL
    lab, n = nd.label(seam, np.ones((3, 3)))
    out, orphan = {}, np.zeros(shape, bool)
    gap = {}
    for name, tiles in holders(area):
        mask = np.ones(shape, bool)
        for x, y in tiles:
            mask[y * k : (y + 1) * k, x * k : (x + 1) * k] = False
        gap[name] = nd.distance_transform_edt(mask)
    for i in range(1, n + 1):
        part = lab == i
        near = min(((float(d[part].min()), name) for name, d in gap.items()), default=(99, ""))
        if near[0] <= 3:
            out[near[1]] = out.get(near[1], np.zeros(shape, bool)) | part
        else:
            orphan |= part
    return out, orphan


def build(area, areas):
    pack = wp.Pack(area["id"])
    k = area["tile"] // CELL
    up = lambda grid: np.repeat(np.repeat(grid, k, 0), k, 1)
    tiles = np.array([[c in wp.WALK for c in row] for row in area["terrain"]])
    every = up(tiles)
    parts = nd.label(tiles)[0]  # pockets nobody can get into are no ways of their own
    tiles &= parts == parts[area["spawn"]["y"], area["spawn"]["x"]]
    held, gates = tiles.copy(), np.zeros(tiles.shape, bool)
    for _, cells in holders(area):
        for x, y in cells:
            held[y, x] = False
    for g in area["gates"]:
        gates[g["y"] : g["y"] + g["h"], g["x"] : g["x"] + g["w"]] = True
    way, hold, gate = up(tiles), up(tiles & ~held), up(gates)
    decks = pack.decks()
    ground = pack.ground_like(area, every) | decks | gate
    covered, feet = pack.covered(), pack.feet() & ~gate
    # the painted ground beside a way is a way; a rim of water, cloud or cliff inside a tile is not
    base = way & (ground | nd.binary_erosion(way, iterations=k)) | decks
    room = ground & ~covered & ~feet & ~hold
    # a corner two tiles touch by is as shut as the wall beside it
    labels = up(nd.label(held)[0])
    grown, seam = grow(base & ~hold & ~feet, room | (base & ~hold & ~feet), labels)
    seams, orphan = share_seams(area, seam, way.shape)
    walk = grown | (base & hold & ~feet)
    for cells in seams.values():
        walk |= cells
    walk = fit(walk)
    for _ in range(12):
        away, home = lost(area, walk)
        if not away:
            break
        opened = carve(walk, way | walk, home, away[0][1], away[0][2])
        if (opened == walk).all():
            break
        walk = opened
    for x, y in landings(area, areas):  # room for the feet in the middle of the tile
        walk[y * k + 1 : y * k + 3, x * k : (x + 1) * k] = True
    walk = lost(area, walk)[1]  # pockets nobody can get into are walls
    shut = hold | np.any([*seams.values(), np.zeros(way.shape, bool)], 0)
    for _ in range(2):  # open ground left over that lies in one part only joins it
        lab, _ = nd.label(walk & ~shut)
        rest, n = nd.label(fit((room | orphan) & ~walk & ~shut))
        for i in range(1, n + 1):
            rim = nd.binary_dilation(rest == i, CROSS)
            if not (rim & shut).any() and len(set(np.unique(lab[rim])) - {0}) == 1:
                walk |= rest == i
    orphan &= ~walk
    return pack, dict(way=way, ground=ground, covered=covered, feet=feet, decks=decks, walk=walk, orphan=orphan, seams={n: c & walk for n, c in seams.items()})


DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz"


def encode(walk):
    """One word per row: the lengths of its runs in base 36, two letters each, the first run blocked; '' = the row above again."""
    out, last = [], None
    for row in walk:
        cuts = [0, *(np.flatnonzero(row[1:] != row[:-1]) + 1).tolist(), len(row)]
        runs = ([0] if row[0] else []) + [b - a for a, b in zip(cuts, cuts[1:])]
        word = "".join(DIGITS[n // 36] + DIGITS[n % 36] for n in runs)
        out.append("" if word == last else word)
        last = word
    return out


def main():
    areas = wp.areas()
    names = sys.argv[1:] or list(areas)
    old = json.loads(OUT.read_text(encoding="utf-8"))["maps"] if OUT.is_file() else {}
    for name in names:
        _, got = build(areas[name], areas)
        seams = {n: [[int(x), int(y)] for y, x in np.argwhere(c)] for n, c in got["seams"].items() if c.any()}
        old[name] = {"rows": encode(got["walk"]), "seams": seams}
        print(name, "tiles", int(got["way"].sum()), "walk", int(got["walk"].sum()), "lost", [s[0] for s in lost(areas[name], got["walk"])[0]], "invisible", [(int(x) * CELL, int(y) * CELL) for y, x in np.argwhere(got["orphan"])][:: 4], flush=True)
    OUT.write_text(json.dumps({"cell": CELL, "maps": {n: old[n] for n in areas if n in old}}) + "\n", encoding="utf-8", newline="\n")
    subprocess.run("npx tsx scripts/content/fmt.ts adventure/walk.json", shell=True, check=True)  # the stable layout of content files


if __name__ == "__main__":
    main()
