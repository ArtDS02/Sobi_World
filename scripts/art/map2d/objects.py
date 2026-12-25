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
            "cut": true on a look keeps it in place at the map's edge and cuts what sticks out (default: moved inside)
  use       {object id: look name, or {"piece": id of a scene piece that already is its one picture}}
  contact   strength of the ground shade each part carries in the picture (it must leave with the state)
"""

import fnmatch
import math
import random

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

import lights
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
EDGE_PX = 64  # over how many px a pool of light ends at the side of the map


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


def _blend_edge(img, share, seed):
    """Melts the outline of a piece into its neighbours: a rounded, wavy blob instead of the straight sides of the drawing,
    soft over `share` of its size, so several of them read as one growth."""
    w, h = img.size
    cx, cy = w / 2, h / 2
    points = []
    for i in range(72):
        a = math.tau * i / 72
        wave = 1 + 0.07 * math.sin(3 * a + seed) + 0.05 * math.sin(7 * a + seed * 2.3) + 0.03 * math.sin(13 * a + seed * 1.7)
        c, d = math.cos(a), math.sin(a)
        reach = (abs(c) ** 2.6 + abs(d) ** 2.6) ** (-1 / 2.6) * (1 - share * 0.8) * wave
        points.append((cx + cx * c * reach, cy + cy * d * reach))
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(max(1, min(w, h) * share * 0.35)))
    out = img.copy()
    out.putalpha(ImageChops.multiply(img.getchannel("A"), mask))
    return out


def _rough(img, seed):
    """A round boulder with its outline hewn into short straight faces."""
    rng, count = random.Random(seed), 17
    cx, cy = img.width / 2, img.height / 2
    points = []
    for i in range(count):
        a, reach = math.tau * (i + rng.uniform(-0.3, 0.3)) / count, rng.uniform(0.87, 1.02)
        points.append((cx + cx * math.cos(a) * reach, cy + cy * math.sin(a) * reach))
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    out = img.copy()
    out.putalpha(ImageChops.multiply(img.getchannel("A"), mask.filter(ImageFilter.GaussianBlur(1))))
    return out


def _cracked(img, seed):
    """Dark cracks across a stone, wide enough to be read from afar, each with a thin lit lip on its lower side."""
    rng = random.Random(seed)
    w, h = img.size
    dark = Image.new("L", (w * 2, h * 2), 0)
    pen = ImageDraw.Draw(dark)

    def run(x, y, a, steps, wide):
        for i in range(steps):
            a += rng.uniform(-0.55, 0.55)
            far = w * 2 * rng.uniform(0.06, 0.11)
            nx, ny = x + math.cos(a) * far, y + math.sin(a) * far
            thick = max(2, wide * (1 - i / steps * 0.8))
            pen.line([(x, y), (nx, ny)], fill=255, width=round(thick))
            pen.ellipse([nx - thick / 2, ny - thick / 2, nx + thick / 2, ny + thick / 2], fill=255)
            x, y = nx, ny
            if wide > w * 0.05 and i in (1, 3):
                run(x, y, a + rng.choice([-1, 1]) * rng.uniform(0.7, 1.2), 3, wide * 0.55)

    start = rng.uniform(0, math.tau)
    for n in range(3):
        a = start + math.tau * n / 3 + rng.uniform(-0.3, 0.3)
        run(w * rng.uniform(0.9, 1.1), h * rng.uniform(0.85, 1.05), a, 6, w * 0.075)
    dark = dark.resize((w, h), Image.Resampling.LANCZOS)
    alpha = img.getchannel("A")
    lip = ImageChops.subtract(ImageChops.offset(dark, 2, 2), dark).point(lambda v: v * 90 // 255)
    out = img.convert("RGB")
    out.paste((206, 198, 184), (0, 0), lip)
    out.paste((20, 16, 17), (0, 0), dark.point(lambda v: v * 235 // 255))
    out = out.convert("RGBA")
    out.putalpha(alpha)
    return out


def _part_picture(scene, part, turned=False):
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
    if "blend" in part:
        img = _blend_edge(img, part["blend"], part.get("dx", 0) * 5 + part["tiles"] * 3)
    if "rough" in part:
        img = _rough(img, part["rough"])
    if "cracks" in part:
        img = _cracked(img, part["cracks"])
    if bool(part.get("mirror")) != turned:
        img = ImageOps.mirror(img)
    if "turn" in part:
        img = img.rotate(part["turn"], Image.Resampling.BICUBIC, expand=True)
        img = img.crop(img.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox())
    return shade.shade(scene, img, {"file": part["file"]}, [])


def _feet(low):
    """[(left, right)] of what stands on the ground: posts more than a tile apart each get their own shade, so an open
    gate throws none across the way."""
    columns = [x for x in range(low.width) if low.crop((x, 0, x + 1, low.height)).getbbox()]
    runs = [[columns[0], columns[0] + 1]]
    for x in columns[1:]:
        if x - runs[-1][1] > TILE:
            runs.append([x, x + 1])
        runs[-1][1] = x + 1
    return runs


def drawn_left(scene, file):
    """Whether a picture that has a face (a chest) is drawn looking left, its flank showing on the right."""
    return any(fnmatch.fnmatch(file, match) for match in scene.assets.get("drawn_left", []))


def picture(scene, parts, strength, face=None, pooled=True):
    """(picture, shade, glow, anchor) of one state in source px: the parts, lower feet in front; the ground shade under them
    (L); the light they throw on the ground (RGB, or None). `face` = the way a chest looks, None for what has no face. The anchor is the point that stands on the middle of the
    object's bottom edge."""
    placed = []
    for part in parts:
        flip = bool(face) and (face == "left") != drawn_left(scene, part["file"]) and not scene.rule(part["file"]).get("parts")  # several bodies in one picture are never turned
        img = _part_picture(scene, part, flip)
        foot = (round(part.get("dx", 0) * TILE * (-1 if flip else 1)), round(part.get("dy", 0) * TILE) - LIFT)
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
        low = solid.crop((0, box[3] - max(6, int((box[3] - box[1]) * 0.16)), img.width, box[3]))
        under, wide = shadows.hug(img.getchannel("A"), 0.34, max(4, min(9, img.width // 14)), 238)
        contact = shadows.stamp_max(contact, under, (x - img.width // 2 - left - wide, y - img.height - top - wide + 3))
        x0 = x - img.width // 2 - left
        for a, b in _feet(low):
            contact, soft = shadows.pool(contact, soft, x0 + a, x0 + b, y - img.height + box[3] - top, img.height, strength)
    look = scene.cfg["shadow"]

    def cast(mask, radius):
        return mask.filter(ImageFilter.GaussianBlur(radius * look["soft"])).point(lambda v: min(245, round(v * (0.4 + 0.6 * look["strength"]))))

    shade_mask = ImageChops.lighter(cast(soft, 10), cast(contact, 3.5))
    glow = None
    for part, ((x, y), img) in zip(parts, placed):  # a lit thing colours the ground round its foot, in this state only
        rule = pooled and lights.rule_of(part["file"])  # a one-state object's glow is baked in the ground
        if rule:
            spot = lights.pool_light(size, x - left, y - top, min(rule["r"] * TILE * 0.6, pad * 1.1), rule["rgb"], lights.POOL[rule["kind"]] * scene.cfg["glow"])
            glow = ImageChops.screen(glow, spot) if glow else spot
    canvas = Image.new("RGBA", size)
    for (x, y), img in sorted(placed, key=lambda p: p[0][1]):
        canvas.alpha_composite(img, (x - img.width // 2 - left, y - img.height - top))
    seen = ImageChops.lighter(canvas.getchannel("A"), shade_mask)
    if glow:
        seen = ImageChops.lighter(seen, glow.convert("L"))
    box = seen.point(lambda v: 255 if v > 2 else 0).getbbox()
    return canvas.crop(box), shade_mask.crop(box), glow and glow.crop(box), (-left - box[0], -top - box[1])


def _off_sides(size, x, width):
    """255 inside the frame, falling to 0 at its left and right edges: the game moves a picture in from there (SIDE_ROOM in
    objectState.ts), and a pool of light cut off straight would show its cut."""
    ramp = Image.new("L", (size[0], 1))
    ramp.putdata([round(255 * max(0.0, min(1.0, min(x + i, width - 1 - x - i) / EDGE_PX))) for i in range(size[0])])
    return ramp.resize(size)


def on_ground(scene, img, mask, glow, ground, x, y):
    """The finished picture of an object whose top left corner is at (x, y): under it the finished ground itself, lit by
    its glow and times the region's tint where the shade lies, so it looks as if multiplied in."""
    under = ground.crop((x, y, x + img.width, y + img.height))
    out = Image.new("RGBA", img.size)
    if glow:
        bright = ImageChops.multiply(glow.convert("L").point(lambda v: min(255, v * 5)), _off_sides(img.size, x, ground.width))
        lit = lights.lamplit(under, glow).convert("RGBA")
        lit.putalpha(bright)
        out = lit
    dark = ImageChops.multiply(out.convert("RGB") if glow else under, Image.new("RGB", img.size, scene.tint)).convert("RGBA")
    dark.putalpha(mask)
    out.alpha_composite(dark)
    out.alpha_composite(img)
    return out


def inside_frame(size, anchor, chan, frame):
    """The foot point moved just far enough that the whole picture lies in the frame (the exits stand on the map's edge,
    where nothing is baked). Only the picture moves: the tiles the game uses stay where maps.json has them."""
    out = []
    for axis in (0, 1):
        low = anchor[axis]
        high = frame[axis] - (size[axis] - anchor[axis])
        out.append(min(max(chan[axis], low), max(low, high)))
    return tuple(out)


def cut_to_frame(img, anchor, foot, frame):
    """The part of a picture that lies in the frame when it stands on `foot`, and its anchor (may be off the picture)."""
    left, top = foot[0] - anchor[0], foot[1] - anchor[1]
    box = (max(0, -left), max(0, -top), min(img.width, frame[0] - left), min(img.height, frame[1] - top))
    return img.crop(box), (anchor[0] - box[0], anchor[1] - box[1])


def foot_of(x, y, w, h):
    return (x * 2 + w) * TILE // 2, (y + h) * TILE


def sources_of(scene):
    """The light of the objects that always look the same (spring, shrine, lore...): switchable ones carry their glow in
    their own state pictures instead."""
    spec, out = scene.data["objects"], []
    for kind, oid, rect in things_of(content_map(spec["map"])):
        use = spec["use"][oid]
        if isinstance(use, dict) or STATES[kind] != ["default"]:
            continue
        for part in spec["looks"][use]["states"]["default"]:
            rule = lights.rule_of(part["file"])
            if not rule:
                continue
            img = _part_picture(scene, part)
            x, y = foot_of(*rect)
            x, y = x + part.get("dx", 0) * TILE - img.width / 2, y + part.get("dy", 0) * TILE - LIFT - img.height
            out.append(lights.source(rule, x, y, img.width, img.height, part.get("mirror")))
    return out


def export_objects(scene, grade, save, piece_names, pieces, finish, ground):
    """The pack's "objects" list and the file-table names of the new pictures. `grade(img, x, y)` is the scene's one grade
    at a spot, `save(img, name)` writes into the pack, `piece_names` maps a scene piece id to its picture name, `ground` is the finished
    ground."""
    spec = scene.data["objects"]
    out, names = [], []
    area = content_map(spec["map"])
    faces = {c["id"]: c.get("face", "right") for c in area.get("chests", [])}
    for kind, oid, (x, y, w, h) in things_of(area):
        use = spec["use"][oid]
        if isinstance(use, dict):
            key = piece_names[use["piece"]]
            p = next(p for p in pieces if p["key"] == key)
            out.append({"kind": kind, "id": oid, "state": "default", "file": key, "chan": [p["x"], p["y"]],
                        "ax": p["ax"], "ay": p["ay"], "w": p["w"], "h": p["h"], "lop": p["layer"]})
            continue
        for state in STATES[kind]:
            foot = foot_of(x, y, w, h)
            img, mask, glow, anchor = picture(scene, spec["looks"][use]["states"][state], spec.get("contact", 120), faces.get(oid), STATES[kind] != ["default"])
            chan = foot if spec["looks"][use].get("cut") else inside_frame(img.size, anchor, foot, scene.size)
            at = (round(chan[0] - anchor[0]), round(chan[1] - anchor[1]))
            graded = on_ground(scene, finish(grade(img, *at), *foot), mask, glow, ground, *at)
            if spec["looks"][use].get("cut"):  # keeps its place: what lies outside the frame is cut off instead
                graded, anchor = cut_to_frame(graded, anchor, foot, scene.size)
            img = graded
            small = graded.resize((max(1, round(img.width / 2)), max(1, round(img.height / 2))), R)
            name = f"obj-{oid}-{state}"
            save(small, f"vat/{name}.png")
            names.append(name)
            out.append({"kind": kind, "id": oid, "state": state, "file": name, "chan": [chan[0] / 2, chan[1] / 2],
                        "ax": anchor[0] / 2, "ay": anchor[1] / 2, "w": small.width, "h": small.height, "lop": LAYER})
    return out, names
