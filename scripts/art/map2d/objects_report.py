"""What an exported pack holds of the state objects (objects.py): the object x state table, and a contact sheet of every
object picture where it stands. Pillow only.

  py scripts/art/map2d/objects_report.py --scene <scene.json> --pack <pack dir> --out <folder>

Exit code: 0 every object of the content map has every state, 1 not, 2 a profile or source problem.
"""

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageDraw

import profiles
from objects import STATES, content_map, things_of

R = Image.Resampling.LANCZOS


def table(scene, pack):
    """Prints object x state and returns how many states of the content map the pack misses."""
    spec = scene.data["objects"]
    rows = {(o["kind"], o["id"], o["state"]): o for o in pack.get("objects", [])}
    missing = 0
    print(f"objects of {pack.get('mapId')} (all pictures are temporary game art, see docs/ASSET_TODO.md)")
    print(f"{'kind':7s} {'id':22s} {'state':8s} {'file in pack':36s} {'size':>9s}  from")
    for kind, oid, _ in things_of(content_map(spec["map"])):
        use = spec["use"][oid]
        for state in STATES[kind]:
            o = rows.get((kind, oid, state))
            if o is None or o["file"] not in pack["files"]:
                missing += 1
                print(f"{kind:7s} {oid:22s} {state:8s} MISSING")
                continue
            if isinstance(use, dict):
                origin = f"scene piece {use['piece']} (retouched game art)"
            else:
                look = spec["looks"][use]
                parts = look["states"][state]
                ids = dict.fromkeys(":".join(spec["sources"][p["file"]]) for p in parts)
                origin = f"{'+'.join(ids)} x{len(parts)}"
                if state in look.get("derived", {}):
                    origin += f"  [DERIVED: {look['derived'][state]}]"
            print(f"{kind:7s} {oid:22s} {state:8s} {pack['files'][o['file']]:36s} {o['w']:>4d}x{o['h']:<4d}  {origin}")
    print(f"{len(rows)} pictures, {missing} missing")
    return missing


def contact_sheet(pack_dir, pack, out):
    """Every object picture where it stands, in the pack's own composite (ground, pieces, light), two states side by side.
    An object of the hidden area is shown with the area open."""
    import review

    cell, scale, columns = (300, 250), 1.4, 4
    objects = pack["objects"]
    xs, ys = [p[0] for p in pack["hiddenArea"]] or [0], [p[1] for p in pack["hiddenArea"]] or [0]
    groups = {}
    for o in objects:
        groups.setdefault(o["id"], []).append(o)
    slots, at = [], 0
    for states in groups.values():
        if at % columns + len(states) > columns:
            at += columns - at % columns
        for o in states:
            slots.append((at, o))
            at += 1
    hidden = {o["id"] for o in objects if min(xs) <= o["chan"][0] <= max(xs) and min(ys) <= o["chan"][1] <= max(ys)}
    frames = {}

    def frame(index, opened):
        """The composite with every object in its `index`-th state."""
        if (index, opened) not in frames:
            extra = [{"key": s[min(index, len(s) - 1)]["file"], "layer": s[0]["lop"],
                      "x": s[min(index, len(s) - 1)]["chan"][0], "y": s[min(index, len(s) - 1)]["chan"][1],
                      "ax": s[min(index, len(s) - 1)]["ax"], "ay": s[min(index, len(s) - 1)]["ay"]} for s in groups.values()]
            own = {e["key"] for e in extra}
            # creatures are the game's own, not the pack's: left out
            pieces = [p for p in pack["pieces"] if p["key"] not in own and "monster" not in p and not (opened and p.get("hiddenCover"))]
            if opened:
                pieces = [{k: v for k, v in p.items() if k != "onlyOpen"} for p in pieces]
            frames[(index, opened)] = review.compose(pack_dir, dict(pack, pieces=pieces + extra, monsters=[]))
        return frames[(index, opened)]

    wide, tall = int(cell[0] * scale), int(cell[1] * scale)
    sheet = Image.new("RGB", (wide * columns, tall * (at // columns + (1 if at % columns else 0))), (20, 20, 24))
    pen = ImageDraw.Draw(sheet)
    for slot, o in slots:
        states = groups[o["id"]]
        base = frame(states.index(o), o["id"] in hidden)
        cx = min(max(o["chan"][0] - o["ax"] + o["w"] / 2, cell[0] / 2), pack["width"] - cell[0] / 2)
        cy = min(max(o["chan"][1] - o["ay"] + o["h"] / 2, cell[1] / 2), pack["height"] - cell[1] / 2)
        box = (round(cx - cell[0] / 2), round(cy - cell[1] / 2))
        crop = base.crop((box[0], box[1], box[0] + cell[0], box[1] + cell[1])).resize((wide, tall), R)
        x, y = (slot % columns) * wide, (slot // columns) * tall
        sheet.paste(crop, (x, y))
        label = f"{o['id']}  [{o['state']}]" + ("  (hidden area open)" if o["id"] in hidden else "")
        pen.rectangle([x, y, x + wide - 1, y + 17], fill=(0, 0, 0))
        pen.text((x + 5, y + 3), label, fill=(255, 255, 255))
        pen.rectangle([x, y, x + wide - 1, y + tall - 1], outline=(0, 0, 0))
    out.mkdir(parents=True, exist_ok=True)
    sheet.save(out / "contact-sheet.png")
    print(f"contact sheet {sheet.size[0]}x{sheet.size[1]} -> {out / 'contact-sheet.png'}")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--scene", required=True, type=Path)
    parser.add_argument("--pack", required=True, type=Path)
    parser.add_argument("--out", required=True, type=Path)
    args = parser.parse_args()
    try:
        scene = profiles.Scene(args.scene)
        pack = profiles.read_json(args.pack / "scene.json", "pack")
        missing = table(scene, pack)
        contact_sheet(args.pack, pack, args.out)
    except profiles.ProfileError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2
    except KeyError as error:
        print(f"error: a profile is missing field {error}", file=sys.stderr)
        return 2
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
