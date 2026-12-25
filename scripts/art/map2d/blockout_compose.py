# Review pictures of blockout.py that join several maps: the contact sheet of the new maps (sheet.png) and the world picture
# (atlas.png) with map names, zone-coloured borders, landmark names, yellow link marks and orange cave-mouth marks. Underground
# maps (world_atlas "underground") have no place on the shared grid, so atlas.png does not draw them; the mouth that leads down
# to one is marked on its surface map instead.
import os

from PIL import Image, ImageDraw, ImageFont

from newmaps_necks import LOCKED

ZONE_EDGE = {"turtle": (255, 140, 60), "storm": (120, 200, 255), "sleepless": (190, 120, 255), "darklamp": (255, 235, 120)}
MOUTH = (255, 140, 0)


def font(size):
    for name in ("arial.ttf", "DejaVuSans.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def sheet(ms, tiles, out, tw=520, cols=3):
    """Contact sheet: the review picture of each new map at one width, its name and kind under it (sheet.png)."""
    f = font(20)
    cells = [(tiles[m["id"]], m["nameVi"] + "  " + m["id"].replace("map_", "")) for m in ms]
    rows = [cells[i:i + cols] for i in range(0, len(cells), cols)]
    rh = [max(c[0].height for c in r) + 34 for r in rows]
    img = Image.new("RGB", (cols * (tw + 12) + 12, sum(rh) + 12), (24, 22, 30))
    d, y = ImageDraw.Draw(img), 12
    for r, h in zip(rows, rh):
        for i, (g, label) in enumerate(r):
            img.paste(g, (12 + i * (tw + 12), y))
            d.text((12 + i * (tw + 12), y + g.height + 4), label, fill=(255, 255, 255), font=f)
        y += h
    img.save(os.path.join(out, "sheet.png"))
    print("sheet", img.size)


def compose(atlas, by_id, small, marks, out, tp=8):
    """All review pictures on the world grid at `tp` px per tile, with map names, borders, landmarks and link marks: atlas.png."""
    ms = atlas["maps"]
    W = max(v["x"] + v["cols"] for v in ms.values()) * tp
    H = max(v["y"] + v["rows"] for v in ms.values()) * tp
    img = Image.new("RGB", (W + 2 * tp, H + 2 * tp), (24, 22, 30))
    d = ImageDraw.Draw(img)
    f = font(max(12, tp * 2))
    for mid, v in ms.items():
        g = small.get(mid) or Image.open(os.path.join(out, "so-do", mid + ".png")).resize((v["cols"] * tp, v["rows"] * tp), Image.LANCZOS)
        img.paste(g, (v["x"] * tp + tp, v["y"] * tp + tp))
    for mid, v in ms.items():
        x0, y0 = v["x"] * tp + tp, v["y"] * tp + tp
        edge = ZONE_EDGE.get(v["zone"].replace("zone_", "")) if v.get("new") else None
        d.rectangle([x0, y0, x0 + v["cols"] * tp - 1, y0 + v["rows"] * tp - 1], outline=edge or (255, 255, 255), width=4 if edge else 2)
        d.text((x0 + 6, y0 + 4), v["name"] + (" (khoa)" if mid in LOCKED else ""), fill=(255, 255, 255), font=f,
               stroke_width=2, stroke_fill=(0, 0, 0))
    lf = font(11)
    for mid, lm in marks.items():  # landmark names where they fit inside the map
        if mid in ms:
            v = ms[mid]
            x, y = (v["x"] + lm["x"]) * tp + tp, (v["y"] + lm["y"] + lm["h"]) * tp + tp + 1
            if d.textlength(lm["nameVi"], font=lf) < v["cols"] * tp - (lm["x"] * tp):
                d.text((x, y), lm["nameVi"], fill=(255, 255, 255), font=lf, stroke_width=2, stroke_fill=(60, 0, 40))
    for ln in atlas["links"]:
        a, sa, t, w = ms[ln["a"]], ln["side_a"], ln["world_start"], ln["w"]
        if sa in "EW":
            x = (a["x"] + (a["cols"] if sa == "E" else 0)) * tp + tp
            d.rectangle([x - tp, t * tp + tp, x + tp, (t + w) * tp + tp], fill=(255, 220, 0))
        else:
            y = (a["y"] + (a["rows"] if sa == "S" else 0)) * tp + tp
            d.rectangle([t * tp + tp, y - tp, (t + w) * tp + tp, y + tp], fill=(255, 220, 0))
    for mo in atlas.get("mouths", []):  # a cave mouth on a surface map: an orange ring with the name of the map below
        v = ms[mo["map"]]
        cx, cy = (v["x"] + mo["x"] + mo["w"] / 2) * tp + tp, (v["y"] + mo["y"] + mo["h"] / 2) * tp + tp
        r = 3 * tp
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(0, 0, 0), width=10)  # dark under-ring so the mark reads on any ground
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=MOUTH, width=6)
        d.text((cx + r + 5, cy - 11), "hang: " + mo["to"].replace("map_", ""), fill=(255, 190, 80), font=font(22), stroke_width=3, stroke_fill=(0, 0, 0))
    img.save(os.path.join(out, "atlas.png"))
    print("atlas", img.size)
