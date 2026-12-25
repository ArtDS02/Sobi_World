# Exits, arrivals and gameplay objects of a new map (newmaps.py). Exits are 4 tiles wide (rect), their mouth on the edge is 5
# tiles wide and a 5 x 3 road funnel leads in (design §G1, paintable maps); objects
# are placed at the plan's hand-picked tiles and moved to the nearest free walkable tile when needed (every move over 2
# tiles is reported and counted by the metrics, which must find none). Pure and deterministic.
from newmaps_paint import WALK, put

# The travellers of the new areas (decision 107), by the area's short name.
NPC_EVENT = {"l1": "event_clock_winder", "l2": "event_fountain_keeper", "v4": "event_dream_mender", "s4": "event_cloud_herder", "t1": "event_shell_guide"}

SIDES = {"W": (1, 0), "E": (-1, 0), "N": (0, 1), "S": (0, -1)}  # inward direction of an edge
FACING = {"E": "right", "W": "left", "N": "up", "S": "down"}
EXIT_W = 4  # exit rect width (design §G1)
FUNNEL = (5, 5, 5)  # road width at depth 0, 1, 2 from the mouth, centred on the exit's middle tile
GIFT = {"elite": {"item_adv_exp_small": 4, "item_potion_mana": 2}, "subboss": {"item_adv_exp_small": 5, "item_skill_scroll": 1},
        "boss": {"item_adv_exp_medium": 3, "item_potion_battle": 2}}


def exit_rect(cols, rows, side, at, w=EXIT_W):
    s = at - w // 2
    return {"E": {"x": cols - 1, "y": s, "w": 1, "h": w}, "W": {"x": 0, "y": s, "w": 1, "h": w},
            "N": {"x": s, "y": 0, "w": w, "h": 1}, "S": {"x": s, "y": rows - 1, "w": w, "h": 1}}[side]


def side_of(cols, rows, e):
    if e["x"] <= 0:
        return "W"
    if e["x"] + e["w"] >= cols:
        return "E"
    return "N" if e["y"] <= 0 else "S"


def arrival(cols, rows, e):
    """The tile one in from the middle of an exit's mouth (where the party lands coming through its twin)."""
    dx, dy = SIDES[side_of(cols, rows, e)]
    return e["x"] + dx + (e["w"] // 2 if e["h"] == 1 else 0), e["y"] + dy + (e["h"] // 2 if e["w"] == 1 else 0)


def open_exit(g, e, side):
    """Open the mouth and a ',' funnel three deep (5 wide) straight in from it."""
    dx, dy = SIDES[side]
    cols, rows = len(g[0]), len(g)
    horizontal = e["h"] == 1  # N / S mouth: runs along x
    mid = (e["x"] + e["w"] // 2) if horizontal else (e["y"] + e["h"] // 2)
    for k, width in enumerate(FUNNEL):
        for s in range(-(width // 2), width // 2 + 1):
            x, y = (mid + s, e["y"] + dy * k) if horizontal else (e["x"] + dx * k, mid + s)
            if 0 <= x < cols and 0 <= y < rows and (k == 0 or (1 <= x < cols - 1 and 1 <= y < rows - 1)):
                g[y][x] = ","


def mouth_cells(e, side):
    """The 5 x 3 tiles at the mouth of an exit (nothing but road may stand there)."""
    dx, dy = SIDES[side]
    mid = (e["x"] + e["w"] // 2) if e["h"] == 1 else (e["y"] + e["h"] // 2)
    return {((mid + a, e["y"] + dy * k) if e["h"] == 1 else (e["x"] + dx * k, mid + a)) for k in range(3) for a in (-2, -1, 0, 1, 2)}


def close_border(g, keep):
    """The outer ring blocks except at exit mouths; water already there stays water."""
    rows, cols = len(g), len(g[0])
    for y in range(rows):
        for x in range(cols):
            if (x in (0, cols - 1) or y in (0, rows - 1)) and g[y][x] in WALK and (x, y) not in keep:
                g[y][x] = "#"


def snap(g, x, y, taken, maxr=8):
    """Nearest walkable tile not taken (inside the 1-tile margin) to (x, y): (x, y, distance). Ties: row, then column."""
    rows, cols = len(g), len(g[0])
    for r in range(maxr + 1):
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if max(abs(dx), abs(dy)) != r:
                    continue
                nx, ny = x + dx, y + dy
                if 1 <= nx < cols - 1 and 1 <= ny < rows - 1 and g[ny][nx] in WALK and (nx, ny) not in taken:
                    return nx, ny, r
    raise ValueError(f"no free tile near {x},{y}")


def pool_of(spec):
    e = spec["e"]
    if spec["k"] == "normal":
        n = len(e)
        return [{"weight": 3, "enemies": [f"enemy_{e[0]}"]}, {"weight": 2, "enemies": [f"enemy_{e[0]}", f"enemy_{e[1 % n]}"]}] + (
            [{"weight": 1, "enemies": [f"enemy_{k}" for k in e[:3]]}] if n > 1 else [])
    return [{"weight": 1, "enemies": [f"enemy_{k}" for k in e]}]


def group_of(gid, spec, x, y):
    out = {"id": gid, "x": x, "y": y, "kind": spec["k"]}
    if spec["k"] == "subboss":
        out["corruption"] = 4
    for key, plan_key in (("when", "when"), ("element2", "el2"), ("disguise", "disguise")):
        if plan_key in spec:
            out[key] = spec[plan_key]
    out["pool"] = pool_of(spec)
    if spec["k"] in GIFT:
        out["gift"] = GIFT[spec["k"]]
    if spec["k"] == "boss":
        out["table"] = "boss_mountain"
    return out


def place_objects(plan, g, tables, avoid, moves):
    """Build the gameplay lists of a map. `avoid` = tiles no object may take (spawn, portal, arrivals, exits' mouths)."""
    sh, ob = plan["short"], plan["objects"]
    taken, out = set(avoid), {}

    def put_point(kind, spec, make):
        x, y, d = snap(g, spec["x"], spec["y"], taken)
        if d > 2:
            moves.append(f"{plan['id']} {kind} {spec['id']}: moved {d} tiles ({spec['x']},{spec['y']} -> {x},{y})")
        elif d:
            moves.append(f"{plan['id']} {kind} {spec['id']}: moved {d} (small)")
        taken.add((x, y))
        spec["_at"] = (x, y)
        return make(x, y)

    for gt in ob.get("gates", []):  # gates stand where the plan put them: the ground under them is opened
        for j in range(gt["h"]):
            for i in range(gt["w"]):
                if g[gt["y"] + j][gt["x"] + i] not in WALK:
                    put(g, gt["x"] + i, gt["y"] + j, ".")
                taken.add((gt["x"] + i, gt["y"] + j))
    out["gates"] = [{"id": f"gate_{sh}_{q['id']}", "x": q["x"], "y": q["y"], "w": q["w"], "h": q["h"], "element": q["el"],
                     **({"look": q["look"]} if "look" in q else {})} for q in ob.get("gates", [])]
    out["covers"] = [{"id": f"cover_{sh}_{q['id']}", "x": q["x"], "y": q["y"], "w": q["w"], "h": q["h"], "look": q["look"]}
                     for q in ob.get("covers", [])]
    out["chests"] = [put_point("chest", q, lambda x, y, q=q: {"id": f"chest_{sh}_{q['id']}", "x": x, "y": y, "table": tables[q["type"]],
                                                                "type": q["type"]}) for q in ob.get("chests", [])]
    out["nodes"] = [put_point("node", q, lambda x, y, q=q: {"id": f"{q['kind']}_{sh}_{q['id']}", "x": x, "y": y, "kind": q["kind"],
                                                              "table": "herbs" if q["kind"] == "herb" else "ore_vein"}) for q in ob.get("nodes", [])]
    out["puzzles"] = [put_point("puzzle", q, lambda x, y, q=q: {"id": f"puzzle_{sh}_{q['id']}", "x": x, "y": y, "element": q["el"],
                                                                  "gate": f"gate_{sh}_{q['gate']}"}) for q in ob.get("puzzles", [])]
    out["springs"] = [put_point("spring", q, lambda x, y, q=q: {"id": f"spring_{sh}" + (f"_{q['id']}" if "id" in q else ""), "x": x, "y": y})
                      for q in ob.get("springs", [])]
    out["npcs"] = [put_point("npc", q, lambda x, y, q=q: {"id": f"npc_{sh}_{q['id']}", "x": x, "y": y, "event": NPC_EVENT[sh]})
                   for q in ob.get("npcs", [])]
    out["lore"] = [put_point("lore", q, lambda x, y, q=q: {"id": f"lore_{sh}_{q['id']}", "x": x, "y": y, "textVi": q["text"]})
                   for q in ob.get("lore", [])]
    # groups stand on walkable ground but do not block: they may share a tile only with nothing else of the map
    gtaken = set(avoid) | taken
    groups = []
    for q in ob.get("groups", []):
        x, y, d = snap(g, q["x"], q["y"], gtaken)
        if d > 2:
            moves.append(f"{plan['id']} group {q['id']}: moved {d} tiles ({q['x']},{q['y']} -> {x},{y})")
        gtaken.add((x, y))
        q["_at"] = (x, y)
        groups.append(group_of(f"g_{sh}_{q['id']}", q, x, y))
    out["groups"] = groups
    return out
