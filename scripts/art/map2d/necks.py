from collections import deque

from newmaps_necks import (DEPTH, IN, LAND, N4, WALK, bad_pocket_tiles, clusters, core, gate_cells, pockets, side_of)
from seams import OPP

ROUNDS = 60
# (stairs, cliff, shore of widen.Grower, may grow under a cover: a cover only hides walkable ground, mapIssues allows it)
TIERS = ((True, False, False, False), (True, True, False, False), (True, True, False, True), (True, True, True, True))


def mid_range(s0, w):
    mid = s0 + w // 2
    return mid - 2, mid + 2


def facing(A, mid, side, wpos):
    """The map whose opposite edge touches `mid`'s `side` edge at world position wpos (along the edge), or None."""
    v = A.get(mid)
    if v is None:
        return None
    for o, u in sorted(A.items()):
        if o == mid:
            continue
        if side in "EW":
            touch = (v["x"] + v["cols"] == u["x"]) if side == "E" else (u["x"] + u["cols"] == v["x"])
            if touch and u["y"] <= wpos < u["y"] + u["rows"]:
                return o
        else:
            touch = (v["y"] + v["rows"] == u["y"]) if side == "S" else (u["y"] + u["rows"] == v["y"])
            if touch and u["x"] <= wpos < u["x"] + u["cols"]:
                return o
    return None


def edge_tile(cols, rows, side, s, k):
    return {"W": (k, s), "E": (cols - 1 - k, s), "N": (s, k), "S": (s, rows - 1 - k)}[side]


def mouth_plan(mid, m, A, terrains, locked, keeps):
    """[(exit, side, run_lo, run_hi, box_lo)] in local coordinates along the edge for every exit on the edge; `keeps`: map id ->
    tiles that never change (covers, landmark blocks), which the 5 x 5 box keeps clear of on both sides by widening the mouth."""
    out = []
    v = A.get(mid)
    for e in m["exits"]:
        side = side_of(m, e)
        if side == "IN":
            continue
        along = e["h"] == 1
        s0, w = (e["x"], e["w"]) if along else (e["y"], e["h"])
        length = m["cols"] if along else m["rows"]
        org = (v["x"] if along else v["y"]) if v else 0
        nb = facing(A, mid, side, org + s0 + w // 2) if v else None
        if nb in locked and nb == e["to"]:  # take the locked map's walkable run on its edge
            u, t = A[nb], terrains[nb]
            ou = u["x"] if along else u["y"]
            depth = {"E": 0, "W": u["cols"] - 1, "S": 0, "N": u["rows"] - 1}[side]
            size = u["cols"] if along else u["rows"]

            def at(k):
                j = org + k - ou
                if not 0 <= j < size:
                    return "#"
                return t[depth][j] if along else t[j][depth]

            c = s0 + w // 2
            lo = hi = c
            while at(lo - 1) in WALK:
                lo -= 1
            while at(hi + 1) in WALK:
                hi += 1
            box = min(max(c - 2, lo), hi - 4)
            out.append((e, side, lo, hi, box))
            continue
        lo, hi = mid_range(s0, w)
        allow = [1, length - 2]
        if nb is not None and nb == e["to"]:  # keep off the neighbour's corners too (same world tiles on both sides)
            u = A[nb]
            ou, lu = (u["x"], u["cols"]) if along else (u["y"], u["rows"])
            allow = [max(allow[0], ou + 1 - org), min(allow[1], ou + lu - 2 - org)]
        if hi > allow[1]:
            lo, hi = lo - (hi - allow[1]), allow[1]
        if lo < allow[0]:
            lo, hi = allow[0], hi + (allow[0] - lo)

        def clear(b0):
            mine = {edge_tile(m["cols"], m["rows"], side, s, k) for s in range(b0, b0 + 5) for k in range(5)}
            if mine & keeps.get(mid, set()):
                return False
            if nb is None or nb != e["to"]:
                return True
            u = A[nb]
            theirs = {edge_tile(u["cols"], u["rows"], OPP[side], org + s - ou, k) for s in range(b0, b0 + 5) for k in range(5)}
            return not theirs & keeps.get(nb, set())

        for a, b, b0 in ((lo, hi, lo), (lo, hi + 1, lo + 1), (lo - 1, hi, lo - 1)):
            if allow[0] <= a and b <= allow[1] and clear(b0):
                lo, hi = a, b
                break
        else:
            b0 = lo
        out.append((e, side, lo, hi, b0))
    return out


def at_edge(m, e, side, s, k):
    """Local (x, y) of the tile `s` along the edge of exit e's side, `k` tiles inward."""
    dx, dy = IN[side]
    if e["h"] == 1:
        return s, e["y"] + dy * k
    return e["x"] + dx * k, s


def carve_mouths(terrain, m, plan, keep):
    """Mouth run on the edge row and the 5 x 5 land box inside it; returns (terrain, tiles carved, notes)."""
    g = [list(r) for r in terrain]
    tiles, notes = set(), []
    for e, side, lo, hi, box in plan:
        want = {at_edge(m, e, side, s, 0) for s in range(lo, hi + 1)}
        want |= {at_edge(m, e, side, s, k) for s in range(box, box + 5) for k in range(5)}
        for x, y in sorted(want):
            if g[y][x] in LAND:
                tiles.add((x, y))
            elif (x, y) in keep:
                notes.append(f"{e['id']}: mouth tile {(x, y)} is a cover / landmark")
            else:
                g[y][x] = ","
                tiles.add((x, y))
    t = ["".join(r) for r in g]
    for e in m["exits"]:  # an exit inside the map: the cheapest 5 x 5 land box touching its ring (only blocked ground or planks turn)
        if side_of(m, e) != "IN":
            continue
        ring = {(x, y) for x in range(e["x"] - 1, e["x"] + e["w"] + 1) for y in range(e["y"] - 1, e["y"] + e["h"] + 1)}
        best = None
        for oy in range(1, m["rows"] - 5):
            for ox in range(1, m["cols"] - 5):
                b = [(ox + i, oy + j) for j in range(5) for i in range(5)]
                if not set(b) & ring or any(g[y][x] not in LAND | {"#", "="} or (g[y][x] == "#" and (x, y) in keep) for x, y in b):
                    continue
                cost = sum(g[y][x] not in LAND for x, y in b)
                if best is None or cost < best[0]:
                    best = (cost, b)
        if best is None:
            notes.append(f"{e['id']}: no room for 5 x 5 land before the mouth")
            continue
        for x, y in best[1]:
            g[y][x] = g[y][x] if g[y][x] in LAND else ","
            tiles.add((x, y))
    return ["".join(r) for r in g], tiles, notes


def protected(m, mouth_tiles, arrivals):
    """Tiles never closed: objects and the tiles round the solid ones, exits, gates, spawns, arrivals, mouths."""
    p = set(mouth_tiles) | set(arrivals) | gate_cells(m)
    for key in ("chests", "nodes", "puzzles", "springs", "npcs", "lore"):
        for q in m.get(key, []):
            p |= {(q["x"] + dx, q["y"] + dy) for dx, dy in N4 + ((0, 0),)}
    p |= {(g["x"], g["y"]) for g in m["groups"]}
    if m.get("portal"):
        p |= {(m["portal"]["x"] + i, m["portal"]["y"] + j) for i in range(-1, 3) for j in range(-1, 3)}
    p |= {(m["spawn"]["x"], m["spawn"]["y"])} | {(s["x"], s["y"]) for s in m.get("spawns", [])}
    p |= {(e["x"] + i, e["y"] + j) for e in m["exits"] for i in range(e["w"]) for j in range(e["h"])}
    return p


def cells_of(r):
    return {(r["x"] + i, r["y"] + j) for j in range(r["h"]) for i in range(r["w"])}


def clear_ring(w, mouth_tiles):
    n = 0
    for y in range(w.rows):
        for x in range(w.cols):
            if (x in (0, w.cols - 1) or y in (0, w.rows - 1)) and w.walk(x, y) and (x, y) not in mouth_tiles:
                block(w, [(x, y)], True)
                n += 1
    return n


def block(w, tiles, hard=False):
    """Close tiles (`hard`: for good, they never grow back, so a last-resort close cannot loop with growing); returns how many."""
    for x, y in tiles:
        w.g[y][x] = "#"
        w.label.pop((x, y), None)
        if hard:
            w.keep.add((x, y))
            w.closed.add((x, y))
    return len(tiles)


def comps(cells):
    left, out = set(cells), []
    for s in sorted(cells):
        if s not in left:
            continue
        grp, q = {s}, deque([s])
        left.discard(s)
        while q:
            x, y = q.popleft()
            for dx, dy in N4:
                n = (x + dx, y + dy)
                if n in left:
                    left.discard(n)
                    grp.add(n)
                    q.append(n)
        out.append(grp)
    return out


def splits(w, tiles, prot):
    """Would closing `tiles` cut two protected tiles of one walkable area apart?"""
    walk = {(x, y) for y in range(w.rows) for x in range(w.cols) if w.walk(x, y)}
    before = comps(walk)
    after = comps(walk - set(tiles))
    where = {c: i for i, grp in enumerate(after) for c in grp}
    for grp in before:
        if len({where.get(c) for c in grp & prot}) > 1:
            return True
    return False


def grow(w, cells, k):
    """Grow one all-walkable k x k box (the cheapest allowed) round each tile; returns tiles grown and tiles left."""
    done, left, n, keep = set(), [], 0, w.keep
    for x, y in sorted(cells, key=lambda c: (c[1], c[0])):
        if (x, y) in done or not w.walk(x, y):
            continue
        lab, best, at = w.label.get((x, y)), None, None
        if lab is None:
            continue
        for tier in TIERS:  # plain ground first, then a cut through a cliff, then under a cover, then the shore
            w.stairs, w.cliff, w.shore, under = tier
            w.keep = keep - (w.covers - w.fixed - w.closed) if under else keep
            for oy in range(y - k + 1, y + 1):
                for ox in range(x - k + 1, x + 1):
                    box = [(ox + i, oy + j) for j in range(k) for i in range(k)]
                    todo = w.plan(box, lab)
                    if todo is not None and (best is None or len(todo) < len(best)):
                        best, at = todo, box
            if best is not None:
                break
        w.stairs, w.cliff, w.shore, w.keep = False, False, False, keep
        if best is None:
            left.append((x, y))
            continue
        w.apply(best, lab)
        done.update(at)
        n += len(best)
    return n, left


def one_round(w, m, prot, final):
    t = ["".join(r) for r in w.g]
    mm = dict(m, terrain=t)
    c4, c5, gates = core(t, 4), core(t, 5), gate_cells(m)
    thin = {(x, y) for y in range(w.rows) for x in range(w.cols) if t[y][x] in WALK and (x, y) not in c4 and (x, y) not in gates}
    shut = []
    for comp in comps(thin):  # H1: a thin strip that leads nowhere (not even to a gate) and holds nothing is closed
        near = {(x + dx, y + dy) for x, y in comp for dx, dy in N4}
        if len(clusters(near & c4)) <= 1 and not near & gates and not comp & prot:
            shut += sorted(comp)
    if shut:
        return block(w, shut)
    bad = [(p, bad_pocket_tiles(p)) for p in pockets(mm, c5)]
    bad = [(p, b) for p, b in bad if b]
    n, left = grow(w, set().union(*[b for _, b in bad]) if bad else set(), 5)  # H2: widen to 5
    if n:
        return n
    n, _ = grow(w, thin, 4)  # H1: thin tiles that lead somewhere grow a 4 x 4 box
    if n or not final:
        return n
    left = set(left)
    for p, b in bad:  # last resort: an empty far end of a dead end, or an empty strip the map can do without, is closed
        if p[1] == 1 and not b & prot:
            shut += sorted(b & left)
        else:
            shut += [c for comp in comps(b & left) if not comp & prot and not splits(w, comp, prot) for c in sorted(comp)]
    return block(w, shut, True) if shut else 0


def necks(w, m, mouth_tiles, prot):
    """Run H1 / H2 on the grower's grid until nothing changes (closing stuck strips only as a last resort); tiles changed."""
    w.covers, w.closed = {c for q in m["covers"] for c in cells_of(q)}, set()
    total = clear_ring(w, mouth_tiles)
    for _ in range(ROUNDS):
        n = one_round(w, m, prot, False) or one_round(w, m, prot, True)
        total += n
        if not n:
            break
    return total


def arrivals_into(mid, maps):
    return {(e["arriveX"], e["arriveY"]) for o in maps.values() for e in o["exits"] if e["to"] == mid and "arriveX" in e}
