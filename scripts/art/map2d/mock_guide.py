"""Guide sheets for the painted finish of a map (docs/maps/MAP_2D_STANDARD.md §5): everything the finished picture must respect, at its
true place and size, over the map's own ground painting.

    py scripts/art/map2d/mock_guide.py map_forest_edge --plan <plan.json> --out <folder>

Writes huong-dan.png (for the painter: ground + monsters, party and flat shapes, no text), vi-tri.png (the same with names and the tile
grid, for people) and vi-tri.json (each thing's box in tiles). Positions come from maps.json, monster sizes from balance.json; the plan
only adds what the map data cannot say (how wide a barrier must be, which hidden area to cover, moves still to be approved)."""
import argparse
import json
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[3]
PX = 30  # guide px per tile
BLOCKED = set("#~F")
PARTY = {"chr_so_right_idle": 2.45}
COLORS = {"barrier": (226, 40, 160), "gate": (240, 90, 30), "bridge": (240, 200, 60), "cover": (30, 150, 90), "chest": (255, 225, 90),
          "landmark": (70, 200, 255), "portal": (150, 110, 255), "npc": (250, 250, 250), "spring": (60, 240, 230),
          "node": (170, 255, 120), "lore": (190, 190, 200), "fill": (12, 60, 30)}


def load(path):
    return json.loads((ROOT / path).read_text(encoding="utf8"))


def looks_open(ground, x, y):
    """Whether the painting shows bare ground at tile (x, y): neither grass nor water."""
    r, g, b = ground.getpixel((x, y))
    return r > g + 8 and r > b + 8


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("map")
    ap.add_argument("--plan", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    game = next(m for m in load("content/adventure/maps.json")["maps"] if m["id"] == args.map)
    ranks = load("content/adventure/balance.json")["foes"]["classes"]
    scene = load(f"scripts/art/map2d/scenes/{args.map}.json")
    plan = json.loads(Path(args.plan).read_text(encoding="utf8"))
    cols, rows, out = game["cols"], game["rows"], Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    ground = Image.open(ROOT / plan["ground"]).convert("RGB")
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
            if c == "#" and looks_open(small, x, y):
                filled += 1
                pen.rectangle([x * PX, y * PX, (x + 1) * PX - 1, (y + 1) * PX - 1], fill=(*COLORS["fill"], 170))
    for s in plan["shapes"]:
        shape(s["kind"], s["name"], s["x"], s["y"], s["w"], s["h"], s.get("form", "box"))
    moved = {c["id"]: c for c in plan.get("chests", [])}
    for c in [*({**c, **moved.pop(c["id"], {})} for c in game["chests"]), *moved.values()]:
        shape("chest", f"{c['id']} · {c['type']}", c["x"] - 0.5, c["y"] - 0.7, 2, 1.7)
    for kind, key, w, h in (("npc", "npcs", 1.4, 2.3), ("spring", "springs", 3, 2.2), ("node", "nodes", 1.5, 1.3), ("lore", "lore", 1.6, 2.2)):
        for o in game.get(key, []):
            shape(kind, o["id"], o["x"] + 0.5 - w / 2, o["y"] + 1 - h, w, h, "oval" if kind in ("spring", "node") else "box")
    if game.get("portal"):
        shape("portal", "portal", game["portal"]["x"] - 1, game["portal"]["y"] - 2.6, 3.6, 4.2, "oval")
    sheet = Image.alpha_composite(sheet, flat)

    def stand(path, name, x, y, k_of):
        img = Image.open(ROOT / path).convert("RGBA")
        img = img.crop(img.getchannel("A").point(lambda a: 255 * (a > 24)).getbbox())
        k = k_of(img)
        img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
        left, top = (x + 0.5) * PX - img.width / 2, (y + 0.9) * PX - img.height
        sheet.alpha_composite(img, (max(0, min(sheet.width - img.width, round(left))), max(0, round(top))))
        things.append({"kind": "foe", "name": name, "x": left / PX, "y": top / PX, "w": img.width / PX, "h": img.height / PX})

    picture = {m["id"]: m for m in scene["monsters"]}
    for g in sorted(game["groups"], key=lambda g: g["y"]):
        size = ranks[g["kind"]]["size"]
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
