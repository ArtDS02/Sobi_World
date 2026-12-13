# World atlas of the Adventure maps (draft): every surface map gets a rectangle on one world grid, linked maps share a
# border, and each linked pair's exits sit on the same world tiles so the maps join into one big picture. The approved
# Deep Forest is locked; the other maps get exits moved to the shared border, a road carved from the new exit to their
# main walkable area, the outer ring closed except at exits, and rivers continued across borders between maps of the
# same zone. Underground maps (mine, tunnels, crypt) keep their layout; their mouths stay where they are.
# Nothing in content/ changes: the result is a draft for the owner (docs/maps/atlas/), applied map by map later.
# Run: py scripts/art/map2d/atlas.py   (exit code 1 when a check fails)
import json
import os
import sys

from atomic_io import write_json
from atlas_carve import WALK, WATER, carve, component, grid, inward, rects, usable  # noqa: F401

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
OUT = os.path.join(ROOT, "docs", "maps", "atlas")
LOCKED = {"map_forest_deep"}
UNDER = {"map_mountain_mine", "map_mountain_tunnels", "map_ruins_crypt"}
# Top-left corner of each surface map on the world grid, in tiles (sizes come from maps.json).
POS = {
    "map_forest_hollow": (0, 9), "map_forest_falls": (64, 5), "map_forest_marsh": (136, 0),
    "map_coast_beach": (216, 0), "map_coast_reef": (288, 0), "map_coast_cove": (252, 40),
    "map_forest_edge": (0, 45), "map_forest_deep": (64, 45), "map_forest_heart": (128, 45),
    "map_mountain_foot": (176, 45), "map_mountain_pass": (176, 81), "map_mountain_peak": (248, 94),
    "map_ruins_gate": (232, 121), "map_ruins_hall": (296, 121), "map_ruins_sanctum": (360, 125),
}
# Hand-picked link starts (world tiles) where the automatic choice breaks a rule: the peak's way on must stay behind its
# boss, the gate's north-west corner is a closed-off pocket, and the sanctum's portal sits just south of its west mouth.
OVERRIDE = {("map_coast_beach", "map_coast_reef"): 13,
            ("map_mountain_peak", "map_ruins_gate"): 288, ("map_mountain_pass", "map_ruins_gate"): 243,
            ("map_ruins_hall", "map_ruins_sanctum"): 137}  # 4-wide exit: its arrival stays off the sanctum portal
FACING = {"E": "right", "W": "left", "N": "up", "S": "down"}
EXIT_W = 4


def load():
    data = json.load(open(os.path.join(ROOT, "content", "adventure", "maps.json"), encoding="utf-8"))
    maps = data if isinstance(data, list) else data.get("maps", list(data.values()))
    return {m["id"]: m for m in maps}


def side_of(m, e):
    if e["x"] <= 0:
        return "W"
    if e["x"] + e["w"] >= m["cols"]:
        return "E"
    if e["y"] <= 0:
        return "N"
    return "S" if e["y"] + e["h"] >= m["rows"] else "IN"


def shared(a, b, M):
    """Shared border of two placed maps: (side of a, side of b, lo, hi) along the border in world tiles, or None."""
    (ax, ay), (bx, by) = POS[a], POS[b]
    A, B = M[a], M[b]
    if ax + A["cols"] == bx or bx + B["cols"] == ax:
        lo, hi = max(ay, by), min(ay + A["rows"], by + B["rows"])
        return (("E", "W") if ax + A["cols"] == bx else ("W", "E")) + (lo, hi) if hi - lo >= 6 else None
    if ay + A["rows"] == by or by + B["rows"] == ay:
        lo, hi = max(ax, bx), min(ax + A["cols"], bx + B["cols"])
        return (("S", "N") if ay + A["rows"] == by else ("N", "S")) + (lo, hi) if hi - lo >= 6 else None
    return None


def along(mid, e):
    """World coordinate of an exit's start along its border."""
    x, y = POS[mid]
    return (y + e["y"]) if side_of_cache[mid][e["id"]] in "EW" else (x + e["x"])


def free_start(M, new_exits, ends, lo, hi, w, want):
    """Nearest start to `want` inside the shared border whose span keeps 2 tiles away from every other exit on that side."""
    taken = []
    for mid, sd, own in ends:
        for e in new_exits[mid].values():
            if e["id"] != own["id"] and side_of(M[mid], e) == sd:
                taken.append((along_any(mid, sd, e), e["w"] * e["h"]))
    for d in range(0, hi - lo):
        for s in (want - d, want + d):
            if lo + 3 <= s <= hi - 3 - w and all(s + w + 2 <= t or s >= t + tw + 2 for t, tw in taken):
                return s
    return max(lo + 3, min(hi - 3 - w, want))


def along_any(mid, sd, e):
    x, y = POS[mid]
    return (y + e["y"]) if sd in "EW" else (x + e["x"])


def place_exit(m, side, start, w):
    if side == "E":
        return {"x": m["cols"] - 1, "y": start, "w": 1, "h": w}
    if side == "W":
        return {"x": 0, "y": start, "w": 1, "h": w}
    if side == "N":
        return {"x": start, "y": 0, "w": w, "h": 1}
    return {"x": start, "y": m["rows"] - 1, "w": w, "h": 1}


side_of_cache = {}


def main():
    M = load()
    for mid, m in M.items():
        side_of_cache[mid] = {e["id"]: side_of(m, e) for e in m["exits"]}
    G = {mid: grid(m) for mid, m in M.items()}
    new_exits = {mid: {e["id"]: dict(e) for e in m["exits"]} for mid, m in M.items()}
    links, failures = [], []
    pairs = sorted({tuple(sorted((a, e["to"]))) for a, m in M.items() for e in m["exits"] if a in POS and e["to"] in POS})
    for a, b in pairs:
        s = shared(a, b, M)
        if s is None:
            failures.append(f"{a} and {b} are linked but share no border")
            continue
        sa, sb, lo, hi = s
        ea = next(e for e in M[a]["exits"] if e["to"] == b)
        eb = next(e for e in M[b]["exits"] if e["to"] == a)
        # exits are 4 wide (design §G1, paintable maps); a link to the locked map keeps that map's own width
        locked = [e for mid, e in ((a, ea), (b, eb)) if mid in LOCKED]
        w = locked[0]["w"] * locked[0]["h"] if locked else EXIT_W
        cands = []
        for mid, e, sd in ((a, ea, sa), (b, eb, sb)):
            if mid in LOCKED:
                cands = [along(mid, e) + w / 2]
                break
            if side_of_cache[mid][e["id"]] == sd:
                cands.append(along(mid, e) + e["w"] * e["h"] / 2)
        if not cands:  # reuse an old road end on this side that no longer has its own link there
            for mid, sd in ((a, sa), (b, sb)):
                for e in M[mid]["exits"]:
                    if side_of_cache[mid][e["id"]] == sd and e["to"] in POS and (shared(mid, e["to"], M) or (None, ""))[0] != sd:
                        cands.append(along(mid, e) + e["w"] * e["h"] / 2)
        # candidates are old exit middles: the new (wider) exit keeps the same middle tile
        start = int(sum(cands) / len(cands) - w / 2 + 0.5) if cands else (lo + hi - w) // 2
        start = free_start(M, new_exits, ((a, sa, ea), (b, sb, eb)), lo, hi, w, OVERRIDE.get((a, b), start))
        if (a, b) == ("map_forest_falls", "map_forest_heart"):
            start = lo + 2  # eight shared tiles: leave room for the centred 5-wide funnel and both corners
        links.append({"a": a, "b": b, "side_a": sa, "side_b": sb, "world_start": start, "w": w})
        for mid, e, sd, other in ((a, ea, sa, b), (b, eb, sb, a)):
            x0, y0 = POS[mid]
            local = start - (y0 if sd in "EW" else x0)
            new_exits[mid][e["id"]].update(place_exit(M[mid], sd, local, w))
            new_exits[mid][e["id"]]["facing"] = FACING[sd]
    # arrivals: one tile inside the target, at the middle of its exit back
    for mid in POS:
        for e in new_exits[mid].values():
            if e["to"] not in POS:
                continue
            back = next(x for x in new_exits[e["to"]].values() if x["to"] == mid)
            dx, dy = inward(side_of(M[e["to"]], back))
            e["arriveX"] = back["x"] + dx + (back["w"] // 2 if back["h"] == 1 else 0)
            e["arriveY"] = back["y"] + dy + (back["h"] // 2 if back["w"] == 1 else 0)
    report = {}
    for mid in POS:
        if mid in LOCKED:
            continue
        m, g = M[mid], G[mid]
        before = (usable(m, g, set()), usable(m, g, {x["id"] for x in m["gates"]}))
        moved = [e for e in m["exits"] if tuple(new_exits[mid][e["id"]][k] for k in "xywh") != tuple(e[k] for k in "xywh")]
        for e in moved:  # close every old mouth first, then open the new ones (an old mouth may be another's new place)
            for x, y in rects([e]):
                g[y][x] = "#"
        for e in moved:
            ne = new_exits[mid][e["id"]]
            if not carve(m, g, ne, side_of(m, ne)):
                failures.append(f"{mid}: no road from new exit {e['id']}")
        keep = rects(list(new_exits[mid].values()))
        rows, cols = m["rows"], m["cols"]
        for x in range(cols):
            for y in (0, rows - 1):
                if g[y][x] in WALK and (x, y) not in keep:
                    g[y][x] = "#"
        for y in range(rows):
            for x in (0, cols - 1):
                if g[y][x] in WALK and (x, y) not in keep:
                    g[y][x] = "#"
        m2 = dict(m, terrain=["".join(r) for r in g], exits=list(new_exits[mid].values()))
        after = (usable(m2, g, set()), usable(m2, g, {x["id"] for x in m["gates"]}))
        lost = (before[0] - after[0]) | (before[1] - after[1])
        if lost:
            failures.append(f"{mid}: no longer reachable: {sorted(lost)}")
        report[mid] = {"changed_tiles": sum(a != b for r1, r2 in zip(m["terrain"], m2["terrain"]) for a, b in zip(r1, r2))}
    continue_rivers(M, G)
    os.makedirs(OUT, exist_ok=True)
    draft = {mid: {"terrain": ["".join(r) for r in G[mid]], "exits": list(new_exits[mid].values()),
                   "spawns": spawns_of(M, mid, new_exits)}
             for mid in POS if mid not in LOCKED}
    atlas = {"note": "Draft world atlas (docs/maps/atlas/README.md). Positions in tiles; surface maps only.",
             "maps": {mid: {"x": POS[mid][0], "y": POS[mid][1], "cols": M[mid]["cols"], "rows": M[mid]["rows"],
                            "zone": M[mid]["zoneId"], "name": M[mid]["nameVi"], "locked": mid in LOCKED} for mid in POS},
             "underground": sorted(UNDER), "links": links, "report": report}
    write_json(os.path.join(OUT, "world_atlas.json"), atlas)
    write_json(os.path.join(OUT, "maps_draft.json"), draft)
    for f in failures:
        print("FAIL", f)
    for mid, r in report.items():
        print(mid, r)
    sys.exit(1 if failures else 0)


def continue_rivers(M, G):
    """A river reaching a shared border between two maps of one zone flows on into the neighbour for up to 4 tiles of
    blocked ground (never over walkable tiles, so no way is cut). The locked map is never edited."""
    ids = list(POS)
    for a in ids:
        for b in ids:
            if a >= b or M[a]["zoneId"] != M[b]["zoneId"]:
                continue
            s = shared(a, b, M)
            if not s:
                continue
            sa, sb, lo, hi = s
            for t in range(lo, hi):
                for src, dst, sd_src, sd_dst in ((a, b, sa, sb), (b, a, sb, sa)):
                    if dst in LOCKED:
                        continue
                    xs, ys = edge_cell(M[src], src, sd_src, t)
                    if G[src][ys][xs] not in WATER:
                        continue
                    xd, yd = edge_cell(M[dst], dst, sd_dst, t)
                    dx, dy = inward(sd_dst)
                    for k in range(4):
                        x, y = xd + dx * k, yd + dy * k
                        if G[dst][y][x] != "#":
                            break
                        G[dst][y][x] = "~"


def spawns_of(M, mid, new_exits):
    """The map's named arrival points moved onto the arrival tiles of the exits that lead here."""
    out = []
    for sp in M[mid].get("spawns", []):
        sp = dict(sp)
        for src in POS:
            for e in new_exits[src].values():
                if e["to"] == mid and e.get("arrive") == sp["id"]:
                    sp["x"], sp["y"] = e["arriveX"], e["arriveY"]
                    sp["facing"] = e["facing"]
        out.append(sp)
    return out


def edge_cell(m, mid, side, t):
    x0, y0 = POS[mid]
    if side in "EW":
        return (m["cols"] - 1 if side == "E" else 0), t - y0
    return t - x0, (m["rows"] - 1 if side == "S" else 0)


if __name__ == "__main__":
    main()
