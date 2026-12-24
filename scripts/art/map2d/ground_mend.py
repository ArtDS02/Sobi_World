"""Mends the painting of a map before anything stands on it: patches of another ground with a hard edge, shores that
step along the tiles, holes in the clouds, flat pools of lava. Everything new is cut from clean spots of the same
painting. What to mend: mends.json, by map id, all lengths in tiles. Pillow only.

  "skip"  [[x, y], ...]   "patches" of the scene profile holding one of these tiles are left out
  "mend"  [step, ...] run in order on the patched painting:
    {"do": "even",  "take": [rgb, ...], "leave": [rgb, ...], "way": [box, ...], "shut": [box, ...], "in": box}
        ground nearer to a "take" colour than to a "leave" colour becomes the ground of the "way" boxes where the tiles
        can be walked, that of the "shut" boxes where they cannot
        ("pool": [box, ...] = on water tiles, or those of "pool_on"); "tone": true = the new
        way takes the tone of the first "leave" ground beside it
    {"do": "spots", "at": [[x, y, rx, ry], ...], "from": [box, ...]}      ovals covered with clean ground
    {"do": "shore", "in": box, "land": [rgb, ...], "wet": [rgb, ...], "way": [box, ...], "pool": [box, ...],
     "shut": [box, ...] (optional, as above), "round": 0.6, "kind": "water" | "lava" | "pit"}
        the line between land and water drawn again: round and wandering, never over a walkable tile (decks aside)
  box = [x, y, width, height]
"""

import json
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat

SMALL = 4  # the masks are made at a quarter of the painting
R = Image.Resampling


def table():
    path = Path(__file__).resolve().parent / "mends.json"
    return json.loads(path.read_text(encoding="utf-8"))["maps"]


def left_patches(map_id, patches):
    skip = {tuple(c) for c in table().get(map_id, {}).get("skip", [])}
    return [p for p in patches if not skip & {tuple(c) for c in p["cells"]}]


def _noise(size, cell, rng):
    grid = (max(2, round(size[0] / cell) + 1), max(2, round(size[1] / cell) + 1))
    return Image.frombytes("L", grid, bytes(rng.randrange(256) for _ in range(grid[0] * grid[1]))).resize(size, R.BICUBIC)


def _steep(mask, gain, middle=128):
    return mask.point(lambda v: max(0, min(255, round((v - middle) * gain + 128))))


def _scaled(mask, share):
    return mask.point(lambda v: min(255, round(v * share)))


def _wander(mask, blur, tile, rng):
    """`mask` with its corners rounded over `blur` px and an edge that wanders like a painted one."""
    body = mask.filter(ImageFilter.GaussianBlur(blur))
    for cell, deep in ((tile * 1.7, 0.3), (tile * 0.5, 0.13)):
        body = ImageChops.add(body, _noise(mask.size, cell, rng).point(lambda v, d=deep: round(v * d)), 1, -round(128 * deep))
    return _steep(body, 7)


class Mender:
    def __init__(self, painting, tile, terrain, decks, seed):
        self.img, self.tile, self.terrain, self.decks = painting.copy(), tile, terrain, decks
        self.clean = painting
        self.rng = random.Random(seed)

    def small(self):
        return self.img.resize((self.img.width // SMALL, self.img.height // SMALL), R.BOX)

    def told(self, small, take, leave):
        """L mask: how much nearer each spot is to one of `take` than to any of `leave`."""
        small = small.filter(ImageFilter.GaussianBlur(1.2))

        def off(colours):
            best = None
            for rgb in colours:
                d = ImageChops.difference(small, Image.new("RGB", small.size, tuple(rgb))).convert("L", (0.333, 0.333, 0.333, 0))
                best = ImageChops.darker(best, d) if best else d
            return best

        return _steep(ImageChops.subtract(off(leave), off(take), 1, 128), 9, 130)

    def cells(self, letters):
        """Quarter-size mask of the tiles with one of `letters`."""
        mask = Image.new("L", (len(self.terrain[0]), len(self.terrain)), 0)
        mask.putdata([255 if c in letters else 0 for line in self.terrain for c in line])
        return mask.resize((self.img.width // SMALL, self.img.height // SMALL), R.NEAREST)

    def cloth(self, boxes, area):
        """Clean ground over `area` (px box): round cuts of the boxes laid over each other at random."""
        t = self.tile
        w, h = area[2] - area[0], area[3] - area[1]
        out = Image.new("RGB", (w, h))
        side = int(min(min(b[2], b[3]) for b in boxes) * t)
        side = min(side, 9 * t)
        soft = Image.new("L", (side // 4, side // 4), 0)
        ImageDraw.Draw(soft).ellipse((side // 40, side // 40, side // 4 - side // 40, side // 4 - side // 40), fill=255)
        soft = soft.filter(ImageFilter.GaussianBlur(side / 4 / 11)).resize((side, side), R.BICUBIC)
        step = max(8, int(side * 0.42))
        spots = [(x, y) for y in range(-side // 2, h, step) for x in range(-side // 2, w, step)]
        first = True
        for x, y in spots:
            b = self.rng.choice(boxes)
            sx = int(b[0] * t) + self.rng.randrange(max(1, int(b[2] * t) - side + 1))
            sy = int(b[1] * t) + self.rng.randrange(max(1, int(b[3] * t) - side + 1))
            cut = self.clean.crop((sx, sy, sx + side, sy + side))
            if first:  # no black shows between the first cuts
                out.paste(cut.resize((1, 1), R.BOX).resize((w, h)))
                first = False
            out.paste(cut, (x + self.rng.randrange(-step // 5, step // 5 + 1), y + self.rng.randrange(-step // 5, step // 5 + 1)), soft)
        return out

    def around(self, mask, like):
        """The tone of the good ground round `mask`, carried on into it (quarter size): new ground takes the light of its place."""
        small = self.small()
        known = ImageChops.multiply(self.told(small, like, [[v - 45 for v in c] for c in like]), ImageChops.invert(mask.filter(ImageFilter.MaxFilter(9))))
        tiny = (mask.width // 8, mask.height // 8)
        small, known = small.resize(tiny, R.BOX), known.resize(tiny, R.BOX).point(lambda v: 255 if v > 200 else 0)
        if not known.getbbox():
            return None
        field = Image.new("RGB", tiny, tuple(round(v) for v in ImageStat.Stat(small, known).mean))
        for radius in (24, 16, 12, 8, 6, 5, 4, 3, 3, 2, 2, 2):
            field = Image.composite(small, field, known).filter(ImageFilter.GaussianBlur(radius))
        return field.resize(mask.size, R.BICUBIC)

    def lay(self, boxes, mask, like=None):
        """Clean ground where the quarter-size `mask` says so; with `like` it takes on the tone of that ground beside it."""
        found = mask.getbbox()
        if not found:
            return
        area = tuple(v * SMALL for v in found)
        new = self.cloth(boxes, area)
        field = self.around(mask, like) if like else None
        if field:
            low = new.resize((max(1, new.width // 32), max(1, new.height // 32)), R.BOX).filter(ImageFilter.GaussianBlur(4)).resize(new.size, R.BICUBIC)
            shift = ImageChops.subtract(field.crop(found).resize(new.size, R.BICUBIC), low, 1, 128)
            new = ImageChops.add(new, shift, 1, -128)
        self.img.paste(new, area[:2], mask.crop(found).resize((area[2] - area[0], area[3] - area[1]), R.BICUBIC))

    def limited(self, mask, box):
        if not box:
            return mask
        t = self.tile / SMALL
        room = Image.new("L", mask.size, 0)
        edge = [v * t for v in (box[0], box[1], box[0] + box[2], box[1] + box[3])]
        ImageDraw.Draw(room).rectangle(edge, fill=255)
        return ImageChops.multiply(mask, room.filter(ImageFilter.GaussianBlur(t * 0.2)))

    # --- the steps ---

    def even(self, step):
        odd = self.told(self.small(), step["take"], step["leave"])
        t = self.tile // SMALL
        odd = odd.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(2 * (t // 5) + 1)).filter(ImageFilter.GaussianBlur(t * 0.12))  # the drawn rim goes too
        odd = self.limited(odd, step.get("in"))
        if step.get("pool"):
            pool = _wander(self.cells(step.get("pool_on", "~")), t * 0.4, t, self.rng)
            self.lay(step["pool"], ImageChops.multiply(odd, pool))
            odd = ImageChops.multiply(odd, ImageChops.invert(pool))
        if step.get("shut"):
            shut = _wander(self.cells("#F~"), t * 0.4, t, self.rng)
            self.lay(step["shut"], ImageChops.multiply(odd, shut))
            odd = ImageChops.multiply(odd, ImageChops.invert(shut))
        self.lay(step["way"], odd, step["leave"][:1] if step.get("tone") else None)

    def spots(self, step):
        t = self.tile / SMALL
        mask = Image.new("L", (self.img.width // SMALL, self.img.height // SMALL), 0)
        for x, y, rx, ry in step["at"]:
            ImageDraw.Draw(mask).ellipse([(x - rx) * t, (y - ry) * t, (x + rx) * t, (y + ry) * t], fill=255)
        self.lay(step["from"], mask.filter(ImageFilter.GaussianBlur(t * 0.45)))

    def walked(self):
        """Tiles that must read as land: every walkable one that no deck covers."""
        mask = self.cells(".,^sc=")
        pen = ImageDraw.Draw(mask)
        for x, y, w, h in self.decks:
            pen.rectangle([x // SMALL, y // SMALL, (x + w) // SMALL, (y + h) // SMALL], fill=0)
        return mask

    def shore(self, step):
        t = self.tile // SMALL
        kind = step.get("kind", "water")
        old = self.told(self.small(), step["land"], step["wet"])
        land = old if kind == "pit" else ImageChops.lighter(old, self.walked())
        new = _wander(land, t * step.get("round", 0.6), t, self.rng)
        if kind != "pit":
            new = ImageChops.lighter(new, _wander(self.walked(), t * 0.5, t, self.rng))

        def grown(mask, tiles):
            return _steep(mask.filter(ImageFilter.GaussianBlur(t * tiles)), 3, 60)

        near_wet, near_land = grown(ImageChops.invert(old), 0.45), grown(old, 0.45)  # the old blurred line goes on both sides
        bank = self.limited(ImageChops.multiply(new, near_wet), step.get("in"))
        if step.get("shut"):
            shut = _wander(self.cells("#F~"), t * 0.4, t, self.rng)
            self.lay(step["shut"], ImageChops.multiply(bank, shut))
            bank = ImageChops.multiply(bank, ImageChops.invert(shut))
        self.lay(step["way"], bank)
        self.lay(step["pool"], self.limited(ImageChops.multiply(ImageChops.invert(new), near_land), step.get("in")))
        getattr(self, f"rim_{kind}")(new, step)

    def tinted(self, mask, rgb, step):
        mask = self.limited(mask, step.get("in"))
        self.img.paste(Image.new("RGB", self.img.size, tuple(rgb)), (0, 0), mask.resize(self.img.size, R.BICUBIC))

    def darkened(self, mask, rgb, step):
        mask = self.limited(mask, step.get("in"))
        dark = ImageChops.multiply(self.img, Image.new("RGB", self.img.size, tuple(rgb)))
        self.img.paste(dark, (0, 0), mask.resize(self.img.size, R.BICUBIC))

    def rim_water(self, land, step):
        """Shallows, a broken line of foam, wet sand."""
        t = self.tile // SMALL
        wet = ImageChops.invert(land)
        self.tinted(ImageChops.multiply(_scaled(land.filter(ImageFilter.GaussianBlur(t * 0.55)), 1.0), _scaled(wet, 0.62)), step.get("shallow", [96, 158, 158]), step)
        damp = ImageChops.multiply(_scaled(wet.filter(ImageFilter.GaussianBlur(t * 0.28)), 1.1), land)
        self.darkened(damp, step.get("damp", [196, 176, 158]), step)
        line = ImageChops.multiply(land.filter(ImageFilter.MaxFilter(3)), ImageChops.invert(land.filter(ImageFilter.MinFilter(3))))
        broken = _steep(_noise(land.size, t * 0.8, self.rng), 3, 105)
        self.tinted(_scaled(ImageChops.multiply(line, broken).filter(ImageFilter.GaussianBlur(0.7)), 0.7), step.get("foam", [226, 224, 204]), step)

    def rim_lava(self, land, step):
        """Scorched ground toward the lava, a bright hot line, a darker crust under the bank."""
        t = self.tile // SMALL
        wet = ImageChops.invert(land)
        self.darkened(ImageChops.multiply(_scaled(wet.filter(ImageFilter.GaussianBlur(t * 0.3)), 1.5), land), [96, 70, 66], step)
        crust = ImageChops.multiply(ImageChops.offset(land, 0, round(t * 0.22)).filter(ImageFilter.GaussianBlur(t * 0.1)), wet)
        self.darkened(crust, [120, 74, 66], step)

    def rim_pit(self, land, step):
        """A hole: its far wall hangs under the upper edge, the lava lies below, darker and crusted toward the wall."""
        t = self.tile // SMALL
        hole = ImageChops.invert(land)
        deep = round(t * step.get("wall", 0.7))
        wall = Image.new("L", land.size, 0)
        for n in range(1, deep + 1):  # what the upper edge hides of the lava
            wall = ImageChops.lighter(wall, ImageChops.offset(land, round(n * 0.25), n))
        wall = ImageChops.multiply(wall, hole)
        pool = ImageChops.subtract(hole, wall)
        crust = ImageChops.multiply(_scaled(ImageChops.invert(pool).filter(ImageFilter.GaussianBlur(t * 0.5)), 1.25), pool)
        self.darkened(crust, [150, 78, 60], step)
        veins = _steep(ImageChops.difference(_noise(land.size, t * 0.45, self.rng), Image.new("L", land.size, 128)), -5, 16)  # cracks between plates
        plates = ImageChops.multiply(ImageChops.invert(veins), pool)
        self.darkened(_scaled(plates, 0.45), [170, 84, 62], step)
        self.tinted(_scaled(ImageChops.multiply(veins, pool).filter(ImageFilter.GaussianBlur(1)), 0.75), [255, 176, 62], step)
        self.lay(step["way"], self.limited(wall, step.get("in")))
        self.darkened(wall, [178, 118, 110], step)
        self.tinted(_scaled(ImageChops.multiply(pool.filter(ImageFilter.GaussianBlur(t * 0.35)), wall), 0.75), [214, 78, 34], step)  # lit from below
        line = ImageChops.multiply(land, ImageChops.invert(ImageChops.offset(land, 0, -2)))
        self.tinted(_scaled(line.filter(ImageFilter.GaussianBlur(0.8)), 0.6), [206, 150, 132], step)


def mended(painting, tile, map_id, terrain, decks):
    steps = table().get(map_id, {}).get("mend", [])
    if not steps:
        return painting
    work = Mender(painting, tile, terrain, decks, map_id)
    for step in steps:
        work.clean = work.img.copy()
        getattr(work, step["do"])(step)
    return work.img
