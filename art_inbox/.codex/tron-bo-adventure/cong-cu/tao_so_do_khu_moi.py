# Style-key guides for zones and maps that have no gameplay layout yet: one 40 x 23 tile vignette (one screen) per
# zone, drawn with the same blockout colours as the real maps, so the style key follows the ground-painting rules.
# Run from the project root:  py art_inbox/.codex/tron-bo-adventure/cong-cu/tao_so_do_khu_moi.py
import os
import sys

ROOT = os.getcwd()
sys.path.insert(0, os.path.join(ROOT, "scripts", "art", "map2d"))
import blockout  # noqa: E402

OUT = os.path.join(ROOT, "art_inbox", ".codex", "tron-bo-adventure", "D-khu-moi", "so-do")
W, H = 40, 23


def fill(g, x0, y0, x1, y1, ch, oval=False):
    cx, cy, rx, ry = (x0 + x1 - 1) / 2, (y0 + y1 - 1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
    for y in range(max(0, y0), min(H, y1)):
        for x in range(max(0, x0), min(W, x1)):
            if not oval or ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1:
                g[y][x] = ch


def land():
    """Path from the west edge over a channel (bridge spot), stairs up to a plateau, a mossy side pocket."""
    g = [["#"] * W for _ in range(H)]
    fill(g, 1, 3, 39, 21, ".")
    fill(g, 0, 10, 31, 15, ",")          # main road, 5 tiles wide, enters from the west edge
    fill(g, 16, 3, 20, 21, "~")          # channel across the whole screen
    fill(g, 16, 10, 20, 15, "=")         # bridge spot: banks flat and in line with the road
    fill(g, 29, 13, 35, 20, ",")         # road turns south toward the bottom
    fill(g, 24, 3, 38, 10, "^")          # plateau along the top right
    fill(g, 23, 3, 24, 10, "F")          # its west cliff
    fill(g, 23, 9, 38, 10, "F")          # its south cliff
    fill(g, 30, 8, 34, 10, "s")          # stairs up from the road, two rows
    fill(g, 2, 15, 11, 20, "c", oval=True)
    return g


def islands():
    """Walkable islands in a blocked gap (cloud sea, void): bridge spots join them, the road keeps 5 tiles wide."""
    g = [["~"] * W for _ in range(H)]
    fill(g, -6, 5, 14, 20, ".", oval=True)
    fill(g, 17, 3, 30, 21, ".", oval=True)
    fill(g, 31, 0, 46, 14, ".", oval=True)
    fill(g, 0, 10, 26, 15, ",")
    fill(g, 12, 10, 18, 15, "=")
    fill(g, 22, 5, 36, 10, ",")
    fill(g, 22, 5, 26, 15, ",")
    fill(g, 28, 5, 33, 10, "=")
    fill(g, 19, 17, 28, 18, "F")
    return g


def cave():
    """Underground: a winding tunnel with a wide chamber and a pool (the whirlpool cave, the sunken city at low tide)."""
    g = [["#"] * W for _ in range(H)]
    for y in range(9, 14):
        for x in range(0, 14):
            g[y][x] = ","
    for y in range(3, 20):
        for x in range(12, 34):
            if (x - 23) ** 2 / 121 + (y - 11.5) ** 2 / 72 <= 1:
                g[y][x] = "."
    for y in range(8, 15):
        for x in range(19, 27):
            if (x - 23) ** 2 / 16 + (y - 11.5) ** 2 / 12 <= 1:
                g[y][x] = "~"
    for y in range(4, 9):
        for x in range(30, 40):
            g[y][x] = ","
    return g


ZONES = {"zone_dao_mai_rua": land, "zone_dinh_giong": islands, "zone_thung_khong_ngu": land, "zone_thanh_den_tat": land,
         "map_thanh_chim": cave, "map_hang_xoay_nuoc": cave, "map_xuong_tuong": land, "map_khoang_lang": islands,
         "map_the_hollow": islands}

os.makedirs(OUT, exist_ok=True)
for name, make in ZONES.items():
    terrain = ["".join(r) for r in make()]
    m = {"id": name, "zoneId": "zone_forest", "cols": W, "rows": H, "terrain": terrain}
    blockout.guide(m, 48).save(os.path.join(OUT, name + ".png"))
    print(name)
