# Terrain helpers of atlas.py: find the walkable area of a map, carve a road from a new exit into it, and check that
# every exit still reaches the main area. Pure functions over a terrain grid (list of lists of tile characters).
import heapq
from collections import deque

WALK = set(".,=^sc")
WATER = set("~=w")

def inward(side):
    return {"E": (-1, 0), "W": (1, 0), "N": (0, 1), "S": (0, -1)}[side]


def grid(m):
    return [list(r) for r in m["terrain"]]


def component(g, start, blocked):
    rows, cols = len(g), len(g[0])
    seen, q = {start}, deque([start])
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < cols and 0 <= ny < rows and (nx, ny) not in seen and g[ny][nx] in WALK and (nx, ny) not in blocked:
                seen.add((nx, ny))
                q.append((nx, ny))
    return seen


def rects(items, w=1, h=1):
    return {(i["x"] + dx, i["y"] + dy) for i in items for dx in range(i.get("w", w)) for dy in range(i.get("h", h))}


def carve(m, g, ex, side):
    """Road from a new exit to the map's main walkable area (with every gate shut), never through gated pockets or covers."""
    gates, covers = rects(m["gates"]), rects(m["covers"])
    main = component(g, (m["spawn"]["x"], m["spawn"]["y"]), gates)
    rows, cols = len(g), len(g[0])
    starts = [(ex["x"] + dx, ex["y"] + dy) for dx in range(ex["w"]) for dy in range(ex["h"])]
    cost = {"#": 4, "F": 9, "~": 14, "w": 99, "=": 2}
    dist, prev, pq = {s: 0 for s in starts}, {}, [(0, s) for s in starts]
    goal = None
    while pq:
        d, (x, y) = heapq.heappop(pq)
        if (x, y) in main:
            goal = (x, y)
            break
        if d > dist.get((x, y), 1e9):
            continue
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if not (1 <= nx < cols - 1 and 1 <= ny < rows - 1) and (nx, ny) not in starts:
                continue
            if not (0 <= nx < cols and 0 <= ny < rows) or (nx, ny) in gates or (nx, ny) in covers:
                continue
            c = g[ny][nx]
            if c in WALK and (nx, ny) not in main and c != "=":
                continue  # a walkable pocket cut off from the main area (behind a gate): never open a way into it
            step = 1 if (nx, ny) in main else cost.get(c, 4)
            if d + step < dist.get((nx, ny), 1e9):
                dist[(nx, ny)] = d + step
                prev[(nx, ny)] = (x, y)
                heapq.heappush(pq, (d + step, (nx, ny)))
    if goal is None:
        return False
    path, p = [], goal
    while p in prev:
        path.append(p)
        p = prev[p]
    path.append(p)
    for x, y in path:
        for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if not (0 <= nx < cols and 0 <= ny < rows) or (nx, ny) in gates or (nx, ny) in covers:
                continue
            here = g[ny][nx]
            if here in WALK:
                continue
            if (dx, dy) != (0, 0) and (here in WATER or here == "F"):
                continue  # widen only through plain blocked ground
            if (dx, dy) != (0, 0) and not (1 <= nx < cols - 1 and 1 <= ny < rows - 1):
                continue
            g[ny][nx] = "=" if here in "~w" else ("s" if here == "F" else ",")
    dx, dy = inward(side)
    for x, y in starts:  # the mouth and the two tiles inside it are always open road
        for k in range(3):
            if g[y + dy * k][x + dx * k] not in WALK:
                g[y + dy * k][x + dx * k] = ","
    return True


def usable(m, g, opened):
    """Ids of things one can use from the spawn: exits and the portal, chests, npcs, springs, lore, nodes, puzzles."""
    shut = rects([x for x in m["gates"] if x["id"] not in opened])
    reach = component(g, (m["spawn"]["x"], m["spawn"]["y"]), shut)
    out = set()
    things = [(e["id"], rects([e])) for e in m["exits"]]
    for key in ("chests", "npcs", "springs", "lore", "nodes", "puzzles"):
        things += [(t["id"], {(t["x"] + dx, t["y"] + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)}) for t in m[key]]
    for tid, cells in things:
        if cells & reach:
            out.add(tid)
    return out
