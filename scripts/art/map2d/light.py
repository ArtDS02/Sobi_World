"""Colour grade, sun and air of a scene, driven by the "light" block of its scene profile (sun from the top left).
Pillow only.
"""

import random

from PIL import Image, ImageChops, ImageDraw, ImageFilter

from shadows import ellipse_mask


def darken(img, mask, rgb):
    return Image.composite(Image.new("RGB", img.size, tuple(rgb)), img, mask)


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


def lift(img, grade):
    """One grade over everything: warm sun from the top left fading into a cool shade toward the bottom right."""
    size = img.size
    img = ImageChops.multiply(img, Image.new("RGB", size, tuple(grade["multiply"])))
    # the inner square is cut after rotating, so the rotation's empty corners never show
    ramp = Image.linear_gradient("L").resize((512, 512)).rotate(45, Image.BILINEAR).crop((106, 106, 406, 406)).resize(size)
    warm = ImageChops.screen(img, Image.new("RGB", size, tuple(grade["sun"])))
    cool = ImageChops.multiply(img, Image.new("RGB", size, tuple(grade["shade"])))
    img = Image.composite(warm, img, ramp.point(lambda v: max(0, 128 - v) * 2))
    return Image.composite(cool, img, ramp.point(lambda v: max(0, v - 128) * 2))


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
