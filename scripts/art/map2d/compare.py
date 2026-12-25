"""Compares two exported packs: scene.json and every PNG, pixel by pixel (all four channels). Pillow only.

  py scripts/art/map2d/compare.py <pack A> <pack B>

Screenshot folders are skipped (--skip). Exit code: 0 equal, 1 different, 2 a pack cannot be read.
"""

import argparse
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops

SKIP = ["anh-chay"]


def pictures(pack, skip):
    return {p.relative_to(pack).as_posix() for p in pack.rglob("*.png") if not set(p.relative_to(pack).parts[:-1]) & set(skip)}


def picture_difference(a, b):
    """None when equal, else a short description."""
    with Image.open(a) as first, Image.open(b) as second:
        if first.size != second.size:
            return f"size {first.size} != {second.size}"
        diff = ImageChops.difference(first.convert("RGBA"), second.convert("RGBA"))
    bands = diff.split()
    worst = bands[0]
    for band in bands[1:]:
        worst = ImageChops.lighter(worst, band)
    hist = worst.histogram()
    changed = sum(hist[1:])
    if not changed:
        return None
    return f"{changed} pixels differ, largest channel difference {max(i for i, n in enumerate(hist) if n)}"


def json_differences(a, b, path="scene", out=None):
    """Paths where two parsed JSON values differ."""
    out = [] if out is None else out
    if isinstance(a, dict) and isinstance(b, dict):
        for key in sorted(set(a) | set(b)):
            if key not in a or key not in b:
                out.append(f"{path}.{key}: only in {'A' if key in a else 'B'}")
            else:
                json_differences(a[key], b[key], f"{path}.{key}", out)
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            out.append(f"{path}: length {len(a)} != {len(b)}")
        for i, (x, y) in enumerate(zip(a, b)):
            json_differences(x, y, f"{path}[{i}]", out)
    elif a != b or isinstance(a, bool) != isinstance(b, bool):
        out.append(f"{path}: {str(a)[:60]} != {str(b)[:60]}")
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("a", type=Path)
    parser.add_argument("b", type=Path)
    parser.add_argument("--skip", nargs="*", default=SKIP, help="folder names to leave out")
    args = parser.parse_args()
    try:
        scenes = [json.loads((p / "scene.json").read_text(encoding="utf-8")) for p in (args.a, args.b)]
        differences = json_differences(*scenes)
        in_a, in_b = pictures(args.a, args.skip), pictures(args.b, args.skip)
        problems = [f"{name}: only in A" for name in sorted(in_a - in_b)] + [f"{name}: only in B" for name in sorted(in_b - in_a)]
        for name in sorted(in_a & in_b):
            found = picture_difference(args.a / name, args.b / name)
            if found:
                problems.append(f"{name}: {found}")
    except (OSError, json.JSONDecodeError) as error:
        print(f"error: {error}", file=sys.stderr)
        return 2
    print(f"scene.json: {'equal' if not differences else f'{len(differences)} differences'}")
    for line in differences[:20]:
        print(f"  {line}")
    print(f"PNG: {len(in_a & in_b)} compared, {len(problems)} different or unmatched")
    for line in problems:
        print(f"  {line}")
    return 1 if differences or problems else 0


if __name__ == "__main__":
    sys.exit(main())
