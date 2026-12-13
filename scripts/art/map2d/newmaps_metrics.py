# Prints and records the acceptance numbers of design.md §C for every new map (and the links around them) and the paintable-map
# checks of §G (C5 on old maps, C12-C14 on every map but the locked Deep Forest) and the road-neck checks of §H (C15-C19 on every
# map but the four locked ones, newmaps_necks.py); exit code 1 when a check fails. Reads the files
# newmaps.py / widen.py wrote plus content/ and the plans; changes nothing.
# Run: py scripts/art/map2d/newmaps_metrics.py --report <dir>/metrics.json [--no-ts]
import argparse
import glob
import json
import os
import subprocess
import sys

import newmaps_checks as C
import newmaps_necks as K
import newmaps_paintable as P
from atomic_io import write_json

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
ATLAS = os.path.join(ROOT, "docs", "maps", "atlas")
OWN_FILES = ["scripts/art/map2d/newmaps*.py", "docs/maps/atlas/plans/*.json", "scripts/maps/atlasCheck.ts", "scripts/art/map2d/blockout.py", "scripts/art/map2d/blockout_compose.py", "scripts/art/map2d/atomic_io.py",
             "scripts/art/map2d/widen.py", "scripts/art/map2d/widen_water.py", "scripts/art/map2d/seams.py", "scripts/art/map2d/atlas.py",
             "scripts/art/map2d/necks.py"]


def read(*p):
    return json.load(open(os.path.join(*p), encoding="utf-8"))


def merged():
    base = {m["id"]: m for m in read(ROOT, "content", "adventure", "maps.json")["maps"]}
    for mid, d in read(ATLAS, "maps_draft.json").items():
        base[mid] = dict(base[mid], **d)
    new = {m["id"]: m for m in read(ATLAS, "maps_new.json")["maps"]}
    base.update(new)
    return base, new


def behind_of(plan):
    out, sh = {}, plan["short"]
    names = {"groups": "g", "chests": "chest", "npcs": "npc", "lore": "lore", "puzzles": "puzzle", "nodes": None}
    for key, pre in names.items():
        for q in plan["objects"].get(key, []):
            if "behind" in q:
                out[f"g_{sh}_{q['id']}" if key == "groups" else f"{q.get('kind', pre)}_{sh}_{q['id']}" if key == "nodes" else f"{pre}_{sh}_{q['id']}"] = q["behind"]
    return out


def moves_of(plan, m):
    """Plan tile vs built tile of every hand-placed object: how many moved more than 2 tiles."""
    sh, n = plan["short"], 0
    ids = {"groups": ("g", m["groups"]), "chests": ("chest", m["chests"]), "npcs": ("npc", m["npcs"]), "lore": ("lore", m["lore"]),
           "puzzles": ("puzzle", m["puzzles"])}
    for key, (pre, built) in ids.items():
        by = {b["id"]: b for b in built}
        for q in plan["objects"].get(key, []):
            b = by.get(f"{pre}_{sh}_{q['id']}")
            if b is None or max(abs(b["x"] - q["x"]), abs(b["y"] - q["y"])) > 2:
                n += 1
    return n


def links_check(world, maps):
    """C2 (no overlap, shared border >= 8) and C3 (twin exits: as long as the link (4), same world strip, on the shared edge, walkable arrival)."""
    bad, ms = [], world["maps"]
    ids = sorted(ms)
    for i, a in enumerate(ids):
        for b in ids[i + 1:]:
            A, B = ms[a], ms[b]
            if A["x"] < B["x"] + B["cols"] and B["x"] < A["x"] + A["cols"] and A["y"] < B["y"] + B["rows"] and B["y"] < A["y"] + A["rows"]:
                bad.append(f"C2 overlap {a} / {b}")
    for ln in world["links"]:
        a, b = ln["a"], ln["b"]
        if not (ms[a].get("new") or ms[b].get("new")):
            continue
        A, B = ms[a], ms[b]
        horizontal = ln["side_a"] in "EW"
        shared = (min(A["y"] + A["rows"], B["y"] + B["rows"]) - max(A["y"], B["y"])) if horizontal else (min(A["x"] + A["cols"], B["x"] + B["cols"]) - max(A["x"], B["x"]))
        edge_ok = (A["x"] + A["cols"] == B["x"] or B["x"] + B["cols"] == A["x"]) if horizontal else (A["y"] + A["rows"] == B["y"] or B["y"] + B["rows"] == A["y"])
        if shared < 8 or not edge_ok:
            bad.append(f"C2 {a}/{b}: shared border {shared}, edge_ok={edge_ok}")
        starts = []
        for src, dst in ((a, b), (b, a)):
            ex = [e for e in maps[src]["exits"] if e["to"] == dst]
            if len(ex) != 1 or (e := ex[0])["w"] * e["h"] != ln["w"]:
                bad.append(f"C3 {src}->{dst}: exit missing or not {ln['w']} long")
                continue
            pos = ms[src]
            starts.append((pos["y"] + e["y"]) if horizontal else (pos["x"] + e["x"]))
            on_edge = (e["x"] in (0, maps[src]["cols"] - 1)) if horizontal else (e["y"] in (0, maps[src]["rows"] - 1))
            tm = maps[dst]
            walk = tm["terrain"][e["arriveY"]][e["arriveX"]] in C.WALK and not any(g["x"] == e["arriveX"] and g["y"] == e["arriveY"] for g in tm["groups"])
            if not on_edge or not walk:
                bad.append(f"C3 {src}->{dst}: on_edge={on_edge} arrival_walkable={walk}")
        if len(starts) == 2 and starts[0] != starts[1]:
            bad.append(f"C3 {a}<->{b}: world strips differ ({starts[0]} vs {starts[1]})")
    return bad


def under_check(world, maps, new):
    """Underground maps have no place on the shared grid (C2/C3 skip them), but both ends of their link must work: the arrival tile
    on each side is walkable and reachable from that map's spawn with gates shut, the mouth is reachable and 15+ tiles from any boss."""
    bad = []
    for mid in world["underground"]:
        if mid not in new:
            continue
        for e in maps[mid]["exits"]:
            top = maps[e["to"]]
            twin = [t for t in top["exits"] if t["to"] == mid]
            if len(twin) != 1:
                bad.append(f"under {mid}->{e['to']}: no single mouth")
                continue
            t = twin[0]
            for src, dst, ex in ((mid, e["to"], e), (e["to"], mid, t)):
                m = maps[dst]
                at = (ex["arriveX"], ex["arriveY"])
                if m["terrain"][at[1]][at[0]] not in C.WALK or at not in C.reach(m, False):
                    bad.append(f"under {src}->{dst}: arrival {at} not walkable/reachable")
            if not C.touches(C.reach(top, False), t["x"], t["y"], t["w"], t["h"], True):
                bad.append(f"under mouth {t['id']} not reachable")
            far = min((max(abs(t["x"] - g["x"]), abs(t["y"] - g["y"])) for g in top["groups"] if g["kind"] == "boss"), default=99)
            if far < 15:
                bad.append(f"under mouth {t['id']} only {far} tiles from the boss")
    return bad


def paintable(report, maps, new, world):
    """§G: C12, C13 on every map but the locked one (+ C5 on old maps), C14 on every shared edge of the world grid."""
    locked = {mid for mid, v in world["maps"].items() if v.get("locked")}
    link_w = {}
    for ln in world["links"]:
        for src, dst in ((ln["a"], ln["b"]), (ln["b"], ln["a"])):
            for e in maps[src]["exits"]:
                if e["to"] == dst:
                    link_w[(src, e["id"])] = ln["w"]
    fails, worst = [], {"mouth": (99, ""), "thin4": (0, "")}
    for mid in sorted(maps):
        if mid in locked:
            continue
        m = maps[mid]
        r = {"C12": P.c12_exits(m, {eid: w for (src, eid), w in link_w.items() if src == mid}), "C13": P.c13_thin(m)}
        if mid not in new:
            r["C5"] = P.c5_old(m)
            report.setdefault("old_maps", {})[mid] = {k: {"ok": ok, **num} for k, (ok, num) in r.items()}
        else:
            report["maps"][mid].update({k: {"ok": ok, **num} for k, (ok, num) in r.items()})
        fails += [f"{mid} {k}" for k, (ok, _) in r.items() if not ok]
        worst["mouth"] = min(worst["mouth"], (r["C12"][1]["smallest_mouth"], mid))
        worst["thin4"] = max(worst["thin4"], (r["C13"][1]["thin4"], mid))
    terrains = {mid: m["terrain"] for mid, m in maps.items()}
    ok14, n14 = P.c14_seams(terrains, world["maps"], {mid: v["zone"] for mid, v in world["maps"].items()}, locked)
    report["C14"] = {"ok": ok14, **n14}
    report["paintable"] = {"smallest_mouth": worst["mouth"], "largest_thin4": worst["thin4"]}
    for mid, r in report.get("old_maps", {}).items():
        print(mid, " ".join(f"{k}={'ok' if v['ok'] else 'FAIL'}" for k, v in r.items()), "thin4", r["C13"]["thin4"])
    print("C14", "ok" if ok14 else n14["problems"], "smallest mouth", worst["mouth"], "largest thin4", worst["thin4"])
    return fails + ([] if ok14 else ["C14"])


def gate_access(original, draft):
    """Keep the open/closed accessibility of existing objects even when the draft widens a gate."""
    bad = []
    for opened in (False, True):
        before, after = (C.reach(m, opened) for m in (original, draft))
        for name, x, y, w, h in C.things(original):
            if name.startswith("exit_"):
                continue
            def available(reached):
                return (x, y) in reached if name.startswith("g_") else C.touches(reached, x, y, w, h)
            if available(before) != available(after):
                bad.append((name, x, y, opened))
    return not bad, {"changed": bad}


def necks(report, maps, world):
    """§H (U7): C15-C17 per map and C18, C19 over the world grid, for every map but the four locked ones."""
    fails, per, worst = [], {}, {"thin4": (0, ""), "thin5_main": (0, ""), "largest_pocket": (0, "")}
    originals = {m["id"]: m for m in read(ROOT, "content", "adventure", "maps.json")["maps"]}
    for mid in sorted(maps):
        if mid in K.LOCKED:
            continue
        r = K.checks(maps[mid])
        if mid in originals:
            r["gate_access"] = gate_access(originals[mid], maps[mid])
        per[mid] = {k: {"ok": ok, **num} for k, (ok, num) in r.items()}
        fails += [f"{mid} {k}" for k, (ok, _) in r.items() if not ok]
        worst["thin4"] = max(worst["thin4"], (r["C15"][1]["thin4"], mid))
        worst["thin5_main"] = max(worst["thin5_main"], (r["C16"][1]["thin5_main"], mid))
        worst["largest_pocket"] = max(worst["largest_pocket"], (r["C16"][1]["largest_pocket"], mid))
    ok18, n18 = K.c18_edges(maps, world["maps"], K.LOCKED)
    ok19, n19 = K.c19_falls(maps)
    report["necks"] = {"maps": per, "worst": worst, "C18": {"ok": ok18, **n18}, "C19": {"ok": ok19, **n19}}
    print("C15-C17", "ok" if not fails else fails, "worst", worst)
    print("C18", "ok" if ok18 else n18["problems"], "C19", "ok" if ok19 else n19)
    return fails + ([] if ok18 else ["C18"]) + ([] if ok19 else ["C19"])


def run_ts():
    r = subprocess.run("npx tsx scripts/maps/atlasCheck.ts", cwd=ROOT, shell=True, capture_output=True, text=True, encoding="utf-8")
    lines = (r.stdout + r.stderr).strip().splitlines()
    return r.returncode == 0, lines[-1] if lines else ""


def own_file_lines():
    out = {}
    for pat in OWN_FILES:
        for f in glob.glob(os.path.join(ROOT, pat)):
            out[os.path.relpath(f, ROOT).replace("\\", "/")] = sum(1 for _ in open(f, encoding="utf-8"))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--report", required=True)
    ap.add_argument("--no-ts", action="store_true")
    a = ap.parse_args()
    maps, new = merged()
    world = read(ATLAS, "world_atlas.json")
    plans = {}
    for path in sorted(glob.glob(os.path.join(ATLAS, "plans", "*.json"))):
        for p in read(path)["maps"]:
            plans[p["id"]] = p
    marks = {l["map"]: l for l in read(ATLAS, "landmarks_new.json")["landmarks"]}
    report, fails = {"maps": {}}, []
    for mid, m in new.items():
        p = plans[mid]
        r = {}
        r["C4"] = C.c4_reach(m, marks[mid], behind_of(p))
        r["C5"] = C.c5_main_road(m)
        r["C6"] = C.c6_ratio(m, p.get("watery", False))  # plan flag "watery": judged against the water range of C6
        r["C7"] = C.c7_accent(m)
        r["C8"] = C.c8_counts(m, p["kind"])
        mv = moves_of(p, m)
        r["C8"] = (r["C8"][0] and mv == 0, dict(r["C8"][1], moved_over_2=mv))
        r["C11"] = C.c11_landmark(m, marks[mid], p["kind"] == "boss")
        report["maps"][mid] = {k: {"ok": ok, **num} for k, (ok, num) in r.items()}
        fails += [f"{mid} {k}" for k, (ok, _) in r.items() if not ok]
    paint_fails = paintable(report, maps, new, world)
    fails += paint_fails + necks(report, maps, world)
    ok9, n9 = C.c9_differ(set(new), maps)
    report["C9"] = {"ok": ok9, **n9}
    link_bad = links_check(world, maps)
    report["C2_C3"] = {"ok": not link_bad, "problems": link_bad}
    under_bad = under_check(world, maps, new)
    report["under"] = {"ok": not under_bad, "maps": sorted(set(world["underground"]) & set(new)), "problems": under_bad}
    report["forest_deep_walkable"] = C.c6_ratio(maps["map_forest_deep"], False)[1]["walkable"]
    fails += (["C9"] if not ok9 else []) + (["C2_C3"] if link_bad else []) + (["under"] if under_bad else [])
    if not a.no_ts:
        ok1, line = run_ts()
        report["C1"] = {"ok": ok1, "atlasCheck_last_line": line}
        fails += [] if ok1 else ["C1"]
    diff = subprocess.run("git diff --stat -- content/", cwd=ROOT, shell=True, capture_output=True, text=True).stdout.strip()
    lines = own_file_lines()
    over = {k: v for k, v in lines.items() if v > 300}
    report["C10"] = {"ok": not diff and not over, "content_diff": diff, "files_over_300": over, "lines": lines}
    fails += [] if report["C10"]["ok"] else ["C10"]
    os.makedirs(os.path.dirname(os.path.abspath(a.report)), exist_ok=True)
    write_json(a.report, report)
    for mid, r in report["maps"].items():
        print(mid, " ".join(f"{k}={'ok' if v['ok'] else 'FAIL'}" for k, v in r.items()), "walk", r["C6"]["walkable"])
    print("C9 max pair", n9["max_pair"], "C2/C3", "ok" if not link_bad else link_bad, "deep walk", report["forest_deep_walkable"])
    print("FAIL: " + ", ".join(fails) if fails else "all checks ok")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
