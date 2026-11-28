"""Tone harmony for 2D map pieces: every asset is measured against the area's own ground painting and pulled into
the range its kind may have (docs/maps/MAP_2D_LESSONS.md). The rules are ratios to the ground, so they carry over to
brighter or darker areas; an area may override them in styles/<area>.json. Pillow only.

Check a folder:  py scripts/art/map2d/tone.py --style forest --ground <ground.png> --assets <dir> [--only a.png,b.png]
Exit code 1 when a file is unclassified or still out of range after harmonizing.
"""

import argparse
import fnmatch
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageEnhance, ImageFilter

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
    args = parser.parse_args()
    style = load_style(args.style)
    ground = measure(Image.open(args.ground))
    names = args.only.split(",") if args.only else sorted(p.name for p in args.assets.glob("*.png"))
    failed = 0
    print(f"ground  median={ground[0]} p90={ground[1]} saturation={ground[2]}")
    for name in names:
        image = Image.open(args.assets / name).convert("RGBA")
        try:
            before = measure(image)
            toned = harmonize(style, name, image, ground)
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
