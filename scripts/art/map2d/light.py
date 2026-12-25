"""Colour grade, sun and air of a scene, driven by the "light" block of its scene profile (sun from the top left).
Pillow only.
"""

import random
from functools import lru_cache

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

from shadows import ellipse_mask


def darken(img, mask, rgb):
    return Image.composite(Image.new("RGB", img.size, tuple(rgb)), img, mask)


def shadowed(img, mask, tint):
    """A shadow on `img`: what lies under it multiplied by the region's tint, so it keeps the ground's own colour."""
    return Image.composite(ImageChops.multiply(img, Image.new("RGB", img.size, tuple(tint))), img, mask)


def rgba_from_mask(mask, rgb):
    out = Image.new("RGBA", mask.size, tuple(rgb) + (0,))
    out.putalpha(mask)
    return out


def water_mask(ground, blue_over_red):
    r, _, b = ground.split()
    return ImageChops.subtract(b, r).point(lambda v: 255 if v > blue_over_red else 0).filter(ImageFilter.GaussianBlur(2))


def glow(img, cx, cy, rx, ry, rgb, strength, blur):
    mask = ellipse_mask(Image.new("L", img.size, 0), cx, cy, rx, ry, strength).filter(ImageFilter.GaussianBlur(blur))
    light = Image.composite(Image.new("RGB", img.size, tuple(rgb)), Image.new("RGB", img.size, 0), mask)
    return ImageChops.screen(img, light)


def dapple(img, crown, spec):
    """Sun through the leaves: small warm patches only where a tree crown shades the ground."""
    rng = random.Random(spec["seed"])
    w, h = img.size
    spots = Image.new("L", img.size, 0)
    pen = ImageDraw.Draw(spots)
    for _ in range(spec["count"]):
        x, y, rx = rng.randrange(w), rng.randrange(h), rng.randint(*spec["radius"])
        pen.ellipse([x - rx, y - rx * 0.6, x + rx, y + rx * 0.6], fill=rng.randint(*spec["strength"]))
    inside = crown.filter(ImageFilter.GaussianBlur(16)).point(lambda v: min(255, v * 3))
    spots = ImageChops.multiply(spots.filter(ImageFilter.GaussianBlur(5)), inside)
    return ImageChops.screen(img, Image.composite(Image.new("RGB", img.size, tuple(spec["rgb"])), Image.new("RGB", img.size, 0), spots))


@lru_cache(maxsize=4)
def _grade_ramp(size):
    """The grade's diagonal ramp over a whole frame. The inner square is cut after rotating, so the rotation's empty
    corners never show. Treat the result as read only."""
    return Image.linear_gradient("L").resize((512, 512)).rotate(45, Image.BILINEAR).crop((106, 106, 406, 406)).resize(size)


def lift(img, grade):
    """One grade over everything: warm sun from the top left fading into a cool shade toward the bottom right."""
    return _graded(img, _grade_ramp(img.size), grade)


def _stretch_edges(part, size, at):
    """`part` placed at `at` inside a `size` canvas, its border rows and columns repeated outward to fill the rest."""
    out = Image.new(part.mode, size)
    x, y = at
    w, h = part.size
    out.paste(part, at)
    if x:
        out.paste(part.crop((0, 0, 1, h)).resize((x, h)), (0, y))
    if x + w < size[0]:
        out.paste(part.crop((w - 1, 0, w, h)).resize((size[0] - x - w, h)), (x + w, y))
    if y:
        out.paste(out.crop((0, y, size[0], y + 1)).resize((size[0], y)), (0, 0))
    if y + h < size[1]:
        out.paste(out.crop((0, y + h - 1, size[0], y + h)).resize((size[0], size[1] - y - h)), (0, y + h))
    return out


def lift_at(img, xy, frame, grade, bleed=False):
    """The same grade for a picture whose top left corner is at `xy` of a `frame`-sized scene; what falls outside the
    frame comes out black. Works on the picture's own area only, so a big map does not pay a full frame per piece.
    With `bleed` the outside takes the ramp of the nearest edge instead: black out there would be pulled back into the
    outermost rows of the frame when the picture is downscaled."""
    x, y = xy
    inside = (max(0, x), max(0, y), min(frame[0], x + img.width), min(frame[1], y + img.height))
    out = Image.new("RGB", img.size, (0, 0, 0))
    if bleed and inside[0] < inside[2] and inside[1] < inside[3]:
        ramp = _stretch_edges(_grade_ramp(tuple(frame)).crop(inside), img.size, (inside[0] - x, inside[1] - y))
        return _graded(img, ramp, grade)
    if inside[0] < inside[2] and inside[1] < inside[3]:
        part = img.crop((inside[0] - x, inside[1] - y, inside[2] - x, inside[3] - y))
        out.paste(_graded(part, _grade_ramp(tuple(frame)).crop(inside), grade), (inside[0] - x, inside[1] - y))
    return out


def _graded(img, ramp, grade):
    size = img.size
    img = ImageChops.multiply(img, Image.new("RGB", size, tuple(grade["multiply"])))
    warm = ImageChops.screen(img, Image.new("RGB", size, tuple(grade["sun"])))
    cool = ImageChops.multiply(img, Image.new("RGB", size, tuple(grade["shade"])))
    img = Image.composite(warm, img, ramp.point(lambda v: max(0, 128 - v) * 2))
    img = Image.composite(cool, img, ramp.point(lambda v: max(0, v - 128) * 2))
    if "color" in grade:  # optional: richer colour, then more contrast around a fixed grey, the same for ground and pieces
        img = ImageEnhance.Color(img).enhance(grade["color"])
    if "contrast" in grade:
        by, grey = grade["contrast"]
        img = img.point([max(0, min(255, round(grey + (v - grey) * by))) for v in range(256)] * 3)
    return img


def screen_layer(size, spec):
    """The light drawn over everything with a screen blend: pools of light and mist, then the sun shafts."""
    black = Image.new("RGB", size, (0, 0, 0))
    out = black
    for group in spec["glows"]:
        for cx, cy, rx, ry, strength in group["spots"]:
            out = glow(out, cx, cy, rx, ry, group["rgb"], strength, group["blur"])
    beams = spec["shafts"]
    shafts = Image.new("L", size, 0)
    pen = ImageDraw.Draw(shafts)
    for x0, wide, reach, s in beams["beams"]:  # top x, width, length, strength
        pen.polygon([(x0, -80), (x0 + wide, -80), (x0 + wide + reach * 0.62, reach), (x0 - wide * 0.4 + reach * 0.62, reach)], fill=s)
    fade = Image.linear_gradient("L").resize(size).point(lambda v: 255 - v * 3 // 4)
    shafts = ImageChops.multiply(shafts.filter(ImageFilter.GaussianBlur(beams["blur"])), fade)
    return ImageChops.screen(out, Image.composite(Image.new("RGB", size, tuple(beams["rgb"])), black, shafts))


def vignette(size, spec):
    """Darker edges pull the eye to the way."""
    w, h = size
    vig = Image.new("L", size, spec["strength"])
    ImageDraw.Draw(vig).ellipse([-w * 0.08, -h * 0.12, w * 1.08, h * 1.12], fill=0)
    return rgba_from_mask(vig.filter(ImageFilter.GaussianBlur(spec["blur"])), spec["rgb"])
