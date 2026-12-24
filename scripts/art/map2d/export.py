"""Exports a scene as a pack the Phaser trial page plays (tools/map2d): baked ground, one picture per piece and per
state, the layers the game switches (corruption, seal shadow, creature shadows, light) and the walk grid. Pillow only.

  py scripts/art/map2d/export.py --scene scripts/art/map2d/scenes/<scene>.json --out <dir>

Source pictures are at twice the game's resolution; the pack is written at game resolution (half).
Exit code: 0 done, 1 done but the walk check failed, 2 a profile or source problem (nothing is written).
"""

import argparse
import json
import sys
import time
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter, ImageOps

import creature
import dress
import light
import lights
import objects
import objects_report
import profiles
import relief
import shade
import shadows
import walk
import water as water_pack

R = Image.Resampling.LANCZOS


def export(scene, out):
    (out / "vat").mkdir(parents=True, exist_ok=True)
    size = scene.size  # source px
    game = (size[0] // 2, size[1] // 2)
    spec = scene.data["light"]
    tint = scene.tint
    written = set()

    def save(img, name):
        img.save(out / name)
        written.add(name)

    closed = scene.closed_view()
    entries = closed + scene.only_open()
    # switchable shadows stay out of the baked ground; pickups cast none and are not shaded
    switchable = [e for e in entries if scene.flag(e["file"], "switchable_shadow")]
    fixed_entries = [e for e in entries if not scene.flag(e["file"], "switchable_shadow") and not scene.flag(e["file"], "pickup")]

    # --- ground: painting, deck, every fixed shadow, sun dapples, the one grade ---
    base = scene.ground.convert("RGB")
    water = None
    still = Image.new("L", size, 0)  # what the moving water must leave alone: decks with their water shadow
    for patch in scene.data.get("patches", []):
        still = ImageChops.lighter(still, dress.patch_mask(size, scene.tile_px, patch))
    for deck, (dx, dy), deck_spec in scene.decks():
        cast = deck_spec["water_shadow"]
        under = Image.new("L", size, 0)
        under.paste(deck.getchannel("A").point(lambda v: v * cast["strength"] // 255), (dx + cast["offset"][0], dy + cast["offset"][1]))
        if water is None:
            water = light.water_mask(scene.ground, spec["water_blue_over_red"])
        shade_on_water = ImageChops.multiply(under.filter(ImageFilter.GaussianBlur(cast["blur"])), water)
        base = light.shadowed(base.convert("RGB"), shade_on_water, tint)
        still = ImageChops.lighter(still, shade_on_water)
        still.paste(255, (dx, dy), deck.getchannel("A").filter(ImageFilter.MaxFilter(9)))
        if deck_spec.get("end_shadow"):
            base = dress.deck_contact(base, deck, (dx, dy), deck_spec["end_shadow"], tint, water)
        base = base.convert("RGBA")
        base.alpha_composite(deck, (dx, dy))
    fixed, crown = shadows.shadows(scene, fixed_entries)
    base = dress.ground_light(scene, fixed_entries, base.convert("RGB"))
    # the grade first, the shadows on it: a shadow is then exactly the finished ground times the region's tint (the
    # grade's contrast would push the weaker channels of a dark spot to nothing and turn it plum)
    base = light.lift(base, spec["grade"])
    terrain = objects.content_map(scene.map_id)["terrain"] if scene.map_id else None
    if terrain:
        base = relief.apply(scene, base, terrain, still)
    base = light.dapple(light.shadowed(base, fixed, tint), crown, spec["dapple"])
    # lamps, crystals, fire and lava colour the ground around them, after the grade so night stays lit
    lava = lights.lava_mask(scene, terrain) if terrain else None
    sources = lights.piece_sources(scene, closed) + (lights.lava_sources(lava) if lava is not None else [])
    sources += objects.sources_of(scene) if scene.data.get("objects") else []
    base = lights.on_ground(scene, base, sources, lava)
    ground = base.resize(game, R)
    save(ground, "nen.png")
    stream = water_pack.water_layer(scene, ground, still.resize(game, R), fixed.resize(game, R))
    if stream:
        save(stream[0], f"{water_pack.FILE}.png")

    # --- switchable ground layers ---
    with_switchable, _ = shadows.shadows(scene, fixed_entries + switchable)
    # drawn with a plain blend: its colour is the ground under it times the tint, which lands where a multiply would
    seal_shade = ImageChops.multiply(base, Image.new("RGB", size, tint)).convert("RGBA")
    seal_shade.putalpha(ImageChops.subtract(with_switchable, fixed))
    save(seal_shade.resize(game, R), "bong-phong-an.png")
    corruption = scene.data["corruption"]
    stain = Image.new("L", size, 0)
    for cx, cy, rx, ry in corruption["stains"]:
        stain = shadows.ellipse_mask(stain, cx, cy, rx, ry, corruption["strength"])
    save(light.rgba_from_mask(stain.filter(ImageFilter.GaussianBlur(corruption["blur"])), corruption["rgb"]).resize(game, R), "tha-hoa.png")

    # --- light layers over everything: warm pools, mist and sun shafts (screen), soft dark edges ---
    quarter = (game[0] // 2, game[1] // 2)
    save(light.screen_layer(size, spec).resize(quarter, R), "sang.png")
    save(light.vignette(size, spec["vignette"]).resize(quarter, R), "toi-ria.png")

    # --- one picture per placed piece (toned, mirrored, shaded, graded), anchored on its foot ---
    pieces = []

    def lift_at(img, x, y):
        """The scene's one grade, cut from the full frame so its left-to-right ramp lands where the piece stands."""
        graded = light.lift_at(img.convert("RGB"), (x, y), size, spec["grade"], spec.get("bleed_edges", False)).convert("RGBA")
        graded.putalpha(img.getchannel("A"))
        return graded

    row_of = lights.rows(scene, entries)
    field = lights.lava_field(lava) if lava is not None else None

    def finish(img, x, y, row=0):
        """What depends on the spot besides the grade: its row in the depth of the scene and the light of a near source."""
        return lights.lit(scene, lights.depth(scene, img, row), lights.reach(sources, x, y))

    def export_piece(name, img, anchor, chan, extra, graded=None, row=0):
        if graded is None:
            graded = finish(lift_at(img, chan[0] - anchor[0], chan[1] - anchor[1]), *chan, row)
            spot = {"chan": chan, "neo_px": anchor, "co_px": img.size}
            graded = lights.lava_lit(scene, graded, lights.beside_lava(spot, field))
        small = graded.resize((max(1, round(graded.width / 2)), max(1, round(graded.height / 2))), R)
        save(small, f"vat/{name}.png")
        pieces.append({"key": name, "x": chan[0] / 2, "y": chan[1] / 2, "ax": anchor[0] / 2, "ay": anchor[1] / 2,
                       "w": small.width, "h": small.height, **extra})

    shared = {}
    for i, e in enumerate(entries):
        name = f"v{i:03d}"
        # scattered growth ("them"): pieces of one picture, size and side share a texture; the grade is taken at the
        # nearest of three steps of its ramp
        front = lights.fronts(closed, e) if e["lop"] in (2, 3) and not e.get("chi_hien_khi") else []
        row = row_of.get(id(e), 0)
        if e.get("them") and not e.get("an_khi") and not front and not lights.beside_lava(e, field):
            step = min(2, int((e["chan"][0] / size[0] + e["chan"][1] / size[1]) * 1.5))
            near = lights.reach(sources, *e["chan"])
            look = (e["file"], *e["co_px"], e["lat"], step, row, near)
            if look not in shared:
                pic = f"k{len(shared):03d}"
                img = shade.shade(scene, scene.sprite(e), e, closed)
                spot = (round(size[0] * (step + 0.5) / 3 - img.width / 2), round(size[1] * (step + 0.5) / 3 - img.height / 2))
                graded = lights.lit(scene, lights.depth(scene, lift_at(img, *spot), row), near)
                small = graded.resize((max(1, round(img.width / 2)), max(1, round(img.height / 2))), R)
                save(small, f"vat/{pic}.png")
                shared[look] = (pic, small.size)
            pic, (w, h) = shared[look]
            pieces.append({"key": name, "pic": pic, "x": e["chan"][0] / 2, "y": e["chan"][1] / 2, "ax": e["neo_px"][0] / 2,
                           "ay": e["neo_px"][1] / 2, "w": w, "h": h, "layer": e["lop"], "file": e["file"], "group": e.get("nhom"),
                           "order": e.get("thu_tu", 0)})
            continue
        img = shade.shade(scene, scene.sprite(e), e, closed)
        extra = {"layer": e["lop"], "file": e["file"], "group": e.get("nhom"), "order": e.get("thu_tu", 0),
                 "hiddenCover": bool(e.get("an_khi")), "onlyOpen": bool(e.get("chi_hien_khi"))}
        if e.get("ban_vo"):
            broken = dict(e, file=e["ban_vo"])
            export_piece(name + "-vo", shade.shade(scene, scene.sprite(broken), broken, closed), e["neo_px"], e["chan"],
                         {"layer": e["lop"], "variantOf": name}, row=row)
            extra["seal"] = int(e["id"].rsplit("-", 1)[1])
        behind = (e, front) if front else None
        if behind:  # the outline shading is laid on the piece as placed, before "bong_roi" pads it
            img = lights.occlude(scene, img, *behind)
        img, anchor = dress.piece(img, e)
        export_piece(name, img, anchor, e["chan"], extra, row=row)

    # --- monsters: sized by the area of their picture, turned as maps.json says, each with its own shadow that leaves
    # with it (RGB = the region's tint, drawn by the game with MULTIPLY) ---
    monsters = []
    creature_light = dress.CreatureLight(scene) if spec.get("creature") else None
    faces = {g["id"]: g.get("face", "right") for g in objects.content_map(scene.map_id)["groups"]} if scene.map_id else {}
    for monster in scene.monsters:
        mid, feet, species = monster["id"], monster["feet"], monster.get("species", monster["id"])
        img, anchor = scene.monster_picture(monster)
        mirrored = creature.turned(species, faces.get(mid, "right"))
        if mirrored:  # turned first, lit and shadowed after, so the sun does not turn with it
            img, anchor = ImageOps.mirror(img), (img.width - anchor[0], anchor[1])
        anchor = creature.anchor_for(img, species, anchor)
        lit = creature_light.apply(img, anchor, monster) if creature_light else None
        lit = lights.lit(scene, lit if lit is not None else lift_at(img, feet[0] - anchor[0], feet[1] - anchor[1]),
                         lights.reach(sources, *feet))
        export_piece(f"quai-{mid}", img, anchor, feet, {"layer": 2, "monster": mid}, lit)
        look = scene.cfg["shadow"]
        mask, left, top = creature.shadow(img, species, mirrored, look["strength"], look["soft"])
        x, y = feet[0] - anchor[0] + left, feet[1] - anchor[1] + top
        shadow = light.rgba_from_mask(mask, tint)
        save(shadow.resize((max(1, shadow.width // 2), max(1, shadow.height // 2)), R), f"vat/bong-{mid}.png")
        monsters.append({"id": mid, "key": f"quai-{mid}", "shadow": f"bong-{mid}", "sx": x / 2, "sy": y / 2, "species": monster["species"], "flipped": mirrored})

    # --- walk grid, with a picture of the blocked area for review ---
    walk_spec = scene.data["walk"]
    cell = walk_spec["cell"]
    blocked = list(walk.footprints(scene, entries))
    shut, opened = walk.walk_image(scene, game, blocked, False), walk.walk_image(scene, game, blocked, True)
    preview = Image.open(out / "nen.png").convert("RGBA")
    preview.alpha_composite(light.rgba_from_mask(ImageChops.invert(shut).point(lambda v: v * 110 // 255), (220, 30, 40)))
    for p in pieces:
        if p.get("layer") == 2 and "variantOf" not in p and not p.get("onlyOpen"):
            layer = Image.new("RGBA", preview.size)
            layer.paste(Image.open(out / "vat" / f"{p.get('pic', p['key'])}.png"), (round(p["x"] - p["ax"]), round(p["y"] - p["ay"])))
            layer.putalpha(layer.getchannel("A").point(lambda v: v * 150 // 255))
            preview = Image.alpha_composite(preview, layer)
    save(preview.convert("RGB"), "di-duoc-xem.png")

    # the pack's own picture list: the game takes every path from here and builds none itself
    frames = ["nen", "bong-phong-an", "tha-hoa", "sang", "toi-ria"]
    files = {name: f"{name}.png" for name in frames}
    if stream:
        files[water_pack.FILE] = f"{water_pack.FILE}.png"
    files.update({key: f"vat/{key}.png" for key in [p.get("pic", p["key"]) for p in pieces] + [m["shadow"] for m in monsters]})

    pack = {"width": game[0], "height": game[1], "cell": cell, "walk": walk.grid(shut, cell), "walkOpen": walk.grid(opened, cell),
            "brokenSeal": walk_spec["seal"]["broken"] if walk_spec.get("seal") else None,
            "hiddenArea": walk_spec.get("hidden_area", []), "start": walk_spec["start"], "pieces": pieces, "monsters": monsters,
            "files": files, "shadowTint": list(tint), "glows": lights.glows(sources)}
    if stream:
        pack["water"] = stream[1]
    # --- state objects: one picture per object and state, placed where the content map has them (objects.py) ---
    if scene.data.get("objects"):
        piece_names = {e["id"]: f"v{i:03d}" for i, e in enumerate(entries) if e.get("id")}
        made, names = objects.export_objects(scene, lift_at, save, piece_names, pieces, finish, base)
        files.update({n: f"vat/{n}.png" for n in names})
        pack.update({"mapId": scene.data["objects"]["map"], "objects": made})
    (out / "scene.json").write_text(json.dumps(pack), encoding="utf-8")

    stale = sorted(f"vat/{p.name}" for p in (out / "vat").glob("*.png") if f"vat/{p.name}" not in written)
    if stale:
        print(f"warning: {len(stale)} picture(s) in {out / 'vat'} are not part of this pack (older export?): {', '.join(stale[:5])}")
    return pack


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--scene", required=True, type=Path, help="scene profile (JSON)")
    parser.add_argument("--out", required=True, type=Path, help="folder for the pack")
    args = parser.parse_args()
    started = time.perf_counter()
    try:
        scene = profiles.Scene(args.scene)
        if args.out.resolve() == scene.assets_dir.resolve():
            raise profiles.ProfileError("--out must not be the asset source folder")
        if scene.data["walk"].get("seal"):
            walk.broken_seal_piece(scene)
        pack = export(scene, args.out)
        print(f"pieces {len(pack['pieces'])}, monsters {len(pack['monsters'])} -> {args.out}")
        missing = objects_report.table(scene, pack) if scene.data.get("objects") else 0
        checks = scene.data["walk"].get("checks")
        failed = walk.check_pack(pack, checks) if checks else 0
        if not checks:
            print("warning: no walk.checks in the scene profile, paths were not checked")
    except profiles.ProfileError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2
    except KeyError as error:
        print(f"error: a profile is missing field {error}", file=sys.stderr)
        return 2
    print(f"export took {time.perf_counter() - started:.1f} s")
    return 1 if failed or missing else 0


if __name__ == "__main__":
    sys.exit(main())
