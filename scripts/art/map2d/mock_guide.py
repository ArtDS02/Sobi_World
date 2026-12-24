"""Guide sheets for the painted finish of a map (docs/maps/MAP_2D_STANDARD.md §5): everything the finished picture must respect, at its
true place and size, over the map's own ground painting.

    py scripts/art/map2d/mock_guide.py map_forest_edge --plan <plan.json> --out <folder>
    py scripts/art/map2d/mock_guide.py map_storm_nest --out <folder>          (no plan: made from the map data, see auto_plan)

Writes huong-dan.png (for the painter: ground + monsters, party and flat shapes, no text), vi-tri.png (the same with names and the tile
grid, for people) and vi-tri.json (each thing's box in tiles). Positions come from maps.json, monster sizes from balance.json; the plan
only adds what the map data cannot say (how wide a barrier must be, which hidden area to cover, moves still to be approved).
Without a plan: nen.png is written too, a locked way out gets a barrier as wide as the opening, an unlocked one stays an open way, a gate
grows to the blocked ground on both sides, every deck area is one bridge, the landmark is the library picture the scene uses, and what
lies in a hidden area is left out of the guide and listed in vi-tri.json as hidden."""
import argparse
import json
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

import profiles

ROOT = Path(__file__).resolve().parents[3]
PX = 30  # guide px per tile
T = 80  # source px per tile
BLOCKED = set("#~F")
PARTY = {"chr_so_right_idle": 2.45}
COLORS = {"barrier": (226, 40, 160), "gate": (240, 90, 30), "bridge": (240, 200, 60), "cover": (30, 150, 90), "chest": (255, 225, 90),
          "landmark": (70, 200, 255), "portal": (150, 110, 255), "npc": (250, 250, 250), "spring": (60, 240, 230),
          "node": (170, 255, 120), "lore": (190, 190, 200), "fill": (12, 60, 30), "exit": (120, 235, 255), "puzzle": (255, 150, 200)}


def load(path):
    return json.loads((ROOT / path).read_text(encoding="utf8"))


def looks_open(ground, x, y):
    """Whether the painting shows bare ground at tile (x, y): neither grass nor water."""
    r, g, b = ground.getpixel((x, y))
    return r > g + 8 and r > b + 8


def landmark_pieces(profile):
    return sorted((e for e in profile.pieces if e.get("prop") or e.get("nhom") == "landmark" or "vat_moc" in e["file"]), key=lambda e: e["lop"])


def fill_open(game, small, pen):
    """Marks blocked tiles painted like the walkable ground around them; any region: the ground's own colours are the measure."""
    cells, n = game["terrain"], 0
    walk = [(x, y) for y, line in enumerate(cells) for x, c in enumerate(line) if c not in "#~F="]
    for y, line in enumerate(cells):
        for x, c in enumerate(line):
            if c != "#":
                continue
            near = sorted((small.getpixel(p) for p in walk if abs(p[0] - x) <= 5 and abs(p[1] - y) <= 5), key=sum)
            if len(near) < 6:
                continue
            here = small.getpixel((x, y))
            if here[2] > here[0]:  # cloud or water: nothing grows there
                continue
            if max(abs(a - b) for a, b in zip(here, near[len(near) // 2])) <= 16:
                n += 1
                pen.rectangle([x * PX, y * PX, (x + 1) * PX - 1, (y + 1) * PX - 1], fill=(*COLORS["fill"], 150))
    return n


def spread(cells, open_, x, y, dx, dy):
    """How far the open ground runs from tile (x, y) along (dx, dy)."""
    n = 0
    while 0 <= y + dy * (n + 1) < len(cells) and 0 <= x + dx * (n + 1) < len(cells[0]) and open_(x + dx * (n + 1), y + dy * (n + 1)):
        n += 1
    return n


def auto_plan(game):
    cells, cols, rows = game["terrain"], game["cols"], game["rows"]
    shapes = []

    def open_(x, y):
        return cells[y][x] not in BLOCKED

    for e in game["exits"]:
        side = e["w"] == 1 and e["x"] in (0, cols - 1)  # leaves through the left or right edge
        x, y = e["x"], e["y"]
        if side:
            a, b = y - spread(cells, open_, x, y, 0, -1), y + e["h"] + spread(cells, open_, x, y + e["h"] - 1, 0, 1)
            box = {"x": 0 if x == 0 else cols - 2.6, "y": a - 0.4, "w": 2.6, "h": b - a + 0.8}
        else:
            a, b = x - spread(cells, open_, x, y, -1, 0), x + e["w"] + spread(cells, open_, x + e["w"] - 1, y, 1, 0)
            box = {"x": a - 0.4, "y": 0 if y == 0 else rows - 2.6, "w": b - a + 0.8, "h": 2.6}
        locked = bool(e.get("lock"))
        shapes.append({"kind": "barrier" if locked else "exit", "name": ("chắn lối " if locked else "lối mở ") + e["to"], **box})
    for g in game["gates"]:
        x, y, w, h = g["x"], g["y"], g["w"], g["h"]
        if w >= h:
            a = min(4, spread(cells, open_, x, y, -1, 0))
            b = min(4, spread(cells, open_, x + w - 1, y, 1, 0))
            box = {"x": x - a - 0.4, "y": y - 0.7, "w": w + a + b + 0.8, "h": h + 0.9}
        else:
            a = min(4, spread(cells, open_, x, y, 0, -1))
            b = min(4, spread(cells, open_, x, y + h - 1, 0, 1))
            box = {"x": x - 0.4, "y": y - a - 0.6, "w": w + 0.8, "h": h + a + b + 1}
        shapes.append({"kind": "gate", "name": f"cổng {g['element']} {g.get('look', '')}".strip(), **box})
    seen = set()
    for y in range(rows):
        for x in range(cols):
            if cells[y][x] != "=" or (x, y) in seen:
                continue
            part, todo = [], [(x, y)]
            seen.add((x, y))
            while todo:
                a, b = todo.pop()
                part.append((a, b))
                for c in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                    if 0 <= c[0] < cols and 0 <= c[1] < rows and c not in seen and cells[c[1]][c[0]] == "=":
                        seen.add(c)
                        todo.append(c)
            shapes.append({"kind": "bridge", "name": f"cầu, sàn {len(part)} ô", "tiles": sorted(part), "x": min(p[0] for p in part), "y": min(p[1] for p in part),
                           "w": max(p[0] for p in part) - min(p[0] for p in part) + 1, "h": max(p[1] for p in part) - min(p[1] for p in part) + 1})
    shapes += [{"kind": "cover", "name": "che khu ẩn", "x": c["x"] - 0.5, "y": c["y"] - 0.5, "w": c["w"] + 1, "h": c["h"] + 1, "form": "oval"} for c in game["covers"]]
    shapes += [{"kind": "puzzle", "name": f"{p['id']} {p['element']}", "x": p["x"] - 0.3, "y": p["y"] - 1, "w": 1.6, "h": 2} for p in game.get("puzzles", [])]
    return {"shapes": shapes}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("map")
    ap.add_argument("--plan")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    game = next(m for m in load("content/adventure/maps.json")["maps"] if m["id"] == args.map)
    ranks = load("content/adventure/balance.json")["foes"]["classes"]
    scene = load(f"scripts/art/map2d/scenes/{args.map}.json")
    plan = json.loads(Path(args.plan).read_text(encoding="utf8")) if args.plan else auto_plan(game)
    auto = not args.plan
    cols, rows, out = game["cols"], game["rows"], Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    if auto:
        profile = profiles.Scene(ROOT / f"scripts/art/map2d/scenes/{args.map}.json")
        ground = profile.ground
        ground.resize((2560, round(2560 * rows / cols)), Image.LANCZOS).save(out / "nen.png")
    else:
        ground = Image.open(ROOT / plan["ground"]).convert("RGB")
    hides = [(c["x"], c["y"], c["x"] + c["w"], c["y"] + c["h"]) for c in game["covers"]] if auto else []

    def hidden(o):
        return any(a <= o["x"] < c and b <= o["y"] < d for a, b, c, d in hides)

    sheet = ground.resize((cols * PX, rows * PX), Image.LANCZOS).convert("RGBA")
    small = ground.resize((cols, rows), Image.BOX)
    flat = Image.new("RGBA", sheet.size)
    pen = ImageDraw.Draw(flat)
    things = []

    def shape(kind, name, x, y, w, h, form="box"):
        box = [x * PX, y * PX, (x + w) * PX, (y + h) * PX]
        style = {"fill": (*COLORS[kind], 120), "outline": (*COLORS[kind], 255), "width": 3}
        pen.ellipse(box, **style) if form == "oval" else pen.rounded_rectangle(box, 8, **style)
        things.append({"kind": kind, "name": name, "x": x, "y": y, "w": w, "h": h})

    # Blocked by the game but painted as bare ground: a player would try to walk there, so the finish must grow it shut.
    filled = 0
    for y, line in enumerate(game["terrain"]):
        for x, c in enumerate(line):
            if not auto and c == "#" and looks_open(small, x, y):
                filled += 1
                pen.rectangle([x * PX, y * PX, (x + 1) * PX - 1, (y + 1) * PX - 1], fill=(*COLORS["fill"], 170))
    if auto:
        filled = fill_open(game, small, pen)
    for s in plan["shapes"]:
        if auto and s["kind"] == "gate" and hidden({"x": s["x"] + s["w"] / 2, "y": s["y"] + s["h"] / 2}):
            things.append({"kind": "hidden", "name": s["name"], "x": s["x"], "y": s["y"], "w": 1, "h": 1})
            continue
        if s.get("tiles"):
            for x, y in s["tiles"]:
                pen.rectangle([x * PX, y * PX, (x + 1) * PX - 1, (y + 1) * PX - 1], fill=(*COLORS[s["kind"]], 130))
            things.append({k: s[k] for k in ("kind", "name", "x", "y", "w", "h")})
            continue
        shape(s["kind"], s["name"], s["x"], s["y"], s["w"], s["h"], s.get("form", "box"))
    moved = {c["id"]: c for c in plan.get("chests", [])}
    for c in [*({**c, **moved.pop(c["id"], {})} for c in game["chests"]), *moved.values()]:
        if hidden(c):
            things.append({"kind": "hidden", "name": f"{c['id']} · {c['type']}", "x": c["x"], "y": c["y"], "w": 1, "h": 1})
            continue
        shape("chest", f"{c['id']} · {c['type']}", c["x"] - 0.5, c["y"] - 0.7, 2, 1.7)
    for kind, key, w, h in (("npc", "npcs", 1.4, 2.3), ("spring", "springs", 3, 2.2), ("node", "nodes", 1.5, 1.3), ("lore", "lore", 1.6, 2.2)):
        for o in game.get(key, []):
            if hidden(o):
                things.append({"kind": "hidden", "name": o["id"], "x": o["x"], "y": o["y"], "w": 1, "h": 1})
                continue
            shape(kind, o["id"], o["x"] + 0.5 - w / 2, o["y"] + 1 - h, w, h, "oval" if kind in ("spring", "node") else "box")
    if game.get("portal"):
        shape("portal", "portal", game["portal"]["x"] - 1, game["portal"]["y"] - 2.6, 3.6, 4.2, "oval")
    for g in game["groups"]:
        if auto and g.get("disguise") and not hidden(g):
            pen.rounded_rectangle([(g["x"] - 0.5) * PX, (g["y"] - 0.7) * PX, (g["x"] + 1.5) * PX, (g["y"] + 1) * PX], 8, fill=(*COLORS["chest"], 120), outline=(*COLORS["chest"], 255), width=3)
    sheet = Image.alpha_composite(sheet, flat)

    def stand(path, name, x, y, k_of):
        img = Image.open(ROOT / path).convert("RGBA")
        img = img.crop(img.getchannel("A").point(lambda a: 255 * (a > 24)).getbbox())
        k = k_of(img)
        img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
        left, top = (x + 0.5) * PX - img.width / 2, (y + 0.9) * PX - img.height
        sheet.alpha_composite(img, (max(0, min(sheet.width - img.width, round(left))), max(0, round(top))))
        things.append({"kind": "foe", "name": name, "x": left / PX, "y": top / PX, "w": img.width / PX, "h": img.height / PX})

    if auto:
        for e in landmark_pieces(profile):
            img = profile.sprite(e)
            img = img.resize((round(img.width * PX / T), round(img.height * PX / T)), Image.LANCZOS)
            left, top = (round((e["chan"][i] - e["neo_px"][i]) * PX / T) for i in (0, 1))
            layer = Image.new("RGBA", sheet.size)
            layer.paste(img, (left, top))
            sheet = Image.alpha_composite(sheet, layer)
            things.append({"kind": "landmark", "name": e["file"], "x": left / PX, "y": top / PX, "w": img.width / PX, "h": img.height / PX})
    picture = {m["id"]: m for m in scene["monsters"]}
    for g in sorted(game["groups"], key=lambda g: g["y"]):
        size = ranks[g["kind"]]["size"]
        if auto and g.get("when"):  # shows only at night or in the rain: its ground stays free
            things.append({"kind": "free", "name": f"{g['id']} · chỉ hiện khi {g['when']} · {size} ô", "x": g["x"], "y": g["y"], "w": 1, "h": 1})
            continue
        if auto and g.get("disguise"):  # a creature that looks like a chest until touched; the mock shows the chest
            things.append({"kind": "disguise", "name": f"{g['id']} · giả làm rương", "x": g["x"], "y": g["y"], "w": 2, "h": 1.7})
            continue
        if hidden(g):
            things.append({"kind": "hidden", "name": f"{g['id']} · quái", "x": g["x"], "y": g["y"], "w": 1, "h": 1})
            continue
        stand(picture[g["id"]]["picture"], f"{g['id']} · {size} ô", g["x"], g["y"], lambda i: size * PX / math.sqrt(i.width * i.height))
    for art, tall in PARTY.items():
        stand(f"public/assets/props/{art}.png", "đội · 2,45 ô", game["spawn"]["x"] + 2, game["spawn"]["y"], lambda i: tall * PX / i.height)

    sheet.convert("RGB").save(out / "huong-dan.png")
    font = ImageFont.truetype("arial.ttf", 15)
    pen = ImageDraw.Draw(sheet)
    for x in range(0, cols, 4):
        pen.line([x * PX, 0, x * PX, sheet.height], fill=(255, 255, 255, 60))
        pen.text((x * PX + 2, 1), str(x), font=font, fill="white", stroke_width=2, stroke_fill="black")
    for y in range(0, rows, 4):
        pen.line([0, y * PX, sheet.width, y * PX], fill=(255, 255, 255, 60))
        pen.text((2, y * PX + 1), str(y), font=font, fill="white", stroke_width=2, stroke_fill="black")
    for t in things:
        pen.text((t["x"] * PX + 2, (t["y"] + t["h"]) * PX), t["name"], font=font, fill="white", stroke_width=3, stroke_fill="black")
    sheet.convert("RGB").save(out / "vi-tri.png")
    rounded = [{k: round(v, 2) if isinstance(v, float) else v for k, v in t.items()} for t in things]
    (out / "vi-tri.json").write_text(json.dumps(rounded, ensure_ascii=False, indent=1) + "\n", encoding="utf8", newline="\n")
    print(f"{args.map}: {len(things)} things, {filled} blocked tiles painted as open ground")


if __name__ == "__main__":
    main()
