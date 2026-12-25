"""Opt-in finishing a scene profile may ask for, on top of the shared tone, shade and shadow steps. A profile that
names none of these fields exports exactly as without this module. Pillow only.

  piece "bong_roi"      a soft shadow carried IN the piece's own picture (cast away from the sun), for pieces whose
                        shadow must leave with them (a cover that opens) or that no ground shadow group reaches
  piece "vien_nuoc"     where a floating piece meets the water: a dark offset shade and a thin light ring around it
  deck "end_shadow"     contact shade on the ground along both ends of a deck
  light "ground_light"  broken sun patches on open ground and the cool shade tree crowns throw down-right
  light "creature"      creatures get only a share of the scene's overlays, plus their own light / dark separation
"""

import random

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

import light
import shade

R = Image.Resampling.LANCZOS


def _scaled(mask, strength):
    return mask.point(lambda v: min(255, v * strength // 255))


def _flat(size, rgb):
    return Image.new("RGB", size, tuple(rgb))


# --- shade and water contact carried in a piece's own picture ---

def piece(img, e):
    """(picture, anchor) of the placed piece `e` with what its "bong_roi" / "vien_nuoc" put under it."""
    drop, wet = e.get("bong_roi"), e.get("vien_nuoc")
    anchor = list(e["neo_px"])
    if not drop and not wet:
        return img, anchor
    pad = 0
    if drop:
        pad = max(abs(drop["offset"][0]), abs(drop["offset"][1])) + drop["blur"] * 3
    if wet:
        pad = max(pad, max(abs(v) for v in wet["offset"]) + wet["blur"] * 3 + wet["ring"])
    size = (img.width + 2 * pad, img.height + 2 * pad)
    alpha = Image.new("L", size, 0)
    alpha.paste(img.getchannel("A"), (pad, pad))
    under = Image.new("RGBA", size)
    for spec in (drop, wet):
        if not spec:
            continue
        cast = Image.new("L", size, 0)
        cast.paste(img.getchannel("A"), (pad + spec["offset"][0], pad + spec["offset"][1]))
        cast = _scaled(cast.filter(ImageFilter.GaussianBlur(spec["blur"])), spec["strength"])
        under.alpha_composite(light.rgba_from_mask(cast, spec["rgb"]))
    if wet:
        grown = alpha.point(lambda v: 255 if v > 110 else 0).filter(ImageFilter.MaxFilter(wet["ring"] * 2 + 1))
        ring = _scaled(grown.filter(ImageFilter.GaussianBlur(1.2)), wet["ring_strength"])
        under.alpha_composite(light.rgba_from_mask(ring, wet["ring_rgb"]))
    top = Image.new("RGBA", size)
    top.paste(img, (pad, pad))
    under.alpha_composite(top)
    return under, [anchor[0] + pad, anchor[1] + pad]


# --- ground grown over odd tiles ("patches" of a scene profile: {"cells": [[x, y], ...], "from": [dx, dy]}) ---

def patch_mask(size, tile, patch, seed=0):
    """L mask of a patch: its tiles with their corners melted and an edge that wanders like the painted one."""
    rng = random.Random(f"{seed}{patch['cells'][0]}")
    t = tile // 4
    xs, ys = [c[0] for c in patch["cells"]], [c[1] for c in patch["cells"]]
    left, top = min(xs) - 2, min(ys) - 2
    w, h = (max(xs) + 3 - left) * t, (max(ys) + 3 - top) * t
    body = Image.new("L", (w, h), 0)
    pen = ImageDraw.Draw(body)
    for x, y in patch["cells"]:
        pen.rectangle([(x - left) * t - 4, (y - top) * t - 4, (x + 1 - left) * t + 3, (y + 1 - top) * t + 3], fill=255)
    body = body.filter(ImageFilter.GaussianBlur(t * 0.42))
    for cell, deep in ((t * 0.8, 0.34), (t * 0.3, 0.16)):  # broad lobes, then a ragged fringe
        grid = (max(2, round(w / cell)), max(2, round(h / cell)))
        noise = Image.frombytes("L", grid, bytes(rng.randrange(256) for _ in range(grid[0] * grid[1]))).resize((w, h), Image.Resampling.BICUBIC)
        body = ImageChops.add(body, noise.point(lambda v: round(v * deep)), 1, -round(128 * deep))
    edge = body.point(lambda v: max(0, min(255, (v - 84) * 6))).filter(ImageFilter.GaussianBlur(1.6))
    mask = Image.new("L", size, 0)
    mask.paste(edge.resize((w * 4, h * 4), Image.Resampling.BICUBIC), (left * tile, top * tile))
    return mask


def patched(ground, tile, patches):
    """The painting with the listed tiles taken from another spot of the same painting."""
    out = ground.copy()
    for patch in patches:
        dx, dy = (v * tile for v in patch["from"])
        mask = patch_mask(ground.size, tile, patch)
        box = mask.getbbox()
        if not box:
            continue
        source = ground.crop((box[0] + dx, box[1] + dy, box[2] + dx, box[3] + dy))
        out.paste(source, box, mask.crop(box))
    return out


# --- decks ---

def deck_contact(base, deck, at, spec, tint, water=None):
    """The ground around a deck's two ends and front edge: the deck's own outline shifted each listed way. A cast with
    "on": "land" stays off the water (`water` is the scene's water mask), so on the bank it is a tight contact shade
    while the water shadow of the deck does the work over the stream."""
    mask = Image.new("L", base.size, 0)
    for cast in spec:
        one = Image.new("L", base.size, 0)
        one.paste(_scaled(deck.getchannel("A"), cast["strength"]), (at[0] + cast["offset"][0], at[1] + cast["offset"][1]))
        one = one.filter(ImageFilter.GaussianBlur(cast["blur"]))
        if cast.get("on") == "land" and water is not None:
            one = ImageChops.multiply(one, ImageChops.invert(water))
        mask = ImageChops.lighter(mask, one)
    return light.shadowed(base, mask, tint)


def blend_ends(deck, spec):
    """A deck whose two ends lie on the bank: the planks' straight cut fades out over a ragged band, so the earth of
    the painting shows over the last stretch of each end ("end_blend": {"width", "seed", "sides"})."""
    if "top" in spec.get("sides", []):  # walked from top to bottom: the same, a quarter turned
        turned = blend_ends(deck.transpose(Image.Transpose.ROTATE_90), {**spec, "sides": ["left", "right"]})
        return turned.transpose(Image.Transpose.ROTATE_270)
    rng = random.Random(spec.get("seed", 1))
    w, h = deck.size
    width = spec["width"]
    # a ragged depth per row: a few random knots, eased between, so the cut wanders instead of zig-zagging
    knots = [rng.uniform(0.35, 1.0) for _ in range(h // 24 + 2)]
    mask = Image.new("L", (w, h), 255)
    pen = ImageDraw.Draw(mask)
    for side in spec.get("sides", ["left", "right"]):
        offset = rng.random() * 3.0
        for y in range(h):
            t = y / 24 + offset
            i = int(t) % (len(knots) - 1)
            f = t - int(t)
            f = f * f * (3 - 2 * f)
            depth = max(2, int(width * (knots[i] * (1 - f) + knots[i + 1] * f)))
            for d in range(depth):
                x = d if side == "left" else w - 1 - d
                pen.point((x, y), fill=int(255 * (d / depth) ** 1.4))
    mask = mask.filter(ImageFilter.GaussianBlur(1.5))
    out = deck.copy()
    out.putalpha(ImageChops.multiply(deck.getchannel("A"), mask))
    return out


def plank_tips(deck, spec):
    """Boards of uneven length ("tips": {"deep": px, "seed", "across": "x" | "y"}): the seams are read from the picture
    along `across`, the axis the boards lie side by side on, and each board loses a little of its own at both tips."""
    if spec["across"] == "y":
        turned = plank_tips(deck.transpose(Image.Transpose.ROTATE_90), {**spec, "across": "x"})
        return turned.transpose(Image.Transpose.ROTATE_270)
    rng = random.Random(spec.get("seed", 1))
    w, h = deck.size
    x0, y0, x1, y1 = deck.getchannel("A").point(lambda v: 255 if v > 128 else 0).getbbox()
    middle = deck.convert("RGB").convert("L").crop((0, y0 + (y1 - y0) // 4, w, y1 - (y1 - y0) // 4))
    row = list(middle.resize((w, 1), Image.Resampling.BOX).getdata())
    seams = [x0]
    for x in range(x0 + 12, x1 - 12):
        near = row[x - 10:x + 11]
        if row[x] == min(near) and row[x] < sum(near) / 21 - 5 and x - seams[-1] > 14:
            seams.append(x)
    mask = Image.new("L", (w, h), 0)
    pen = ImageDraw.Draw(mask)
    for a, b in zip(seams, [*seams[1:], x1]):
        top, low = y0 + rng.randrange(spec["deep"] + 1), y1 - rng.randrange(spec["deep"] + 1)
        tilt = rng.randrange(-2, 3)
        pen.polygon([(a, top), (b, top + tilt), (b, low), (a, low + tilt)], fill=255)
    out = deck.copy()
    out.putalpha(ImageChops.multiply(deck.getchannel("A"), mask.filter(ImageFilter.GaussianBlur(0.8))))
    return out


# --- sun and shade on the open ground ---

def _leaf_light(size, patches, seed):
    """Sun through leaves: every patch is a cluster of small ovals, denser toward its middle."""
    rng = random.Random(seed)
    mask = Image.new("L", size, 0)
    pen = ImageDraw.Draw(mask)
    for cx, cy, rx, ry, strength in patches:
        for _ in range(max(24, rx * ry // 700)):
            while True:
                u, v = rng.uniform(-1, 1), rng.uniform(-1, 1)
                if u * u + v * v <= 1:
                    break
            x, y, r = cx + u * rx, cy + v * ry, rng.randint(16, 46)
            level = int(strength * (1 - 0.45 * (u * u + v * v)) * rng.uniform(0.6, 1.0))
            pen.ellipse([x - r, y - r * 0.55, x + r, y + r * 0.55], fill=level)
    return mask


def ground_light(scene, entries, base):
    spec = scene.data["light"].get("ground_light")
    if not spec:
        return base
    size = scene.size
    if "contrast" in spec:
        base = ImageEnhance.Contrast(base).enhance(spec["contrast"])
    cast = spec["canopy"]
    shade_mask = Image.new("L", size, 0)
    for e in entries:
        group = scene.shadow_of(e["file"])["group"]
        if not (group == "sapling" and e["lop"] == 2) and not (group == "crown" and e["lop"] == 3):
            continue
        x = e["chan"][0] - e["neo_px"][0] + cast["offset"][0]
        y = e["chan"][1] - e["neo_px"][1] + cast["offset"][1]
        one = scene.sprite(e).getchannel("A")
        box = (max(0, x), max(0, y), min(size[0], x + e["co_px"][0]), min(size[1], y + e["co_px"][1]))
        if box[0] < box[2] and box[1] < box[3]:
            part = one.crop((box[0] - x, box[1] - y, box[2] - x, box[3] - y))
            shade_mask.paste(ImageChops.lighter(shade_mask.crop(box), part), box)
    shade_mask = shade_mask.filter(ImageFilter.GaussianBlur(cast["blur"]))
    # "sun" (optional): leaf-light patches at listed spots. A patch with no crown over it reads as a stain, so a profile
    # that wants light on open ground uses the scene grade (a broad ramp from the sun) instead
    sun = spec.get("sun")
    if sun and sun.get("patches"):
        sunny = _leaf_light(size, sun["patches"], sun["seed"]).filter(ImageFilter.GaussianBlur(sun["blur"]))
        sunny = ImageChops.multiply(sunny, ImageChops.invert(_scaled(shade_mask, 200)))
        water = light.water_mask(scene.ground, scene.data["light"]["water_blue_over_red"])
        sunny = ImageChops.multiply(sunny, ImageChops.invert(water))
        # sun: the painting itself gets brighter and warmer (multiplied up, so its grain stays)
        warm = Image.merge("RGB", [band.point(lambda v, g=g: min(255, int(v * g + 0.5))) for band, g in zip(base.split(), sun["gain"])])
        base = Image.composite(warm, base, sunny)
    # shade: cooler and darker under the crowns that really stand there
    cool = ImageChops.multiply(base, _flat(size, cast["rgb"]))
    return Image.composite(cool, base, _scaled(shade_mask, cast["strength"]))


# --- creatures ---

class CreatureLight:
    """MAP_2D_LESSONS section 4: what lies over the scene lies on creatures only by a share. The game draws the screen
    and edge layers over everything, so the creature's picture is prepared so that, after those two layers at the spot
    where it stands, it looks as if only `overlay` of them had been applied."""

    def __init__(self, scene):
        self.spec = scene.data["light"]
        size = scene.size
        quarter = (size[0] // 4, size[1] // 4)
        self.size = size
        self.screen = light.screen_layer(size, self.spec).resize(quarter, R)
        self.edge = light.vignette(size, self.spec["vignette"]).resize(quarter, R)

    def _over(self, layer, box):
        quarter = tuple(v / 4 for v in box)
        return layer.resize((box[2] - box[0], box[3] - box[1]), R, box=(
            max(0, quarter[0]), max(0, quarter[1]), min(layer.width, quarter[2]), min(layer.height, quarter[3])))

    def apply(self, img, anchor, monster):
        spec = dict(self.spec["creature"], **monster.get("pop", {}))
        share = spec["overlay"]
        x, y = monster["feet"][0] - anchor[0], monster["feet"][1] - anchor[1]
        alpha = img.getchannel("A")
        rgb = img.convert("RGB")
        graded = light.lift_at(rgb, (x, y), self.size, self.spec["grade"], True)
        rgb = Image.blend(rgb, graded, share)
        rgb = ImageEnhance.Contrast(rgb).enhance(spec["contrast"])
        rgb = ImageEnhance.Brightness(rgb).enhance(spec["brightness"])
        rgb = ImageEnhance.Color(rgb).enhance(spec["color"])
        # its own sun: a warm edge toward the top left, a firm dark edge away from it
        # "edge_soft" (optional): the rims follow the picture's own soft alpha and are blurred wider, so the dark side
        # rolls off instead of a stepped cut-out line; without it, the hard-threshold rims of the first version
        soft = spec.get("edge_soft")
        if soft:
            solid = alpha.filter(ImageFilter.GaussianBlur(soft["smooth"]))
            dark_blur, rim_blur = soft["dark_blur"], soft["rim_blur"]
        else:
            solid = alpha.point(lambda v: 255 if v > 110 else 0)
            dark_blur, rim_blur = 1.2, 1.6
        away = _scaled(shade.edge(solid, 4, 5, dark_blur), spec["dark_edge"])
        rgb = Image.composite(ImageChops.multiply(rgb, _flat(rgb.size, spec["dark_rgb"])), rgb, away)
        toward = _scaled(ImageChops.subtract(shade.edge(solid, -5, -5, rim_blur), away), spec["rim"])
        rgb = Image.composite(ImageChops.screen(rgb, _flat(rgb.size, spec["rim_rgb"])), rgb, toward)
        box = (x, y, x + img.width, y + img.height)
        screen = self._over(self.screen, box).tobytes()
        edge = self._over(self.edge, box).tobytes()
        pixels = rgb.tobytes()
        out = bytearray(len(pixels))
        for i in range(len(pixels) // 3):
            dark = edge[i * 4 + 3] / 255
            for c in range(3):
                colour, lit, rim = pixels[i * 3 + c] / 255, screen[i * 3 + c] / 255, edge[i * 4 + c] / 255
                wanted = 1 - (1 - colour) * (1 - lit * share)
                wanted = wanted * (1 - dark * share) + rim * dark * share
                before = (wanted - rim * dark) / (1 - dark)
                value = 1 - (1 - before) / (1 - min(0.95, lit))
                out[i * 3 + c] = max(0, min(255, int(value * 255 + 0.5)))
        result = Image.frombytes("RGB", rgb.size, bytes(out)).convert("RGBA")
        result.putalpha(alpha)
        return result
