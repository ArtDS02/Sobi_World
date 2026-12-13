from collections import deque

from seams import EDGE_WATER, OPP, WATER, cell, edge_pairs

WALK = set(".,=^sc")
LAND = WALK - {"="}
LOCKED = {"map_forest_deep", "map_forest_edge", "map_forest_marsh", "map_ruins_gate"}
DEPTH = 8
N4 = ((1, 0), (-1, 0), (0, 1), (0, -1))
IN = {"W": (1, 0), "E": (-1, 0), "N": (0, 1), "S": (0, -1)}


def walk(t, x, y, chars=WALK):
    return 0 <= y < len(t) and 0 <= x < len(t[0]) and t[y][x] in chars


def core(t, k, chars=WALK):
    rows, cols, cov = len(t), len(t[0]), set()
    ok = [[t[y][x] in chars for x in range(cols)] for y in range(rows)]
    for y in range(rows - k + 1):
        for x in range(cols - k + 1):
            if all(ok[y + j][x + i] for j in range(k) for i in range(k)):
                cov.update((x + i, y + j) for j in range(k) for i in range(k))
    return cov


def gate_cells(m):
    return {(g["x"] + i, g["y"] + j) for g in m["gates"] for i in range(g["w"]) for j in range(g["h"])}


def side_of(m, e):
    if e["x"] <= 0:
        return "W"
    if e["x"] + e["w"] >= m["cols"]:
        return "E"
    if e["y"] <= 0:
        return "N"
    return "S" if e["y"] + e["h"] >= m["rows"] else "IN"


def c15_thin(m, c4=None):
    t = m["terrain"]
    c4 = core(t, 4) if c4 is None else c4
    thin = sorted((x, y) for y in range(len(t)) for x in range(len(t[0])) if t[y][x] in WALK and (x, y) not in c4)
    return not thin, {"thin4": len(thin), "at": thin[:8]}


def pockets(m, c5=None):
    """Every part of the walkable tiles outside Core5 (including gates): (tiles, stretches touching Core5, depth of each tile, special)."""
    t = m["terrain"]
    c5 = core(t, 5) if c5 is None else c5
    special = {(q["x"], q["y"]) for q in m["chests"]}
    special |= {(e["x"] + i, e["y"] + j) for e in m["exits"] for i in range(e["w"]) for j in range(e["h"])}
    rest = {(x, y) for y in range(len(t)) for x in range(len(t[0])) if t[y][x] in WALK and (x, y) not in c5}
    out, seen = [], set()
    for start in sorted(rest):
        if start in seen:
            continue
        comp, q = {start}, deque([start])
        while q:
            x, y = q.popleft()
            for dx, dy in N4:
                n = (x + dx, y + dy)
                if n in rest and n not in comp:
                    comp.add(n)
                    q.append(n)
        seen |= comp
        rim = {(x + dx, y + dy) for x, y in comp for dx, dy in N4} & c5
        stretches = len(clusters(rim))
        to_gate = bool(comp & gate_cells(m))
        src = rim
        depth = dist_from(comp, src)
        out.append((comp, stretches, depth, bool(comp & special) or to_gate, to_gate))
    return out


def clusters(cells):
    """8-connected groups of a set of tiles."""
    left, out = set(cells), []
    while left:
        s = min(left)
        grp, q = {s}, deque([s])
        left.discard(s)
        while q:
            x, y = q.popleft()
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    n = (x + dx, y + dy)
                    if n in left:
                        left.discard(n)
                        grp.add(n)
                        q.append(n)
        out.append(grp)
    return out


def dist_from(comp, src):
    d, q = {}, deque()
    for x, y in sorted(comp):
        if any((x + dx, y + dy) in src for dx, dy in N4):
            d[(x, y)] = 1
            q.append((x, y))
    while q:
        x, y = q.popleft()
        for dx, dy in N4:
            n = (x + dx, y + dy)
            if n in comp and n not in d:
                d[n] = d[(x, y)] + 1
                q.append(n)
    return d


def bad_pocket_tiles(p):
    comp, stretches, depth, special, to_gate = p
    if stretches != 1:
        return set(comp)
    if special:
        return set()
    return {c for c in comp if depth.get(c, 99) > DEPTH}


def c16_main(m, c5=None):
    ps = pockets(m, c5)
    bad = set().union(*[bad_pocket_tiles(p) for p in ps]) if ps else set()
    biggest = max((len(p[0]) for p in ps), default=0)
    missing = main_route(m, c5)
    return not bad and not missing, {"missing": missing, "thin5_main": len(bad), "pockets": len(ps), "largest_pocket": biggest, "at": sorted(bad)[:8]}


def c17_bridges(m, c4=None, c5=None):
    """Measure each deck and both landings from the finished terrain, independently of the plan."""
    t = m["terrain"]
    c5 = core(t, 5) if c5 is None else c5
    remaining = {(x, y) for y, row in enumerate(t) for x, c in enumerate(row) if c == "="}
    spans, bad = [], []
    while remaining:
        origin = min(remaining)
        todo, deck = [origin], {origin}
        while todo:
            x, y = todo.pop()
            for dx, dy in N4:
                p = (x + dx, y + dy)
                if p in remaining and p not in deck:
                    deck.add(p)
                    todo.append(p)
        remaining -= deck
        x, y = origin
        w = max(a for a, b in deck) - x + 1
        h = max(b for a, b in deck) - y + 1
        k = 5 if deck & c5 else 4
        for axis, length, width in (("x", w, h), ("y", h, w)):
            if width < k or length > 6 or len(deck) != w * h or min(b for a, b in deck) != y:
                continue
            def bank(i, j):
                return (x + i, y + j) if axis == "x" else (x + j, y + i)
            if all(walk(t, *bank(i, j), LAND) for j in range(width)
                   for i in (*range(-k, 0), *range(length, length + k))):
                spans.append({"at": origin, "axis": axis, "width": width, "length": length, "main": k == 5})
                break
        else:
            bad.append((origin, w, h))
    return not bad, {"spans": spans, "bad_deck_or_banks": bad}


def main_route(m, c5):
    """No edge exemption: portal, all exits and key groups, including the approach through an open gate."""
    from newmaps_checks import reach, touches

    shut = reach(m, False, c5)
    opened = reach(m, True, c5)
    normal = reach(m, False)
    missing = []
    if (m["spawn"]["x"], m["spawn"]["y"]) not in c5:
        missing.append("spawn")
    if not touches(shut, m["portal"]["x"], m["portal"]["y"], 2, 2):
        missing.append("portal")
    for e in m["exits"]:
        if not any((e["x"] + i, e["y"] + j) in shut for i in range(e["w"]) for j in range(e["h"])):
            missing.append(e["id"])
    for g in m["groups"]:
        p = (g["x"], g["y"])
        if g["kind"] in ("elite", "boss", "subboss") and p not in (shut if p in normal else opened):
            missing.append(g["id"])
    return missing


def mouth_of(t, e, side):
    along = e["h"] == 1
    mid = (e["x"] + e["w"] // 2) if along else (e["y"] + e["h"] // 2)
    dx, dy = IN[side]
    at = lambda s, k: (mid + s, e["y"] + dy * k) if along else (e["x"] + dx * k, mid + s)
    return at


def c18_edges(maps, A, locked):
    """Walkable tiles agree across every shared edge; exit mouths of the maps not locked are land with a 5 x 5 land box inside."""
    A = {k: v for k, v in A.items() if k in maps}
    bad = []
    for a, b, sa, ts in edge_pairs(A):
        ta, tb = maps[a]["terrain"], maps[b]["terrain"]
        wrong = []
        for w in ts:
            xa, ya = cell(A[a], sa, w, 0)
            xb, yb = cell(A[b], OPP[sa], w, 0)
            if (ta[ya][xa] in WALK) != (tb[yb][xb] in WALK):
                wrong.append(w)
        if wrong:
            bad.append(f"{a}|{b} {sa}: walkable differs at {len(wrong)} tiles {wrong[:6]}")
    for mid in sorted(maps):
        if mid in locked:
            continue
        m = maps[mid]
        t = m["terrain"]
        for e in m["exits"]:
            side = side_of(m, e)
            if side == "IN":
                ring = {(x, y) for x in range(e["x"] - 1, e["x"] + e["w"] + 1) for y in range(e["y"] - 1, e["y"] + e["h"] + 1)}
                if not ring & core(t, 5, LAND):
                    bad.append(f"{mid} {e['id']}: no 5 x 5 land before the mouth")
                continue
            at = mouth_of(t, e, side)
            lo = hi = 0
            while walk(t, *at(lo - 1, 0)):
                lo -= 1
            while walk(t, *at(hi + 1, 0)):
                hi += 1
            mouth = [at(s, 0) for s in range(lo, hi + 1)] if walk(t, *at(0, 0)) else []
            land = all(walk(t, x, y, LAND) for x, y in mouth)
            box = any(all(walk(t, *at(s, k), LAND) for s in range(b0, b0 + 5) for k in range(5)) for b0 in range(lo, hi - 3))
            if len(mouth) < 5 or not land or not box:
                bad.append(f"{mid} {e['id']}: mouth {len(mouth)}, land {land}, 5x5 land box {box}")
    return not bad, {"problems": bad}


def c19_falls(maps):
    t = maps["map_forest_falls"]["terrain"]
    want = EDGE_WATER[("map_forest_falls", "S")]
    last = {x for x, ch in enumerate(t[-1]) if ch in WATER}
    inner = {x for x, ch in enumerate(t[-2]) if ch in WATER}
    # Water under the two bridges must join the waterfall, pool and south edge.
    wet = WATER | {"="}
    q = deque((x, 0) for x, c in enumerate(t[0]) if c in wet)
    seen = set(q)
    while q:
        x, y = q.popleft()
        for dx, dy in N4:
            n = (x + dx, y + dy)
            if n not in seen and walk(t, *n, wet):
                q.append(n)
                seen.add(n)
    connected = all((x, len(t) - 1) in seen for x in want) and any(t[y][x] == "w" for x, y in seen)
    ok = connected and last == set(want) and inner <= set(want)
    return ok, {"connected": connected, "south_row_water": sorted(last), "inner_row_water": sorted(inner), "want": list(want)}


def checks(m):
    """C15-C17 of one map, sharing the Core4 / Core5 work."""
    c4, c5 = core(m["terrain"], 4), core(m["terrain"], 5)
    return {"C15": c15_thin(m, c4), "C16": c16_main(m, c5), "C17": c17_bridges(m, c4, c5)}
