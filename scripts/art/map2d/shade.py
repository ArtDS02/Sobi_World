"""Light and shade ON the pieces themselves, by the same rule as the ground shadows: sun from the top left.
Which recipe an asset gets, and the strengths of each recipe, come from the asset profile. Call it on the picture as
placed (after mirroring), or the sun flips with it. Pillow only.
"""

from functools import lru_cache

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageStat

import lights
import shadows

KEPT = 0.46  # least share of its own brightness any spot of a piece keeps
MODEL = {"beast": 0.0, "friend": 0.5, "marker": 0.8}  # share of the region's modelling; every other recipe takes it whole


@lru_cache(maxsize=None)
def _row(width):
    """One row of the ramp, `width` px long."""
    row = Image.new("L", (width, 1))
    row.putdata([int(255 * min(1.0, max(0.0, (x / max(1, width) - 0.34) / 0.56))) for x in range(width)])
    return row


def side_ramp(alpha):
    """Per row: 0 on the sunny (left) part of that row's own width, 255 at its far (right) edge. Rounds every trunk."""
    w, h = alpha.size
    solid = alpha.point(lambda v: 255 if v > 110 else 0)
    ramp = Image.new("L", (w, h), 0)
    for y in range(h):
        box = solid.crop((0, y, w, y + 1)).getbbox()
        if box:
            ramp.paste(_row(box[2] - box[0]), (box[0], y))
    return ramp.filter(ImageFilter.GaussianBlur(7))


def edge(alpha, dx, dy, blur):
    """Pixels of the shape whose neighbour at (dx, dy) is empty: the rim facing that way."""
    shifted = Image.new("L", alpha.size, 0)
    shifted.paste(alpha, (-dx, -dy))
    return ImageChops.multiply(ImageChops.subtract(alpha, shifted).filter(ImageFilter.GaussianBlur(blur)).point(lambda v: min(255, v * 2)), alpha)


def scaled(mask, strength):
    return mask.point(lambda v: v * strength // 255)


def under_crown(scene, e, size, crowns):
    """Where the tree's own leaves keep the sun off the trunk: the crown's outline, dropped down and softened."""
    out = Image.new("L", size, 0)
    for c in crowns:
        spot = (c["chan"][0] - c["neo_px"][0] - (e["chan"][0] - e["neo_px"][0]) + 18,
                c["chan"][1] - c["neo_px"][1] - (e["chan"][1] - e["neo_px"][1]) + 62)
        layer = Image.new("L", size, 0)
        layer.paste(scene.sprite(c).getchannel("A"), spot)
        out = ImageChops.lighter(out, layer)
    return out.filter(ImageFilter.GaussianBlur(20))


def shade(scene, img, e, entries):
    """`img` is the placed picture of piece `e`; `entries` are the pieces standing around it (for tree crowns). An asset
    with "parts" in the asset profile (several bodies in one picture) has each body lit on its own; the boxes
    are read on the unmirrored picture, so such a piece is not mirrored."""
    if not scene.rule(e["file"]).get("parts"):
        return _shade_one(scene, img, e, entries)
    out = img.copy()
    alpha = img.getchannel("A")
    for body in shadows.bodies(alpha, scene.rule(e["file"])["parts"]):
        alone = img.copy()
        alone.putalpha(body)
        box = body.getbbox()
        lit = _shade_one(scene, alone.crop(box), e, entries)
        out.paste(lit, box[:2], lit.getchannel("A").point(lambda v: 255 if v > 0 else 0))
    out.putalpha(alpha)
    return out


def facing(alpha):
    """L map of how each spot faces the sun: 255 full toward the top left, 128 neither, 0 away. The body is taken as
    round (its own blurred outline is its height), over the slope of the whole picture from corner to corner."""
    w, h = alpha.size
    k = 4 if min(w, h) > 90 else 2
    size = (max(4, w // k), max(4, h // k))
    small = alpha.resize(size, Image.Resampling.BOX)
    pad = max(6, round(min(size) * 0.3))
    wide = Image.new("L", (size[0] + 2 * pad, size[1] + 2 * pad), 0)
    wide.paste(small, (pad, pad))
    out = None
    for share, scale in ((0.13, 1.1), (0.05, 1.5)):
        r = max(1.5, min(size) * share)
        high = wide.filter(ImageFilter.GaussianBlur(r))
        d = max(1, round(r * 0.8))
        slope = ImageChops.subtract(ImageChops.offset(high, -d, -d), ImageChops.offset(high, d, d), scale, 128)
        out = slope if out is None else Image.blend(out, slope, 0.42)
    out = out.crop((pad, pad, pad + size[0], pad + size[1])).resize((w, h), Image.Resampling.BICUBIC)
    box = alpha.point(lambda v: 255 if v > 110 else 0).getbbox() or (0, 0, w, h)
    across = Image.linear_gradient("L").rotate(90).resize((box[2] - box[0], box[3] - box[1]))  # black on the left
    down = Image.linear_gradient("L").resize(across.size)
    ramp = Image.new("L", (w, h), 128)
    ramp.paste(ImageChops.invert(Image.blend(across, down, 0.42)), box[:2])
    return Image.blend(out, ramp, 0.46)


def halves(img):
    """Mean brightness of the half toward the sun and of the half away from it, seen part only."""
    size = (max(2, img.width // 4), max(2, img.height // 4))
    small = img.resize(size, Image.Resampling.BOX)
    solid = small.getchannel("A").point(lambda v: 255 if v > 150 else 0)
    box = solid.getbbox()
    if not box:
        return 1, 1
    grey, solid = small.convert("RGB").convert("L").crop(box), solid.crop(box)
    w, h = grey.size
    half = Image.new("L", (w, h), 0)
    ImageDraw.Draw(half).polygon([(0, 0), (w, 0), (0, h)], fill=255)
    toward, away = ImageChops.multiply(solid, half), ImageChops.multiply(solid, ImageChops.invert(half))
    if not toward.getbbox() or not away.getbbox():
        return 1, 1
    return ImageStat.Stat(grey, toward).mean[0], ImageStat.Stat(grey, away).mean[0]


def contrast_of(img):
    """How much brighter the sunny half is, as a share of the piece's mean."""
    a, b = halves(img)
    return (a - b) / max(1, (a + b) / 2)


def modelled(img, cfg, share=1.0):
    """The piece as a body in the region's light. The strength follows what the painting already shows: it grows until
    the two halves differ by the region's "halves", so a piece painted flat, or lit from the wrong side, turns too."""
    alpha = img.getchannel("A")
    if not alpha.point(lambda v: 255 if v > 150 else 0).getbbox():
        return img
    face, rgb = facing(alpha), img.convert("RGB")
    away = ImageChops.multiply(rgb, Image.new("RGB", rgb.size, tuple(cfg["shade_rgb"])))
    sunny = lights.sunlit(rgb, cfg["warm"])
    dark = face.point(lambda v: min(255, max(0, 124 - v) * 3))
    lit = face.point(lambda v: min(255, max(0, v - 132) * 3))
    out, k = img, cfg["model"] * share
    for _ in range(5):
        now = Image.composite(away, rgb, dark.point(lambda v, k=k: min(180, round(v * k * cfg["side"]))))
        now = Image.composite(sunny, now, lit.point(lambda v, k=k: min(215, round(v * k * cfg["lit"]))))
        out = ImageEnhance.Color(now).enhance(0.94).convert("RGBA")  # both curves enrich the colour: taken back
        out.putalpha(alpha)
        if contrast_of(out) >= cfg["halves"] * share or k > 2.2:
            break
        k *= 1.35
    return out


def _shade_one(scene, img, e, entries):
    recipe = scene.rule(e["file"]).get("shade")
    if recipe is None:
        return img
    table = scene.assets["shading"]
    k = table["kinds"][recipe]
    # strengths 0-255: side (away from the sun), rim (each limb's own dark / lit edge), foot (near the ground)
    alpha = img.getchannel("A")
    w, h = alpha.size
    bottom = alpha.getbbox()[3]
    dark = scaled(ImageChops.multiply(side_ramp(alpha), alpha), k["side"])
    if k["rim"]:
        dark = ImageChops.screen(dark, scaled(edge(alpha, 7, 9, 3), k["rim"]))
    # ambient shade where the piece meets the ground
    reach = max(30, int(h * k["foot_reach"]))
    foot = Image.new("L", (w, h), 0)
    foot.paste(Image.linear_gradient("L").resize((w, reach)), (0, bottom - reach))
    dark = ImageChops.screen(dark, scaled(ImageChops.multiply(foot, alpha), k["foot"]))
    if k.get("under_crown"):
        crowns = [c for c in entries if c["lop"] == 3 and c.get("nhom") == e.get("nhom") and scene.flag(c["file"], "crown")]
        dark = ImageChops.screen(dark, scaled(ImageChops.multiply(under_crown(scene, e, (w, h), crowns), alpha), k["under_crown"]))
    rgb = img.convert("RGB")
    # multiplied in: the shade colour is a cool violet, never black
    rgb = Image.composite(ImageChops.multiply(rgb, Image.new("RGB", rgb.size, tuple(table["shade_rgb"]))), rgb, dark)
    # warm light (screened in) on what faces the sun, only where nothing shades it
    lit = ImageChops.subtract(ImageChops.screen(edge(alpha, -7, -6, 3), ImageChops.multiply(ImageChops.invert(side_ramp(alpha)), alpha).point(lambda v: v // 3)), dark)
    rgb = Image.composite(ImageChops.screen(rgb, Image.new("RGB", rgb.size, tuple(table["sun_rgb"]))), rgb, scaled(lit, k["sun"]))
    out = rgb.convert("RGBA")
    out.putalpha(alpha)
    share = MODEL.get(recipe, 1.0)
    out = modelled(out, scene.cfg, share) if share else out
    # however many shades add up, the far side keeps this much of its own paint: grain stays readable
    kept = ImageChops.lighter(out.convert("RGB"), img.convert("RGB").point(lambda v: round(v * KEPT)))
    kept.putalpha(alpha)
    return kept
