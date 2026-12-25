# Draft layouts of the new Adventure maps (docs/agent-loop/new-map-layouts/design.md): reads the hand-written plans
# docs/maps/atlas/plans/*.json, paints each map, links it to its neighbours on the shared world grid, and writes
#   maps_new.json (the new maps, full mapSchema), landmarks_new.json (the landmark block of each map),
#   world_atlas.json (+ rect and links of the new maps), maps_draft.json (+ the exits added to old maps).
# Run after atlas.py (which rewrites the two atlas files from content/): py scripts/art/map2d/atlas.py && py scripts/art/map2d/newmaps.py
# Nothing in content/ changes. No randomness: the same plans always give the same bytes. Exit code 1 when a plan cannot be built.
import glob
import json
import os
import sys

from atomic_io import write_json
from atlas_carve import component, carve, rects
from newmaps_paint import WALK, paint
from newmaps_place import EXIT_W, FACING, arrival, close_border, exit_rect, mouth_cells, open_exit, place_objects, side_of

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
ATLAS = os.path.join(ROOT, "docs", "maps", "atlas")
OPP = {"E": "W", "W": "E", "N": "S", "S": "N"}


def read(path):
    return json.load(open(path, encoding="utf-8"))


def write(path, data):
    write_json(path, data, final_newline=True)


def world_start(pos, side, at):
    return (pos[1] if side in "EW" else pos[0]) + at - EXIT_W // 2


def short_of(mid):
    return mid.replace("map_", "")


def resolve_exits(plans, world):
    """Every exit of every new map and of the old maps they join: rects, links, deferred ones (target not drawn yet)."""
    new_ids = {p["id"] for p in plans}
    ex = {p["id"]: {} for p in plans}  # map id -> exit id -> exit dict (no arrival yet)
    old_added, links, deferred = {}, {}, []
    decl = {(p["id"], e["to"]): e for p in plans for e in p["exits"]}
    for p in plans:
        pos, (cols, rows) = p.get("pos"), p["size"]
        for e in p["exits"]:
            b = e["to"]
            if p.get("layer") == "under":  # an underground map joins a surface map through a mouth inside it, not a shared edge
                mouth = e["mouth"]
                ex[p["id"]][e["id"]] = dict(exit_rect(cols, rows, e["side"], e["at"]), id=f"exit_{p['short']}_{e['id']}", to=b,
                                            facing=FACING[e["side"]], kind=e.get("kind", "tunnel"))
                old_added.setdefault(b, []).append(dict({k: mouth[k] for k in "xywh"}, id=mouth["id"], to=p["id"], facing=mouth["facing"],
                                                        kind=mouth.get("kind", "tunnel")))
                continue
            if b not in world["maps"]:
                deferred.append(f"{p['id']} exit {e['id']} -> {b}: target not drawn yet")
                continue
            ex[p["id"]][e["id"]] = dict(exit_rect(cols, rows, e["side"], e["at"]), id=f"exit_{p['short']}_{e['id']}", to=b,
                                        **({"lock": e["lock"]} if "lock" in e else {}), facing=FACING[e["side"]], kind=e.get("kind", "trail"))
            start = world_start(pos, e["side"], e["at"])
            bpos = (world["maps"][b]["x"], world["maps"][b]["y"])
            bside = OPP[e["side"]]
            twin = decl.get((b, p["id"]))
            if twin is None:  # the other side is made from this one: same world tiles
                bat = start + EXIT_W // 2 - (bpos[1] if bside in "EW" else bpos[0])
                back = e.get("back", {})
                rect = exit_rect(world["maps"][b]["cols"], world["maps"][b]["rows"], bside, bat)
                spec = dict(rect, id=back.get("id", f"exit_{short_of(b)}_{short_of(p['id'])}"), to=p["id"], facing=FACING[bside],
                            kind=back.get("kind", e.get("kind", "trail")), **({"lock": back["lock"]} if "lock" in back else {}))
                if b in new_ids:
                    ex[b][spec["id"]] = spec
                else:
                    old_added.setdefault(b, []).append(spec)
            key = tuple(sorted((p["id"], b)))
            if key not in links:
                a_side = e["side"] if key[0] == p["id"] else bside
                links[key] = {"a": key[0], "b": key[1], "side_a": a_side, "side_b": OPP[a_side], "world_start": start, "w": EXIT_W}
    return ex, old_added, list(links.values()), deferred


def spawn_name(src):
    return "spawn_from_" + short_of(src)


def build_old(old_added, content, draft, world, plans_by_id):
    """Add the new exits (and their arrival spawns) to old maps in the draft: close the way in, carve a road to the main area."""
    fails = []
    for mid, specs in old_added.items():
        m = content[mid]
        d = draft[mid]
        g = [list(r) for r in d["terrain"]]
        proto = dict(m, terrain=d["terrain"])
        ids = {s["id"] for s in specs}
        d["exits"] = [e for e in d["exits"] if e["id"] not in ids]
        for s in specs:
            side = side_of(m["cols"], m["rows"], s)
            if not carve(proto, g, s, side):
                fails.append(f"{mid}: no road from new exit {s['id']}")
            tp = plans_by_id[s["to"]]
            back = next(e for e in tp["_exits"].values() if e["to"] == mid)
            ax, ay = arrival(tp["size"][0], tp["size"][1], back)
            s.update(arriveX=ax, arriveY=ay, arrive=spawn_name(mid))
            d["exits"].append(s)
            sx, sy = arrival(m["cols"], m["rows"], s)
            sp = {"id": spawn_name(s["to"]), "nameVi": "Từ " + tp["nameVi"], "x": sx, "y": sy, "facing": back["facing"]}
            d["spawns"] = [q for q in d["spawns"] if q["id"] != sp["id"]] + [sp]
        d["terrain"] = ["".join(r) for r in g]
    return fails


def build_map(p, exits, plans_by_id, old_added, content, tables, fails):
    cols, rows = p["size"]
    g = paint(p)
    lm = p["landmark"]
    for j in range(lm["h"]):
        for i in range(lm["w"]):
            g[lm["y"] + j][lm["x"] + i] = "#"
    keep = rects(list(exits.values()))
    close_border(g, keep)
    for e in exits.values():
        open_exit(g, e, side_of(cols, rows, e))
    sx, sy = p["spawn"]
    px, py = p["portal"]
    gates = [{"x": q["x"], "y": q["y"], "w": q["w"], "h": q["h"]} for q in p["objects"].get("gates", [])]
    covers = [{"x": q["x"], "y": q["y"], "w": q["w"], "h": q["h"]} for q in p["objects"].get("covers", [])]
    for gt in gates:  # the ground under a gate is walkable
        for (x, y) in rects([gt]):
            g[y][x] = g[y][x] if g[y][x] in WALK else "."
    proto = {"spawn": {"x": sx, "y": sy}, "gates": gates, "covers": covers}
    main = component(g, (sx, sy), rects(gates))
    for e in exits.values():
        if not any((e["x"] + dx, e["y"] + dy) in main for dx in range(e["w"]) for dy in range(e["h"])):
            if not carve(proto, g, e, side_of(cols, rows, e)):
                fails.append(f"{p['id']}: no road from exit {e['id']}")
    spawns, avoid = [], {(sx, sy)} | {(px + i, py + j) for i in (0, 1) for j in (0, 1)}
    for src, tp in plans_by_id.items():  # arrivals from neighbours: named spawns one tile in from the matching exit
        for e in tp["_exits"].values():
            if e["to"] == p["id"]:
                back = next(q for q in exits.values() if q["to"] == src)
                ax, ay = arrival(cols, rows, back)
                spawns.append({"id": spawn_name(src), "nameVi": "Từ " + tp["nameVi"], "x": ax, "y": ay, "facing": e["facing"]})
                avoid.add((ax, ay))
    for src, specs in old_added.items():  # arrivals from old maps
        for e in (q for q in specs if q["to"] == p["id"]):
            back = next(q for q in exits.values() if q["to"] == src)
            ax, ay = arrival(cols, rows, back)
            spawns.append({"id": spawn_name(src), "nameVi": "Từ " + content[src]["nameVi"], "x": ax, "y": ay, "facing": e["facing"]})
            avoid.add((ax, ay))
    for e in exits.values():
        avoid |= mouth_cells(e, side_of(cols, rows, e))
    moves = []
    obj = place_objects(p, g, tables, avoid, moves)
    m = {"id": p["id"], "zoneId": p["zone"], "nameVi": p["nameVi"], "corruption": p["corruption"], "tile": 40, "cols": cols, "rows": rows,
         "terrain": ["".join(r) for r in g], "spawn": {"x": sx, "y": sy}, "spawns": spawns, "portal": {"x": px, "y": py},
         "exits": list(exits.values()), "props": [], "groups": obj["groups"], "chests": obj["chests"], "nodes": obj["nodes"],
         "gates": obj["gates"], "covers": obj["covers"], "puzzles": obj["puzzles"], "springs": obj["springs"], "npcs": obj["npcs"],
         "lore": obj["lore"]}
    return m, moves


def main():
    plans, tables_of = [], {}
    for path in sorted(glob.glob(os.path.join(ATLAS, "plans", "*.json"))):
        data = read(path)
        for p in data["maps"]:
            p["zone"] = p.get("zone", data["zone"])  # a file holds one zone; a map may name its own zone and chest tables
            tables_of[p["id"]] = p.get("tables", data["tables"])
            plans.append(p)
    world, draft = read(os.path.join(ATLAS, "world_atlas.json")), read(os.path.join(ATLAS, "maps_draft.json"))
    content = {m["id"]: m for m in read(os.path.join(ROOT, "content", "adventure", "maps.json"))["maps"]}
    world["mouths"] = []
    for p in plans:
        if p.get("layer") == "under":  # no place on the shared grid
            world["underground"] = sorted(set(world["underground"]) | {p["id"]})
            world["mouths"].extend(dict(map=e["to"], x=e["mouth"]["x"], y=e["mouth"]["y"], w=e["mouth"]["w"], h=e["mouth"]["h"],
                                                       to=p["id"]) for e in p["exits"])
            continue
        world["maps"][p["id"]] = {"x": p["pos"][0], "y": p["pos"][1], "cols": p["size"][0], "rows": p["size"][1], "zone": p["zone"],
                                  "name": p["nameVi"], "locked": False, "new": True}
    ex, old_added, links, deferred = resolve_exits(plans, world)
    by_id = {p["id"]: p for p in plans}
    for p in plans:
        p["_exits"] = ex[p["id"]]
    fails = []
    # arrivals of every exit: the tile one in from its twin's mouth
    for p in plans:
        for e in p["_exits"].values():
            tp = by_id.get(e["to"])
            cols, rows = (tp["size"] if tp else (content[e["to"]]["cols"], content[e["to"]]["rows"]))
            tw = (tp["_exits"].values() if tp else [x for x in old_added.get(e["to"], [])])
            back = next((q for q in tw if q["to"] == p["id"]), None)
            if back is None:
                fails.append(f"{p['id']} exit {e['id']}: no twin on {e['to']}")
                continue
            ax, ay = arrival(cols, rows, back)
            e.update(arriveX=ax, arriveY=ay, arrive=spawn_name(p["id"]))
    fails += build_old(old_added, content, draft, world, by_id)
    maps, marks, moves = [], [], []
    for p in plans:
        m, mv = build_map(p, p["_exits"], by_id, old_added, content, tables_of[p["id"]], fails)
        maps.append(m)
        moves += mv
        marks.append(dict(p["landmark"], map=p["id"]))
    by_link = {(ln["a"], ln["b"]): ln for ln in world["links"]}
    for ln in links:
        by_link[(ln["a"], ln["b"])] = ln
    world["links"] = list(by_link.values())
    write(os.path.join(ATLAS, "maps_new.json"), {"maps": maps})
    write(os.path.join(ATLAS, "landmarks_new.json"), {"landmarks": marks})
    write(os.path.join(ATLAS, "world_atlas.json"), world)
    write(os.path.join(ATLAS, "maps_draft.json"), draft)
    for line in deferred + moves + fails:
        print(line)
    print(f"{len(maps)} new maps, {len(links)} new links, {len(old_added)} old maps edited")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
