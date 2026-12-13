# Deterministic draft-only widening. Keep the four locked terrains, expand roads and
# mouths, match water edges, then fit the gate spans, bridge banks and shared landings.
# Run after atlas.py and newmaps.py. A failed water or route constraint stops the pipeline.
import json
import os
import heapq
import sys
from collections import deque

from atomic_io import write_json
from necks import arrivals_into, carve_mouths, mouth_plan, necks, protected
from newmaps_necks import LOCKED, core
from newmaps_finish import finish, verify_water
from newmaps_paintable import side_of
from seams import seam_maps
from widen_water import Water, edit

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
ATLAS = os.path.join(ROOT, "docs", "maps", "atlas")
FROZEN = os.path.join(ATLAS, "locked_terrain.json")  # approved paintings: terrain kept as it was when they passed
WALK = set(".,=^sc")
IN = {"W": (1, 0), "E": (-1, 0), "N": (0, 1), "S": (0, -1)}
GATE = -1


def cells(r):
    return [(r["x"] + i, r["y"] + j) for j in range(r.get("h", 1)) for i in range(r.get("w", 1))]


class Grower:
    """One map's terrain with the labels of its walkable areas (gates shut) and the tiles that never change."""

    def __init__(self, m, fixed=()):
        self.m, self.cols, self.rows = m, m["cols"], m["rows"]
        self.g = [list(r) for r in m["terrain"]]
        self.gate = {c for q in m["gates"] for c in cells(q)}
        self.keep = {c for q in m["covers"] for c in cells(q)} | set(fixed)  # covers and hand-edited tiles never change
        self.fixed = set(fixed)
        self.water = Water(m["terrain"])
        self.label = {}
        self.stairs = self.cliff = False  # necks only: widen a stair run into its cliff rim / cut a road through a cliff
        self.shore = False  # road5 only: may shave up to 3 tiles off a shore (water stays >= 2 deep beyond)
        n = 0
        for y in range(self.rows):
            for x in range(self.cols):
                if self.walk(x, y) and (x, y) not in self.label:
                    if (x, y) in self.gate:
                        self.label[(x, y)] = GATE
                        continue
                    self.flood((x, y), n)
                    n += 1
        # walled-off pockets with no gate (nothing can reach them) may join any area
        near_gate = {self.label.get((x + dx, y + dy)) for x, y in self.gate for dx, dy in IN.values()}
        spawn = self.label.get((m["spawn"]["x"], m["spawn"]["y"]))
        self.orphan = set(range(n)) - near_gate - {spawn}

    def walk(self, x, y):
        return 0 <= x < self.cols and 0 <= y < self.rows and self.g[y][x] in WALK

    def flood(self, start, n):
        self.label[start] = n
        q = deque([start])
        while q:
            x, y = q.popleft()
            for dx, dy in IN.values():
                c = (x + dx, y + dy)
                if self.walk(*c) and c not in self.label and c not in self.gate:
                    self.label[c] = n
                    q.append(c)

    def turn(self, x, y, box_chars):
        """What a blocked tile becomes when grown, or None when it may not change."""
        c = self.g[y][x]
        if (x, y) in self.keep or not (1 <= x < self.cols - 1 and 1 <= y < self.rows - 1):
            return None
        if c == "#":
            return "," if "," in box_chars else "."
        if c == "~" and "=" in box_chars:
            return "="
        if c == "F" and self.cliff:
            return "s" if "s" in box_chars or "^" in box_chars else ("," if "," in box_chars else ".")
        if c == "F" and (self.shore or (self.stairs and "s" in box_chars)):  # the 5-wide road climbs a cliff by a stair run as wide as itself
            return "s"
        if c == "~" and self.shore:
            for dx, dy in IN.values():
                a, b = (x + dx, y + dy), (x + 2 * dx, y + 2 * dy)
                if any(self.orig(x - k * dx, y - k * dy) for k in (1, 2, 3)) and all(0 <= q[0] < self.cols and 0 <= q[1] < self.rows and self.g[q[1]][q[0]] == "~" for q in (a, b)):
                    return "."
            return "="  # else a bridge as wide as the road
        return None

    def orig(self, x, y):
        return 0 <= x < self.cols and 0 <= y < self.rows and self.m["terrain"][y][x] in WALK

    def plan(self, box, lab):
        """Tiles to grow so the box is all walkable and part of area `lab`; None when not allowed."""
        chars = {self.g[y][x] for x, y in box if 0 <= x < self.cols and 0 <= y < self.rows}
        todo = []
        for x, y in box:
            if not (0 <= x < self.cols and 0 <= y < self.rows):
                return None
            if self.walk(x, y):
                if self.label[(x, y)] not in (lab, GATE) and self.label[(x, y)] not in self.orphan:
                    return None
                continue
            t = self.turn(x, y, chars)
            if t is None:
                return None
            todo.append((x, y, t))
        boxset = set(box)
        for x, y, _ in todo:
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    c = (x + dx, y + dy)
                    if c not in boxset and self.walk(*c) and self.label[c] not in (lab, GATE) and self.label[c] not in self.orphan:
                        return None
        return todo if self.water.ok(self.g, todo) else None

    def apply(self, todo, lab):
        self.water.apply(self.g, todo)
        joined = set()
        for x, y, t in todo:
            self.g[y][x] = t
            self.label[(x, y)] = lab
            joined |= {self.label.get((x + dx, y + dy)) for dx, dy in IN.values()} & self.orphan
        for o in sorted(joined - {lab}):  # a pocket that now touches this area becomes part of it
            for c in [c for c, v in self.label.items() if v == o]:
                self.label[c] = lab
            self.orphan.discard(o)

    def thin_pass(self):
        cov, grown = core(self.g, 4), 0
        for y in range(self.rows):
            for x in range(self.cols):
                if not self.walk(x, y) or (x, y) in cov or self.label[(x, y)] == GATE:
                    continue
                lab, best, at = self.label[(x, y)], None, None
                for oy in range(y - 3, y + 1):
                    for ox in range(x - 3, x + 1):
                        box = [(ox + i, oy + j) for j in range(4) for i in range(4)]
                        todo = self.plan(box, lab)
                        if todo is not None and (best is None or len(todo) < len(best)):
                            best, at = todo, box
                if best is not None:
                    self.apply(best, lab)
                    cov.update(at)
                    grown += len(best)
        return grown

    def road5(self, targets):
        """G2a: cheapest chain of 5 x 5 boxes from the spawn to each target cell set; returns the targets still not met."""
        spawn = (self.m["spawn"]["x"], self.m["spawn"]["y"])
        missed = []
        self.shore = True
        for name, goal in targets:
            lab, (sx, sy) = self.label.get(spawn), spawn
            behind = {self.label.get(c) for c in goal} - {lab, None, GATE}
            if len(goal) == 1 and behind:  # a guardian behind an element gate (no wider than the gate): a 5 x 5 arena round it
                lab, (sx, sy) = behind.pop(), next(iter(goal))
            starts = [(sx - i, sy - j) for i in range(5) for j in range(5)]
            dist, prev, frontier = {}, {}, []
            for s in starts:
                todo = self.plan(box5(s), lab)
                if todo is not None:
                    dist[s] = len(todo) * 3
                    heapq.heappush(frontier, (len(todo) * 3, s))
            found = None
            while frontier:
                d, p = heapq.heappop(frontier)
                if d > dist.get(p, 1e9):
                    continue
                if set(box5(p)) & goal:
                    found = p
                    break
                for dx, dy in IN.values():
                    q = (p[0] + dx, p[1] + dy)
                    todo = self.plan(box5(q), lab)
                    if todo is None:
                        continue
                    nd = d + 1 + sum({"#": 3, ".": 20, "=": 30}.get(self.g[y][x] if t == "," else t, 8) for x, y, t in todo)
                    if nd < dist.get(q, 1e9):
                        dist[q], prev[q] = nd, p
                        heapq.heappush(frontier, (nd, q))
            if found is None:
                missed.append(f"no 5-wide road to {name}")
                continue
            p, broke = found, False
            while p is not None:  # a box may have become impossible (the water rules count what the chain already took)
                todo = self.plan(box5(p), lab)
                broke |= todo is None
                self.apply(todo or [], lab)
                p = prev.get(p)
            missed += [f"no 5-wide road to {name}"] if broke else []
        self.shore = False
        return missed


def box5(p):
    return [(p[0] + i, p[1] + j) for j in range(5) for i in range(5)]


def targets_of(m):
    """An edge exit is met at its 5 x 4 funnel, an exit inside the map anywhere 3 tiles round it, a guardian on its tile."""
    out = []
    for e in m["exits"]:
        side = side_of(m, e)
        if side == "IN":
            out.append((e["id"], {(x, y) for x in range(e["x"] - 3, e["x"] + e["w"] + 3) for y in range(e["y"] - 3, e["y"] + e["h"] + 3)}))
            continue
        dx, dy = IN[side]
        mid = (e["x"] + e["w"] // 2) if e["h"] == 1 else (e["y"] + e["h"] // 2)
        out.append((e["id"], {((mid + s, e["y"] + dy * k) if e["h"] == 1 else (e["x"] + dx * k, mid + s)) for s in range(-2, 3) for k in range(4)}))
    for g in m["groups"]:
        if g["kind"] in ("elite", "boss", "subboss"):
            out.append((g["id"], {(g["x"], g["y"])}))
    return out


def widen(mid, m, plan, arrivals):
    terrain, fixed = edit(mid, m["terrain"])  # hand edits first (widen_water.EDITS)
    terrain, mouth_tiles, notes = carve_mouths(terrain, m, plan, fixed | {c for q in m["covers"] for c in cells(q)})
    m = dict(m, terrain=terrain)
    w = Grower(m, fixed)
    grown = 0
    for step in range(2):  # grow thin tiles, lay the 5-wide road, grow what the road left thin
        for _ in range(8):
            n = w.thin_pass()
            grown += n
            if not n:
                break
        if step == 0:
            missed = w.road5(targets_of(m))
    grown += necks(w, m, mouth_tiles, protected(m, mouth_tiles, arrivals))
    return ["".join(r) for r in w.g], missed + notes, grown


def neck_new(m, plan, arrivals, mark):
    """U7 on a new map: mouths, then the necks (its landmark block never changes)."""
    terrain, mouth_tiles, notes = carve_mouths(m["terrain"], m, plan, mark | {c for q in m["covers"] for c in cells(q)})
    m2 = dict(m, terrain=terrain)
    w = Grower(m2, mark)
    n = necks(w, m2, mouth_tiles, protected(m2, mouth_tiles, arrivals))
    return ["".join(r) for r in w.g], n, notes


def main():
    read = lambda *p: json.load(open(os.path.join(*p), encoding="utf-8"))
    content = {m["id"]: m for m in read(ROOT, "content", "adventure", "maps.json")["maps"]}
    draft, new, world = read(ATLAS, "maps_draft.json"), read(ATLAS, "maps_new.json"), read(ATLAS, "world_atlas.json")
    marks, frozen = read(ATLAS, "landmarks_new.json")["landmarks"], read(FROZEN)["maps"]
    locked = {mid: dict(dict(content[mid], **draft.get(mid, {})), **({"terrain": frozen[mid]} if mid in frozen else {})) for mid in LOCKED}
    for mid in frozen:
        draft[mid]["terrain"] = list(frozen[mid])
    every = dict({mid: dict(m, **draft.get(mid, {})) for mid, m in content.items()}, **{m["id"]: m for m in new["maps"]})
    sources = {mid: edit(mid, m["terrain"])[0] for mid, m in every.items() if mid not in LOCKED}
    terrains = {mid: m["terrain"] for mid, m in locked.items()}
    keeps = {mid: {c for q in m["covers"] for c in cells(q)} | {c for lm in marks if lm["map"] == mid for c in cells(lm)} for mid, m in every.items()}
    plan = lambda mid, m: mouth_plan(mid, m, world["maps"], terrains, LOCKED, keeps)
    problems = []
    for mid in sorted(content):
        if mid in LOCKED:
            continue
        m = content[mid]
        if mid not in draft:  # an underground map joins the draft unchanged before widening
            draft[mid] = {"terrain": list(m["terrain"]), "exits": [dict(e) for e in m["exits"]], "spawns": [dict(s) for s in m.get("spawns", [])]}
        m = dict(m, **draft[mid])
        terrain, missed, grown = widen(mid, m, plan(mid, m), arrivals_into(mid, every))
        draft[mid]["terrain"] = terrain
        print(f"{mid}: grown {grown}")
        problems += [f"{mid}: {x}" for x in missed]
    for m in new["maps"]:
        mark = {c for lm in marks if lm["map"] == m["id"] for c in cells(lm)}
        m["terrain"], n, notes = neck_new(m, plan(m["id"], m), arrivals_into(m["id"], every), mark)
        print(f"{m['id']}: necks {n}")
        problems += [f"{m['id']}: {x}" for x in notes]
    for line in seam_maps(draft, new["maps"], world, marks, locked):
        print("seam", line)
    for mid, m in every.items():
        if mid in LOCKED:
            continue
        if mid in draft:
            m.update(draft[mid])
        finish(m)
        if mid in draft:
            draft[mid]["terrain"] = m["terrain"]
            if m["gates"] != content[mid]["gates"]:
                draft[mid]["gates"] = m["gates"]
        problems.extend(verify_water(mid, sources[mid], m["terrain"]))
    write_json(os.path.join(ATLAS, "maps_draft.json"), draft, final_newline=True)
    write_json(os.path.join(ATLAS, "maps_new.json"), new, final_newline=True)
    for p in problems:
        print("FAIL", p)
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
