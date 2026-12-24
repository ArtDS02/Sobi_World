"""Measures the pictures of the layered 2D maps the game shows (the web packs) for placeFoes.ts and mendFoes.ts: the outline of every creature at the size of its rank,
of every thing one uses and of every landmark, as grids of quarter tiles, plus the width of a creature's stance. Pillow only.

  py scripts/maps/foePictures.py [--packs <folder of map_*/web/scene.json>]

Writes scripts/maps/foePictures.json: "masks" = [cells left of the anchor, cells above it, rows of 0/1 packed in hex, width], and the
number of the mask for each creature (species, rank, looking right) and thing (area, id). And scripts/maps/foeScenery.json: the standing
pieces of each area 1.5 tiles tall or more that belong to no thing, no creature, as [mask, left, top, foot, and 1 for a cover of a hidden place]
(quarter tiles; foot 9999 = drawn over everybody).
"""

import argparse
import json
import math
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts/art/map2d"))
import creature  # noqa: E402

T = 40  # game px a tile
CELL = 10  # a quarter of it
SHOWN = 96  # mean alpha of a cell that counts as drawn
THIN = 40  # the same for a creature: a jellyfish's bell is thin, yet it is its body
TALL = 60  # game px from which a piece of scenery can hide a creature
PACKS = ROOT / "art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261220-09"
SIZE = {"normal": 2.6, "elite": 3.4, "mutant": 4.3, "subboss": 5.5, "boss": 9, "special": 9}
STATES = {"closed", "locked", "off", "default"}

masks, numbers = [], {}
scenes, scene_numbers = [], {}


def mask(img, ax, ay, shown=SHOWN, masks=masks, numbers=numbers):
    """The number of the picture's outline, its anchor on a corner of the grid."""
    left, up = math.ceil(ax / CELL), math.ceil(ay / CELL)
    w, h = left + math.ceil((img.width - ax) / CELL), up + math.ceil((img.height - ay) / CELL)
    board = Image.new("L", (w * CELL, h * CELL), 0)
    board.paste(img.getchannel("A"), (round(left * CELL - ax), round(up * CELL - ay)))
    small = board.resize((w, h), Image.Resampling.BOX).point(lambda v: 255 if v >= shown else 0)
    box = small.getbbox()
    if not box:
        return None
    small = small.crop(box)
    px = small.tobytes()
    rows = [px[y * small.width:(y + 1) * small.width] for y in range(small.height)]
    data = [left - box[0], up - box[1], small.width, ".".join(f"{int(''.join('1' if v else '0' for v in r), 2):x}" for r in rows)]
    key = json.dumps(data)
    if key not in numbers:
        numbers[key] = len(masks)
        masks.append(data)
    return numbers[key]


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--packs", default=PACKS, type=Path)
    args = parser.parse_args()
    maps = {m["id"]: m for m in json.loads((ROOT / "content/adventure/maps.json").read_text(encoding="utf-8"))["maps"]}
    leaders = {(p["enemies"][0].removeprefix("enemy_"), g["kind"]) for m in maps.values() for g in m["groups"] for p in g["pool"]}
    seen, things, scenery = {}, {}, {}
    for path in sorted(args.packs.glob("map_*/web/scene.json")):
        pack = json.loads(path.read_text(encoding="utf-8"))
        m = maps[pack["mapId"]]
        open_picture = lambda name: Image.open(path.parent / Path(pack["files"][name]).name).convert("RGBA")  # noqa: E731, B023
        pieces = {p["key"]: p for p in pack["pieces"]}
        kinds = {g["id"]: g for g in m["groups"]}
        for one in pack["monsters"]:
            key = (one["species"], kinds[one["id"]]["kind"])
            if key in seen:
                continue
            p = pieces[one["key"]]
            img, ax = open_picture(p.get("pic") or p["key"]), p["ax"]
            looks = creature.facing_of(one["species"])
            if (looks == "left") != one["flipped"]:  # as drawn it looks left
                img, ax = ImageOps.mirror(img), img.width - ax
            seen[key] = (img, ax, p["ay"], looks == "left")
        at = things.setdefault(m["id"], {})
        for o in pack["objects"]:
            if o["state"] in STATES and o["id"] not in at:
                img = open_picture(o["file"])
                at[o["id"]] = {"kind": o["kind"], "at": [round(o["chan"][0] / CELL), round(o["chan"][1] / CELL)], "mask": mask(img, o["ax"], o["ay"])}
        own = any(t["kind"] == "prop" for t in at.values())  # an area whose landmark is a thing already has it
        for i, p in enumerate(q for q in pack["pieces"] if q.get("group") == "landmark" and q["layer"] == 2 and not own):
            img = open_picture(p.get("pic") or p["key"])
            # the anchor falls between grid corners: the rest of it goes into the picture's own anchor
            x, y = round(p["x"] / CELL), round(p["y"] / CELL)
            at[f"landmark{i or ''}"] = {"kind": "landmark", "at": [x, y], "mask": mask(img, p["ax"] - p["x"] + x * CELL, p["ay"] - p["y"] + y * CELL)}
        used = {o["file"] for o in pack["objects"]}
        stand = scenery.setdefault(m["id"], [])
        for p in pack["pieces"]:
            if p["layer"] not in (2, 3, 4) or p["h"] < TALL or p.get("monster") or p.get("onlyOpen") or p["key"] in used or (p.get("group") == "landmark" and p["layer"] == 2):
                continue
            img = open_picture(p.get("pic") or p["key"])
            if img.size != (p["w"], p["h"]):
                img = img.resize((round(p["w"]), round(p["h"])), Image.Resampling.LANCZOS)
            # by its top left corner on the grid, so a picture placed often is one outline
            x, y = round((p["x"] - p["ax"]) / CELL), round((p["y"] - p["ay"]) / CELL)
            n = mask(img, 0, 0, SHOWN, scenes, scene_numbers)
            if n is not None:
                stand.append([n, x, y, 9999 if p["layer"] > 2 else round(p["y"] / CELL)] + [1] * bool(p.get("hiddenCover")))
    creatures = {}
    for species, kind in sorted(leaders):
        same = seen.get((species, kind))
        if not same:
            other = next(((k, v) for (s, k), v in sorted(seen.items(), key=lambda e: SIZE[e[0][1]]) if s == species), None)
            if not other:
                print(f"no picture of {species} ({kind})")
                continue
            (was, (img, ax, ay, mirrored)), k = other, SIZE[kind] / SIZE[other[0]]
            same = (img.resize((round(img.width * k), round(img.height * k)), Image.Resampling.LANCZOS), ax * k, ay * k, mirrored)
        img, ax, ay, mirrored = same
        left, right, _, _ = creature.stance(img, species, mirrored)
        flies = species in creature.spec().get("flying", {})
        creatures.setdefault(species, {})[kind] = [mask(img, ax, ay, THIN), round((left - ax) / T, 2), round((right - ax) / T, 2), int(flies)]
    lines = ["{", '"masks": [', ",\n".join(json.dumps(m) for m in masks), "],", '"creatures": {',
             ",\n".join(f"{json.dumps(k)}: {json.dumps(v)}" for k, v in creatures.items()), "},", '"things": {',
             ",\n".join(f"{json.dumps(k)}: {json.dumps(v)}" for k, v in things.items()), "}", "}"]
    (ROOT / "scripts/maps/foePictures.json").write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    lines = ["{", '"masks": [', ",\n".join(json.dumps(m) for m in scenes), "],", '"areas": {',
             ",\n".join(f"{json.dumps(k)}: {json.dumps(v, separators=(',', ':'))}" for k, v in scenery.items()), "}", "}"]
    (ROOT / "scripts/maps/foeScenery.json").write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print(f"{len(scenes)} outlines of {sum(map(len, scenery.values()))} pieces of scenery")
    print(f"{len(masks)} outlines, {sum(map(len, creatures.values()))} creatures, {sum(map(len, things.values()))} things")


if __name__ == "__main__":
    main()
