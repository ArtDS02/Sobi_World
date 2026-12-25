"""Dresses a scene profile: fills the blocked ground with the region's own trees, rocks and bushes, builds bridges to the
shape of what they cross, turns flat secret-area covers into heaps, and lets the painted ground grow over odd tiles.
Rewrites scenes/<map>.json. Start from the profile as it was before the first run (git) when a setting changed. Needs numpy, scipy and Pillow.

  py scripts/art/map2d/enrich.py --packs <folder of the packs> <map> [<map> ...]

Reads <packs>/<map>/web/map-review.json (or map.json) for the terrain and objects and <packs>/<map>/mask.npz for what
the painting shows (land, wet; 4 samples per tile). The terrain itself is never changed.
"""

import argparse
import json
import math
import random
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps
from scipy import ndimage as nd

import profiles

HERE = Path(__file__).resolve().parent
T = 80  # source px per tile
Q = 4  # samples per tile
WALK = ".,=^sc"
SETS = json.loads((HERE / "styles" / "enrich.json").read_text(encoding="utf-8"))
MARK = "them"  # set on every piece this script made


def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def up(cells):
    return np.repeat(np.repeat(cells, Q, 0), Q, 1)


class Dresser:
    def __init__(self, packs, name):
        root = Path(packs) / name
        review = root / "web" / "map-review.json"
        self.name = name
        self.map = load(review if review.exists() else root / "web" / "map.json")
        self.path = HERE / "scenes" / f"{name}.json"
        self.data = load(self.path)
        self.assets = profiles.ROOT / self.data["sources"]["assets"]
        zone = name.split("_")[1]
        self.set = {**SETS["zones"][zone], **SETS["maps"].get(name, {})}
        self.rng = random.Random(name)
        mask = np.load(root / "mask.npz")
        self.land, self.wet = mask["land"], mask["wet"]
        self.cells = np.array([list(r) for r in self.map["terrain"]])
        self.rows, self.cols = self.cells.shape
        self.walk = np.isin(self.cells, list(WALK))
        if zone == "storm":
            self.wet = self.clouds()
        self.sizes = {}
        self.pieces = []
        self.count = 0

    def clouds(self):
        """The painted sky around the storm islands is told by its blue; its few sunlit patches are not islands."""
        h, w = self.wet.shape
        with Image.open(profiles.ROOT / self.data["sources"]["ground"]) as im:
            small = im.convert("RGB").resize((w, h), Image.Resampling.BOX).filter(ImageFilter.GaussianBlur(1.2))
        a = np.asarray(small).astype(int)
        wet = self.wet | (a[..., 2] - a[..., 0] > 7)
        ids, _ = nd.label(~wet)
        footed = np.unique(ids[up(self.walk) & ~wet])
        return wet | ~np.isin(ids, footed)

    # --- helpers ---

    def size(self, file):
        if file not in self.sizes:
            with Image.open(self.assets / file) as im:
                self.sizes[file] = im.size
        return self.sizes[file]

    def put(self, file, x, y, scale, layer, flip=False, group=None, size=None, **more):
        """One piece with its foot at (x, y) in tiles."""
        w, h = size or (round(v * scale) for v in self.size(file))
        anchor = [w // 2, h - 8 if layer == 2 else h // 2]
        piece = dict(file=file, chan=[round(x * T), round(y * T)], lop=layer, co_px=[w, h], neo_px=anchor, lat=flip,
                     nhom=group or f"dress{self.count}", **more)
        piece[MARK] = True
        self.count += 1
        self.pieces.append(piece)
        return piece

    def box(self, piece):
        x = (piece["chan"][0] - piece["neo_px"][0]) * Q / T
        y = (piece["chan"][1] - piece["neo_px"][1]) * Q / T
        w, h = (v * Q / T for v in piece["co_px"])
        return max(0, int(y)), max(0, math.ceil(y + h)), max(0, int(x + w * 0.1)), max(0, math.ceil(x + w * 0.9))

    # --- what must stay in sight ---

    def keep_clear(self):
        m = self.map
        clear = np.zeros((self.rows, self.cols), bool)

        def rect(o, left=1, top=2, right=1, bottom=1):
            x, y, w, h = o["x"], o["y"], o.get("w", 1), o.get("h", 1)
            clear[max(0, y - top):y + h + bottom, max(0, x - left):x + w + right] = True

        for key in ("chests", "nodes", "gates", "puzzles", "springs", "npcs", "lore", "exits", "spawns"):
            for o in m.get(key, []):
                rect(o)
        for o in m["groups"]:
            tall = {"boss": 5, "special": 5, "subboss": 4, "mutant": 3}.get(o.get("kind"), 2)
            rect(o, left=max(1, tall // 2), top=tall, right=max(1, tall // 2))
        for o in m["covers"]:
            rect(o, 0, 0, 0, 0)
        for o in (m["spawn"], m["portal"]):
            rect(o, top=3)
        for e in self.data["pieces"]:  # the landmark's whole picture
            if e.get("nhom") == "landmark":
                x, y = (e["chan"][i] - e["neo_px"][i] for i in (0, 1))
                clear[max(0, y // T):(y + e["co_px"][1]) // T + 1, max(0, x // T):(x + e["co_px"][0]) // T + 1] = True
        return up(clear)

    # --- bridges ---

    def deck_picture(self, file, tiles_w, tiles_h):
        """The bridge art at its own scale, repeated along its length instead of being pulled wide."""
        name = f"{file[:-4]}_ghep_{tiles_w}x{tiles_h}.png"
        out = self.assets / name
        target = (tiles_w * T + 28, tiles_h * T + 28)
        with Image.open(self.assets / file) as im:
            im = im.convert("RGBA")
            box = im.getchannel("A").point(lambda v: 255 if v > 200 else 0).getbbox()
            im = im.crop(box)
        inset = max(4, im.width // 60)  # the worn outer edge is kept for the two ends only
        core = im.crop((inset, 0, im.width - inset, im.height))
        long_w = target[0] >= target[1]
        k = max(0.62, min(1.25, (target[1] if long_w else target[0]) / (im.height if long_w else im.width)))
        core = core.resize((max(8, round(core.width * k)), max(8, round(core.height * k))), Image.Resampling.LANCZOS)
        lip = max(6, round(core.height * 0.14))
        body = core.crop((0, 0, core.width, core.height - lip))
        picture = Image.new("RGBA", target)
        nx, ny = math.ceil(target[0] / core.width), math.ceil((target[1] - lip) / body.height)
        for iy in range(ny):
            for ix in range(nx):
                tile = ImageOps.mirror(body) if (ix + iy) % 2 else body
                picture.paste(tile, (ix * core.width, iy * body.height))
        front = core.crop((0, core.height - lip, core.width, core.height))
        for ix in range(nx):
            picture.paste(front, (ix * core.width, target[1] - lip))
        alpha = Image.new("L", target, 0)
        rng = random.Random(name)
        solid = np.zeros((target[1], target[0]), np.uint8)
        solid[2:-2, 2:-2] = 255
        step = 26
        if long_w:  # planks end unevenly on the long sides
            for x in range(0, target[0], step):
                solid[: rng.randint(0, 7), x:x + step] = 0
        else:
            for y in range(0, target[1], step):
                solid[y:y + step, : rng.randint(0, 7)] = 0
                solid[y:y + step, target[0] - rng.randint(1, 7):] = 0
        alpha = Image.fromarray(solid)
        picture.putalpha(alpha)
        picture.save(out)
        return name

    def bridges(self):
        """Rectangular crossings keep their picture; winding or broken ones are laid again, span by span, over water only."""
        wet_share = self.wet.reshape(self.rows, Q, self.cols, Q).mean((1, 3))
        ids, n = nd.label(self.cells == "=")
        whole = np.zeros_like(self.walk)
        for i in range(1, n + 1):
            ys, xs = np.where(ids == i)
            if len(ys) == (np.ptp(ys) + 1) * (np.ptp(xs) + 1) and min(np.ptp(ys), np.ptp(xs)) >= 1:
                whole[ys, xs] = True
        decks, kept = [], {}
        for i, d in enumerate(self.data.get("decks", [])):
            if d.get(MARK):
                continue
            x, y = (v + o for v, o in zip(d["at"], (28, 22)))
            w, h = d["co_px"][0] - 56, d["co_px"][1] - 44
            c = whole[y // T:(y + h) // T, x // T:(x + w) // T]
            if c.size and c.all():
                kept[f"cau-{i}"] = f"cau-{len(decks)}"
                if self.set.get("relay") and "_ghep_" not in d["file"]:  # planks that leave most of the crossing open
                    blob = ids == ids[(y + h // 2) // T, (x + w // 2) // T]
                    ys, xs = np.where(blob)
                    bw, bh = int(np.ptp(xs)) + 1, int(np.ptp(ys)) + 1
                    file = self.deck_picture(self.set["deck"]["ngang"], bw, bh)
                    d = {**d, "file": file, "at": [int(xs.min()) * T - 14, int(ys.min()) * T - 14], "co_px": [bw * T + 28, bh * T + 28]}
                decks.append(d)
        todo = self.walk & ~whole & (wet_share > 0.3)
        blobs, n = nd.label(todo, np.ones((3, 3)))
        for i in range(1, n + 1):  # wet tiles away from any bridge are the bank: the painted ground grows there instead
            if not (self.cells[blobs == i] == "=").any():
                todo[blobs == i] = False
        bank = self.walk & ~whole & (wet_share > 0.3) & ~todo
        # close the small gaps between two wet tiles of one crossing, on walkable ground only
        todo |= nd.binary_closing(todo, np.ones((3, 3))) & self.walk & ~whole & (wet_share > 0.05)
        spans = []
        left = todo.copy()
        blobs, n = nd.label(todo, np.ones((3, 3)))
        for i in range(1, n + 1):  # a crossing that nearly fills its own rectangle is one bridge
            ys, xs = np.where(blobs == i)
            y, x, h, w = int(ys.min()), int(xs.min()), int(np.ptp(ys)) + 1, int(np.ptp(xs)) + 1
            if h * w <= 60 and min(h, w) >= 2 and self.walk[y:y + h, x:x + w].mean() >= 0.7:
                left[y:y + h, x:x + w] = False
                spans.append((y, x, h, w))
        while True:
            best = self.largest(left)
            if not best:
                break  # what is left is one tile wide: the ground grows there (see `patches`)
            y, x, h, w = best
            left[y:y + h, x:x + w] = False
            spans.append(best)
        template = next(iter(self.data.get("decks", [])), None)
        style = self.set["deck"]
        shadow = (template or SETS["deck"])["water_shadow"]
        for y, x, h, w in spans:
            along = "ngang" if w >= h else "doc"
            name = self.deck_picture(style[along], w, h)
            decks.append({"file": name, "at": [x * T - 14, y * T - 14], "co_px": [w * T + 28, h * T + 28], "water_shadow": shadow, MARK: True})
        self.data["decks"] = decks
        return kept, todo & ~left, left | bank

    @staticmethod
    def largest(cells):
        """(y, x, h, w) of the largest full rectangle at least two tiles each way."""
        best, run = None, np.zeros(cells.shape[1], int)
        for y, row in enumerate(cells):
            run = np.where(row, run + 1, 0)
            for x in range(len(run)):
                low = run[x]
                for r in range(x, len(run)):
                    low = min(low, run[r])
                    if low < 2:
                        break
                    size = low * (r - x + 1)
                    if r == x:
                        continue
                    if best is None or size > best[0]:
                        best = (size, y - low + 1, x, low, r - x + 1)
        return best and tuple(int(v) for v in best[1:])

    # --- odd tiles: the painted way grows over them ---

    def patches(self, tiles):
        """[{"cells": [[x, y], ...], "from": [dx, dy]}]: each blob takes its picture from the nearest spot of painted way."""
        out = []
        ids, n = nd.label(tiles)
        h, w = self.land.shape
        with Image.open(profiles.ROOT / self.data["sources"]["ground"]) as im:
            tint = np.asarray(im.convert("RGB").resize((w, h), Image.Resampling.BOX)).astype(float)
        way = self.land & ~self.wet & ~up(tiles)
        for i in range(1, n + 1):
            cells = np.argwhere(ids == i)
            wide = nd.binary_dilation(up(ids == i), iterations=2)
            ys, xs = np.where(wide)
            best = None
            around = way & nd.binary_dilation(wide, iterations=Q * 2)
            goal = tint[around].mean(0) if around.sum() > 8 else None  # the colour of the way it joins
            for dy in range(-10, 11):
                for dx in range(-10, 11):
                    a, b = ys + dy * Q, xs + dx * Q
                    ok = (a >= 0) & (a < self.land.shape[0]) & (b >= 0) & (b < self.land.shape[1])
                    if not ok.all():
                        continue
                    score = (1 - (self.land & ~self.wet)[a, b].mean()) * 30 + math.hypot(dx, dy)
                    if goal is not None and score < 40:
                        score += np.abs(tint[a, b].mean(0) - goal).max() * 0.6
                    if best is None or score < best[0]:
                        best = (score, dx, dy)
            if best:
                out.append({"cells": [[int(x), int(y)] for y, x in cells], "from": [best[1], best[2]]})
        return out

    # --- covers ---

    def covers(self):
        """A flat stone sheet over a secret area becomes a heap of the region's rocks and growth that hides it whole."""
        heap = self.set.get("cover")
        if not heap:
            return
        self.data["pieces"] = [e for e in self.data["pieces"] if not e.get("an_khi")]
        for c in self.map["covers"]:
            hidden = np.zeros((c["h"] * 20 + 80, c["w"] * 20 + 80), bool)
            rng = random.Random(f"{self.name}{c['id']}")

            def lay(file, x, y, scale, order, flip):
                w, h = (round(v * scale) for v in self.size(file))
                e = self.put(file, c["x"] + x, c["y"] + y, 1, 4, flip, c["id"], (w, h), an_khi=c["id"], thu_tu=order)
                e["neo_px"] = [w // 2, h // 2]
                e["bong_roi"] = {"offset": [7, 10], "blur": 8, "strength": 95, "rgb": [22, 18, 34]}
                with Image.open(self.assets / file) as im:
                    a = im.convert("RGBA").getchannel("A").resize((max(1, w // 4), max(1, h // 4)))
                a = np.asarray(ImageOps.mirror(a) if flip else a) > 150
                top, left = round(y * 20 + 40 - a.shape[0] / 2), round(x * 20 + 40 - a.shape[1] / 2)
                y0, x0 = max(0, top), max(0, left)
                part = hidden[y0:top + a.shape[0], x0:left + a.shape[1]]
                part |= a[y0 - top:y0 - top + part.shape[0], x0 - left:x0 - left + part.shape[1]]

            spots = []
            wide, step_x, step_y = heap.get("wide", 3.3), heap.get("step_x", 1.9), heap.get("step_y", 0.95)
            y, row = 0.55, 0
            while y < c["h"] + 0.1:
                x = 0.7 + (row % 2) * step_x / 2
                while x < c["w"] + 0.3:
                    spots.append((y + rng.uniform(-0.12, 0.12), x + rng.uniform(-0.2, 0.2), rng.choice(heap["rock"]), wide * rng.uniform(0.88, 1.1)))
                    x += step_x
                y += step_y
                row += 1
            for _ in range(max(3, c["w"] * c["h"] // 6)):
                spots.append((rng.uniform(0.8, c["h"] + 0.1), rng.uniform(0.4, c["w"] - 0.4), rng.choice(heap["growth"]), rng.uniform(1.2, 1.7)))
            for order, (y, x, file, tiles) in enumerate(sorted(spots)):
                lay(file, x, y, tiles * T / self.size(file)[0], order, rng.random() < 0.5)
            inside = hidden[40:-40, 40:-40]
            for order in range(900, 940):
                gaps = np.argwhere(~inside)
                if len(gaps) < inside.size * 0.004:
                    break
                gy, gx = gaps[len(gaps) // 2]
                file = rng.choice(heap["rock"])
                lay(file, gx / 20, gy / 20, wide * 0.8 * T / self.size(file)[0], order, rng.random() < 0.5)

    # --- trees, rocks, bushes ---

    def fill(self):
        clear = self.keep_clear()
        walk = up(self.walk)
        dry = ~walk & ~self.wet
        cover = up(np.zeros_like(self.walk))
        for c in self.map["covers"]:
            cover[c["y"] * Q:(c["y"] + c["h"]) * Q, c["x"] * Q:(c["x"] + c["w"]) * Q] = True
        clear |= cover
        reach = nd.distance_transform_edt(~walk) / Q  # tiles from the way
        inland = nd.distance_transform_edt(~self.wet) / Q
        edge_in = nd.distance_transform_edt(walk) / Q  # for walkable tiles: tiles from the edge of the way
        taken = []  # x, y, radius
        area = self.rows * self.cols
        cap = max(150, round(area * self.set.get("per_tile", 0.2)))

        def near(x, y, r):
            return any((x - a) ** 2 + ((y - b) * 1.25) ** 2 < (r + c) ** 2 for a, b, c in taken)

        def spots(where):
            found = np.argwhere(where).tolist()
            self.rng.shuffle(found)
            for y, x in found:
                yield x / Q + self.rng.random() / Q, y / Q + self.rng.random() / Q

        def allowed(piece, most):
            a, b, c, d = self.box(piece)
            if clear[a:b, c:d].any():
                return False
            w = walk[a:b, c:d]
            return w.size > 0 and w.mean() <= most

        def grow(kind, where, radius, most, layer=2, limit=None, chance=1.0):
            made = 0
            choices = self.set.get(kind)
            if not choices:
                return
            names = [c[0] for c in choices]
            weights = [c[2] for c in choices]
            scales = {c[0]: c[1] for c in choices}
            for x, y in spots(where):
                if len(self.pieces) >= cap or (limit and made >= limit):
                    break
                if near(x, y, radius) or self.rng.random() > chance:
                    continue
                file = self.rng.choices(names, weights)[0]
                crown = SETS["crowns"].get(file)
                scale = scales[file] * self.rng.choice([0.82, 1.0, 1.16])
                mark = len(self.pieces)
                flip = self.rng.random() < 0.5
                group = f"dress{self.count}"
                foot = self.put(file, x, y, scale, layer, flip, group)
                parts = [foot]
                if crown:
                    w, h = (v * scale for v in self.size(file))
                    side = crown["dx"] * w * (-1 if flip else 1)
                    parts.append(self.put(crown["file"], x + side / T, y - h * crown["up"] / T, scale * crown["scale"], 3, flip, group))
                if not all(allowed(p, most) for p in parts):
                    del self.pieces[mark:]
                    continue
                if parts[0]["chan"][1] < 12 or min(p["chan"][1] for p in parts) < -40:
                    del self.pieces[mark:]
                    continue
                taken.append((x, y, radius))
                made += 1

        flat = nd.binary_erosion(dry, np.ones((3, 5)))
        s = self.set["space"]
        self.houses(dry, clear, walk, taken)
        grow("special", flat & (reach < 5), 2.0, 0.12, limit=self.set.get("special_max", 5))
        grow("big", flat & (reach > 0.7) & (reach < 7), s["big"], 0.3, limit=round(cap * 0.3))
        grow("big", flat & (reach >= 7), s["big"] * 1.25, 0.3, limit=round(cap * 0.12))
        grow("mid", dry & (reach > 0.3) & (reach < 8), s["mid"], 0.34)
        grow("low", dry & (reach > 0.1) & (reach < 2.2), s["low"], 0.5)
        cap += round(area * 0.045)
        grow("water", self.wet & ~walk & (reach > 0.6) & (inland < 9), s.get("water", 2.4), 0.05, limit=round(area * 0.012))
        # open ground: flat growth and stones along the edge of the way, a few further in; nobody bumps into them
        grow("ground", walk & ~self.wet & (edge_in < 1.4) & (self.cells != "=").repeat(Q, 0).repeat(Q, 1), s.get("edge", 0.95), 1.0, layer=1, limit=round(area * 0.03 * self.set.get("ground_more", 1)))
        grow("ground", walk & ~self.wet & (edge_in >= 1.4) & (self.cells != "=").repeat(Q, 0).repeat(Q, 1), s.get("open", 1.7), 1.0, layer=1, limit=round(area * 0.018 * self.set.get("ground_more", 1)))

    def houses(self, dry, clear, walk, taken):
        """Terraced houses on the dark blocks beside the streets: a left end, some middles and a right end in one row."""
        kinds = self.set.get("houses")
        if not kinds:
            return
        ys, xs = np.mgrid[2:self.rows, 1:self.cols]
        spots = list(zip(ys.ravel().tolist(), xs.ravel().tolist()))
        self.rng.shuffle(spots)
        made = 0
        for y, x in spots:
            if made >= self.set.get("houses_max", 7):
                break
            style, middles = self.rng.choice(kinds), self.rng.choice([0, 0, 1])
            scale = self.rng.choice([0.62, 0.7])
            w, h = (v * scale / T for v in self.size(style + "_giua.png"))
            wide = w * (2 + middles)
            top, left = y - h, x
            if top < 0.1 or left + wide > self.cols - 0.2:
                continue
            a, b, c, d = int(top * Q), int(y * Q), int(left * Q), math.ceil((left + wide) * Q)
            foot = dry[int((y - 0.9) * Q):b, c:d]
            if not foot.all() or clear[a:b, c:d].any() or walk[a:b, c:d].mean() > 0.22:
                continue
            if any(left - 1.2 < tx < left + wide + 1.2 and top - 0.4 < ty < y + 1.3 for tx, ty, _ in taken):
                continue
            group = f"house{made}"
            for i, part in enumerate(["_dau_trai", *["_giua"] * middles, "_dau_phai"]):
                size = (round(w * T), round(h * T))
                self.put(f"{style}{part}.png", left + w * (i + 0.5) - 0.02 * i, y, 1, 2, group=group, size=size)
            step = 0.8
            for i in range(int(wide / step) + 1):
                taken.append((left + i * step, y - 0.3, 0.75))
                taken.append((left + i * step, y - 1.4, 0.75))
            made += 1

    def run(self):
        old = [e for e in self.data["pieces"] if not e.get(MARK) and not str(e.get("nhom", "")).startswith(("grove", "ground11"))]
        kept, crossed, single = self.bridges()
        pieces = []
        for e in old:
            group = str(e.get("nhom", ""))
            if group.startswith("cau-") and not self.data.get("dressed"):
                if group not in kept:
                    continue
                e = {**e, "nhom": kept[group]}
            pieces.append(e)
        self.data["pieces"] = pieces
        # tiles the way was widened over (they carried square slabs) and single wet tiles: natural ground
        share = self.land.reshape(self.rows, Q, self.cols, Q).mean((1, 3))
        covered = np.zeros_like(self.walk)
        for c in self.map["covers"]:
            covered[c["y"]:c["y"] + c["h"], c["x"]:c["x"] + c["w"]] = True
        bare = self.walk & (share < 0.3) & (self.cells != "=") & ~crossed & ~covered
        for x, y in self.set.get("patch_tiles", []):  # blocked tiles the painting shows as a square of lava
            bare[y, x] = True
        self.data["patches"] = self.patches(bare | single)
        self.covers()
        self.fill()
        self.data["pieces"] = pieces if not self.set.get("cover") else [e for e in self.data["pieces"] if not e.get(MARK)]
        self.data["pieces"] += self.pieces
        self.data["dressed"] = True
        if self.set.get("canopy"):
            self.data["light"]["ground_light"] = {"canopy": self.set["canopy"]}
        self.path.write_text(json.dumps(self.data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
        print(f"{self.name}: {len(self.data['pieces'])} pieces, {len(self.data['decks'])} decks, {len(self.data['patches'])} patches", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--packs", required=True, type=Path)
    parser.add_argument("maps", nargs="+")
    args = parser.parse_args()
    for name in args.maps:
        Dresser(args.packs, name).run()
    return 0


if __name__ == "__main__":
    sys.exit(main())
