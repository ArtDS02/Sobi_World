"""Tone harmony for 2D map pieces: every asset is measured against the area's own ground painting and pulled into
the range its kind may have (docs/maps/MAP_2D_LESSONS.md). The rules are ratios to the ground, so they carry over to
brighter or darker areas; an area may override them in styles/<area>.json. Pillow only.

Check a folder:  py scripts/art/map2d/tone.py --style forest --ground <ground.png> --assets <dir> [--only a.png,b.png]
Add --scene <scene.json> to also check the files that scene retouches, as it uses them.
Exit code 1 when a file is unclassified or still out of range after harmonizing.
"""

import argparse
import fnmatch
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageStat

STYLES = Path(__file__).resolve().parent / "styles"


def load_style(name):
    return json.loads((STYLES / f"{name}.json").read_text(encoding="utf-8"))


def kind_of(style, filename):
    """The kind of a piece by the first matching file pattern. Unknown files are an error: classify them first."""
    for pattern, kind in style["files"]:
        if fnmatch.fnmatch(filename, pattern):
            return kind
    raise KeyError(f"{filename}: no kind in the style profile; add a pattern before placing it on a map")


def _quantile(hist, share):
    total, run = sum(hist), 0
    for value, count in enumerate(hist):
        run += count
        if run >= total * share:
            return value
    return 255


def measure(image, mask=None):
    """(median luminance, p90 luminance, median saturation) of the solid pixels."""
    rgba = image.convert("RGBA")
    if mask is None:
        mask = rgba.getchannel("A").point(lambda v: 255 if v > 200 else 0)
    rgb = rgba.convert("RGB")
    lum = rgb.convert("L").histogram(mask)
    sat = rgb.convert("HSV").getchannel("S").histogram(mask)
    return _quantile(lum, 0.5), _quantile(lum, 0.9), _quantile(sat, 0.5)


def _scaled(rgb, gain, tint):
    """Darken (or lift) by `gain`; the more it darkens, the more it leans to the area's shade tint."""
    lean = max(0.0, 1.0 - gain) * 2.0
    factors = [gain * (1.0 - lean * (1.0 - channel / max(tint))) for channel in tint]
    return Image.merge("RGB", [band.point(lambda v, f=f: min(255, int(v * f + 0.5))) for band, f in zip(rgb.split(), factors)])


def plan(style, kind, stats, ground):
    """(brightness gain, saturation factor) that bring a piece with `stats` into its kind's range over `ground`."""
    rule = style["kinds"][kind]
    median, bright, sat = stats
    g_median, g_bright, g_sat = ground
    gain = min(1.0, g_bright * rule["p90_max"] / max(1, bright), g_median * rule["median_max"] / max(1, median))
    if gain == 1.0 and median < g_median * rule["median_min"]:
        gain = g_median * rule["median_min"] / max(1, median)
    low, high = style["gain_limits"]
    gain = min(high, max(low, gain))
    saturation = min(1.0, g_sat * rule["sat_max"] / max(1, sat))
    return gain, saturation


def harmonize(style, filename, image, ground):
    """The asset with its tone pulled into range; alpha untouched. `ground` is measure() of the ground painting."""
    kind = kind_of(style, filename)
    if style["kinds"][kind].get("keep"):
        return image
    gain, saturation = plan(style, kind, measure(image), ground)
    alpha = image.getchannel("A")
    rgb = image.convert("RGB")
    out = _scaled(ImageEnhance.Color(rgb).enhance(saturation), gain, style["shade_tint"])
    extra = style["kinds"][kind].get("wood_kind")
    if extra:  # one picture holds leaves and wood: the brown pixels also get the bark rule
        r, g, _ = rgb.split()
        wood = ImageChops.subtract(r, g).point(lambda v: min(255, max(0, v - 4) * 24)).filter(ImageFilter.GaussianBlur(1.5))
        solid = ImageChops.multiply(wood.point(lambda v: 255 if v > 127 else 0), alpha.point(lambda v: 255 if v > 200 else 0))
        if solid.getbbox():
            wood_gain, wood_sat = plan(style, extra, measure(image, solid), ground)
            toned = _scaled(ImageEnhance.Color(rgb).enhance(wood_sat), wood_gain, style["shade_tint"])
            out = Image.composite(toned, out, wood)
    if style["kinds"][kind].get("keep_glow"):  # lit magic stays lit
        glow = ImageChops.multiply(rgb.convert("L").point(lambda v: 255 if v > 150 else 0),
                                   ImageChops.subtract(rgb.getchannel("B"), rgb.getchannel("G")).point(lambda v: 255 if v > 28 else 0))
        out = Image.composite(rgb, out, glow.filter(ImageFilter.GaussianBlur(1)))
    # darkening and the shade tint can push the colour back over its limit: settle it on the result
    limit = ground[2] * style["kinds"][kind]["sat_max"]
    now = measure(out, alpha.point(lambda v: 255 if v > 200 else 0))[2]
    if now > limit:
        out = ImageEnhance.Color(out).enhance(limit / now)
    result = out.convert("RGBA")
    result.putalpha(alpha)
    return result


def retouch(image, spec, raw=None):
    """Extra, opt-in treatment of one asset that a scene profile asks for ("retouch"), run after the harmony step.
      soften_lines {"size", "amount"}: lifts thin dark outlines toward their neighbours (for flat cartoon art) and
                    softens the cut-out edge
      greens       {"hue": [from, to], "sat", "value"}: calms the green pixels only (hue on Pillow's 0-255 wheel)
      balance      [r, g, b]: colour gains, to move a picture toward the tone of what stands around it
      contrast     k: the picture's own light and dark spread around its mean
      bodies       see rearrange(); `raw` (the picture before the harmony step) is where it reads the base colours"""
    alpha = image.getchannel("A")
    rgb = image.convert("RGB")
    lines = spec.get("soften_lines")
    if lines:
        size = lines["size"]
        closed = rgb.filter(ImageFilter.MaxFilter(size)).filter(ImageFilter.MinFilter(size))
        thin = ImageChops.subtract(closed.convert("L"), rgb.convert("L")).point(lambda v: min(255, max(0, v - 12) * 7))
        rgb = Image.composite(closed, rgb, thin.point(lambda v: int(v * lines["amount"])))
        alpha = ImageChops.darker(alpha, alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.1)))
    greens = spec.get("greens")
    if greens:
        low, high = greens["hue"]
        h, s, v = rgb.convert("HSV").split()
        pick = h.point(lambda x: 255 if low <= x <= high else 0).filter(ImageFilter.GaussianBlur(1))
        calm = Image.merge("HSV", (h, s.point(lambda x: int(x * greens["sat"])), v.point(lambda x: int(x * greens["value"])))).convert("RGB")
        rgb = Image.composite(calm, rgb, pick)
    if "contrast" in spec:  # around the picture's own mean
        solid = alpha.point(lambda v: 255 if v > 128 else 0)
        mean = ImageStat.Stat(rgb.convert("L"), solid).mean[0]
        rgb = rgb.point([max(0, min(255, round(mean + (v - mean) * spec["contrast"]))) for v in range(256)] * 3)
    if "balance" in spec:
        rgb = Image.merge("RGB", [band.point(lambda x, f=f: min(255, int(x * f + 0.5))) for band, f in zip(rgb.split(), spec["balance"])])
    result = rgb.convert("RGBA")
    result.putalpha(alpha)
    if spec.get("bodies"):
        result = rearrange(result, spec["bodies"], raw)
    return result


def _components(solid):
    """Connected regions (4-neighbour) of a 0/255 mask: a list of (pixel count, set of flat indices)."""
    w, h = solid.size
    data = solid.tobytes()
    seen = bytearray(w * h)
    out = []
    for start in range(w * h):
        if not data[start] or seen[start]:
            continue
        seen[start] = 1
        stack, region = [start], []
        while stack:
            i = stack.pop()
            region.append(i)
            x = i % w
            for j in ((i - 1) if x else -1, (i + 1) if x + 1 < w else -1, i - w, i + w):
                if 0 <= j < w * h and data[j] and not seen[j]:
                    seen[j] = 1
                    stack.append(j)
        out.append(region)
    return out


def _hull(points):
    """Convex hull (monotone chain) of (x, y) points, counter-clockwise."""
    pts = sorted(set(points))
    if len(pts) < 3:
        return pts

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    lower, upper = [], []
    for pt in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], pt) <= 0:
            lower.pop()
        lower.append(pt)
    for pt in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], pt) <= 0:
            upper.pop()
        upper.append(pt)
    return lower[:-1] + upper[:-1]


def _solid_body(mask, spec):
    """One standing stone as a single clean piece: thin strips, blades and spikes are opened away with a round
    filter, only the largest connected region stays (no crumbs of the base, no loose leaf beside it), and its outline
    becomes the convex hull of that region, so notches the base cut bit into it are closed.
      spec {"open": radius of the round opening in px}"""
    r = spec.get("open", 4)
    solid = mask.point(lambda v: 255 if v > 127 else 0)
    solid = solid.filter(ImageFilter.GaussianBlur(r)).point(lambda v: 255 if v > 215 else 0)  # round erosion
    solid = solid.filter(ImageFilter.GaussianBlur(r)).point(lambda v: 255 if v > 40 else 0)  # round dilation
    regions = _components(solid)
    if not regions:
        return mask
    keep = max(regions, key=len)
    w = mask.width
    edge = [(i % w, i // w) for i in keep]
    out = Image.new("L", mask.size, 0)
    ImageDraw.Draw(out).polygon(_hull(edge), fill=255)
    # the hull stays inside what the body really covered, plus what closing its notches adds
    return ImageChops.multiply(out, ImageChops.lighter(mask, out.filter(ImageFilter.MinFilter(3))))


def _flat_foot(mask):
    """A body whose foot is a slanted edge, set into the ground: cut level at the highest point of its lower edge
    across the middle of its width, so its contact shade (an oval under the foot) meets the whole foot."""
    left, top, right, bottom = mask.getbbox()
    width = right - left
    data = mask.load()
    lows = []
    for x in range(left + width // 5, right - width // 5):
        low = next((y for y in range(bottom - 1, top - 1, -1) if data[x, y] > 127), None)
        if low is not None:
            lows.append(low)
    if not lows:
        return mask
    out = mask.copy()
    out.paste(0, (0, min(lows) + 1, mask.width, mask.height))
    return out


def _fill_from_neighbours(rgb, known, radius):
    """Colour for pixels outside `known` taken from the known pixels around them (normalised blur), so a closed notch
    gets the stone's own colour instead of the pale base that was drawn there."""
    weight = known.filter(ImageFilter.GaussianBlur(radius))
    spread = ImageChops.multiply(rgb, known.convert("RGB")).filter(ImageFilter.GaussianBlur(radius))
    w = weight.tobytes()
    c = spread.tobytes()
    out = bytes(min(255, c[k] * 255 // max(1, w[k // 3])) for k in range(len(c)))
    return Image.composite(rgb, Image.frombytes("RGB", rgb.size, out), known)


def rearrange(image, bodies, raw=None):
    """Re-sets the separate bodies of one picture (a ring of stones drawn as an even icon): the flat pale base drawn
    under the bodies is removed, every connected piece of what is left goes to the box it overlaps most, and each body
    is moved / scaled about its foot or dropped. The boxes the asset profile's "parts" must then list (they light and
    shadow body by body) are left in the result's info["boxes"], in the picture's coordinates, padded by 4 px.
      bodies {"size": picture the boxes were read on, "boxes": [...], "moves": [[dx, dy, scale] or null, ...],
              "base": {"hue": [from, to], "sat_min", "sat_max", "value_min", "share", "grow"}}: the base is found by
              colour in the lowest `share` of each box, grown by `grow` px so its drawn outline goes with it;
              "min_piece": smaller loose pieces (crumbs of the base) are dropped; "solid" {"open"}: see _solid_body;
              "flat_foot": indexes (in "moves") of solid bodies whose slanted foot is cut level, see _flat_foot"""
    kx, ky = image.width / bodies["size"][0], image.height / bodies["size"][1]
    boxes = [(a * kx, b * ky, c * kx, d * ky) for a, b, c, d in bodies["boxes"]]
    alpha = image.getchannel("A")
    base = bodies.get("base")
    if base:
        h, s, v = (raw if raw is not None else image).convert("RGB").convert("HSV").split()
        low, high = base["hue"]
        flat = ImageChops.multiply(ImageChops.multiply(h.point(lambda x: 255 if low <= x <= high else 0),
                                                       s.point(lambda x: 255 if base.get("sat_min", 0) <= x <= base["sat_max"] else 0)),
                                   v.point(lambda x: 255 if x >= base["value_min"] else 0))
        near_foot = Image.new("L", image.size, 0)
        for a, b, c, d in boxes:
            near_foot.paste(255, (round(a), round(d - (d - b) * base["share"]), round(c), round(d)))
        cut = ImageChops.multiply(flat, near_foot).filter(ImageFilter.MaxFilter(base.get("grow", 3)))
        cut = ImageChops.multiply(cut, near_foot).filter(ImageFilter.GaussianBlur(1.2))
        alpha = ImageChops.multiply(alpha, ImageChops.invert(cut))
    w = image.width
    owner = [Image.new("L", image.size, 0) for _ in boxes]
    for region in _components(alpha.point(lambda x: 255 if x > 60 else 0)):
        if len(region) < bodies.get("min_piece", 40):
            continue
        hits = [0] * len(boxes)
        for i in region:
            x, y = i % w, i // w
            for n, (a, b, c, d) in enumerate(boxes):
                if a <= x < c and b <= y < d:
                    hits[n] += 1
        # bodies that touch (a shared tuft of grass) are one region: its pixels go to the nearest of the boxes it
        # really overlaps, measured in each box's own oval, so the split follows the gap instead of a box edge
        owners = [n for n in range(len(boxes)) if hits[n] >= max(30, len(region) * 0.08)]
        if not owners:
            continue
        masks = {n: owner[n].load() for n in owners}
        for i in region:
            x, y = i % w, i // w
            n = min(owners, key=lambda k: ((2 * x - boxes[k][0] - boxes[k][2]) / (boxes[k][2] - boxes[k][0])) ** 2
                    + ((2 * y - boxes[k][1] - boxes[k][3]) / (boxes[k][3] - boxes[k][1])) ** 2)
            masks[n][x, y] = 255
    placed = []
    for index, (mask, move) in enumerate(zip(owner, bodies["moves"])):
        if move is None or not mask.getbbox():
            continue
        dx, dy, k = move
        one = image.copy()
        if bodies.get("solid"):
            kept = ImageChops.multiply(mask, alpha.point(lambda v: 255 if v > 127 else 0))
            mask = _solid_body(kept, bodies["solid"])
            if index in bodies.get("flat_foot", []):
                mask = _flat_foot(mask)
            # inside the cleaned outline: the picture's own alpha where it is solid, full where a notch was closed
            one = Image.merge("RGBA", (*_fill_from_neighbours(image.convert("RGB"), kept, 3).split(),
                                       ImageChops.lighter(ImageChops.multiply(alpha, mask), ImageChops.subtract(mask, kept))))
            one.putalpha(ImageChops.multiply(one.getchannel("A"), mask.filter(ImageFilter.GaussianBlur(0.8))))
        else:
            # the soft edge of the picture comes back by growing the region a little and keeping the original alpha
            one.putalpha(ImageChops.multiply(alpha, mask.filter(ImageFilter.MaxFilter(3))))
        left, top, right, bottom = one.getchannel("A").getbbox()
        one = one.crop((left, top, right, bottom))
        if k != 1:
            one = one.resize((max(1, round(one.width * k)), max(1, round(one.height * k))), Image.Resampling.LANCZOS)
        mid, foot = (left + right) / 2 + dx * kx, bottom + dy * ky
        placed.append((foot, one, (round(mid - one.width / 2), round(foot - one.height))))
    out = Image.new("RGBA", image.size)
    found = []
    for _, one, at in sorted(placed, key=lambda p: p[0]):  # lower feet in front
        out.alpha_composite(one, (max(0, at[0]), max(0, at[1])), (max(0, -at[0]), max(0, -at[1])))
        found.append([max(0, round((at[0] - 4) / kx)), max(0, round((at[1] - 4) / ky)),
                      min(bodies["size"][0], round((at[0] + one.width + 4) / kx)), min(bodies["size"][1], round((at[1] + one.height + 4) / ky))])
    out.info["boxes"] = found
    return out


def check(style, filename, image, ground, slack=0.04):
    """Problems of an (already harmonized) asset; empty when it is in range."""
    kind = kind_of(style, filename)
    rule = style["kinds"][kind]
    if rule.get("keep"):
        return []
    median, bright, sat = measure(image)
    out = []
    for label, value, base, limit in (("median", median, ground[0], rule["median_max"]),
                                      ("p90", bright, ground[1], rule["p90_max"]),
                                      ("saturation", sat, ground[2], rule["sat_max"])):
        if value > base * (limit + slack):
            out.append(f"{label} {value / base:.2f}x ground, {kind} allows {limit:.2f}x")
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--style", required=True)
    parser.add_argument("--ground", required=True, type=Path)
    parser.add_argument("--assets", required=True, type=Path)
    parser.add_argument("--only", help="comma separated file names")
    parser.add_argument("--scene", type=Path, help="scene profile: also run its \"retouch\" entries before the check")
    args = parser.parse_args()
    style = load_style(args.style)
    extra = json.loads(args.scene.read_text(encoding="utf-8")).get("retouch", {}) if args.scene else {}
    ground = measure(Image.open(args.ground))
    names = args.only.split(",") if args.only else sorted(p.name for p in args.assets.glob("*.png"))
    failed = 0
    print(f"ground  median={ground[0]} p90={ground[1]} saturation={ground[2]}")
    for name in names:
        image = Image.open(args.assets / name).convert("RGBA")
        try:
            before = measure(image)
            toned = harmonize(style, name, image, ground)
            if name in extra:
                toned = retouch(toned, extra[name], image)
            problems = check(style, name, toned, ground)
            after = measure(toned)
            verdict = "; ".join(problems) if problems else "ok"
            print(f"{name:34s} {kind_of(style, name):8s} {before} -> {after}  {verdict}")
        except KeyError as error:
            problems = [str(error)]
            print(problems[0])
        failed += bool(problems)
    print(f"{len(names)} files, {failed} failing")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
