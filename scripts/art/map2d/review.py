"""Review pictures and measures of an exported pack (docs/maps/MAP_2D_LESSONS.md section 5). Pillow only.

  py scripts/art/map2d/review.py --scene <scene.json> --pack <pack dir> --out <folder>

Writes, into --out:
  tong-1920.png, tong-960.png   the whole scene as the pack draws it (closed state)
  soat-bong/<kind>.png          one close-up per kind of piece and per kind of creature, at source size:
                                left = painting + toned picture only, right = the pack (shade, shadows, light)
  cau-<n>.png                   each crossing, from the pack
and prints, for every deck, the share of the stream's width the deck covers, row by row along its walkway, measured on
the water mask of the painting. A "deck" with "walk_rows": [first, last] (rows of the sized picture) limits the walkway;
without it the walkway is the flat top of the picture, above its front edge.
Exit code: 0 every deck covers enough, 1 one does not, 2 a profile or source problem.
"""

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw

import profiles

R = Image.Resampling.LANCZOS
MIN_COVER = 0.9  # share of the stream's width the deck has to cover, on every row of the walkway
BANK = 80  # source px looked at beyond each end of a deck: water out there is stream the deck misses
WALKWAY = 320 / 364  # the flat top of the deck picture, as a share of its visible height (below it: the front edge)
SOFT = 3  # source px left out at both sides of the walkway, where the picture's own outline is half transparent


def compose(pack_dir, pack):
    """The pack as the game draws it in the closed state, at game size."""
    def picture(name):
        return Image.open(pack_dir / pack["files"][name]).convert("RGBA")

    frame = picture("nen")
    for name in ("bong-phong-an", "tha-hoa"):
        frame.alpha_composite(picture(name))
    for monster in pack["monsters"]:
        # a pack that names its shadow tint means them to be multiplied, as the game draws them
        (multiply if pack.get("shadowTint") else stamp)(frame, picture(monster["shadow"]), monster["sx"], monster["sy"])
    standing = [p for p in pack["pieces"] if "variantOf" not in p and not p.get("onlyOpen")]
    # layer 1 lies flat, layer 2 sorts by foot (creatures with it), 3 and 4 hang over everything
    standing.sort(key=lambda p: (p["layer"], p["y"] + p.get("order", 0) * 0.01))
    for p in standing:
        stamp(frame, picture(p.get("pic", p["key"])), p["x"] - p["ax"], p["y"] - p["ay"])
    light = Image.new("RGB", frame.size, (0, 0, 0))
    light.paste(picture("sang").resize(frame.size, R).convert("RGB"))
    out = ImageChops.screen(frame.convert("RGB"), light).convert("RGBA")
    out.alpha_composite(picture("toi-ria").resize(frame.size, R))
    return out.convert("RGB")


def stamp(frame, img, x, y):
    """Alpha-composites `img` at (x, y), cut to what lies on the frame."""
    x, y = round(x), round(y)
    box = (max(0, -x), max(0, -y), min(img.width, frame.width - x), min(img.height, frame.height - y))
    if box[0] < box[2] and box[1] < box[3]:
        frame.alpha_composite(img.crop(box), (x + box[0], y + box[1]))


def multiply(frame, img, x, y):
    """MULTIPLY blend of `img` onto `frame` at (x, y), by its alpha."""
    x, y = round(x), round(y)
    box = (max(0, -x), max(0, -y), min(img.width, frame.width - x), min(img.height, frame.height - y))
    if box[0] >= box[2] or box[1] >= box[3]:
        return
    part = img.crop(box)
    under = frame.crop((x + box[0], y + box[1], x + box[2], y + box[3])).convert("RGB")
    dark = ImageChops.multiply(under, part.convert("RGB"))
    frame.paste(Image.composite(dark, under, part.getchannel("A")), (x + box[0], y + box[1]))


def unshaded(scene):
    """The painting with every picture only toned: no shade on the piece, no ground shadow, no light."""
    frame = scene.ground.convert("RGBA")
    for img, (x, y), _ in scene.decks():
        stamp(frame, img, x, y)
    entries = [(e["lop"], e["chan"][1], e, scene.sprite(e), e["neo_px"], e["chan"]) for e in scene.closed_view()]
    for monster in scene.monsters:
        img, anchor = scene.monster_picture(monster)
        entries.append((2, monster["feet"][1], None, img, anchor, monster["feet"]))
    for _, _, _, img, anchor, foot in sorted(entries, key=lambda t: (t[0], t[1])):
        stamp(frame, img, foot[0] - anchor[0], foot[1] - anchor[1])
    return frame.convert("RGB")


def box_of(size, anchor, foot):
    return foot[0] - anchor[0], foot[1] - anchor[1], foot[0] - anchor[0] + size[0], foot[1] - anchor[1] + size[1]


def close_up(scene, box):
    """The crop around a piece, with room for its shadow, kept on the map."""
    grow = 70
    return (max(0, box[0] - grow), max(0, box[1] - grow), min(scene.size[0], box[2] + grow), min(scene.size[1], box[3] + grow))


def samples(scene):
    """(label, box) for one placed piece of every kind: the one showing the most of itself, with the fewest others over it."""
    placed = [(e, box_of(e["co_px"], e["neo_px"], e["chan"])) for e in scene.closed_view()]
    best = {}
    for i, (e, box) in enumerate(placed):
        w, h = box[2] - box[0], box[3] - box[1]
        seen = max(0, min(scene.size[0], box[2]) - max(0, box[0])) * max(0, min(scene.size[1], box[3]) - max(0, box[1])) / (w * h)
        over = 0.0
        for other, b in placed:
            if other is e or (other["lop"], other["chan"][1]) <= (e["lop"], e["chan"][1]) or other["lop"] == 4:
                continue
            over += max(0, min(box[2], b[2]) - max(box[0], b[0])) * max(0, min(box[3], b[3]) - max(box[1], b[1])) / (w * h)
        score = (seen, -over, -i)
        if e["file"] not in best or score > best[e["file"]][0]:
            best[e["file"]] = (score, box)
    for file, (_, box) in sorted(best.items()):
        yield Path(file).stem, box
    kinds = {}
    for monster in scene.monsters:
        kinds.setdefault(monster.get("species", monster["id"]), monster)
    for species, monster in sorted(kinds.items()):
        img, anchor = scene.monster_picture(monster)
        yield f"quai-{species}", box_of(img.size, anchor, monster["feet"])
    for n, (img, (x, y), spec) in enumerate(scene.decks()):
        yield f"{Path(spec['file']).stem}-{n}", (x, y, x + img.width, y + img.height)


def pair(before, after, box, label):
    left, right = before.crop(box), after.crop(tuple(v // 2 for v in box)).resize((box[2] - box[0], box[3] - box[1]), R)
    sheet = Image.new("RGB", (left.width * 2 + 12, left.height + 22), (18, 16, 24))
    sheet.paste(left, (0, 22))
    sheet.paste(right, (left.width + 12, 22))
    ImageDraw.Draw(sheet).text((4, 5), f"{label}  |  left: toned picture only   right: pack (shade, shadows, light)", fill=(255, 255, 255))
    return sheet


def deck_cover(scene):
    """Per deck: (rows with water measured, worst row share, share over all rows, rows with water at an end of the window)."""
    r, _, b = scene.ground.split()
    threshold = scene.data["light"]["water_blue_over_red"]
    water = ImageChops.subtract(b, r).point(lambda v: 255 if v > threshold else 0)
    for img, (x, y), spec in scene.decks():
        solid = img.getchannel("A").point(lambda v: 255 if v > 200 else 0)
        _, top, _, bottom = solid.getbbox()
        first, last = spec.get("walk_rows", (top + SOFT, top + int((bottom - top) * WALKWAY) - SOFT))
        x0, x1 = max(0, x - BANK), min(scene.size[0], x + img.width + BANK)
        rows, worst, wet_total, hit_total, ends = 0, 1.0, 0, 0, 0
        for row in range(first, last):
            line = water.crop((x0, y + row, x1, y + row + 1))
            under = Image.new("L", line.size, 0)
            under.paste(solid.crop((0, row, img.width, row + 1)), (x - x0, 0))
            wet = line.histogram()[255]
            if not wet:
                continue
            hit = ImageChops.multiply(line, under).histogram()[255]
            rows, wet_total, hit_total = rows + 1, wet_total + wet, hit_total + hit
            worst = min(worst, hit / wet)
            ends += line.getpixel((0, 0)) > 0 or line.getpixel((line.width - 1, 0)) > 0
        yield {"rows": rows, "of": last - first, "worst": worst, "all": hit_total / wet_total if wet_total else 0.0, "ends": ends,
               "box": (x, y, x + img.width, y + img.height)}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--scene", required=True, type=Path)
    parser.add_argument("--pack", required=True, type=Path)
    parser.add_argument("--out", required=True, type=Path)
    args = parser.parse_args()
    try:
        scene = profiles.Scene(args.scene)
        pack = profiles.read_json(args.pack / "scene.json", "pack scene.json")
        (args.out / "soat-bong").mkdir(parents=True, exist_ok=True)
        after = compose(args.pack, pack)
        for width in (1920, 960):
            after.resize((width, round(after.height * width / after.width)), R).save(args.out / f"tong-{width}.png")
        before = unshaded(scene)
        count = 0
        for label, box in samples(scene):
            pair(before, after, close_up(scene, box), label).save(args.out / "soat-bong" / f"{label}.png")
            count += 1
        print(f"overview 1920 and 960, {count} close-ups -> {args.out}")
        failed = 0
        for n, m in enumerate(deck_cover(scene)):
            crop = tuple(v // 2 for v in close_up(scene, m["box"]))
            after.crop(crop).resize(((crop[2] - crop[0]) * 2, (crop[3] - crop[1]) * 2), R).save(args.out / f"cau-{n}.png")
            ok = m["rows"] > 0 and m["worst"] >= MIN_COVER
            failed += not ok
            print(f"deck {n}: covers {m['all']:.1%} of the stream's width over the walkway, worst row {m['worst']:.1%} "
                  f"({m['rows']}/{m['of']} rows cross water, {m['ends']} rows with water at the window's ends) {'ok' if ok else 'FAIL'}")
    except profiles.ProfileError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2
    except KeyError as error:
        print(f"error: a profile or the pack is missing field {error}", file=sys.stderr)
        return 2
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
