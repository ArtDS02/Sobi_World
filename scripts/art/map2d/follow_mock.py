"""Rebuilds a scene profile from the object list of an approved mock (decision 102): what the list places comes first,
then the region's own trees, bushes and flowers fill the blocked ground around it, back to front, tall ones inland and
low ones along the way. Creature sizes come from balance.json by the class of the group (decision 090). Terrain, objects and their tiles
stay as maps.json has them. Rewrites scenes/<map>.json. Pillow only.

  py scripts/art/map2d/follow_mock.py <map>

A list with a "region" is short: mock_region.py completes it first. mocks/<map>.json (also: grade, laid over the scene's light grade; retouch {start of a file name: tone.retouch spec}), units in tiles, at = [x, y] of the foot (middle of the bottom edge), wide = width of what shows:
  art      folder the new pictures are copied from (never over an existing file)
  pieces   [{file, wide, layer, at: [[x, y], ...], group?, cover?, id?, prop?}]
  objects  {object id: {at?, cut?, states: {state: [file, wide]}}}
  clear    [[x, y, w, h], ...]: nothing grows there
  fill     [{pick: [[file, wide, weight, crown?], ...], reach: [from, to], gap, over, on?, layer?, most?}, ...] in order;
           reach = tiles from the way, gap = room around a foot, over = share of the picture that may lie on the way,
           on = "blocked" (default), "open" (blocked, but painted as bare ground: must grow shut), "way" (not on the road itself: red above road_red) "grass" (the darker, overgrown part of the way) or "water"; crown = {file, wide, up, dx} stands `up` tiles above the foot
"""

import json
import math
import random
import shutil
import sys
import time
from pathlib import Path

from PIL import Image

import creature
import light
import lights
import mock_guide
import mock_region
import objects
import profiles

HERE = Path(__file__).resolve().parent
T, Q = 80, 4  # source px per tile, samples per tile
SIDE = 1.0  # tiles: SIDE_ROOM of the game
COVER_SHADE = {"offset": [7, 10], "blur": 8, "strength": 95, "rgb": [22, 18, 34]}


def far(rows, cols, sources):
    """Tiles from the nearest source sample (steps of 1 and 1.4)."""
    d = [[0.0 if (y, x) in sources else 1e9 for x in range(cols)] for y in range(rows)]
    for ys, xs, s in ((range(rows), range(cols), -1), (range(rows - 1, -1, -1), range(cols - 1, -1, -1), 1)):
        for y in ys:
            for x in xs:
                for dy, dx, c in ((0, s, 1), (s, 0, 1), (s, s, 1.4), (s, -s, 1.4)):
                    if 0 <= y + dy < rows and 0 <= x + dx < cols:
                        d[y][x] = min(d[y][x], d[y + dy][x + dx] + c)
    return [[v / Q for v in row] for row in d]


def reachable(area, gates_shut):
    """Tiles the party reaches from the spawn on the content map's own terrain."""
    cells = area["terrain"]
    shut = set()
    if gates_shut:
        shut = {(x, y) for g in area.get("gates", []) for x in range(g["x"], g["x"] + g["w"]) for y in range(g["y"], g["y"] + g["h"])}
    first = (area["spawn"]["x"], area["spawn"]["y"])
    seen, todo = {first}, [first]
    while todo:
        x, y = todo.pop()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= ny < len(cells) and 0 <= nx < len(cells[0]) and (nx, ny) not in seen and (nx, ny) not in shut and cells[ny][nx] in ".,=^sc":
                seen.add((nx, ny))
                todo.append((nx, ny))
    return seen


class Follower:
    def __init__(self, name):
        self.path = HERE / "scenes" / f"{name}.json"
        self.data = json.loads(self.path.read_text(encoding="utf-8"))
        self.mock = json.loads((HERE / "mocks" / f"{name}.json").read_text(encoding="utf-8"))
        self.assets = profiles.ROOT / self.data["sources"]["assets"]
        self.map = objects.content_map(name)
        self.rng = random.Random(name)
        self.seen, self.shape = {}, {}
        self.pieces = []
        self.loose = []  # pieces that must stand off the way: settle() moves them
        self.short = "region" in self.mock
        if self.short:
            self.map = {**self.map, "terrain": mock_region.without_pockets(self.map)}
            self.mock = mock_region.complete(name, self.mock, self.map)
            sources = mock_region.copy_list(self.mock).values()
        else:
            sources = (profiles.ROOT / self.mock["art"]).glob("*__*.png")
        for source in sorted(sources):
            if not (self.assets / source.name).exists():
                shutil.copyfile(source, self.assets / source.name)

    def visible(self, file):
        if file not in self.seen:
            with Image.open(self.assets / file) as im:
                self.seen[file] = im.size, im.convert("RGBA").getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
        return self.seen[file]

    def piece(self, file, x, y, wide, layer, group, flip=False, **more):
        (w, h), (x0, _, x1, y1) = self.visible(file)
        k = wide * T / (x1 - x0)
        middle = (x0 + x1) / 2
        return {"file": file, "chan": [round(x * T), round(y * T)], "lop": layer, "co_px": [round(w * k), round(h * k)],
                "neo_px": [round((w - middle if flip else middle) * k), round(y1 * k)], "lat": flip, "nhom": group, **more}

    def box(self, e):
        """What shows of a piece, in tiles: left, top, right, bottom."""
        (w, _), (x0, y0, x1, y1) = self.visible(e["file"])
        k = e["co_px"][0] / w / T
        x, y = e["chan"][0] / T, e["chan"][1] / T
        return x - (x1 - x0) * k / 2, y - (y1 - y0) * k, x + (x1 - x0) * k / 2, y

    def place(self):
        for spec in self.mock["pieces"]:
            if not 1 <= spec["layer"] <= 4:
                sys.exit(f"{spec['file']}: layer {spec['layer']}, the game reads 1 (flat) to 4 (cover)")
            for x, y in spec["at"]:
                more = {key: spec[key] for key in ("id", "prop") if key in spec}
                if spec.get("cover"):
                    more.update(an_khi=spec["cover"], thu_tu=round(y * 10), bong_roi=COVER_SHADE)
                group = spec.get("cover") or spec.get("group") or f"mau{len(self.pieces)}"
                e = self.piece(spec["file"], x, y, spec["wide"], spec["layer"], group, spec.get("flip", False), **more)
                self.pieces.append(e)
                if spec.get("loose"):
                    self.loose.append(e)

    def dress_objects(self):
        """Writes the looks the mock gives; answers the box of every object of the map that has a picture (a shrine or a
        puzzle whose look the scene already had counts as much as one from the mock)."""
        block = self.data["objects"]
        boxes = {oid: box for _, oid, box in objects.things_of(self.map)}
        for oid, spec in self.mock["objects"].items():
            x, y, w, h = boxes[oid]
            fx, fy = spec.get("at", (x + w / 2, y + h))
            states = {s: parts if isinstance(parts[0], list) else [[*parts, fx, fy]] for s, parts in spec["states"].items()}
            block["looks"][oid] = {"states": {s: [{"file": f, "tiles": wide, "dx": round(px - x - w / 2, 3), "dy": round(py - y - h, 3)}
                                                  for f, wide, px, py in parts] for s, parts in states.items()}}
            if spec.get("cut"):
                block["looks"][oid]["cut"] = True
            block["use"][oid] = oid
        block["sources"] = {f: block["sources"].get(f, [f[:-4]]) for f in objects.files_of(block)}
        shown = []
        for oid, (x, y, w, h) in boxes.items():
            use = block["use"].get(oid)
            if isinstance(use, str):  # a dict is a piece of the scene: it guards its own place
                for parts in block["looks"][use]["states"].values():
                    shown += self.as_drawn([(p["file"], self.box(self.piece(p["file"], x + w / 2 + p.get("dx", 0), y + h + p.get("dy", 0), p["tiles"], 2, ""))) for p in parts])
        return shown

    def as_drawn(self, parts):
        """The boxes of an object's parts where the game draws them: a picture nearer than SIDE_ROOM to a side of the map is moved
        in (objectLeft in objectState.ts), and a lamp's picture reaches as far as its pool of light."""
        wide = self.map["cols"]
        left = min(0 if lights.rule_of(f) else max(0, b[0]) for f, b in parts)
        right = max(wide if lights.rule_of(f) else min(wide, b[2]) for f, b in parts)
        if min(b[0] for _, b in parts) < SIDE:
            by = max(0, SIDE - left)
        elif max(b[2] for _, b in parts) > wide - SIDE:
            by = min(0, wide - SIDE - right)
        else:
            by = 0
        return [(b[0] + by, b[1], b[2] + by, b[3]) for _, b in parts]

    # --- nothing may hide a creature ---

    def bodies(self):
        """What shows of every creature, in tiles: (left, top, right, bottom)."""
        out = []
        for m in self.data["monsters"]:
            if m["picture"] not in self.seen:
                with Image.open(profiles.ROOT / m["picture"]) as im:
                    self.seen[m["picture"]] = im.size, im.convert("RGBA").getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
            _, (x0, y0, x1, y1) = self.seen[m["picture"]]
            k = m["tiles"] / ((x1 - x0) * (y1 - y0)) ** 0.5
            x, y = m["feet"][0] / T, m["feet"][1] / T
            out.append((x - (x1 - x0) * k / 2, y - (y1 - y0) * k + 0.15, x + (x1 - x0) * k / 2, y + 0.15))
        return out

    def hides(self, e, body, dx=0.0, dy=0.0):
        """Share of a creature that `e`, moved by (dx, dy), hides: only what is drawn over it, by the picture's own shape."""
        x, y = e["chan"][0] / T + dx, e["chan"][1] / T + dy
        if e["lop"] == 1 or (e["lop"] == 2 and y <= body[3]):
            return 0.0
        if e["file"] not in self.shape:
            with Image.open(self.assets / e["file"]) as im:
                self.shape[e["file"]] = im.convert("RGBA").getchannel("A").resize((48, 48), Image.Resampling.BOX).load()
        shape, w, h = self.shape[e["file"]], e["co_px"][0] / T, e["co_px"][1] / T
        left, top = x - e["neo_px"][0] / T, y - e["neo_px"][1] / T
        hit = 0
        for i in range(8):
            for j in range(8):
                u = (body[0] + (body[2] - body[0]) * (i + 0.5) / 8 - left) / w
                v = (body[1] + (body[3] - body[1]) * (j + 0.5) / 8 - top) / h
                hit += 0 <= u < 1 and 0 <= v < 1 and shape[int((1 - u if e["lat"] else u) * 47.9), int(v * 47.9)] > 110
        return hit / 64

    def uncover(self, taken):
        """Moves a landmark or a listed thing that hides more than a quarter of a creature or of an object (a chest, a stone,
        an altar) to the nearest spot where it hides hardly any, together with the rest of its group; one with nowhere to go
        is left out unless it is the landmark. A post is thin but stands right across a small creature: its limit is lower.
        Bridges and covers stay: they belong to their tiles."""
        bodies, groups = self.bodies(), {}
        for e in self.pieces:
            if not e.get("an_khi") and not any(w in e["file"] for w in ("lan_can", "__cau_")):
                groups.setdefault(e["nhom"], []).append(e)
        steps = sorted(((dx / 2, dy / 2) for dx in range(-12, 13) for dy in range(-12, 13)), key=lambda d: d[0] ** 2 + d[1] ** 2)
        for name, members in groups.items():
            def worst(dx, dy):
                return max((sum(self.hides(e, b, dx, dy) for e in members) for b in bodies), default=0)

            def crowds(dx, dy):  # tiles of ground shared with the objects of the map
                return sum(max(0, min(b[2] + dx, r[2]) - max(b[0] + dx, r[0])) * max(0, min(b[3] + dy, r[3]) - max(b[1] + dy, r[1])) for b in map(self.box, members) for r in taken)

            def buries(dx, dy):  # how much of a chest, a gate ... it would hide
                return max((sum(self.hides(e, b, dx, dy) for e in members) for b in taken), default=0)

            def out(dx, dy):  # tiles of it beyond the frame
                rows, cols = len(self.map["terrain"]), len(self.map["terrain"][0])
                return max(max(-b[0] - dx, -b[1] - dy, b[2] + dx - cols, b[3] + dy - rows, 0) for b in map(self.box, members))

            tall = max((b[3] - b[1]) / max(0.1, b[2] - b[0]) for b in map(self.box, members))
            limit = 0.25 if name == "landmark" else 0.1 if tall > 1.3 else 0.2
            if worst(0, 0) <= limit and buries(0, 0) <= 0.25:
                continue
            now, before = crowds(0, 0), (worst(0, 0), buries(0, 0))
            reach = 1.5 if any("__coc_" in e["file"] for e in members) else 9  # the stakes of a mouth stay by it
            spot = next(((dx, dy) for dx, dy in steps if max(abs(dx), abs(dy)) <= reach and worst(dx, dy) < limit * 0.6 and crowds(dx, dy) <= now + 0.1
                         and buries(dx, dy) <= 0.12 and out(dx, dy) <= out(0, 0) + 0.3), None)
            if spot is None:
                kept = name == "landmark" or any(e.get("id") or e.get("prop") for e in members)
                print(f"  {members[0]['file']} hides {before[0]:.0%} of a creature, {before[1]:.0%} of an object, nowhere to go: {'kept' if kept else 'left out'}")
                if not kept:
                    self.pieces = [e for e in self.pieces if not any(e is m for m in members)]
                    self.loose = [e for e in self.loose if not any(e is m for m in members)]
                continue
            for e in members:
                e["chan"] = [round(e["chan"][0] + spot[0] * T), round(e["chan"][1] + spot[1] * T)]
            print(f"  moved {name} {members[0]['file']} {spot}: it hid {before[0]:.0%} of a creature, {before[1]:.0%} of an object")
        self.shift_covers(bodies + taken)
        for m, b in zip(self.data["monsters"], bodies):
            under = min(1, sum(self.hides(e, b) for e in self.pieces if e.get("an_khi")))
            if under > 0.5:
                print(f"  {m['id']} stands under a cover ({under:.0%})")

    def shift_covers(self, bodies):
        """A cover that hides a creature or an object standing beside its hidden place moves up to two tiles, as long as the place stays
        as well covered as before."""
        steps = sorted(((dx / 4, dy / 4) for dx in range(-8, 9) for dy in range(-8, 9)), key=lambda d: d[0] ** 2 + d[1] ** 2)
        for c in self.map["covers"]:
            members = [e for e in self.pieces if e.get("an_khi") == c["id"]]
            place = (c["x"], c["y"], c["x"] + c["w"], c["y"] + c["h"])
            beside = [b for b in bodies if not (place[0] <= (b[0] + b[2]) / 2 <= place[2] and place[1] <= b[3] - 0.65 <= place[3])]

            def worst(dx, dy):
                return max((min(1, sum(self.hides(e, b, dx, dy) for e in members)) for b in beside), default=0)

            if not members or worst(0, 0) <= 0.3:
                continue
            held = min(1, sum(self.hides(e, place) for e in members)) - 0.02
            good = [(dx, dy) for dx, dy in steps if min(1, sum(self.hides(e, place, dx, dy) for e in members)) >= held]
            dx, dy = next(((dx, dy) for dx, dy in good if worst(dx, dy) <= 0.3), None) or min(good, key=lambda d: worst(*d))
            for e in members:
                e["chan"] = [round(e["chan"][0] + dx * T), round(e["chan"][1] + dy * T)]
            print(f"  moved cover {c['id']} {(dx, dy)}: hides at most {worst(0, 0):.0%} of a creature or an object now")

    def settle(self, keep):
        """Moves every loose piece to the nearest spot where its foot stands on blocked ground and hides nothing in `keep`."""
        cells = self.map["terrain"]
        rows, cols = len(cells), len(cells[0])
        steps = sorted(((dx / 2, dy / 2) for dx in range(-10, 11) for dy in range(-10, 11)), key=lambda d: d[0] ** 2 + d[1] ** 2)

        def cost(b):
            low = (b[0] + (b[2] - b[0]) * 0.1, b[3] - max(0.8, (b[3] - b[1]) * 0.3), b[2] - (b[2] - b[0]) * 0.1, b[3])
            grid = [(low[0] + (low[2] - low[0]) * i / 6, low[1] + (low[3] - low[1]) * j / 3) for i in range(7) for j in range(4)]
            on_way = sum(not (0 <= x < cols and 0 <= y < rows) or cells[int(y)][int(x)] not in "#F" or (int(y * Q), int(x * Q)) in self.ground["water"]
                         for x, y in grid) / len(grid)
            near = any(min(b[2], r[2]) - max(b[0], r[0]) > 0.3 and min(b[3], r[3]) - max(b[1], r[1]) > 0.3 for r in keep)
            return 1 if near else on_way

        for e in self.loose:
            x, y = e["chan"]
            best = min(((cost(self.box({**e, "chan": [x + dx * T, y + dy * T]})), i) for i, (dx, dy) in enumerate(steps)),
                       key=lambda c: (c[0] > 0.3, c[1] if c[0] <= 0.3 else c[0]))
            if best[0] > 0.62:
                self.pieces.remove(e)
                print(f"  no room: {e['file']} {round(x / T, 1)},{round(y / T, 1)}")
                continue
            dx, dy = steps[best[1]]
            e["chan"] = [round(x + dx * T), round(y + dy * T)]
            keep.append(self.box(e))
        for start, extra in self.mock.get("dress", {}).items():  # e.g. vines on every wall
            for e in [p for p in self.pieces if p["file"].startswith(start)]:
                size = e["co_px"][0] / T
                for file, wide, dx, dy in extra:
                    self.pieces.append(self.piece(file, e["chan"][0] / T + dx * size, e["chan"][1] / T + dy, wide * size, e["lop"], e["nhom"], e["lat"]))

    def read_ground(self):
        """What the ground painting shows in every quarter tile: way, water (also lava and clouds), road, grass, bare blocked spots."""
        cells = self.map["terrain"]
        road_red = self.mock.get("road_red", 256)
        rows, cols = len(cells) * Q, len(cells[0]) * Q
        with Image.open(profiles.ROOT / self.data["sources"]["ground"]) as im:
            small = im.convert("RGB").resize((cols // Q, rows // Q), Image.Resampling.BOX)
            painted = im.convert("RGB").resize((cols, rows), Image.Resampling.BOX)
            wet = light.water_mask(im.convert("RGB").resize((cols * 4, rows * 4)), self.data["light"]["water_blue_over_red"]).resize((cols, rows)).load()
        spots = [(y, x) for y in range(rows) for x in range(cols)]
        way = {(y, x) for y, x in spots if cells[y // Q][x // Q] not in "#~F"}
        by_colour = self.mock.get("water_by_colour", True)  # off where the ground itself is as blue as water
        water = {(y, x) for y, x in spots if (by_colour and wet[x, y] > 110) or cells[y // Q][x // Q] == "~"}
        fine = painted.load()
        road = {(y, x) for y, x in way if fine[x, y][0] > road_red}
        if self.mock.get("lava"):  # only where a region says so: red soil and orange roofs have the colour of lava
            water |= {(y, x) for y, x in spots if fine[x, y][0] > 125 and fine[x, y][0] > fine[x, y][2] * 2.1}
        if self.short:  # nothing is scattered on a bridge
            road |= {(y, x) for y, x in way if cells[y // Q][x // Q] == "="}
        if self.mock.get("clouds"):
            water |= {(y, x) for y, x in spots if (y, x) not in way and fine[x, y][2] >= fine[x, y][0] - 4}
            land, edge = set(way), list(way)  # a warm glow between the clouds is no land: land hangs together with the way
            while edge:
                y, x = edge.pop()
                near = [p for p in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)) if 0 <= p[0] < rows and 0 <= p[1] < cols and p not in land and p not in water]
                land.update(near)
                edge += near
            water |= set(spots) - land
        limit = mock_region.two_shades([fine[x, y][0] for y, x in way - road - water])
        self.ground = {"way": way, "water": water, "road": road, "grass": {(y, x) for y, x in way - road - water if fine[x, y][0] < limit},
                       "open": {p for p in spots if p not in way and mock_guide.looks_open(small, p[1] // Q, p[0] // Q)}}
        return rows, cols, spots

    def fill(self, keep):
        rows, cols, spots = self.size
        way, water, road, grass, open_ = (self.ground[k] for k in ("way", "water", "road", "grass", "open"))
        off_way, off_rest = far(rows, cols, way), far(rows, cols, set(spots) - way)
        taken = []

        def share(b, where):
            ys = range(max(0, int(b[1] * Q)), min(rows, math.ceil(b[3] * Q)))
            xs = range(max(0, int(b[0] * Q)), min(cols, math.ceil(b[2] * Q)))
            return sum((y, x) in where for y in ys for x in xs) / max(1, len(ys) * len(xs))

        held = self.lay_kept(keep, taken)
        for step, rule in enumerate(self.mock["fill"]):
            on = rule.get("on", "blocked")
            ground = {"blocked": lambda p: p not in way and p not in water, "way": lambda p: p in way and p not in water and p not in road,
                      "grass": lambda p: p in grass, "open": lambda p: p in open_ and p not in water, "water": lambda p: p in water and p not in way}[on]
            reach = off_rest if on in ("way", "grass") else off_way
            lo, hi = rule["reach"]
            order = [p for p in spots if ground(p) and lo <= reach[p[0]][p[1]] <= hi]
            self.rng.shuffle(order)
            made = held.get(step, 0)
            for y, x in order:
                if made >= rule.get("most", 10**6):
                    break
                fx, fy = (x + self.rng.random()) / Q, (y + self.rng.random()) / Q
                if any((fx - a) ** 2 + ((fy - b) * 1.35) ** 2 < max(min(gap, 1.2), rule["gap"]) ** 2 for a, b, gap in taken):
                    continue
                file, wide, _, *crown = self.rng.choices(rule["pick"], [p[2] for p in rule["pick"]])[0]
                k, flip, group = self.rng.choice(rule.get("vary", [0.86, 1, 1.12])), self.rng.random() < 0.5, f"moc{step}-{'n' if held else ''}{made}"
                layer = rule.get("layer", 2)
                parts = [self.piece(file, fx, fy, wide * k, layer, group, flip, them=True)]
                if crown:
                    c = crown[0]
                    parts.append(self.piece(c["file"], fx + c.get("dx", 0) * k * (-1 if flip else 1), fy - c["up"] * k, c["wide"] * k, 3, group, flip, them=True))
                shown = [self.box(p) for p in parts]
                if any(min(b[2], r[2]) - max(b[0], r[0]) > 0.15 and min(b[3], r[3]) - max(b[1], r[1]) > 0.15 for b in shown for r in keep):
                    continue
                if on in ("blocked", "open") and max(share(b, way) for b in shown) > rule["over"]:
                    continue
                if self.short and on != "water" and max(share(b, water) for b in shown) > rule.get("wet", 0.1):
                    continue
                taken.append((fx, fy, rule["gap"]))
                self.pieces += parts
                made += 1
            print(f"  fill {step}: {made}")

    def lay_kept(self, keep, taken):
        """The growth of an approved layout (layouts/<map>.json, keep_layout.py) laid down again as it was, but for what now
        touches an object or a creature. Answers how many clumps of each fill rule are there; the rules then only fill holes."""
        path = self.path.parent.parent / "layouts" / self.path.name
        if not path.exists():
            return {}
        groups, held = {}, {}
        for file, rows in profiles.read_json(path, "layout").items():
            for x, y, w, h, ax, ay, layer, flip, name in rows:
                groups.setdefault(name, []).append({"file": file, "chan": [x, y], "lop": layer, "co_px": [w, h], "neo_px": [ax, ay], "lat": bool(flip), "nhom": name, "them": True})
        left = 0
        for name, parts in groups.items():
            shown = [self.box(p) for p in parts]
            if any(min(b[2], r[2]) - max(b[0], r[0]) > 0.15 and min(b[3], r[3]) - max(b[1], r[1]) > 0.15 for b in shown for r in keep):
                left += 1
                continue
            step = int(name[3:].split("-")[0])
            held[step] = held.get(step, 0) + 1
            taken.append((parts[0]["chan"][0] / T, parts[0]["chan"][1] / T, self.mock["fill"][step]["gap"]))
            self.pieces += parts
        print(f"  kept layout: {len(groups) - left} clumps, {left} in the way")
        return held

    def follow_groups(self):
        """The creatures and their walk checks follow maps.json: groups that were added, moved or changed."""
        old = self.data["monsters"]
        self.data["monsters"] = creature.listed(self.map, old)
        ids = {m["id"] for m in old} | {g["id"] for g in self.map["groups"]}
        checks = [c for c in self.data["walk"]["checks"] if c["label"] not in ids]
        closed, opened = (reachable(self.map, shut) for shut in (True, False))
        for m in self.data["monsters"]:
            tile = (m["feet"][0] // T, m["feet"][1] // T)
            checks.append({"label": m["id"], "at": [m["feet"][0] // 2, m["feet"][1] // 2], "closed": tile in closed, "open": tile in opened})
        self.data["walk"]["checks"] = checks
        big = {g["id"] for g in self.map["groups"] if g.get("kind") in ("boss", "subboss", "elite")}  # the stain under the strong ones
        self.data["corruption"]["stains"] = [[*m["feet"], 120, 44] for m in self.data["monsters"] if m["id"] in big]

    def save(self):
        """Written beside the profile, then moved over it: Windows may hold the file for a moment (another tool reads it)."""
        fresh = self.path.with_suffix(".tmp")
        fresh.write_text(json.dumps(self.data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
        for wait in (0.3, 0.6, 1.2, 2.4, 0):
            try:
                fresh.replace(self.path)
                return
            except OSError:
                if not wait:
                    raise
                time.sleep(wait)

    def run(self):
        self.follow_groups()
        self.place()
        shown = self.dress_objects()
        self.uncover(shown)
        # the ring the game draws round an object lies on the ground about its foot: nothing grows into it
        rings = [(b[0] - 0.35, b[1], b[2] + 0.35, b[3] + 0.6) for b in shown]
        keep = rings + [self.box(e) for e in self.pieces if not e.get("an_khi") and not any(e is x for x in self.loose)]
        if "decks" in self.mock:
            self.data["decks"] = self.mock["decks"]
        keep += [(b[0] - 0.1, b[1], b[2] + 0.1, b[3] + 0.15) for b in self.bodies()]
        keep += [(x, y, x + w, y + h) for x, y, w, h in self.mock.get("clear", [])]
        keep += [(c["x"], c["y"], c["x"] + c["w"], c["y"] + c["h"]) for c in self.map["covers"]]
        self.size = self.read_ground()
        self.settle(keep)
        self.fill(keep)
        self.data["pieces"] = self.pieces
        self.data["dressed"] = True
        self.data["light"]["grade"].update(self.mock.get("grade", {}))
        looks = self.mock.get("retouch", {})  # by the start of the file name
        used = sorted({e["file"] for e in self.pieces} | set(self.data["objects"]["sources"]) | {d["file"] for d in self.data.get("decks", [])})
        self.data["retouch"] = {f: spec for f in used for start, spec in looks.items() if f.startswith(start)}
        self.save()
        print(f"{self.path.name}: {len(self.pieces)} pieces")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    Follower(sys.argv[1]).run()
