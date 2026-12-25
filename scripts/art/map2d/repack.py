"""Exports a dressed scene (enrich.py) and puts the new ground, water and pieces into its live web pack. The walk grids,
creatures, state objects and light layers of the live pack stay as they are: only what stands around them is new.

  py scripts/art/map2d/repack.py --packs <folder of the packs> --work <temporary folder> [--apply] <map> [<map> ...]

A map rebuilt from its mock (follow_mock.py) goes in with --apply --whole: objects, creatures and light change too.
Without --apply it stops after the export and writes <work>/<map>.jpg, the assembled map, for review.
"""

import argparse
import contextlib
import io
import json
import sys
import time
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

import creature
import export
import light
import objects
import profiles
import review
import terrain_grid

MASKED = ("map_mountain", "map_storm", "map_sleepless", "map_turtle")  # lava, cloud, indigo: traced, not told by colour
colour_mask = light.water_mask


def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def deep_scene(packs, work):
    """The Deep Forest has its own scene (scenes/forest_deep.json): its layout as approved, the sources the live pack was
    built from (the copy kept beside that pack), the creatures of maps.json."""
    scene = load(Path(__file__).resolve().parent / "scenes/forest_deep.json")
    scene["sources"] = load(packs / "map_forest_deep/forest_deep.json")["sources"]
    scene["monsters"] = creature.listed(objects.content_map("map_forest_deep"), scene["monsters"])
    ids = {g["id"]: g for g in objects.content_map("map_forest_deep")["groups"]}
    scene["walk"]["checks"] = [c for c in scene["walk"].get("checks", []) if c["label"] not in ids]
    big = {g["id"] for g in ids.values() if g.get("kind") in ("boss", "subboss", "elite")}  # every group is stained here
    scene["corruption"]["stains"] = [[m["feet"][0], m["feet"][1] - 8, *((230, 64) if m["id"] in big else (130, 36))] for m in scene["monsters"]]
    work.mkdir(parents=True, exist_ok=True)
    path = work / "forest_deep.scene.json"
    path.write_text(json.dumps(scene), encoding="utf-8")
    return path


def build(name, packs, work):
    scene_path = Path(__file__).resolve().parent / "scenes" / f"{name}.json"
    objects.MAPS = "content/adventure/maps.json"
    if name == "map_forest_deep":
        scene_path = deep_scene(packs, work)
    scene = profiles.Scene(scene_path)
    light.water_mask = colour_mask
    if name.startswith(MASKED):
        mask = terrain_grid.polygon_mask(tuple(v // 2 for v in scene.size), scene.data["walk"]["water"])
        cool = name.startswith(("map_turtle", "map_sleepless"))  # the traced shapes also hold red soil and grass there

        def traced(ground, _):
            full = mask.resize(ground.size, Image.Resampling.BILINEAR)
            if cool:
                red, green, blue = ground.filter(ImageFilter.GaussianBlur(5)).split()
                if name.startswith("map_sleepless"):  # indigo water: the dark grass beside it is greener than blue
                    full = ImageChops.multiply(full, ImageChops.subtract(blue, green, 1, -6).point(lambda v: 255 if v > 0 else 0))
                full = ImageChops.multiply(full, ImageChops.subtract(blue, red, 1, 5).point(lambda v: 255 if v > 0 else 0))
            return full.filter(ImageFilter.GaussianBlur(3))

        light.water_mask = traced
    out = work / name
    with contextlib.redirect_stdout(io.StringIO()):
        pack = export.export(scene, out)
    (out / "pack.json").write_text(json.dumps(pack), encoding="utf-8")
    return out, pack


def frame(out, pack):
    keys = {p["key"] for p in pack["pieces"]}
    extra, seen = [], set()
    for o in pack.get("objects", []):
        if o["id"] in seen or o["file"] in keys:
            continue
        seen.add(o["id"])
        extra.append({"key": o["file"], "layer": o["lop"], "x": o["chan"][0], "y": o["chan"][1], "ax": o["ax"], "ay": o["ay"]})
    return review.compose(out, {**pack, "pieces": pack["pieces"] + extra})


def renewed(old, new):
    """The live scene `old` with everything drawn taken from the fresh export `new`: a map rebuilt from its mock, whose
    objects and creatures changed too. The walk grids stay."""
    return {**new, "walk": old["walk"], "walkOpen": old["walkOpen"], "files": {k: Path(v).stem + ".webp" for k, v in new["files"].items()}}


def released(name, pack):
    """The scene of the released game: without the exits that lead to maps still under review (reviewScope.json)."""
    hidden = set(load(profiles.ROOT / "src/areas/adventure/logic/config/reviewScope.json")["maps"])
    if name in hidden:
        return pack
    gone = {e["id"] for e in objects.content_map(name)["exits"] if e["to"] in hidden}
    kept = [o for o in pack["objects"] if not (o["kind"] == "exit" and o["id"] in gone)]
    lost = {o["file"] for o in pack["objects"]} - {o["file"] for o in kept} - {p.get("pic", p["key"]) for p in pack["pieces"]} - {p["key"] for p in pack["pieces"]}
    return {**pack, "objects": kept, "files": {k: v for k, v in pack["files"].items() if k not in lost}}


def swap_in(path, write):
    """`write(temp)` makes the new file beside `path`, then it takes its place. Windows refuses while another program (Git) reads the old
    one, so it is tried again: a pack must never stay half copied."""
    fresh = path.with_name(f"~{path.name}")
    write(fresh)
    for wait in (0.1, 0.3, 1, 2, 4, 8, 16, None):
        try:
            fresh.replace(path)
            return
        except OSError:
            if wait is None:
                raise
            time.sleep(wait)


def picture_in(img, path, **how):
    swap_in(path, lambda p: img.save(p, "WEBP", **how))


def text_in(text, path):
    swap_in(path, lambda p: p.write_text(text, encoding="utf-8", newline="\n"))


def sync_chests(name, web):
    """The review page keeps its own copy of the map: its chests follow maps.json."""
    chests = objects.content_map(name)["chests"]
    for n in ("map.json", "map-review.json"):
        if (web / n).exists():
            text_in(json.dumps({**load(web / n), "chests": chests}, ensure_ascii=False, separators=(",", ":")), web / n)


def merged(old, new):
    """The live scene `old` with the pieces of the fresh export `new`."""
    old_keys = {p["key"] for p in old["pieces"] if not p.get("monster")}
    creatures = [p for p in old["pieces"] if p.get("monster")]
    pieces = [p for p in new["pieces"] if not p.get("monster")]
    fresh = {(o["kind"], o["id"], o["state"]): o["file"] for o in new["objects"]}
    placed = []
    for o in old["objects"]:
        if o["file"] in old_keys:  # an object that is a piece of the scene: the export numbered it again
            o = {**o, "file": fresh[o["kind"], o["id"], o["state"]]}
        placed.append(o)
    files = {k: v for k, v in old["files"].items() if k not in old_keys and not k.startswith(("ground11", "k0", "k1", "k2", "k3"))}
    files.update({p.get("pic", p["key"]): f"{p.get('pic', p['key'])}.webp" for p in pieces})
    pack = {**old, "pieces": pieces + creatures, "objects": placed, "files": files}
    if new.get("water"):
        pack["water"] = new["water"]
        files[new["water"]["file"]] = f"{new['water']['file']}.webp"
    elif old.get("water"):
        files.pop(pack.pop("water")["file"], None)
    return pack


def apply(name, packs, out, new, whole=False):
    web = packs / name / "web"
    names = [n for n in ("scene.json", "scene-review.json") if (web / n).exists()]
    packs_out = {n: (renewed if whole else merged)(load(web / n), new) for n in names}
    if whole and len(packs_out) == 2:
        packs_out["scene.json"] = released(name, packs_out["scene.json"])
    before = {v for n in names for v in load(web / n)["files"].values()}
    made = {p.get("pic", p["key"]) for p in new["pieces"] if not p.get("monster")}
    sources = {key: out / "vat" / f"{key}.png" for key in made}
    if whole:
        sources = {Path(v).stem: out / v for k, v in new["files"].items() if k not in ("nen", (new.get("water") or {}).get("file"))}  # those two are saved below, once
        sync_chests(name, web)
    for key in sorted(sources):
        picture_in(Image.open(sources[key]), web / f"{key}.webp", quality=88, method=4)
    picture_in(Image.open(out / "nen.png"), web / "nen.webp", quality=90)
    if new.get("water"):
        key = new["water"]["file"]
        picture_in(Image.open(out / f"{key}.png"), web / f"{key}.webp", quality=90)
    for n, pack in packs_out.items():
        text_in(json.dumps(pack, separators=(",", ":")), web / n)
    after = {v for pack in packs_out.values() for v in pack["files"].values()}
    for lost in sorted(before - after):  # pictures no scene of this pack names any more
        (web / lost).unlink(missing_ok=True)
    picture = frame(out, new)
    picture.thumbnail((1280, 720))
    picture_in(picture, web / "overview.webp", quality=90)
    picture_in(picture.convert("L"), web / "gray.webp", quality=90)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--packs", required=True, type=Path)
    parser.add_argument("--work", required=True, type=Path)
    parser.add_argument("--apply", action="store_true", help="publish into the web pack")
    parser.add_argument("--whole", action="store_true", help="with --apply: objects, creatures and light too, not only ground and pieces")
    parser.add_argument("--built", action="store_true", help="take the export already in --work")
    parser.add_argument("maps", nargs="+")
    args = parser.parse_args()
    for name in args.maps:
        out, pack = (args.work / name, load(args.work / name / "pack.json")) if args.built else build(name, args.packs, args.work)
        frame(out, pack).convert("RGB").save(args.work / f"{name}.jpg", quality=85)
        if args.apply:
            apply(name, args.packs, out, pack, args.whole)
        shared = {p["pic"] for p in pack["pieces"] if p.get("pic")}
        print(f"{name}: {len(pack['pieces'])} pieces, {len(shared)} shared pictures", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
