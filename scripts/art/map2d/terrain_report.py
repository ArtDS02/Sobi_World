"""The report of terrain.py: which tiles change, which objects of maps.json would stand on blocked ground (with a
proposed tile) and reachability; the painting measures and the overlay picture come from terrain_views.py.
Reads only. The reachability rules mirror src/areas/adventure/logic/maps.ts (blockedTiles, usableFrom).
"""

import math
from collections import namedtuple

from PIL import Image

import terrain_grid
import terrain_views as views
import walk

# kind: thing kinds of the rules, plus prop / group / spawn / spawnPoint / arrival
Obj = namedtuple("Obj", "id kind x y w h")
SOLID = ("chest", "node", "gate", "puzzle", "spring", "npc", "lore", "shrine", "portal", "prop")  # block their tiles
CLEAR = 0.10  # a tile counts as clear of pictures when standing pieces cover at most this share of it
# each element gate and the one thing that must stay out of reach until it is open
BEHIND = {"gate_f2_vines": "chest_f2_vines", "gate_f2_boulder": "chest_f2_boulder"}


def objects(area, others, props):
    found = [Obj("spawn_default", "spawn", area["spawn"]["x"], area["spawn"]["y"], 1, 1)]
    found += [Obj(s["id"], "spawnPoint", s["x"], s["y"], 1, 1) for s in area.get("spawns", [])]
    found.append(Obj("portal", "portal", area["portal"]["x"], area["portal"]["y"], 2, 2))
    for key, kind in (("exits", "exit"), ("gates", "gate")):
        found += [Obj(o["id"], kind, o["x"], o["y"], o["w"], o["h"]) for o in area.get(key, [])]
    for key, kind in (("chests", "chest"), ("nodes", "node"), ("puzzles", "puzzle"), ("springs", "spring"),
                      ("npcs", "npc"), ("lore", "lore")):
        found += [Obj(o["id"], kind, o["x"], o["y"], 1, 1) for o in area.get(key, [])]
    if area.get("shrine"):
        found.append(Obj(area["shrine"]["id"], "shrine", area["shrine"]["x"], area["shrine"]["y"], 2, 2))
    found += [Obj(p["prop"], "prop", p["x"], p["y"], props[p["prop"]]["w"], props[p["prop"]]["h"]) for p in area["props"]]
    found += [Obj(g["id"], "group", g["x"], g["y"], 1, 1) for g in area["groups"]]
    for other in others:
        found += [Obj(f"arrival {other['id']}/{e['id']}", "arrival", e["arriveX"], e["arriveY"], 1, 1)
                  for e in other.get("exits", []) if e.get("to") == area["id"]]
    return found


def tiles_of(o):
    return [(x, y) for y in range(o.y, o.y + o.h) for x in range(o.x, o.x + o.w)]


def flood(ground, found, opened):
    """Tiles reached from the default spawn: walkable terrain minus solid objects (opened gates are gone)."""
    blocked = {t for o in found if o.kind in SOLID and o.id not in opened for t in tiles_of(o)}
    start = next((o.x, o.y) for o in found if o.kind == "spawn")
    if start in blocked or start not in ground:
        return set()
    seen, todo = {start}, [start]
    while todo:
        x, y = todo.pop()
        for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if n in ground and n not in blocked and n not in seen:
                seen.add(n)
                todo.append(n)
    return seen


def reached(o, reach):
    if o.kind in ("group", "spawn", "spawnPoint", "arrival"):
        return (o.x, o.y) in reach
    for y in range(o.y - 1, o.y + o.h + 1):
        for x in range(o.x - 1, o.x + o.w + 1):
            within = o.x <= x < o.x + o.w and o.y <= y < o.y + o.h
            corner = x in (o.x - 1, o.x + o.w) and y in (o.y - 1, o.y + o.h)
            if not corner and not (within and o.kind != "exit") and (x, y) in reach:
                return True
    return False


def reach_problems(ground, found):
    """(lines, number of failures) of the reach rules of the design (section A)."""
    lines, failed = [], 0
    gates = [o.id for o in found if o.kind == "gate"]
    shut = flood(ground, found, set())
    for o in found:
        locked = o.id in BEHIND.values()
        ok = reached(o, shut) != locked
        failed += not ok
        if not ok:
            lines.append(f"  FAIL {o.id}: {'reachable with every gate closed (leak)' if locked else 'not reachable with the gates closed'}")
    for gate in gates:
        got = reach_one(ground, found, gate, BEHIND.get(gate))
        failed += not got
        lines.append(f"  {'ok  ' if got else 'FAIL'} open {gate} only -> {BEHIND.get(gate)} {'reachable' if got else 'NOT reachable'}")
    lines.append(f"  reach: {len(found)} objects checked with the gates closed, {failed} failing"
                 f" ({', '.join(BEHIND.values())} must be locked)")
    return lines, failed


def reach_one(ground, found, gate, chest):
    target = next((o for o in found if o.id == chest), None)
    return target is not None and reached(target, flood(ground, found, {gate}))


def covered(pictures, o):
    """Share of the object's tiles hidden under standing pictures (the worst tile)."""
    return max(pictures.crop((x * 40, y * 40, x * 40 + 40, y * 40 + 40)).histogram()[255] / 1600 for x, y in tiles_of(o))


def proposals(area, ground, found, asked, pictures):
    """For each object that stands on blocked terrain, or that walk.moves asks to move: the nearest tile (or the asked
    "to") where it fits, overlaps nothing and is reached as expected; an asked move without "to" also needs a tile clear
    of pictures. Exits stay on their edge. Returns (moves {id: Obj}, reasons {id: text}, the layout with the moves)."""
    layout = list(found)
    moves, reasons = {}, {}
    cols, rows = area["cols"], area["rows"]
    for i, o in enumerate(found):
        want = asked.get(o.id)
        stuck = ", ".join(f"{x},{y}" for x, y in tiles_of(o) if (x, y) not in ground)
        unseen = want is not None and "to" not in want and covered(pictures, o) > CLEAR
        astray = want is not None and "to" in want and [o.x, o.y] != want["to"]
        if not (stuck or unseen or astray):
            continue
        why = [f"blocked tiles {stuck}"] if stuck else []
        if unseen or astray:
            why.append(want["why"] + (f" ({covered(pictures, o):.0%} of its tile under pictures)" if unseen else ""))
        reasons[o.id] = "; ".join(why)
        spots = sorted(((x, y) for y in range(rows - o.h + 1) for x in range(cols - o.w + 1)),
                       key=lambda p: ((p[0] - o.x) ** 2 + (p[1] - o.y) ** 2, p[1], p[0]))
        if want and "to" in want:
            spots = [tuple(want["to"])]
        for x, y in spots:
            moved = o._replace(x=x, y=y)
            if want and "to" not in want and covered(pictures, moved) > CLEAR:
                continue
            cells = set(tiles_of(moved))
            if not cells <= ground:
                continue
            if o.kind == "exit":
                if (o.w == 1 and x != o.x) or (o.h == 1 and y != o.y):
                    continue
            elif x < 1 or y < 1 or x + o.w > cols - 1 or y + o.h > rows - 1:
                continue
            rivals = [r for r in layout if r.id != o.id and (r.kind in SOLID or (o.kind in SOLID and r.kind != "exit")
                                                           or (o.kind in ("spawnPoint", "arrival") and r.kind == "group"))]
            if any(cells & set(tiles_of(r)) for r in rivals):
                continue
            trial = layout[:i] + [moved] + layout[i + 1:]
            locked = o.id in BEHIND.values()
            if reached(moved, flood(ground, trial, set())) == locked:
                continue
            moves[o.id], layout[i] = moved, moved
            break
    return moves, reasons, layout


def picture_cover(scene):
    """Where standing pictures (layers 2 and 3) are, at game size; a prop's own picture does not count."""
    cover = Image.new("L", scene.size, 0)
    for e in scene.closed_view():
        if e["lop"] in (2, 3) and not e.get("prop"):
            solid = scene.sprite(e).getchannel("A").point(lambda v: 255 if v > 100 else 0)
            cover.paste(255, (e["chan"][0] - e["neo_px"][0], e["chan"][1] - e["neo_px"][1]), solid)
    return cover.resize((scene.size[0] // 2, scene.size[1] // 2), Image.Resampling.NEAREST)


def footing_stats(scene, ground):
    """Footing centres on a walkable tile: [on walkable, all] for every footing and for the solid (pinned) ones."""
    every, solid = [0, 0], [0, 0]
    for e in scene.closed_view():
        for (cx, cy, rx, _), k in walk.piece_footings(scene, e):
            at = (int(cx // 40), int(cy // 40))
            if 0 <= at[0] < scene.size[0] // 80 and 0 <= at[1] < scene.size[1] // 80:
                for tally in [every] + ([solid] if rx >= k.get("pin_min_rx", 1e9) else []):
                    tally[0] += at in ground
                    tally[1] += 1
    return every, solid


def named(tiles):
    return " ".join(f"{x},{y}" for x, y in sorted(tiles, key=lambda t: (t[1], t[0]))) or "none"


def build(scene, area, areas, props, walkable, grid, pack):
    rows, fine, water = grid.rows, grid.fine, grid.water
    old = area["terrain"]
    ground = {(x, y) for y, row in enumerate(rows) for x, c in enumerate(row) if c in walkable}
    found = objects(area, areas, props)
    cells = [(x, y, old[y][x], rows[y][x]) for y in range(area["rows"]) for x in range(area["cols"])]
    opened = [(x, y) for x, y, a, b in cells if a not in walkable and b in walkable]
    closed = [(x, y) for x, y, a, b in cells if a in walkable and b not in walkable]
    decked = [(x, y) for x, y, a, b in cells if b == "="]
    lines = [f"terrain of {area['id']} ({area['cols']}x{area['rows']} tiles) from scene walk block"]
    lines += views.pixel_fit(scene, fine) + views.road_widths(scene, area, ground, fine)

    spans = lambda hits: "; ".join(f"y{y}: " + ",".join(str(x) for x, yy in hits if yy == y) for y in sorted({y for _, y in hits}))
    lines += [f"[tiles] blocked -> walkable: {len(opened)} ; walkable -> blocked: {len(closed)} ; "
              f"any character changed: {sum(a != b for *_, a, b in cells)} ; walkable now: {len(ground)}",
              f"  blocked -> walkable (x per row) {spans(opened)}",
              f"  walkable -> blocked (x per row) {spans(closed)}"]
    every, solid = footing_stats(scene, ground)
    lines += [f"[rules] tiles blocked by a solid footing (pin): {len(grid.pinned)}: {named(grid.pinned)}",
              f"  spurs blocked: {len(grid.spurs)}: {named(grid.spurs)}",
              f"  footing centres on a walkable tile: {every[0]} of {every[1]} ; of the solid ones: {solid[0]} of {solid[1]}"]
    stale_deck = sum(b == "=" and not any(terrain_grid.inside(p, (x + 0.5) * 40, (y + 0.5) * 40) for p in scene.data["walk"]["bridges"])
                     for x, y, _, b in cells)
    dry_water = sum(b == "~" and water[y][x] < 8 for x, y, _, b in cells)
    wet_other = sum(b not in walkable and b != "~" and water[y][x] >= 8 for x, y, _, b in cells)
    lines.append(f"  characters kept by the keep-old rule that do not match the painting: '=' off a deck {stale_deck}, "
                 f"'~' on a tile that is mostly not water {dry_water}, mostly water but not '~' {wet_other}; deck tiles '=' {len(decked)}")

    for gate in scene.data["walk"]["gates"]:
        o = next((o for o in found if o.id == gate["id"]), None)
        same = o and gate["band"] == [o.x * 40, o.y * 40, (o.x + o.w) * 40, (o.y + o.h) * 40]
        lines.append(f"  scene gate band {gate['id']}: {'matches maps.json' if same else 'DIFFERS from maps.json'}")

    pictures = picture_cover(scene)
    asked = {m["id"]: m for m in scene.data["walk"].get("moves", [])}
    moves, reasons, layout = proposals(area, ground, found, asked, pictures)
    lines.append(f"[objects] to move: {len(reasons)} of {len(found)}")
    for o in (o for o in found if o.id in reasons):
        to = moves.get(o.id)
        lines.append(f"  {o.id} ({o.kind} {o.w}x{o.h}) at {o.x},{o.y}: {reasons[o.id]} -> "
                     + (f"proposed {to.x},{to.y} (moves {math.dist((o.x, o.y), (to.x, to.y)):.1f} tiles, "
                        f"{covered(pictures, to):.0%} under other pictures)" if to else "NO PROPOSAL"))
    lines.append("[reach] objects where maps.json has them today, new terrain:")
    lines += reach_problems(ground, found)[0]
    solid_tiles = {t for o in layout if o.kind in SOLID and o.kind != "gate" for t in tiles_of(o)}
    orphans = ground - flood(ground, layout, set(BEHIND)) - solid_tiles
    lines.append(f"[orphans] walkable tiles nobody reaches with every gate open (proposed layout): {len(orphans)}: {named(orphans)}")
    lines.append("[reach] with the proposed tiles applied, new terrain:")
    lines += reach_problems(ground, layout)[0]
    for cover in area.get("covers", []):
        inner = [o.id for o in layout if o.id == "chest_f2_hidden" and cover["x"] <= o.x < cover["x"] + cover["w"]
                 and cover["y"] <= o.y < cover["y"] + cover["h"]]
        lines.append(f"  {'ok  ' if inner else 'FAIL'} chest_f2_hidden under {cover['id']}")
    shown = (area, found, moves, ground, opened, closed)
    painting = scene.ground.resize((scene.size[0] // 2, scene.size[1] // 2), Image.Resampling.LANCZOS)
    drawn = {"": views.overlay(painting, *shown)}
    if pack:
        full = views.composite(pack)
        drawn["-luoi"] = views.overlay(full, *shown)
        for crop in scene.data["walk"].get("review_crops", []):
            drawn[f"-cat-{crop['name']}"] = views.overlay(full, *shown, tiles=crop["tiles"], zoom=2)
    return lines, drawn
