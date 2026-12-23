"""Light and shade ON the pieces themselves, by the same rule as the ground shadows: sun from the top left.
Which recipe an asset gets, and the strengths of each recipe, come from the asset profile. Call it on the picture as
placed (after mirroring), or the sun flips with it. Pillow only.
"""

from functools import lru_cache

from PIL import Image, ImageChops, ImageDraw, ImageFilter

import shadows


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
    return out
