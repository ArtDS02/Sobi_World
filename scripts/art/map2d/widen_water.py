# Water rules and hand edits of widen.py (design.md §G, U6 v2), so widening never eats a map's character:
#   - a water body (4-connected '~' / 'w' of the map before widening) keeps >= 60 % of its water tiles;
#   - a new bridge '=' is never longer than 6 tiles along the flow (long axis of a river; the shorter run for a sea or lake),
#     counting the bridges laid over the map's water, not its own plank walks along a bank;
#   - a river or lava channel (elongated, <= RIVER_W wide on average) keeps a stretch of >= 6 lines along its flow with no bridge at all (or, when the
#     map never had one, its longest bridge-free stretch).
# EDITS are hand-made changes of an old map applied before widening (pillars, a rerouted stream); their tiles never change after.
# Pure and deterministic.
from collections import Counter

from newmaps_paint import cells_line

WATER = set("~w")
WALK = set(".,=^sc")
KEEP_SHARE, MAX_BRIDGE, CLEAR = 0.6, 6, 6
RIVER_W = 6  # a body wider than this on average along its long axis is a sea or a lake
# old map -> edits: ("block", x, y, w, h) blocked ground; ("water", points, width) stream ('~' over ground, '=' over walkable);
# ("dry", x, y, w, h) water becomes blocked ground; ("floor", x, y, w, h) plain ground; ("keep", x, y, w, h) its water never changes and its plank walks go (a channel stays open)
EDITS = {
    # the stream leaves the pond under the road and reaches the south edge on the Deep Forest's river (its columns 39-40);
    # the old south-east tail that ran into the Deep Forest's dry edge becomes a small pool
    # U7 (§H6): its last rows carry the stream 3 wide on columns 38-40, where the Deep Forest painting's stream meets the edge
    "map_forest_falls": [("water", [(40, 25), (40, 38)], 2), ("dry", 50, 33, 11, 7), ("water", [(39, 37), (39, 38)], 3)],
    # 4 x 4 pillars split the crypt's great hall into aisles (rooms + corridors), off the main roads
    # the lava tongue from the north edge flows on under the road (a 4-row bridge) into the lava field below
    "map_mountain_foot": [("water", [(39, 7), (39, 10)], 1)],
    # the lava flows open next to its two crossings, as in the old mine
    # (U7: the north crossing takes the row under it so it is 5 rows wide; the small pool above it keeps its 60 %)
    "map_mountain_mine": [("keep", 40, 9, 4, 2), ("keep", 40, 16, 2, 2), ("keep", 39, 23, 3, 7)],
    # two channels cut the reef: the lagoon (west island + north reef | south reef) and the east channel (| boss island);
    # roads cross them only at their ends, where the old boardwalks were
    "map_coast_reef": [("keep", 18, 17, 14, 7), ("keep", 34, 26, 13, 5), ("keep", 49, 15, 9, 7)],
    # U7: the chest vault behind the metal gate becomes a 4 x 4 room (the corridor that ran round it above is closed)
    "map_ruins_sanctum": [("block", 1, 1, 3, 4), ("block", 8, 1, 1, 4), ("floor", 4, 1, 4, 3)],
    "map_ruins_crypt": [("block", 7, 5, 4, 4), ("block", 16, 5, 4, 4), ("block", 7, 13, 4, 4), ("block", 16, 13, 4, 4)],
}


def edit(mid, terrain):
    """The terrain after the map's hand edits and the set of tiles they fixed."""
    g = [list(r) for r in terrain]
    fixed = set()
    for op in EDITS.get(mid, []):
        if op[0] == "water":
            for x, y in cells_line(op[1], op[2]):
                g[y][x] = "=" if g[y][x] in WALK else "~"
                fixed.add((x, y))
        else:
            _, x0, y0, w, h = op
            for y in range(y0, y0 + h):
                for x in range(x0, x0 + w):
                    if op[0] in ("block", "floor"):
                        g[y][x] = "#" if op[0] == "block" else "."
                        fixed.add((x, y))
                    elif op[0] == "keep" and g[y][x] in WATER | {"="}:
                        g[y][x] = "~" if g[y][x] == "=" else g[y][x]
                        fixed.add((x, y))
                    elif g[y][x] in WATER:
                        g[y][x] = "#"
    return ["".join(r) for r in g], fixed


class Water:
    def __init__(self, terrain):
        self.t = terrain
        self.rows, self.cols = len(terrain), len(terrain[0])
        self.body, self.total, self.axis, self.span, self.lines = {}, Counter(), {}, {}, {}
        n = 0
        for y in range(self.rows):
            for x in range(self.cols):
                if terrain[y][x] in WATER and (x, y) not in self.body:
                    self._flood((x, y), n)
                    n += 1
        self.left = Counter(self.total)
        for b in range(n):
            xs = [c[0] for c, v in self.body.items() if v == b]
            ys = [c[1] for c, v in self.body.items() if v == b]
            w, h = max(xs) - min(xs) + 1, max(ys) - min(ys) + 1
            self.axis[b] = "v" if h >= 2 * w else ("h" if w >= 2 * h else None)
            if self.total[b] > RIVER_W * max(w, h):  # a sea or a lake, not a river: no flow to keep clear
                self.axis[b] = None
            self.span[b] = (min(ys), max(ys)) if self.axis[b] == "v" else (min(xs), max(xs))
            self.lines[b] = set()
        for y in range(self.rows):  # lines of the bridges already there
            for x in range(self.cols):
                if terrain[y][x] == "=":
                    self._mark((x, y), self.lines)
        self.clear0 = {b: min(CLEAR, self._clear(b, self.lines[b])) for b in range(n) if self.axis[b]}

    def _clear(self, b, lines):
        """Longest run of lines along the body's flow with no bridge."""
        lo, hi = self.span[b]
        best = k = 0
        for i in range(lo, hi + 1):
            k = 0 if i in lines else k + 1
            best = max(best, k)
        return best

    def _flood(self, start, n):
        stack = [start]
        self.body[start] = n
        while stack:
            x, y = stack.pop()
            self.total[n] += 1
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                c = (x + dx, y + dy)
                if 0 <= c[0] < self.cols and 0 <= c[1] < self.rows and c not in self.body and self.t[c[1]][c[0]] in WATER:
                    self.body[c] = n
                    stack.append(c)

    def _near(self, c):
        return {self.body.get((c[0] + dx, c[1] + dy)) for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1))} - {None}

    def _mark(self, c, lines):
        for b in self._near(c):
            if self.axis[b]:
                lines[b] = lines[b] | {c[1] if self.axis[b] == "v" else c[0]}

    def ok(self, g, todo):
        """May these conversions (x, y, new char) happen on the current grid g?"""
        conv = [(x, y, t) for x, y, t in todo if g[y][x] in WATER]
        if not conv:
            return True
        lost = Counter(self.body.get((x, y)) for x, y, _ in conv)
        if any(b is not None and self.left[b] - k < KEEP_SHARE * self.total[b] for b, k in lost.items()):
            return False
        new = {(x, y) for x, y, t in conv if t == "="}
        # a run counts the bridges laid over the map's water (its own plank walks along a bank are not a crossing)
        bridge = lambda c: c in new or (0 <= c[0] < self.cols and 0 <= c[1] < self.rows and g[c[1]][c[0]] == "=" and self.t[c[1]][c[0]] in WATER)
        lines = dict(self.lines)
        for c in sorted(new):
            runs = {}
            for ax, (dx, dy) in (("v", (0, 1)), ("h", (1, 0))):
                k = 1
                for s in (1, -1):
                    p = (c[0] + dx * s, c[1] + dy * s)
                    while bridge(p):
                        k, p = k + 1, (p[0] + dx * s, p[1] + dy * s)
                runs[ax] = k
            for b in self._near(c):
                ax = self.axis[b]
                if (runs[ax] if ax else min(runs.values())) > MAX_BRIDGE:
                    return False
            self._mark(c, lines)
        for b in {b for c in new for b in self._near(c) if self.axis[b]}:
            if self._clear(b, lines[b]) < self.clear0[b]:  # keep a 6-line stretch free of bridges (or what the map had)
                return False
        return True

    def apply(self, g, todo):
        """Book the conversions of todo (call before the grid changes)."""
        for x, y, t in todo:
            if g[y][x] in WATER:
                b = self.body.get((x, y))
                if b is not None:
                    self.left[b] -= 1
                if t == "=":
                    self._mark((x, y), self.lines)
