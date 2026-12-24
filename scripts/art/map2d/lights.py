"""The light of a map (lights.json): the region's sun, shade and shadow colour, the depth of the scene, and what lamps,
crystals, fire and lava throw on the ground and the pieces near them. Everything is derived from the scene profile and
the table at export time and nothing is written back, so a second run gives the same pack. Pillow only.
"""

import copy
import fnmatch
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageStat

HERE = Path(__file__).resolve().parent
T = 80  # source px of one tile


def table():
    return json.loads((HERE / "lights.json").read_text(encoding="utf-8"))


def _merge(base, over):
    out = copy.deepcopy(base)
    for key, value in over.items():
        out[key] = _merge(out[key], value) if isinstance(value, dict) and isinstance(out.get(key), dict) else copy.deepcopy(value)
    return out


def config(map_id):
    """The map's light: defaults, then its zone, then its own overrides."""
    data = table()
    own = data["maps"].get(map_id, {})
    zone = own.get("use") or (map_id.split("_")[1] if map_id else "")
    return _merge(_merge(data["default"], data["zones"].get(zone, {})), own)


def apply(scene):
    """Lays the region's colours over the scene profile and asset profile held in memory."""
    block = scene.data.get("objects")
    scene.map_id = block["map"] if block else ""
    cfg = scene.cfg = config(scene.map_id)
    scene.tint = tuple(cfg["shadow"]["tint"])
    spec = scene.data["light"]
    if not cfg.get("keep_shading"):
        shading = scene.assets["shading"]
        shading["shade_rgb"], shading["sun_rgb"] = cfg["shade_rgb"], cfg["sun_rgb"]
        if spec.get("creature"):
            spec["creature"]["rim_rgb"] = [min(255, round(v * 1.6)) for v in cfg["sun_rgb"]]
            spec["creature"]["dark_rgb"] = [round(v * 0.5) for v in cfg["shade_rgb"]]
    if cfg.get("keep_grade"):
        return
    grade, look = spec["grade"], cfg["grade"]
    grade["sun"], grade["shade"] = look["sun"], look["shade"]
    grade["multiply"] = [a * b // 255 for a, b in zip(grade["multiply"], look["multiply"])]
    if "contrast" in grade:
        grade["contrast"] = [grade["contrast"][0] * look["contrast"], grade["contrast"][1]]
    if spec.get("ground_light"):
        spec["ground_light"]["canopy"]["rgb"] = [(v + 255 * 2) // 3 for v in scene.tint]


def sunlit(img, warm, amount=1.0):
    """`img` as the sun shows it: every channel lifted along a curve that never clips, warm ones more."""
    curves = []
    for w in warm:
        power = 1 + (w - 1) * amount
        curves += [round(255 * (1 - (1 - v / 255) ** power)) for v in range(256)]
    return img.point(curves)


# --- sources of local light ---

def rule_of(name):
    rule = next((r for r in table()["sources"] if fnmatch.fnmatch(name, r["match"])), None)
    if rule and rule["kind"] in ("crystal", "portal"):  # a pale light only greys the ground: it shines in its pure hue
        low, high = min(rule["rgb"]) * 0.8, max(rule["rgb"])
        rule = {**rule, "rgb": [round((v - low) * high / (high - low)) for v in rule["rgb"]]}
    return rule


def source(rule, left, top, width, height, mirrored=False):
    """The light point of a picture whose visible part is the box given (source px)."""
    fx, fy = rule["at"]
    return {"x": left + width * (1 - fx if mirrored else fx), "y": top + height * fy, "ground": top + height,
            "r": rule["r"] * T, "rgb": rule["rgb"], "kind": rule["kind"]}


def piece_sources(scene, entries):
    out = []
    for e in entries:
        rule = rule_of(e["file"])
        if not rule or e.get("an_khi") or e.get("chi_hien_khi"):
            continue
        img = scene.sprite(e)
        box = img.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
        out.append(source(rule, e["chan"][0] - e["neo_px"][0] + box[0], e["chan"][1] - e["neo_px"][1] + box[1],
                          box[2] - box[0], box[3] - box[1], e.get("lat")))
    return out


def lava_mask(scene, terrain):
    """Quarter-size L mask of the lava the painting shows on blocked ground, or None."""
    spec = table()["lava"]
    if not scene.map_id.startswith(tuple(spec["maps"])):
        return None
    size = (scene.size[0] // 8, scene.size[1] // 8)
    hot = _hot(scene, size)
    shut = Image.new("L", (len(terrain[0]), len(terrain)), 0)
    shut.putdata([255 if c in "#~F" else 0 for line in terrain for c in line])
    hot = ImageChops.multiply(hot, shut.resize(size, Image.Resampling.NEAREST)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    return hot if hot.getbbox() else None


def _hot(scene, size):
    """Where the painting has the colour of lava: its bright veins, and its deep red body between them."""
    red, green, blue = scene.ground.resize(size, Image.Resampling.BOX).split()

    def over(other, times):
        return ImageChops.subtract(red, other.point(lambda v: min(255, int(v * times)))).point(lambda v: 255 if v > 0 else 0)

    vein = ImageChops.multiply(red.point(lambda v: 255 if v > 165 else 0), over(blue, 2.3))
    vein = ImageChops.multiply(vein, ImageChops.subtract(green, blue).point(lambda v: 255 if v > 12 else 0))
    body = ImageChops.multiply(red.point(lambda v: 255 if v > 112 else 0), ImageChops.multiply(over(green, 1.9), over(blue, 2.1)))
    return ImageChops.lighter(vein, body)


def lava_sources(mask):
    spec = table()["lava"]
    cell = 4  # tiles
    cols, rows = mask.width // (cell * 10), mask.height // (cell * 10)
    found = []
    for y in range(rows):
        for x in range(cols):
            part = mask.crop((x * cell * 10, y * cell * 10, (x + 1) * cell * 10, (y + 1) * cell * 10))
            count = part.histogram()[255]
            if count < 90:
                continue
            data = part.load()
            spots = [(i, j) for i in range(part.width) for j in range(part.height) if data[i, j]]
            cx = sum(i for i, _ in spots) / len(spots) + x * cell * 10
            cy = sum(j for _, j in spots) / len(spots) + y * cell * 10
            found.append((count, {"x": cx * 8, "y": cy * 8, "ground": cy * 8, "r": spec["tile_r"] * T, "rgb": spec["rgb"], "kind": "lava"}))
    return [s for _, s in sorted(found, key=lambda f: -f[0])[: spec["most"]]]


def lamplit(img, light, gain=1.0):
    """`img` lit by a coloured light map. The spot takes the light's own hue over its own brightness (a green crystal on
    lilac ground glows green, not white), is lifted by multiplying, so the grain stays, and glows a little where dark."""
    level = ImageChops.lighter(ImageChops.lighter(*light.split()[:2]), light.split()[2])
    part = level.point(lambda v: min(150, round(v * 0.72 * gain)))
    hue = ImageChops.multiply(img.convert("L").point(lambda v: min(255, round(v * 1.12 + 10))).convert("RGB"), light)
    # light = hue x level: divided out again by weighing with the inverse of the level it will be blended by
    hue = ImageChops.add(hue, ImageChops.multiply(img, ImageChops.invert(level).convert("RGB")))
    out = Image.composite(hue, img, part)
    out = ImageChops.add(out, ImageChops.multiply(out, light).point(lambda v: min(255, round(v * 0.62 * gain))))
    return ImageChops.screen(out, light.point(lambda v: round(v * 0.13 * gain)))


def pool_light(size, x, y, r, rgb, level):
    """The light map of one lamp: a wide soft oval with a brighter middle."""
    pool = Image.new("L", size, 0)
    pen = ImageDraw.Draw(pool)
    for k, share in ((1.0, 0.42), (0.72, 0.7), (0.42, 1.0)):
        pen.ellipse([x - r * k, y - r * k * 0.6, x + r * k, y + r * k * 0.6], fill=min(255, round(level * share)))
    pool = pool.filter(ImageFilter.GaussianBlur(r * 0.2))
    return Image.composite(Image.new("RGB", size, tuple(rgb)), Image.new("RGB", size, 0), pool)


POOL = {"lamp": 205, "fire": 215, "crystal": 165, "portal": 150}


def on_ground(scene, base, sources, lava):
    """The coloured pools on the ground: one oval at the foot of each source, and a rim of glow along all lava."""
    strength = scene.cfg["glow"]
    small = (base.width // 4, base.height // 4)
    light = Image.new("RGB", small, (0, 0, 0))
    for s in sources:
        if s["kind"] != "lava":
            light = ImageChops.screen(light, pool_light(small, s["x"] / 4, s["ground"] / 4, s["r"] / 4, s["rgb"], POOL[s["kind"]] * strength))
    if lava is not None:
        spec = table()["lava"]
        # the glow stays off the whole painted pool (its darker crust too): by colour, not by tiles, or it steps
        pool = _hot(scene, lava.size).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(7))
        pool = pool.resize(small, Image.Resampling.BILINEAR).filter(ImageFilter.GaussianBlur(4))
        spill = ImageChops.multiply(lava_field(lava).resize(small, Image.Resampling.BILINEAR), ImageChops.invert(pool))
        spill = spill.point(lambda v: round(v * min(255, spec["strength"] * strength) / 255))
        light = ImageChops.screen(light, Image.composite(Image.new("RGB", small, tuple(spec["rgb"])), Image.new("RGB", small, 0), spill))
    return lamplit(base, light.resize(base.size, Image.Resampling.BILINEAR))


def lava_field(mask):
    """How much lava light reaches each spot (samples of lava_mask): strong at the shore, gone after two or three tiles."""
    spread = table()["lava"]["spread"] / 8
    near = mask.filter(ImageFilter.GaussianBlur(spread * 0.45)).point(lambda v: min(255, v * 2))
    return ImageChops.lighter(near, mask.filter(ImageFilter.GaussianBlur(spread * 1.3)).point(lambda v: min(170, v * 2)))


def beside_lava(e, field):
    """The lava light over a placed piece (its size, L), or None when it stands too far off."""
    if field is None:
        return None
    x, y = e["chan"][0] - e["neo_px"][0], e["chan"][1] - e["neo_px"][1]
    w, h = e["co_px"]
    part = field.crop((x // 8, y // 8, (x + w) // 8 + 1, (y + h) // 8 + 1))
    if part.getextrema()[1] < 70:
        return None
    return part.resize((w, h), Image.Resampling.BILINEAR)


def lava_lit(scene, img, part):
    """Lava light on a piece: a firm orange rim on the outline toward the lava, a softer flush over the rest."""
    if part is None:
        return img
    alpha = img.getchannel("A")
    solid = alpha.point(lambda v: 255 if v > 110 else 0)
    inner = solid.filter(ImageFilter.GaussianBlur(7)).point(lambda v: max(0, min(255, (v - 128) * 2)))
    rim = ImageChops.multiply(ImageChops.invert(inner), solid).filter(ImageFilter.GaussianBlur(1.5))
    # toward the lava: what the field gives falls off across the piece, so the far side of the outline stays dark
    near = part.point(lambda v: max(0, min(255, round((v - 48) * 1.5))))
    level = ImageChops.multiply(near, ImageChops.lighter(rim, Image.new("L", img.size, 60)))
    level = level.point(lambda v: min(225, round(v * 1.05 * scene.cfg["glow"])))
    rgb = img.convert("RGB")
    flush = ImageChops.screen(ImageChops.multiply(rgb, Image.new("RGB", img.size, (255, 170, 120))), Image.new("RGB", img.size, (236, 84, 10)))
    out = Image.composite(flush, rgb, level).convert("RGBA")
    out.putalpha(alpha)
    return out


def reach(sources, x, y):
    """(rgb, level 1-3) of the strongest source near a foot, or None."""
    best = None
    for s in sources:
        if abs(x - s["x"]) < s["r"] * 0.45 and abs(y - s["ground"]) < 24:
            continue  # the source itself: screening its own colour over it washes its drawing out
        far = ((x - s["x"]) ** 2 + ((y - s["ground"]) * 1.4) ** 2) ** 0.5 / (s["r"] * 1.1)
        if far < 1 and (best is None or far < best[0]):
            best = far, tuple(s["rgb"])
    return best and (best[1], min(3, int((1 - best[0]) * 3) + 1))


def lit(scene, img, near):
    """The source's colour screened onto a piece, strongest at its foot."""
    if not near:
        return img
    rgb, level = near
    alpha = img.getchannel("A")
    ramp = Image.linear_gradient("L").resize(img.size).point(lambda v: 70 + v * 185 // 255)
    mask = ramp.point(lambda v: min(255, round(v * level / 3 * 0.5 * scene.cfg["glow"])))
    warm = Image.composite(Image.new("RGB", img.size, rgb), Image.new("RGB", img.size, 0), mask)
    out = lamplit(img.convert("RGB"), warm).convert("RGBA")
    out.putalpha(alpha)
    return out


def glows(sources):
    """The pack's "glows" (game px)."""
    return [{"x": round(s["x"] / 2), "y": round(s["y"] / 2), "r": round(s["r"] / 2), "rgb": list(s["rgb"]), "kind": s["kind"]} for s in sources]


# --- depth ---

ROWS = ((0.0, 1.0), (0.4, 0.0), (1.0, 0.0))  # (far, near) of the three rows, front to back
BUILT = ("lan_can", "__cau_", "__coc_", "rao_", "hang_rao")  # rails and posts frame a crossing: always in front


def rows(scene, entries):
    """{id(entry): 0 front row, 1 behind it, 2 back row}. A row is told by what stands in front: how much of the piece's lower part
    nearer pieces cover, and a little by how far up the map it stands. A trunk and its crown share one row."""
    def box(p):
        x, y = p["chan"][0] - p["neo_px"][0], p["chan"][1] - p["neo_px"][1]
        w, h = p["co_px"]
        return x + w * 0.12, y + h * 0.1, x + w * 0.88, y + h * 0.95

    standing = [p for p in entries if p["lop"] in (2, 3) and not p.get("an_khi") and not p.get("chi_hien_khi")]
    groups = {}
    for p in standing:
        groups.setdefault(p.get("nhom") or id(p), []).append(p)
    whole = []
    for members in groups.values():
        boxes = [box(p) for p in members]
        foot = max(p["chan"][1] for p in members if p["lop"] == 2) if any(p["lop"] == 2 for p in members) else max(p["chan"][1] for p in members)
        whole.append((min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes), foot, members))
    out = {}
    for x0, y0, x1, y1, foot, members in whole:
        mid = (y0 + y1) / 2  # the lower half is what a nearer row hides
        spots = [(x0 + (x1 - x0) * (i + 0.5) / 6, mid + (y1 - mid) * (j + 0.5) / 4) for i in range(6) for j in range(4)]
        near = [b for b in whole if b[4] > foot + 14 and b[0] < x1 and b[2] > x0 and b[1] < y1 and b[3] > mid]
        hidden = sum(any(b[0] < x < b[2] and b[1] < y < b[3] for b in near) for x, y in spots) / len(spots)
        score = hidden + 0.22 * (0.5 - foot / scene.size[1])
        row = 0 if score < 0.2 else 1 if score < 0.6 else 2
        for p in members:
            out[id(p)] = 0 if any(w in p["file"] for w in BUILT) else row
    return out


def opened(img, toe=80, power=0.7):
    """The darkest tones lifted along a curve that keeps their order, so the shaded side of a dark piece still shows its grain."""
    curve = [min(255, max(v, round(toe * (v / toe) ** power))) if v < toe else v for v in range(256)]
    out = img.convert("RGB").point(curve * 3).convert("RGBA")
    out.putalpha(img.getchannel("A"))
    return out


def depth(scene, img, row):
    """Back rows paler and calmer, the front row firm: contrast is turned around the piece's own mean, so a dark piece
    gets no greyer than its row asks for."""
    img = opened(img)
    spec = scene.cfg["depth"]
    far, near = ROWS[row][0] * spec["far"], ROWS[row][1] * spec["near"]
    if not far and not near:
        return img
    alpha = img.getchannel("A")
    rgb = img.convert("RGB")
    solid = alpha.point(lambda v: 255 if v > 110 else 0)
    if not solid.getbbox():
        return img
    mean = ImageStat.Stat(rgb.convert("L"), solid).mean[0]
    by = 1 - 0.17 * far + 0.09 * near
    pivot = mean * (1 if far else 1.06)
    rgb = rgb.point([max(0, min(255, round(pivot + (v - pivot) * by))) for v in range(256)] * 3)
    rgb = ImageEnhance.Color(rgb).enhance(1 - 0.07 * far)
    if far:  # the haze keeps half of the piece's own colour, or a wood turns into grey ghosts
        own = ImageStat.Stat(rgb, solid).mean
        haze = tuple(round((a * 1.25 + b) / 2) for a, b in zip(own, spec["haze"]))
        rgb = Image.blend(rgb, Image.new("RGB", rgb.size, haze), spec["mist"] * far)
    out = rgb.convert("RGBA")
    out.putalpha(alpha)
    return out


# --- a piece standing behind a bigger one ---

def fronts(entries, e):
    """The placed things (not the scattered growth) that stand in front of `e`, are much bigger and overlap it."""
    def box(p):
        x, y = p["chan"][0] - p["neo_px"][0], p["chan"][1] - p["neo_px"][1]
        return x, y, x + p["co_px"][0], y + p["co_px"][1]

    a = box(e)
    size = e["co_px"][0] * e["co_px"][1]
    out = []
    for f in entries:
        if f is e or f.get("them") or f.get("an_khi") or f.get("chi_hien_khi") or f["lop"] not in (2, 3):
            continue
        if f["chan"][1] < e["chan"][1] + 24 or f["co_px"][0] * f["co_px"][1] < size * 2.2 or f.get("nhom") == e.get("nhom"):
            continue
        b = box(f)
        if min(a[2], b[2]) - max(a[0], b[0]) > 20 and min(a[3], b[3]) - max(a[1], b[1]) > 20:
            out.append(f)
    return out


def occlude(scene, img, e, front):
    """Darkens `e` a little around the outline of the bigger things in front of it."""
    if not front:
        return img
    mask = Image.new("L", img.size, 0)
    for f in front:
        spot = (f["chan"][0] - f["neo_px"][0] - (e["chan"][0] - e["neo_px"][0]), f["chan"][1] - f["neo_px"][1] - (e["chan"][1] - e["neo_px"][1]))
        layer = Image.new("L", img.size, 0)
        layer.paste(scene.sprite(f).getchannel("A"), spot)
        mask = ImageChops.lighter(mask, layer)
    mask = mask.filter(ImageFilter.GaussianBlur(14)).point(lambda v: min(150, v * 150 // 190))
    rgb = img.convert("RGB")
    dark = ImageChops.multiply(rgb, Image.new("RGB", img.size, tuple((v + 255) // 2 for v in scene.tint)))
    out = Image.composite(dark, rgb, mask).convert("RGBA")
    out.putalpha(img.getchannel("A"))
    return out
