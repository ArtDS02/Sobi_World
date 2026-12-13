# Measure paintability: exit edge openings, thin walkable cells (not inside any 4x4 walkable box), edge water mismatch.
import json, os, sys
R = sys.argv[1]
W = set(".,=^sc")
J = lambda p: json.load(open(os.path.join(R, p), encoding="utf-8"))
old = J("content/adventure/maps.json"); old = old if isinstance(old, list) else old["maps"]
draft = J("docs/maps/atlas/maps_draft.json"); new = J("docs/maps/atlas/maps_new.json")["maps"]
atlas = J("docs/maps/atlas/world_atlas.json")
maps = {m["id"]: dict(m, **draft.get(m["id"], {})) for m in old}
for m in new: maps[m["id"]] = m
def walk(t, x, y): return 0 <= y < len(t) and 0 <= x < len(t[0]) and t[y][x] in W
def opening(t, e):
    cols, rows = len(t[0]), len(t)
    if e["x"] in (0, cols - 1) and e["h"] >= e["w"]:
        x = e["x"]; ys = [y for y in range(rows) if walk(t, x, y)]
        c = e["y"]; lo = hi = c
        while walk(t, x, lo - 1): lo -= 1
        while walk(t, x, hi + 1): hi += 1
        return hi - lo + 1
    if e["y"] in (0, rows - 1):
        y = e["y"]; c = e["x"]; lo = hi = c
        while walk(t, lo - 1, y): lo -= 1
        while walk(t, hi + 1, y): hi += 1
        return hi - lo + 1
    return None  # interior exit
def thin(t, k=4):
    rows, cols = len(t), len(t[0]); cov = set(); n = 0
    for y in range(rows - k + 1):
        for x in range(cols - k + 1):
            if all(walk(t, x + i, y + j) for i in range(k) for j in range(k)):
                for i in range(k):
                    for j in range(k): cov.add((x + i, y + j))
    tot = [(x, y) for y in range(rows) for x in range(cols) if walk(t, x, y)]
    return sum(1 for c in tot if c not in cov), len(tot)
print("map                      exits(opening)                        thin4/walk")
for mid, m in maps.items():
    t = m["terrain"]
    ops = [f"{e['to'][4:][:12]}:{opening(t, e)}" for e in m["exits"]]
    th, tot = thin(t)
    print(f"{mid[4:]:24} {' '.join(ops):52} {th}/{tot} ({th*100//max(tot,1)}%)")
# water across shared edges of neighbouring surface maps
A = atlas["maps"]
def cls(ch): return "w" if ch in "~w" else ("p" if ch in W else "b")
bad = []
ids = [i for i in A if i in maps]
for a in ids:
    for b in ids:
        if a >= b: continue
        va, vb = A[a], A[b]; ta, tb = maps[a]["terrain"], maps[b]["terrain"]
        for side in ("E", "W", "S", "N"):
            if side == "E" and va["x"] + va["cols"] == vb["x"]:
                lo, hi = max(va["y"], vb["y"]), min(va["y"] + va["rows"], vb["y"] + vb["rows"])
                pairs = [(ta[g - va["y"]][-1], tb[g - vb["y"]][0], g) for g in range(lo, hi)]
            elif side == "W" and vb["x"] + vb["cols"] == va["x"]:
                lo, hi = max(va["y"], vb["y"]), min(va["y"] + va["rows"], vb["y"] + vb["rows"])
                pairs = [(ta[g - va["y"]][0], tb[g - vb["y"]][-1], g) for g in range(lo, hi)]
            elif side == "S" and va["y"] + va["rows"] == vb["y"]:
                lo, hi = max(va["x"], vb["x"]), min(va["x"] + va["cols"], vb["x"] + vb["cols"])
                pairs = [(ta[-1][g - va["x"]], tb[0][g - vb["x"]], g) for g in range(lo, hi)]
            elif side == "N" and vb["y"] + vb["rows"] == va["y"]:
                lo, hi = max(va["x"], vb["x"]), min(va["x"] + va["cols"], vb["x"] + vb["cols"])
                pairs = [(ta[0][g - va["x"]], tb[-1][g - vb["x"]], g) for g in range(lo, hi)]
            else: continue
            # H6 compares the approved painting of Deep Forest (north edge), never writes to its terrain.
            if (a, b, side) == ("map_forest_deep", "map_forest_falls", "N"):
                pairs = [("~" if 38 <= g - va["x"] <= 40 else ca, cb, g) for ca, cb, g in pairs]
            mis = [g for ca, cb, g in pairs if (cls(ca) == "w") != (cls(cb) == "w")]
            if mis: bad.append(f"{a[4:]}|{b[4:]} {side}: water mismatch at {len(mis)} cells {mis[:6]}")
print("\n".join(bad) or "no edge water mismatch")
