"""The state objects of a pack (chests, gates, exits, the portal, the spring, the traveller, the lore stone, the landmark):
one picture per object and per state, which the game switches. Which objects there are and where they stand comes from
the content map (maps.json, the one source of layout); the scene profile's "objects" block only says what each looks
like. Pictures are copies of game art (copy_objects.py), toned, shaded and graded like every piece. Pillow only.
The table and the contact sheet of an exported pack: objects_report.py.

Scene profile "objects":
  map       id of the content map (becomes the pack's mapId)
  sources   {file: [asset id] or [asset id, state]}: where copy_objects.py takes each file from
  looks     {name: {"states": {state: [part, ...]}, "derived": {state: how it was made from another picture}}}
            part: "file", "tiles" (width of the visible picture), optional "dx" / "dy" (tiles from the middle of the
            object's bottom edge, down is +), "mirror", "keep_bottom" (only this share of the height, from the foot),
            "fade" {"top" / "right" / "left": share} (softens a side the game art cuts off straight)
  use       {object id: look name, or {"piece": id of a scene piece that already is its one picture}}
  contact   strength of the ground shade each part carries in the picture (it must leave with the state)
"""

from PIL import Image, ImageChops, ImageFilter, ImageOps

import light
import profiles
import shade
import shadows

R = Image.Resampling.LANCZOS
MAPS = "content/adventure/maps.json"
TILE = 80  # source px of one tile of the content map (the game's 40 px, doubled)
LIFT = 4  # source px the foot of a picture stands above the bottom edge of its tiles
LAYER = 2  # objects sort with the walkers by their foot
# the states each kind has; the same table as REQUIRED_STATES in src/areas/adventure/logic/map2d/bind.ts
STATES = {"chest": ["closed", "open"], "gate": ["closed", "open"], "exit": ["locked", "open"], "portal": ["off", "on"],
          "puzzle": ["off", "on"], "spring": ["default"], "npc": ["default"], "lore": ["default"], "node": ["default"],
          "shrine": ["default"], "prop": ["default"]}
LISTS = (("chests", "chest"), ("nodes", "node"), ("gates", "gate"), ("puzzles", "puzzle"), ("springs", "spring"),
         ("npcs", "npc"), ("lore", "lore"))


def content_map(map_id):
    data = profiles.read_json(profiles.ROOT / MAPS, "content maps")
    rows = data if isinstance(data, list) else data.get("maps", [])
    rows = list(rows.values()) if isinstance(rows, dict) else rows
    found = next((m for m in rows if m["id"] == map_id), None)
    if found is None:
        raise profiles.ProfileError(f"no map '{map_id}' in {MAPS}")
    return found


def things_of(area):
    """Every object of a content map that has a picture (enemy groups are the game's own): (kind, id, tile rectangle).
    The same list as thingsOf in logic/maps.ts, plus the props (id `<prop>@x,y`, as mapIssues names them)."""
    out = [(kind, t["id"], (t["x"], t["y"], t.get("w", 1), t.get("h", 1))) for key, kind in LISTS for t in area.get(key, [])]
    if area.get("shrine"):
        out.append(("shrine", area["shrine"]["id"], (area["shrine"]["x"], area["shrine"]["y"], 2, 2)))
    out.append(("portal", area["id"], (area["portal"]["x"], area["portal"]["y"], 2, 2)))
    out += [("exit", e["id"], (e["x"], e["y"], e["w"], e["h"])) for e in area.get("exits", [])]
    out += [("prop", f"{p['prop']}@{p['x']},{p['y']}", (p["x"], p["y"], 1, 1)) for p in area.get("props", [])]
    return out


def files_of(spec):
    """Every asset file the looks use."""
    names = [part["file"] for look in spec["looks"].values() for parts in look["states"].values() for part in parts]
    return list(dict.fromkeys(names))


def problems_of(spec, area, pieces):
    """What is wrong with an "objects" block against its content map; empty when every object has every state."""
    out = []
    things = things_of(area)
    scene_ids = {p.get("id") for p in pieces}
    for kind, oid, _ in things:
        use = spec["use"].get(oid)
        if use is None:
            out.append(f"{kind} {oid}: no look in objects.use")
        elif isinstance(use, dict):
            if STATES[kind] != ["default"]:
                out.append(f"{kind} {oid}: a scene piece can only be an object with the one state 'default'")
            if use["piece"] not in scene_ids:
                out.append(f"{kind} {oid}: no scene piece '{use['piece']}'")
        elif use not in spec["looks"]:
            out.append(f"{kind} {oid}: unknown look '{use}'")
        else:
            states = spec["looks"][use]["states"]
            out += [f"{kind} {oid}: look '{use}' has no state '{s}'" for s in STATES[kind] if not states.get(s)]
            out += [f"{kind} {oid}: look '{use}' has the unknown state '{s}'" for s in states if s not in STATES[kind]]
    known = {oid for _, oid, _ in things}
    out += [f"objects.use: '{oid}' is not an object of {area['id']}" for oid in spec["use"] if oid not in known]
    out += [f"objects.sources: no entry for '{name}'" for name in files_of(spec) if name not in spec["sources"]]
    return out


def _fade_side(img, side, share):
    """Softens a side of a picture that the game art cuts off straight: transparent at the edge, whole `share` in."""
    along = img.height if side == "top" else img.width
    reach = max(2, round(along * share))
    ramp = Image.linear_gradient("L")  # black at the top, white at the bottom
    mask = Image.new("L", img.size, 255)
    if side == "top":
        mask.paste(ramp.resize((img.width, reach)), (0, 0))
    elif side == "left":  # turned a quarter: black on the left
        mask.paste(ramp.rotate(90).resize((reach, img.height)), (0, 0))
    else:  # and black on the right
        mask.paste(ramp.rotate(-90).resize((reach, img.height)), (img.width - reach, 0))
    out = img.copy()
    out.putalpha(ImageChops.multiply(img.getchannel("A"), mask))
    return out


def _part_picture(scene, part):
    """One part as placed: toned, trimmed to what shows, sized, mirrored, then shaded (so the sun does not flip)."""
    img = scene.toned(part["file"])
    img = img.crop(img.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox())
    width = max(1, round(part["tiles"] * TILE))
    img = img.resize((width, max(1, round(img.height * width / img.width))), R)
    if "keep_bottom" in part:
        top = round(img.height * (1 - part["keep_bottom"]))
        img = img.crop((0, top, img.width, img.height))
        alpha = img.getchannel("A")
        fade = Image.new("L", img.size, 255)
        reach = max(2, img.height // 4)
        fade.paste(Image.linear_gradient("L").resize((img.width, reach)), (0, 0))
        img.putalpha(Image.composite(alpha, Image.new("L", img.size, 0), fade))
    for side, share in part.get("fade", {}).items():
        img = _fade_side(img, side, share)
    if part.get("mirror"):
        img = ImageOps.mirror(img)
    return shade.shade(scene, img, {"file": part["file"]}, [])


def picture(scene, parts, strength):
    """(picture, anchor) of one state in source px: each part with its ground shade under it, lower feet in front. The
    anchor is the point that stands on the middle of the object's bottom edge."""
    placed = []
    for part in parts:
        img = _part_picture(scene, part)
        foot = (round(part.get("dx", 0) * TILE), round(part.get("dy", 0) * TILE) - LIFT)
        placed.append((foot, img))
    pad = 120
    left = min(f[0] - i.width // 2 for f, i in placed) - pad
    right = max(f[0] + i.width // 2 for f, i in placed) + pad
    top = min(f[1] - i.height for f, i in placed) - pad
    bottom = max(f[1] for f, _ in placed) + pad
    size = (right - left, bottom - top)
    contact, soft = Image.new("L", size, 0), Image.new("L", size, 0)
    for (x, y), img in placed:
        solid = img.getchannel("A").point(lambda v: 255 if v > 128 else 0)
        box = solid.getbbox()
        low = solid.crop((0, box[3] - max(6, int((box[3] - box[1]) * 0.16)), img.width, box[3])).getbbox()
        x0 = x - img.width // 2 - left
        contact, soft = shadows.pool(contact, soft, x0 + low[0], x0 + low[2], y - img.height + box[3] - top, img.height, strength)
    rgb = scene.data["light"]["shadow_rgb"]
    canvas = light.rgba_from_mask(soft.filter(ImageFilter.GaussianBlur(11)), rgb)
    canvas.alpha_composite(light.rgba_from_mask(contact.filter(ImageFilter.GaussianBlur(5)), rgb))
    for (x, y), img in sorted(placed, key=lambda p: p[0][1]):
        canvas.alpha_composite(img, (x - img.width // 2 - left, y - img.height - top))
    box = canvas.getchannel("A").point(lambda v: 255 if v > 2 else 0).getbbox()
    return canvas.crop(box), (-left - box[0], -top - box[1])


def inside_frame(size, anchor, chan, frame):
    """The foot point moved just far enough that the whole picture lies in the frame (the exits stand on the map's edge,
    where nothing is baked). Only the picture moves: the tiles the game uses stay where maps.json has them."""
    out = []
    for axis in (0, 1):
        low = anchor[axis]
        high = frame[axis] - (size[axis] - anchor[axis])
        out.append(min(max(chan[axis], low), max(low, high)))
    return tuple(out)


def export_objects(scene, grade, save, piece_names, pieces):
    """The pack's "objects" list and the file-table names of the new pictures. `grade(img, x, y)` is the scene's one grade
    at a spot, `save(img, name)` writes into the pack, `piece_names` maps a scene piece id to its picture name."""
    spec = scene.data["objects"]
    out, names = [], []
    for kind, oid, (x, y, w, h) in things_of(content_map(spec["map"])):
        use = spec["use"][oid]
        if isinstance(use, dict):
            key = piece_names[use["piece"]]
            p = next(p for p in pieces if p["key"] == key)
            out.append({"kind": kind, "id": oid, "state": "default", "file": key, "chan": [p["x"], p["y"]],
                        "ax": p["ax"], "ay": p["ay"], "w": p["w"], "h": p["h"], "lop": p["layer"]})
            continue
        for state in STATES[kind]:
            img, anchor = picture(scene, spec["looks"][use]["states"][state], spec.get("contact", 120))
            chan = inside_frame(img.size, anchor, ((x * 2 + w) * TILE // 2, (y + h) * TILE), scene.size)
            graded = grade(img, chan[0] - anchor[0], chan[1] - anchor[1])
            small = graded.resize((max(1, round(img.width / 2)), max(1, round(img.height / 2))), R)
            name = f"obj-{oid}-{state}"
            save(small, f"vat/{name}.png")
            names.append(name)
            out.append({"kind": kind, "id": oid, "state": state, "file": name, "chan": [chan[0] / 2, chan[1] / 2],
                        "ax": anchor[0] / 2, "ay": anchor[1] / 2, "w": small.width, "h": small.height, "lop": LAYER})
    return out, names
