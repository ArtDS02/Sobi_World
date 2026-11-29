"""Where the characters stand: each one of the scene's "stands" starts from a wanted spot and is moved to the nearest
place where no piece covers it, it does not sit on scenery or another character, and its feet are on walkable ground.
It only reports (MAP_2D_LESSONS section 3: measure overlap, never place by eye); it changes no file. Pillow only.

  py scripts/art/map2d/place.py --scene <scene.json>

A scene with no "stands" has its "monsters" measured instead, at their "feet" (moved=(0, 0) means the feet are good).
List the stands in the order to place them, the biggest first: it has the fewest places to go.
Exit code: 0 every character has a good spot, 1 one has not, 2 a profile or source problem.
"""

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

import profiles

MAX_TOUCH = 0.005  # share of a character's pixels allowed to touch scenery or others
MIN_FOOTING = 0.7  # share of its footing that has to be walkable


def monster_stands(scene):
    for monster in scene.monsters:
        image, anchor = scene.monster_picture(monster)
        yield {"file": f"{monster['id']}.png", "image": image, "chan": list(monster["feet"]), "neo_px": list(anchor),
               "co_px": list(image.size), "lat": False}


def arrange(scene):
    """One (stand, feet, touching, walkable footing) per stand, placed one after another."""
    width, height = scene.size
    r, g, _ = scene.ground.split()
    # bare earth of the painting: red clearly over green
    bare = ImageChops.subtract(r, g).point(lambda v: 255 if v > scene.data["walk"]["earth_red_over_green"] else 0)

    def solid(e):
        return scene.sprite(e).getchannel("A").point(lambda v: 255 if v > 100 else 0)

    def at_full(mask, e, chan):
        layer = Image.new("L", scene.size, 0)
        layer.paste(mask, (chan[0] - e["neo_px"][0], chan[1] - e["neo_px"][1]))
        return layer

    def count(mask):
        return mask.histogram()[255]

    def measure(e, chan, occupied):
        a = solid(e)
        x0, y0 = chan[0] - e["neo_px"][0], chan[1] - e["neo_px"][1]
        hit = count(ImageChops.multiply(a, occupied.crop((x0, y0, x0 + a.width, y0 + a.height)))) / max(1, count(a))
        half = int(a.width * 0.28)
        feet = bare.crop((chan[0] - half, chan[1] - 26, chan[0] + half, chan[1] + 4))
        inside = 0 <= x0 and x0 + a.width <= width and 0 <= y0 and y0 + a.height <= height
        return hit, (count(feet) / (feet.width * feet.height)) if inside else 0.0

    occupied = Image.new("L", scene.size, 0)
    for e in scene.closed_view():
        if e["lop"] in (2, 3) and not scene.flag(e["file"], "pickup"):
            occupied = ImageChops.lighter(occupied, at_full(solid(e), e, e["chan"]))
    # a clear gap of about 14 px is kept around every piece
    occupied = occupied.filter(ImageFilter.GaussianBlur(9)).point(lambda v: 255 if v > 14 else 0)
    # a scene without "stands" has its creatures measured where its "monsters" put them
    stands = scene.stands or list(monster_stands(scene))
    rings = sorted(((dx, dy) for dx in range(-240, 241, 20) for dy in range(-160, 161, 20)), key=lambda d: d[0] ** 2 + 2 * d[1] ** 2)
    for e in stands:
        wx, wy = e["chan"]
        best = None
        for dx, dy in rings:
            hit, ground = measure(e, (wx + dx, wy + dy), occupied)
            score = (hit > MAX_TOUCH, ground < MIN_FOOTING, hit - ground * 0.01)
            if best is None or score < best[0]:
                best = (score, (wx + dx, wy + dy), hit, ground)
            if hit <= MAX_TOUCH and ground >= MIN_FOOTING:
                break
        _, chan, hit, ground = best
        occupied = ImageChops.lighter(occupied, at_full(solid(e).filter(ImageFilter.MaxFilter(9)), e, list(chan)))
        yield e, chan, hit, ground


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--scene", required=True, type=Path)
    args = parser.parse_args()
    try:
        scene = profiles.Scene(args.scene)
        failed = 0
        for e, chan, hit, ground in arrange(scene):
            ok = hit <= MAX_TOUCH and ground >= MIN_FOOTING
            failed += not ok
            name = Path(e["file"]).stem
            moved = (chan[0] - e["chan"][0], chan[1] - e["chan"][1])
            print(f"{name:28s} feet={chan} moved={moved} touching={hit:.1%} walkable-footing={ground:.0%}{'' if ok else '  NO GOOD SPOT'}")
    except profiles.ProfileError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2
    except KeyError as error:
        print(f"error: a profile is missing field {error}", file=sys.stderr)
        return 2
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
