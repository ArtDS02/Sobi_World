# The paintable-map checks of design.md §G (U6) as plain functions over the merged map set; used by newmaps_metrics.py for every
# map but the locked Deep Forest (old maps of maps_draft.json, the underground ones included, and the new maps).
#   C12 (G1)  exits: an exit on the edge has a walkable mouth of >= 5 tiles along the edge round its middle tile and a 5 x 3
#             walkable funnel in; a linked exit is as wide as its link (4, or the locked map's own width); an exit inside the
#             map has an all-walkable 4 x 4 box touching it.
#   C13 (G2b, G2c) thin walkable tiles (in no all-walkable 4 x 4 box) <= 10 % of the walkable tiles; every bridge tile '=' sits in
#             an all-walkable 4 x 4 box (bridge >= 4 across; tiles under an element gate keep the gate's width) and every bridge
#             touches walkable ground.
#   C14 (G3)  water across the shared edges of touching surface maps, same rule as seams.py.
#   C5 old    the 5-wide road of C5 on an old map; a guardian behind an element gate only needs a 5 x 5 arena round it.
# Every check returns (ok, numbers) and never relaxes a threshold. Pure: no file access here.
import newmaps_checks as C
from seams import OPP, WATER, cell, edge_pairs, edge_water, kind_of

WALK = C.WALK
THIN_MAX = 0.10
IN = {"W": (1, 0), "E": (-1, 0), "N": (0, 1), "S": (0, -1)}


def side_of(m, e):
    if e["x"] <= 0:
        return "W"
    if e["x"] + e["w"] >= m["cols"]:
        return "E"
    if e["y"] <= 0:
        return "N"
    return "S" if e["y"] + e["h"] >= m["rows"] else "IN"


def walk(t, x, y):
    return 0 <= y < len(t) and 0 <= x < len(t[0]) and t[y][x] in WALK


def boxes4(t):
    rows, cols, cov = len(t), len(t[0]), set()
    for y in range(rows - 3):
        for x in range(cols - 3):
            if all(walk(t, x + i, y + j) for i in range(4) for j in range(4)):
                cov.update((x + i, y + j) for i in range(4) for j in range(4))
    return cov


def c12_exits(m, link_w):
    """`link_w`: exit id -> width of its world link (only exits on the shared world grid)."""
    t, bad, smallest = m["terrain"], [], 99
    cov = None
    for e in m["exits"]:
        side = side_of(m, e)
        if side == "IN":
            cov = cov if cov is not None else boxes4(t)
            ring = {(x, y) for x in range(e["x"] - 1, e["x"] + e["w"] + 1) for y in range(e["y"] - 1, e["y"] + e["h"] + 1)}
            if not ring & cov:
                bad.append(f"{e['id']}: no 4 x 4 ground before the mouth")
            continue
        along = e["h"] == 1
        mid = (e["x"] + e["w"] // 2) if along else (e["y"] + e["h"] // 2)
        dx, dy = IN[side]
        at = lambda s, k: (mid + s, e["y"] + dy * k) if along else (e["x"] + dx * k, mid + s)
        lo = hi = 0
        while walk(t, *at(lo - 1, 0)):
            lo -= 1
        while walk(t, *at(hi + 1, 0)):
            hi += 1
        opening = hi - lo + 1 if walk(t, *at(0, 0)) else 0
        smallest = min(smallest, opening)
        funnel = all(walk(t, *at(s, k)) for s in range(-2, 3) for k in range(3))
        if opening < 5 or not funnel:
            bad.append(f"{e['id']}: mouth {opening}, funnel 5x3 {'ok' if funnel else 'blocked'}")
        if e["id"] in link_w and e["w"] * e["h"] != link_w[e["id"]]:
            bad.append(f"{e['id']}: {e['w'] * e['h']} wide, link {link_w[e['id']]}")
    return not bad, {"smallest_mouth": smallest, "problems": bad}


def c13_thin(m):
    t = m["terrain"]
    cov = boxes4(t)
    tiles = [(x, y) for y in range(len(t)) for x in range(len(t[0])) if t[y][x] in WALK]
    thin = sum(1 for c in tiles if c not in cov)
    ratio = thin / max(1, len(tiles))
    gates = {(g["x"] + i, g["y"] + j) for g in m["gates"] for i in range(g["w"]) for j in range(g["h"])}
    narrow = sorted({c for c in tiles if t[c[1]][c[0]] == "=" and c not in cov and c not in gates})  # a gate keeps its own width
    loose, seen = 0, set()
    for c in tiles:  # bridges that touch no walkable ground
        if t[c[1]][c[0]] != "=" or c in seen:
            continue
        stack, comp, land = [c], {c}, False
        while stack:
            x, y = stack.pop()
            for dx, dy in IN.values():
                n = (x + dx, y + dy)
                if walk(t, *n) and t[n[1]][n[0]] == "=" and n not in comp:
                    comp.add(n)
                    stack.append(n)
                elif walk(t, *n) and t[n[1]][n[0]] != "=":
                    land = True
        seen |= comp
        loose += not land
    ok = ratio <= THIN_MAX and not narrow and not loose
    return ok, {"thin4": round(ratio, 3), "narrow_bridge_tiles": len(narrow), "bridges_without_land": loose}


def c14_seams(terrains, A, zones, locked):
    """Water across shared edges: same kind tile by tile; mixed kinds closed 2 deep except where the locked map shows water."""
    A = {k: v for k, v in A.items() if k in terrains}
    bad = []

    def get(mid, side, t, d):
        x, y = cell(A[mid], side, t, d)
        return terrains[mid][y][x], x in (0, A[mid]["cols"] - 1) or y in (0, A[mid]["rows"] - 1)

    for a, b, sa, ts in edge_pairs(A):
        sb = OPP[sa]
        same = kind_of(zones[a]) == kind_of(zones[b])
        wrong = []
        for t in ts:
            wa, wb = get(a, sa, t, 0)[0] in WATER, get(b, sb, t, 0)[0] in WATER
            if edge_water(a, sa, A[a], t) or edge_water(b, sb, A[b], t):  # the one allowed exception (seams.EDGE_WATER, design §H6)
                continue
            if same:
                if wa != wb:
                    wrong.append(t)
                continue
            for me, sm, other, so in ((a, sa, b, sb), (b, sb, a, sa)):
                if me in locked:
                    continue
                if other in locked and get(other, so, t, 0)[0] in WATER:
                    if get(me, sm, t, 0)[0] not in WATER:
                        wrong.append(t)
                    continue
                for d in (0, 1):
                    c, ring = get(me, sm, t, d)
                    if c in WATER and not (d and ring):
                        wrong.append(t)
        if wrong:
            bad.append(f"{a}|{b} {sa} ({'same' if same else 'mixed'}): {len(set(wrong))} tiles {sorted(set(wrong))[:6]}")
    return not bad, {"pairs": len(edge_pairs(A)), "problems": bad}


def c5_old(m):
    ok, num = C.c5_main_road(m)
    if ok:
        return ok, num
    shut, wide = C.reach(m, False), C.wide_tiles(m)
    gated = {g["id"] for g in m["groups"] if (g["x"], g["y"]) not in shut and (g["x"], g["y"]) in wide}
    left = [u for u in num["unreached"] if u not in gated]
    return not left, {"unreached": left, "behind_gate_in_arena": sorted(gated & set(num["unreached"]))}
