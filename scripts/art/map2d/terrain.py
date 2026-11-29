"""Makes the 40 px terrain of one maps.json area from the walk block of a scene (areas traced on the painting, water,
bridge decks, minus the footing of standing pieces) and shows what would change. Pillow only.

  py scripts/art/map2d/terrain.py --scene <scene.json> --map <map id> --out <path stem> [--pack <dir>] [--write | --check]

Writes <stem>.png (changes and objects over the painting) and <stem>.txt (the same report that is printed); with
--pack also <stem>-luoi.png (the same over the full composite) and <stem>-cat-<name>.png (walk.review_crops at 2x).
The rules of the grid itself are in terrain_grid.py.
maps.json is only touched with --write, and then only the terrain rows of that area (cols / rows never change).
Objects are never moved: the report proposes a tile for each one that would stand on blocked ground.
Exit code: 0 done · 1 with --check: maps.json differs from the result · 2 a profile or source problem.
"""

import argparse
import re
import sys
from pathlib import Path

import profiles
import terrain_grid
import terrain_report as report

ROOT = profiles.ROOT
CONTENT = ROOT / "content" / "adventure"
RULES = ROOT / "src" / "areas" / "adventure" / "logic" / "maps.ts"


def walk_tiles():
    """The walkable terrain characters, read from the game's rules so there is one list only."""
    found = re.search(r"WALK_TILES = new Set\(\[([^\]]*)\]\)", RULES.read_text(encoding="utf-8"))
    if not found:
        raise profiles.ProfileError(f"WALK_TILES not found in {RULES}")
    return set(re.findall(r"'(.)'", found.group(1)))


def write_terrain(path, area_id, rows):
    """Replaces the terrain strings of one area in place, keeping the rest of the file byte for byte."""
    text = path.read_bytes().decode("utf-8")
    start = text.find(f'"id": "{area_id}"')
    block = re.compile(r'"terrain"\s*:\s*\[(.*?)\]', re.S).search(text, start) if start >= 0 else None
    if not block:
        raise profiles.ProfileError(f"no terrain of {area_id} in {path}")
    body = block.group(1)
    if len(re.findall(r'"[^"]*"', body)) != len(rows):
        raise profiles.ProfileError(f"{path}: the terrain of {area_id} does not have {len(rows)} rows")
    fresh = iter(rows)
    body = re.sub(r'"[^"]*"', lambda _: f'"{next(fresh)}"', body)
    path.write_bytes((text[:block.start(1)] + body + text[block.end(1):]).encode("utf-8"))


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--scene", required=True, type=Path)
    parser.add_argument("--map", required=True)
    parser.add_argument("--out", required=True, type=Path, help="path stem of the .png and .txt reports")
    parser.add_argument("--pack", type=Path, help="exported pack: also draw the grid over the full composite and its crops")
    parser.add_argument("--maps", type=Path, default=CONTENT / "maps.json", help="maps.json to read (and to --write)")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--write", action="store_true", help="write the terrain rows into maps.json")
    mode.add_argument("--check", action="store_true", help="exit 1 when maps.json differs from the result")
    args = parser.parse_args()
    try:
        scene = profiles.Scene(args.scene)
        areas = profiles.read_json(args.maps, "maps.json")["maps"]
        area = next((a for a in areas if a["id"] == args.map), None)
        if area is None:
            raise profiles.ProfileError(f"no area {args.map} in {args.maps}")
        props = {p["id"]: p for p in profiles.read_json(CONTENT / "props.json", "props.json")["props"]}
        walkable = walk_tiles()
        grid = terrain_grid.generate(scene, area, props, walkable)
        rows = grid.rows
        lines, pictures = report.build(scene, area, areas, props, walkable, grid, args.pack)
        differ = sum(a != b for old, new in zip(area["terrain"], rows) for a, b in zip(old, new))
        if args.check:
            lines.append(f"check: maps.json differs from the generated terrain in {differ} tiles -> exit {1 if differ else 0}"
                         if differ else "check: maps.json equals the generated terrain -> exit 0")
        if args.write:
            write_terrain(args.maps, args.map, rows)
            lines.append(f"write: {differ} tiles of {args.map} changed in {args.maps}")
        args.out.parent.mkdir(parents=True, exist_ok=True)
        for suffix, picture in pictures.items():
            picture.save(f"{args.out}{suffix}.png")
        text = "\n".join(lines) + "\n"
        Path(f"{args.out}.txt").write_bytes(text.encode("utf-8"))
        print(text, end="")
        return 1 if args.check and differ else 0
    except profiles.ProfileError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2
    except KeyError as error:
        print(f"error: a profile or maps.json is missing field {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
