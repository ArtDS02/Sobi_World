"""Light and shade of the painted ground itself: every bank, cliff and edge of the way throws a shadow down-right onto
what lies lower and catches the sun along its rim. Three heights: water, cloud and lava lie lowest, then the way, then
the blocked ground (rock, forest floor). Where the heights meet is read from the painting, not from the tiles, so the
shadows follow the painted edge. Strengths: "relief" of lights.json. Pillow only.
"""

from PIL import Image, ImageChops, ImageFilter, ImageStat

import light
import lights

STEP = 8  # source px of one sample


def _tiles(terrain, letters, size):
    mask = Image.new("L", (len(terrain[0]), len(terrain)), 0)
    mask.putdata([255 if c in letters else 0 for line in terrain for c in line])
    return mask.resize(size, Image.Resampling.BILINEAR)


def _steep(mask, middle=128, gain=4):
    return mask.point(lambda v: max(0, min(255, round((v - middle) * gain + 128))))


def blocked_ground(scene, terrain, size):
    """L mask of the ground that rises beside the way: told by colour (how near a spot is to the blocked ground's mean
    rather than to the way's), with the tiles as a prior so a dark stain on the road stays road."""
    small = scene.ground.resize(size, Image.Resampling.BOX).filter(ImageFilter.GaussianBlur(1.6))
    grid = Image.new("L", (len(terrain[0]), len(terrain)), 0)
    grid.putdata([255 if c in "#F" else 0 for line in terrain for c in line])
    shut = grid.resize(size, Image.Resampling.NEAREST)
    core = shut.filter(ImageFilter.MinFilter(9))
    open_ = ImageChops.invert(shut).filter(ImageFilter.MinFilter(9))
    wet = lowest(scene, terrain, size).point(lambda v: 0 if v > 60 else 255)
    core, open_ = ImageChops.multiply(core, wet), ImageChops.multiply(open_, wet)
    if not core.getbbox() or not open_.getbbox():
        return Image.new("L", size, 0)
    high, way = ImageStat.Stat(small, core).mean, ImageStat.Stat(small, open_).mean
    axis = [h - w for h, w in zip(high, way)]
    length = sum(v * v for v in axis)
    prior = _tiles(terrain, "#F", size)
    if length < 200:  # the painting shows both alike
        return _steep(prior.filter(ImageFilter.GaussianBlur(4)))
    k = [255 * v / length for v in axis]
    told = small.convert("L", (*k, -sum(a * w for a, w in zip(k, way))))
    mixed = Image.blend(told, prior.filter(ImageFilter.GaussianBlur(7)), 0.45)
    return ImageChops.multiply(_steep(mixed.filter(ImageFilter.GaussianBlur(1.5))), wet)


def clouds(scene, terrain, size):
    """L mask of the sky round the storm islands, told from the painting: the tiles are cut in steps, and blocked tiles
    lie on cloud and island alike. A warm glow between clouds is no land: land hangs together with the way."""
    cols, rows = len(terrain[0]) * 4, len(terrain) * 4
    small = scene.ground.resize((cols, rows), Image.Resampling.BOX).filter(ImageFilter.GaussianBlur(0.8)).load()
    land = {(x, y) for y in range(rows) for x in range(cols) if terrain[y // 4][x // 4] not in "#F~w="}
    edge = list(land)
    while edge:
        x, y = edge.pop()
        for p in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if p not in land and 0 <= p[0] < cols and 0 <= p[1] < rows and small[p][2] < small[p][0] + 6:
                land.add(p)
                edge.append(p)
    # the bluish shade on a hill is no hole: open sky reaches a cloud tile or the edge of the frame
    sky = {(x, y) for y in range(rows) for x in range(cols)
           if (x, y) not in land and (terrain[y // 4][x // 4] == "~" or x in (0, cols - 1) or y in (0, rows - 1))}
    edge = list(sky)
    while edge:
        x, y = edge.pop()
        for p in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if p not in sky and p not in land and 0 <= p[0] < cols and 0 <= p[1] < rows:
                sky.add(p)
                edge.append(p)
    mask = Image.new("L", (cols, rows), 0)
    for p in sky:
        mask.putpixel(p, 255)
    mask = mask.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    return _steep(mask.resize(size, Image.Resampling.BICUBIC).filter(ImageFilter.GaussianBlur(1.5)))


def lowest(scene, terrain, size):
    """L mask of water, cloud and lava."""
    wet = light.water_mask(scene.ground.resize((size[0] * 2, size[1] * 2), Image.Resampling.BOX), scene.data["light"]["water_blue_over_red"])
    near = _tiles(terrain, "~", size).filter(ImageFilter.GaussianBlur(6)).point(lambda v: min(255, v * 4))
    out = ImageChops.multiply(wet.resize(size, Image.Resampling.BOX), near)
    if scene.map_id.startswith("map_storm"):
        out = ImageChops.lighter(out, clouds(scene, terrain, size))
    if scene.map_id.startswith("map_mountain"):
        out = ImageChops.lighter(out, lights._hot(scene, size).filter(ImageFilter.MaxFilter(3)))
    return out


def _moved(mask, dx, dy):
    """`mask` moved by (dx, dy); the border rows are repeated, so the frame's edge is no edge of the ground."""
    pad = max(abs(dx), abs(dy))
    wide = light._stretch_edges(mask, (mask.width + 2 * pad, mask.height + 2 * pad), (pad, pad))
    return wide.crop((pad - dx, pad - dy, pad - dx + mask.width, pad - dy + mask.height))


def _edges(high, reach):
    """(shadow thrown beside `high`, its lit rim, its own dark foot), in samples."""
    free = ImageChops.invert(high)
    cast = Image.new("L", high.size, 0)
    for n in range(1, reach + 1):
        level = 1 - 0.62 * (n - 1) / reach
        cast = ImageChops.lighter(cast, _moved(high, round(n * 0.55), n).point(lambda v, k=level: round(v * k)))
    cast = ImageChops.multiply(cast.filter(ImageFilter.GaussianBlur(1.1)), free)
    rim = ImageChops.multiply(ImageChops.subtract(high, _moved(high, 1, 2)), high).filter(ImageFilter.GaussianBlur(0.9))
    foot = ImageChops.multiply(ImageChops.subtract(high, _moved(high, -2, -3)), high).filter(ImageFilter.GaussianBlur(1.3))
    return cast, rim, foot


def apply(scene, base, terrain, still):
    """`base` (graded, full size) with the ground's own relief; `still` = where decks lie over the ground (L)."""
    spec = scene.cfg["relief"]
    if not spec["shade"] and not spec["lit"]:
        return base
    size = (scene.size[0] // STEP, scene.size[1] // STEP)
    low = lowest(scene, terrain, size)
    high = blocked_ground(scene, terrain, size)
    dark, bright = Image.new("L", size, 0), Image.new("L", size, 0)
    parts = [(high, spec["reach"], spec["rise"]), (ImageChops.invert(low), spec["reach"] - 1, spec["bank"])]
    for mask, reach, share in parts:
        cast, rim, foot = _edges(mask, max(2, reach))
        dark = ImageChops.screen(dark, cast.point(lambda v, s=share: round(v * s)))
        dark = ImageChops.screen(dark, foot.point(lambda v, s=share: round(v * s * 0.5)))
        bright = ImageChops.screen(bright, rim.point(lambda v, s=share: round(v * s)))
    if scene.map_id.startswith("map_mountain"):  # lava shines: nothing darkens it
        dark = ImageChops.multiply(dark, ImageChops.invert(lights._hot(scene, size)))
    if spec["open"]:  # blocked ground lifted and warmed: seen as another ground, not as a dark hole
        clear = ImageChops.multiply(high.filter(ImageFilter.GaussianBlur(1.5)), ImageChops.invert(still.resize(size, Image.Resampling.BOX)))
        small = base.resize(size, Image.Resampling.BOX).filter(ImageFilter.GaussianBlur(2))
        r, _, b = small.split()
        clear = ImageChops.multiply(clear, small.convert("L").point(lambda v: max(0, min(255, (150 - v) * 5))))  # pale sand is open enough
        clear = ImageChops.multiply(clear, ImageChops.subtract(b, r).point(lambda v: max(0, 255 - v * 16)).filter(ImageFilter.GaussianBlur(1)))  # no water
        clear = clear.resize(base.size, Image.Resampling.BICUBIC)
        base = Image.composite(lights.sunlit(base, spec["open"]), base, clear)
    bare = ImageChops.invert(still.resize(size, Image.Resampling.BOX)).filter(ImageFilter.MinFilter(3))
    dark, bright = ImageChops.multiply(dark, bare), ImageChops.multiply(bright, bare)
    soft = Image.Resampling.BICUBIC
    dark = dark.resize(base.size, soft).point(lambda v: round(v * spec["shade"]))
    bright = bright.resize(base.size, soft).point(lambda v: round(v * spec["lit"]))
    base = light.shadowed(base, dark, scene.tint)
    return Image.composite(lights.sunlit(base, scene.cfg["warm"], 0.5), base, bright)
