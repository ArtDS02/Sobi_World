# Water across shared map edges (design.md §G3, U6), used by widen.py on every surface map of the world atlas (old and new).
# Two maps that touch on the world grid (link or not):
#   same kind of water (sea / river / canal together; cloud sea; lava) -> the water tiles of the two edge rows agree tile by tile:
#     a blocked '#' edge tile facing water becomes water (and up to 2 more '#' tiles inward), else the water facing dry ground is closed;
#   different kinds -> no water on the edge row or the row inside it on either side (closed with blocked ground), except where the
#     locked map has water at its edge: the neighbour then shows water on the same tiles (a stream falling into the cloud sea).
# The locked map is never edited, walkable tiles are never touched, protected tiles (landmark blocks) stay '#'. Deterministic.
WATER = set("~w")
# (map, side) -> local tiles along that edge where the map shows water although the locked map beyond is dry on its edge row:
# the Deep Forest's approved painting has its stream touching the north edge on columns 38-40 (its edge row is '#'), so Moss Falls
# brings its stream down to the south edge exactly there (design §H6). seams leaves these tiles alone and C14 accepts them.
EDGE_WATER = {("map_forest_falls", "S"): (38, 39, 40)}
KIND = {"zone_storm": "cloud", "zone_mountain": "lava"}  # every other zone's '~' is water


def kind_of(zone):
    return KIND.get(zone, "water")


def edge_pairs(A):
    """(a, b, side of a, list of world tiles along the edge) for every two surface maps that share an edge."""
    ids = sorted(A)
    out = []
    for a in ids:
        for b in ids:
            if a >= b:
                continue
            va, vb = A[a], A[b]
            for side in "EWSN":
                if side in "EW" and (va["x"] + va["cols"] == vb["x"] if side == "E" else vb["x"] + vb["cols"] == va["x"]):
                    lo, hi = max(va["y"], vb["y"]), min(va["y"] + va["rows"], vb["y"] + vb["rows"])
                elif side in "SN" and (va["y"] + va["rows"] == vb["y"] if side == "S" else vb["y"] + vb["rows"] == va["y"]):
                    lo, hi = max(va["x"], vb["x"]), min(va["x"] + va["cols"], vb["x"] + vb["cols"])
                else:
                    continue
                if hi > lo:
                    out.append((a, b, side, list(range(lo, hi))))
    return out


OPP = {"E": "W", "W": "E", "N": "S", "S": "N"}


def cell(v, side, t, depth):
    """Local (x, y) of the edge tile at world position t on `side`, `depth` tiles inward."""
    if side == "E":
        return v["cols"] - 1 - depth, t - v["y"]
    if side == "W":
        return depth, t - v["y"]
    if side == "S":
        return t - v["x"], v["rows"] - 1 - depth
    return t - v["x"], depth


def edge_water(mid, side, v, t):
    """Is world tile t on `mid`'s `side` edge one of the EDGE_WATER tiles?"""
    x, y = cell(v, side, t, 0)
    return (x if side in "NS" else y) in EDGE_WATER.get((mid, side), ())


def seam_all(grids, A, zones, locked, protect):
    notes = set()
    A = {k: v for k, v in A.items() if k in grids}

    def get(mid, side, t, d):
        x, y = cell(A[mid], side, t, d)
        return grids[mid][y][x]

    def put(mid, side, t, d, c):
        x, y = cell(A[mid], side, t, d)
        ring = x in (0, A[mid]["cols"] - 1) or y in (0, A[mid]["rows"] - 1)
        if d and ring:  # inward tiles never touch another edge (that edge has its own neighbour)
            return True
        if mid in locked or (x, y) in protect.get(mid, ()):
            return False
        grids[mid][y][x] = c
        return True

    pairs = edge_pairs(A)
    for a, b, sa, ts in pairs * 3:  # three rounds: a corner tile is shared by two edges
        sb = OPP[sa]
        same = kind_of(zones[a]) == kind_of(zones[b])
        for t in ts:
            wa, wb = get(a, sa, t, 0) in WATER, get(b, sb, t, 0) in WATER
            if edge_water(a, sa, A[a], t) or edge_water(b, sb, A[b], t):
                continue
            if same:
                if wa == wb:
                    continue
                (wet, sw), (dry, sd) = ((a, sa), (b, sb)) if wa else ((b, sb), (a, sa))
                if get(dry, sd, t, 0) == "#" and put(dry, sd, t, 0, "~"):
                    for d in (1, 2):
                        if get(dry, sd, t, d) != "#" or not put(dry, sd, t, d, "~"):
                            break
                elif not put(wet, sw, t, 0, "#"):
                    notes.add(f"{a}|{b} at {t}: water cannot agree")
                continue
            for me, sm, other, so in ((a, sa, b, sb), (b, sb, a, sa)):
                if me in locked:
                    continue
                if other in locked and get(other, so, t, 0) in WATER:
                    if get(me, sm, t, 0) not in WATER and not (get(me, sm, t, 0) == "#" and put(me, sm, t, 0, "~")):
                        notes.add(f"{me} at {t}: cannot follow the locked map's water")
                    continue
                for d in (0, 1):
                    if get(me, sm, t, d) in WATER and not put(me, sm, t, d, "#"):
                        notes.add(f"{me} at {t}: locked water stays on a mixed edge")
    return sorted(notes)


def seam_maps(draft, new_maps, world, marks, locked_maps):
    """Run seam_all over the old draft maps, the new maps and the (read-only) locked maps; terrains are rewritten in place."""
    grids = {mid: [list(r) for r in d["terrain"]] for mid, d in draft.items()}
    grids.update({m["id"]: [list(r) for r in m["terrain"]] for m in new_maps})
    grids.update({mid: [list(r) for r in m["terrain"]] for mid, m in locked_maps.items()})
    zones = {mid: v["zone"] for mid, v in world["maps"].items()}
    protect = {lm["map"]: {(lm["x"] + i, lm["y"] + j) for i in range(lm["w"]) for j in range(lm["h"])} for lm in marks}
    notes = seam_all(grids, world["maps"], zones, set(locked_maps), protect)
    for mid in draft:
        draft[mid]["terrain"] = ["".join(r) for r in grids[mid]]
    for m in new_maps:
        m["terrain"] = ["".join(r) for r in grids[m["id"]]]
    return notes
