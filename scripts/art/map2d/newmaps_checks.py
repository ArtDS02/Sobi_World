# The checks of design.md §C (C2-C9, C11) as plain functions over the merged map set; used by newmaps_metrics.py.
# Every check returns (ok, numbers) and never relaxes a threshold. Pure: no file access here.
from collections import deque

WALK = set(".,=^sc")
BOX = 5
RANGES = {  # design A1: (min, max) per object kind and map kind
    "enter": {"elite": (1, 1), "normal": (12, 15), "chests": (4, 5), "covers": (1, 2), "gates": (1, 1), "springs": (1, 1), "lore": (1, 1),
              "npcs": (0, 1), "nodes": (1, 2)},
    "boss": {"boss": (1, 1), "normal": (8, 9), "chests": (3, 3), "covers": (1, 1), "gates": (0, 1), "springs": (1, 1), "lore": (1, 1), "nodes": (0, 2)},
    "secret": {"subboss": (1, 1), "elite": (1, 1), "special": (1, 1), "mutant": (1, 1), "normal": (12, 12), "chests": (4, 5), "covers": (1, 3),
               "puzzles": (0, 2), "nodes": (2, 2), "springs": (1, 1), "lore": (1, 2)},
}
RANGES["mid"], RANGES["challenge"] = RANGES["enter"], RANGES["secret"]


def solid_cells(m, open_gates):
    out = set()
    for key in ("chests", "nodes", "puzzles", "springs", "npcs", "lore"):
        out |= {(t["x"], t["y"]) for t in m[key]}
    out |= {(m["portal"]["x"] + i, m["portal"]["y"] + j) for i in (0, 1) for j in (0, 1)}
    if not open_gates:
        out |= {(g["x"] + i, g["y"] + j) for g in m["gates"] for i in range(g["w"]) for j in range(g["h"])}
    return out


def reach(m, open_gates, allowed=None):
    """Tiles the party can stand on from the spawn (4-way), solid things and closed gates blocking; `allowed` limits the tiles."""
    t, rows, cols = m["terrain"], m["rows"], m["cols"]
    block = solid_cells(m, open_gates)
    start = (m["spawn"]["x"], m["spawn"]["y"])
    seen, q = {start}, deque([start])
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (x + dx, y + dy)
            if 0 <= n[0] < cols and 0 <= n[1] < rows and n not in seen and t[n[1]][n[0]] in WALK and n not in block \
                    and (allowed is None or n in allowed):
                seen.add(n)
                q.append(n)
    return seen


def touches(cells, x, y, w=1, h=1, exit_=False):
    """Same rule as mapIssues usableFrom: a reachable tile on the 4-side ring of the thing (corners never count; own tiles only for exits)."""
    for j in range(y - 1, y + h + 1):
        for i in range(x - 1, x + w + 1):
            inside = x <= i < x + w and y <= j < y + h
            corner = i in (x - 1, x + w) and j in (y - 1, y + h)
            if corner or (inside and not exit_):
                continue
            if (i, j) in cells:
                return True
    return False


def things(m):
    out = [(e["id"], e["x"], e["y"], e["w"], e["h"]) for e in m["exits"]]
    for key in ("chests", "nodes", "puzzles", "springs", "npcs", "lore"):
        out += [(t["id"], t["x"], t["y"], 1, 1) for t in m[key]]
    return out + [(g["id"], g["x"], g["y"], 1, 1) for g in m["groups"]]


def ring_of(lm, t):
    cells = {(x, y) for x in range(lm["x"] - 1, lm["x"] + lm["w"] + 1) for y in range(lm["y"] - 1, lm["y"] + lm["h"] + 1)}
    cells -= {(x, y) for x in range(lm["x"], lm["x"] + lm["w"]) for y in range(lm["y"], lm["y"] + lm["h"])}
    return {c for c in cells if 0 <= c[1] < len(t) and 0 <= c[0] < len(t[0]) and t[c[1]][c[0]] in WALK}


def c4_reach(m, lm, behind):
    """Everything usable is reachable with the gates shut, except what the plan puts behind a gate (shut: no, open: yes)."""
    closed, opened = reach(m, False), reach(m, True)
    bad = []
    for tid, x, y, w, h in things(m):
        gate = behind.get(tid)
        isg = tid.startswith("g_")
        ex = tid.startswith("exit_")
        inc = (x, y) in closed if isg else touches(closed, x, y, w, h, ex)
        ino = (x, y) in opened if isg else touches(opened, x, y, w, h, ex)
        if gate is None and not inc:
            bad.append(f"{tid} not reachable with gates shut")
        if gate is not None and (inc or not ino):
            bad.append(f"{tid} behind {gate}: shut={inc} open={ino}")
    ring = ring_of(lm, m["terrain"])
    if not ring or not (ring & closed) or not ring <= opened:
        bad.append(f"landmark ring: {len(ring & closed)}/{len(ring)} shut, {len(ring & opened)} open")
    return not bad, {"things": len(things(m)), "problems": bad}


def wide_tiles(m):
    t, rows, cols = m["terrain"], m["rows"], m["cols"]
    ok = [[t[y][x] in WALK for x in range(cols)] for y in range(rows)]
    wide = set()
    for y in range(rows - BOX + 1):
        for x in range(cols - BOX + 1):
            if all(ok[y + j][x + i] for j in range(BOX) for i in range(BOX)):
                wide |= {(x + i, y + j) for j in range(BOX) for i in range(BOX)}
    return wide


def c5_main_road(m):
    """Spawn to each exit and to elite / boss / subboss through tiles that sit in an all-walkable 5 x 5 box (exempt: 3 tiles
    around an exit mouth and the map margin)."""
    cols, rows = m["cols"], m["rows"]
    near = {(x, y) for e in m["exits"] for x in range(e["x"] - 3, e["x"] + e["w"] + 3) for y in range(e["y"] - 3, e["y"] + e["h"] + 3)}
    edge = {(x, y) for x in range(cols) for y in range(rows) if min(x, y, cols - 1 - x, rows - 1 - y) < 2}
    ok = wide_tiles(m) | near | edge
    r = reach(m, False, ok)
    bad = [e["id"] for e in m["exits"] if not any((e["x"] + i, e["y"] + j) in r for i in range(e["w"]) for j in range(e["h"]))]
    bad += [g["id"] for g in m["groups"] if g["kind"] in ("elite", "boss", "subboss") and (g["x"], g["y"]) not in r]
    return not bad, {"unreached": bad}


def c6_ratio(m, kind_water):
    n = sum(c in WALK for row in m["terrain"] for c in row)
    v = n / (m["cols"] * m["rows"])
    lo, hi = (0.22, 0.45) if kind_water else (0.30, 0.55)
    return lo <= v <= hi, {"walkable": round(v, 3), "range": [lo, hi]}


def c7_accent(m):
    t = m["terrain"]
    total = m["cols"] * m["rows"]
    inner = [row[1:-1] for row in t[1:-1]]
    count = lambda cs, rows: sum(ch in cs for row in rows for ch in row)
    kinds = {"water": count("~", t) / total, "high": count("^s", t) / total, "cliff": count("F", inner) / total, "bridge": count("=", t) / total}
    present = [k for k, v in kinds.items() if v > 0]
    return len(present) >= 2 and max(kinds.values()) >= 0.04, {k: round(v, 3) for k, v in kinds.items()}


def c8_counts(m, kind):
    c = {k: sum(g["kind"] == k for g in m["groups"]) for k in ("normal", "elite", "mutant", "subboss", "boss", "special")}
    c.update({k: len(m[k]) for k in ("chests", "covers", "gates", "puzzles", "springs", "npcs", "lore", "nodes")})
    bad = [f"{k}={c.get(k, 0)} not in {lo}-{hi}" for k, (lo, hi) in RANGES[kind].items() if not lo <= c.get(k, 0) <= hi]
    extra = [k for k in ("elite", "boss", "subboss", "mutant", "special") if k not in RANGES[kind] and c[k]]
    bad += [f"unexpected {k}={c[k]}" for k in extra]
    return not bad, {"counts": c, "problems": bad}


def mask32(m):
    cols, rows, t = m["cols"], m["rows"], m["terrain"]
    out = set()
    for gy in range(18):
        for gx in range(32):
            x0, x1, y0, y1 = gx * cols // 32, max((gx + 1) * cols // 32, gx * cols // 32 + 1), gy * rows // 18, max((gy + 1) * rows // 18, gy * rows // 18 + 1)
            cells = [t[y][x] in WALK for y in range(y0, y1) for x in range(x0, x1)]
            if sum(cells) * 2 > len(cells):
                out.add((gx, gy))
    return out


def jaccard(a, b):
    return len(a & b) / max(1, len(a | b))


def c9_differ(new_ids, maps):
    masks = {mid: mask32(m) for mid, m in maps.items()}
    worst, bad = ("", "", 0.0), []
    for a in sorted(new_ids):
        for b in masks:
            if a == b or (b in new_ids and b < a):
                continue
            j = jaccard(masks[a], masks[b])
            if j > worst[2]:
                worst = (a, b, round(j, 3))
            if j >= 0.5:
                bad.append(f"{a} ~ {b}: {j:.3f}")
    return not bad, {"max_pair": worst, "problems": bad}


def c11_landmark(m, lm, boss):
    t = m["terrain"]
    cells = [(x, y) for x in range(lm["x"], lm["x"] + lm["w"]) for y in range(lm["y"], lm["y"] + lm["h"])]
    solid = all(t[y][x] == "#" for x, y in cells)
    size_ok = min(lm["w"], lm["h"]) >= (4 if boss else 3)
    road = {c for c in reach(m, False) if t[c[1]][c[0]] in ",="}
    d = min((max(abs(x - rx), abs(y - ry)) for x, y in cells for rx, ry in road), default=99)
    return solid and size_ok and d <= 4, {"solid": solid, "size": [lm["w"], lm["h"]], "gap_to_road": d, "props": len(m["props"])}
