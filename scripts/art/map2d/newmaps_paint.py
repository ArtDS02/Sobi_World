# Paint the terrain of a new map from the shapes of its plan (docs/maps/atlas/plans/*.json), drawn in order over a base
# character. Pure and deterministic: the same plan always gives the same grid. Used by newmaps.py.
#   rect      x y w h c            filled rectangle              ellipse  cx cy rx ry c      filled ellipse
#   ring      cx cy rx ry th c     ellipse border, th thick      outline  x y w h th c       rectangle border
#   road      pts w c              polyline, square brush (w >= 5, ',')   river  pts w c      same, '~' (w 2..6)
#   plateau   reg | regs [c]       region (rect | ellipse, or the union of a list) of '^' with a rim of 'F' one tile outside it
#             rim8: true -> the rim also takes the diagonal neighbours, so a curved rim stays one unbroken line
#   steps     x y dir w d          'one stair run': d tiles from (x, y) in dir (N/S/E/W), w wide, of 's'
WALK = set(".,=^sc")


def blank(cols, rows, base):
    return [[base] * cols for _ in range(rows)]


def put(g, x, y, c):
    if 0 <= y < len(g) and 0 <= x < len(g[0]):
        g[y][x] = c


def cells_rect(x, y, w, h):
    return [(i, j) for j in range(y, y + h) for i in range(x, x + w)]


def cells_ellipse(cx, cy, rx, ry):
    out = []
    for j in range(cy - ry, cy + ry + 1):
        for i in range(cx - rx, cx + rx + 1):
            if (i - cx) ** 2 * ry * ry + (j - cy) ** 2 * rx * rx <= rx * rx * ry * ry:
                out.append((i, j))
    return out


def cells_line(pts, w):
    """Cells under a square brush of width w dragged along a polyline (axis or diagonal steps)."""
    out, off = set(), -(w // 2)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for k in range(n + 1):
            cx = x0 + round((x1 - x0) * k / n)
            cy = y0 + round((y1 - y0) * k / n)
            out.update((cx + a, cy + b) for a in range(off, off + w) for b in range(off, off + w))
    return sorted(out)


def region(sh):
    if sh["t"] == "rect":
        return cells_rect(sh["x"], sh["y"], sh["w"], sh["h"])
    if sh["t"] == "ellipse":
        return cells_ellipse(sh["cx"], sh["cy"], sh["rx"], sh["ry"])
    raise ValueError("unknown region " + sh["t"])


def stamp(g, cells, c):
    for x, y in cells:
        put(g, x, y, c)


def plateau(g, sh):
    inside = set()
    for r in sh.get("regs", [sh.get("reg")]):
        inside.update(region(r))
    cells = sorted(inside)
    stamp(g, cells, sh.get("c", "^"))
    near = ((1, 0), (-1, 0), (0, 1), (0, -1))
    if sh.get("rim8"):
        near += ((1, 1), (1, -1), (-1, 1), (-1, -1))
    rim = {(x + dx, y + dy) for x, y in cells for dx, dy in near} - inside
    stamp(g, sorted(rim), "F")


def steps(g, sh):
    x, y, d, w, depth = sh["x"], sh["y"], sh["dir"], sh["w"], sh["d"]
    a = -(w // 2)
    for k in range(depth):
        for s in range(a, a + w):
            if d == "N":
                put(g, x + s, y - k, "s")
            elif d == "S":
                put(g, x + s, y + k, "s")
            elif d == "E":
                put(g, x + k, y + s, "s")
            else:
                put(g, x - k, y + s, "s")


def outline_cells(x, y, w, h, th):
    return [(i, j) for (i, j) in cells_rect(x, y, w, h) if not (x + th <= i < x + w - th and y + th <= j < y + h - th)]


def paint(plan):
    cols, rows = plan["size"]
    g = blank(cols, rows, plan.get("base", "#"))
    for sh in plan["shapes"]:
        t = sh["t"]
        if t == "rect":
            stamp(g, region(sh), sh["c"])
        elif t == "ellipse":
            stamp(g, region(sh), sh["c"])
        elif t == "ring":
            outer = set(cells_ellipse(sh["cx"], sh["cy"], sh["rx"], sh["ry"]))
            th = sh.get("th", 1)
            inner = set(cells_ellipse(sh["cx"], sh["cy"], sh["rx"] - th, sh["ry"] - th))
            stamp(g, sorted(outer - inner), sh["c"])
        elif t == "outline":
            stamp(g, outline_cells(sh["x"], sh["y"], sh["w"], sh["h"], sh.get("th", 1)), sh["c"])
        elif t in ("road", "river"):
            stamp(g, cells_line(sh["pts"], sh.get("w", 5 if t == "road" else 4)), sh.get("c", "," if t == "road" else "~"))
        elif t == "plateau":
            plateau(g, sh)
        elif t == "steps":
            steps(g, sh)
        else:
            raise ValueError("unknown shape " + t)
    return g
