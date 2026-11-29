"""Copies the game pictures a scene's state objects are made of into the scene's asset folder (outside git). The scene
profile names each copy by asset id ("objects" -> "sources": {file: [id] or [id, state]}); the path always comes from the
game's asset manifest. The game art is only read. Pillow only.

  py scripts/art/map2d/copy_objects.py --scene scripts/art/map2d/scenes/<scene>.json

Cleanups are made on the copy only. The flat grey plate drawn under most map pictures (it reads as a white slab on a
painted ground) is removed: found by colour, starting at the transparent outside and stopping at the first other colour
(the dark outlines of the art). "objects" -> "strip" {file: {"spread", "value_max", "holes"}} widens what counts as plate
for one file (a pale halo), and with "holes" also removes it where it is enclosed. "objects" -> "fill_holes" [file]
closes see-through gaps inside a picture with the colour around them.
Run it again at any time: it only overwrites the files it lists. Exit code: 0 done, 2 a profile or source problem.
"""

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw

import profiles
import tone

MANIFEST = "public/assets/manifest/assets.json"
SPREAD = 18  # a plate pixel is neutral: its three channels differ by less than this
VALUE = (124, 182)  # and of middle brightness
CLEAR = 24  # alpha below this counts as outside the picture


def is_plate(pixel, spread=SPREAD, value_max=VALUE[1]):
    r, g, b, _ = pixel
    return max(r, g, b) - min(r, g, b) <= spread and VALUE[0] <= (r + g + b) // 3 <= value_max


def strip_plate(image, holes=False, spread=SPREAD, value_max=VALUE[1]):
    """The picture without the grey plate; returns (picture, pixels removed). The picture keeps its size."""
    out = image.convert("RGBA")
    w, h = out.size
    px = out.load()
    seen = bytearray(w * h)
    stack = []
    for y in range(h):
        for x in range(w):
            if px[x, y][3] < CLEAR or x in (0, w - 1) or y in (0, h - 1):
                seen[y * w + x] = 1
                stack.append((x, y))
    gone = []
    while stack:
        x, y = stack.pop()
        if px[x, y][3] >= CLEAR:
            if not is_plate(px[x, y], spread, value_max):
                continue
            gone.append((x, y))
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx]:
                seen[ny * w + nx] = 1
                stack.append((nx, ny))
    if holes:
        gone += [(x, y) for y in range(h) for x in range(w) if not seen[y * w + x] and px[x, y][3] >= CLEAR and is_plate(px[x, y], spread, value_max)]
    for x, y in gone:
        px[x, y] = (*px[x, y][:3], 0)
    return out, len(gone)


def fill_holes(image):
    """See-through gaps that do not reach the outside, closed with the colour around them."""
    alpha = image.getchannel("A")
    solid = alpha.point(lambda v: 255 if v > 200 else 0)
    padded = Image.new("L", (image.width + 2, image.height + 2), 0)
    padded.paste(solid, (1, 1))
    ImageDraw.floodfill(padded, (0, 0), 128)
    gaps = padded.crop((1, 1, image.width + 1, image.height + 1)).point(lambda v: 255 if v == 0 else 0)
    rgb = tone._fill_from_neighbours(image.convert("RGB"), solid, 4)
    out = Image.composite(rgb, image.convert("RGB"), gaps).convert("RGBA")
    out.putalpha(ImageChops.lighter(alpha, gaps))
    return out, gaps.histogram()[255]


def manifest_path(rows, asset_id, state=None):
    row = next((r for r in rows if r["id"] == asset_id), None)
    if row is None:
        raise profiles.ProfileError(f"asset id not in {MANIFEST}: {asset_id}")
    rel = row.get("states", {}).get(state) if state else row.get("asset")
    if not rel:
        raise profiles.ProfileError(f"asset '{asset_id}' has no picture" + (f" for state '{state}'" if state else ""))
    return profiles.ROOT / "public/assets" / rel


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--scene", required=True, type=Path)
    args = parser.parse_args()
    try:
        data = profiles.read_json(args.scene, "scene profile")
        spec = data["objects"]
        target = profiles.ROOT / data["sources"]["assets"]
        manifest = profiles.read_json(profiles.ROOT / MANIFEST, "asset manifest")["props"]
        rows = list(manifest.values()) if isinstance(manifest, dict) else manifest
        sources = {name: manifest_path(rows, *ref) for name, ref in spec["sources"].items()}
        missing = [str(p) for p in sources.values() if not p.is_file()]
        if missing:
            raise profiles.ProfileError("missing game picture(s): " + ", ".join(missing))
        target.mkdir(parents=True, exist_ok=True)
        for name, path in sources.items():
            image, removed = strip_plate(Image.open(path), **spec.get("strip", {}).get(name, {}))
            filled = 0
            if name in spec.get("fill_holes", []):
                image, filled = fill_holes(image)
            image.save(target / name)
            print(f"{name:42s} <- {path.relative_to(profiles.ROOT).as_posix():62s} plate px removed {removed}" + (f", gap px filled {filled}" if filled else ""))
        print(f"{len(sources)} file(s) -> {target}")
    except profiles.ProfileError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2
    except KeyError as error:
        print(f"error: a profile is missing field {error}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
