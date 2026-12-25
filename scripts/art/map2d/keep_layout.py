"""Keeps the scattered growth of a map as the owner approved it: writes layouts/<map>.json from a scene profile, and
follow_mock.py lays those pieces down again instead of scattering new ones (only what stands in the way is left out).

A row: foot x, y, size w, h, anchor x, y (source px), layer, mirrored, clump.

  python scripts/art/map2d/keep_layout.py <folder with scene profiles> <maps.json those profiles were made for> map ...
"""

import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
T = 80  # source px of one tile
OPEN = ".,=^sc"


def main(folder, old_maps, names):
    old, new = ({m["id"]: m for m in json.loads(Path(p).read_text(encoding="utf-8"))["maps"]} for p in (old_maps, ROOT / "content/adventure/maps.json"))
    for name in names:
        pieces = [e for e in json.loads((Path(folder) / f"{name}.json").read_text(encoding="utf-8"))["pieces"] if e.get("them")]
        opened = {(x, y) for y, row in enumerate(new[name]["terrain"]) for x, c in enumerate(row) if c in OPEN and old[name]["terrain"][y][x] not in OPEN}

        def in_way(e):  # its foot stands on ground that has been opened since
            x, y, half = e["chan"][0] / T, e["chan"][1] / T, e["co_px"][0] / T * 0.35
            return any((int(x + dx), int(y - dy)) in opened for dx in (-half, 0, half) for dy in (0.05, 0.6))

        gone = {e["nhom"] for e in pieces if in_way(e)}
        kept = [e for e in pieces if e["nhom"] not in gone]
        out = HERE / "layouts" / f"{name}.json"
        out.parent.mkdir(exist_ok=True)
        table = {}
        for e in kept:
            table.setdefault(e["file"], []).append([*e["chan"], *e["co_px"], *e["neo_px"], e["lop"], int(e["lat"]), e["nhom"]])
        rows = ",\n".join(f"{json.dumps(f)}:{json.dumps(v, separators=(',', ':'))}" for f, v in sorted(table.items()))
        out.write_text("{\n" + rows + "\n}\n", encoding="utf-8", newline="\n")
        print(f"{name}: {len(kept)} kept, {len(pieces) - len(kept)} on ground opened since")


if __name__ == "__main__":
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
