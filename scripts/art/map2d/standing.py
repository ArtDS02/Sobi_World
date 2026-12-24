"""Tiles the content map lets the party walk on, but whose painting shows water, a fall, lava, cloud or a cliff: no
creature may stand there. Told per map by colour: what the tiles call water / wall against what they call way, each taken
from the inside of its area, so no colour is fixed. Bridges (tiles and decks) are never listed. Pillow only.

  py scripts/art/map2d/standing.py <out folder> [map ...]     writes <map>.json ({"water": [[x, y], ...], "cliff": ...,
                                                              "groups": {group: kind}}) and <map>.jpg to check by eye
"""

import json
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

import objects
import profiles

HERE = Path(__file__).resolve().parent
Q, SHARE, BAND = 5, 0.4, 0.17  # samples per tile, share of a tile that has to look wrong, share of water under the feet
WALK = ".,^sc"


def _look(p):
    r, g, b = p
    return (b - r, g - (r + b) / 2, (r + g + b) / 3)


def _model(looks):
    """Mean and spread per feature, the farthest fifth left out (stains, foam, plants)."""
    out = []
    for axis in zip(*looks):
        line = sorted(axis)
        line = line[len(line) // 10: len(line) - len(line) // 10] or line
        mean = sum(line) / len(line)
        out.append((mean, max(5.0, (sum((v - mean) ** 2 for v in line) / len(line)) ** 0.5 * 1.35)))
    return out


def _far(model, look):
    return sum(((v - m) / s) ** 2 / 2 + math.log(s) for v, (m, s) in zip(look, model))


def profile_of(name):
    """The scene profile; the sample map's sources were moved, its live copy lies where repack.py left it."""
    if name == "map_forest_deep" and len(sys.argv) > 1 and (Path(sys.argv[1]) / "forest_deep.scene.json").is_file():
        return Path(sys.argv[1]) / "forest_deep.scene.json"
    return HERE / "scenes" / f"{'forest_deep' if name == 'map_forest_deep' else name}.json"


def judge(name):
    area = objects.content_map(name)
    cells = area["terrain"]
    cols, rows = len(cells[0]), len(cells)
    path = profile_of(name)
    scene = profiles.Scene(path)
    ground = scene.ground.convert("RGB")
    fine = ground.resize((cols * Q, rows * Q), Image.Resampling.BOX).load()
    kind = lambda x, y: cells[y][x] if 0 <= x < cols and 0 <= y < rows else None

    def inside(letters):
        return [_look(fine[x * Q + i, y * Q + j]) for y in range(rows) for x in range(cols)
                if all(kind(x + dx, y + dy) in (None, *letters) for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1))) for i in range(Q) for j in range(Q)]

    looks = {k: inside(v) for k, v in (("way", WALK), ("water", "~w"), ("cliff", "#F"))}
    models = {k: _model(v) for k, v in looks.items() if len(v) >= Q * Q * 3 and k != "water"}
    (blue, _), _, (light, _) = models["way"]
    # one map may hold a river and lava: each is told on the blue-to-red axis, past the middle between it and the way
    cold = sorted(v[0] for v in looks["water"] if v[0] > blue + 25)
    hot = sorted(v[0] for v in looks["water"] if v[0] < min(blue - 30, -75))
    cold = blue + 0.55 * (cold[len(cold) // 2] - blue) if len(cold) > Q * Q * 2 else None
    hot = blue + 0.55 * (hot[len(hot) // 2] - blue) if len(hot) > Q * Q * 2 and name.startswith("map_mountain") else None
    if cold is not None and "cliff" in models:  # violet rock is no river
        cold = max(cold, min(models["cliff"][0][0] + 12, cold + 25))

    decks = Image.new("L", (cols * Q, rows * Q), 0)
    for spec in scene.deck_specs:
        x, y = spec["at"]
        w, h = spec["co_px"]
        ImageDraw.Draw(decks).rectangle([v * Q / 80 for v in (x, y, x + w, y + h)], fill=255)
    decks = decks.load()
    found = {"water": [], "cliff": []}
    # a wall is only told by colour where wall and way are really painted differently
    apart = 0.0
    if "cliff" in models:
        apart = sum(((a[0] - b[0]) / max(a[1], b[1])) ** 2 for a, b in zip(models["way"], models["cliff"])) ** 0.5
    wet, wall, bare = set(), set(), set()
    for y in range(rows * Q):
        for x in range(cols * Q):
            if decks[x, y]:
                continue
            if cells[y // Q][x // Q] == "=":
                if cold is not None and _look(fine[x, y])[0] > cold:
                    bare.add((x, y))
                continue
            look = _look(fine[x, y])
            if (cold is not None and look[0] > cold) or (hot is not None and look[0] < hot):
                wet.add((x, y))
            elif apart > 1.6 and look[2] < light - 0.45 * (light - models["cliff"][2][0]) and _far(models["cliff"], look) < _far(models["way"], look) - 1.5:
                wall.add((x, y))
    for y in range(rows):
        for x in range(cols):
            if cells[y][x] not in WALK:
                continue
            tile = [(x * Q + i, y * Q + j) for i in range(Q) for j in range(Q)]
            # a creature reaches most of a tile past its own tile on both sides: beside a bank it would hang over the water
            band = [(x * Q + i, y * Q + j) for i in range(1 - Q, 2 * Q - 1) for j in range(1, Q)]
            if sum(p in wet for p in tile) > SHARE * len(tile) or sum(p in wet for p in band) > BAND * len(band):
                found["water"].append([x, y])
            elif 0.1 * len(tile) < sum(bool(decks[p]) for p in tile) < 0.7 * len(tile):  # in the rail of a bridge
                found["water"].append([x, y])
            elif sum(p in wall for p in tile) > SHARE * len(tile):
                found["cliff"].append([x, y])
    # a bridge tile whose painting is water and that no deck covers: the picture has a hole there
    found["no_deck"] = [[x, y] for y in range(rows) for x in range(cols) if cells[y][x] == "="
                        and sum((x * Q + i, y * Q + j) in bare for i in range(Q) for j in range(Q)) > 0.6 * Q * Q]
    return area, ground, found, apart


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    for name in sys.argv[2:]:
        area, ground, found, apart = judge(name)
        bad = {tuple(p): k for k, spots in found.items() for p in spots}
        groups = {g["id"]: bad[(g["x"], g["y"])] for g in area["groups"] if (g["x"], g["y"]) in bad}
        (out / f"{name}.json").write_text(json.dumps({**found, "groups": groups}), encoding="utf-8", newline="\n")
        t = 20
        board = ground.resize((len(area["terrain"][0]) * t, len(area["terrain"]) * t)).convert("RGBA")
        lay = Image.new("RGBA", board.size, (0, 0, 0, 0))
        pen = ImageDraw.Draw(lay)
        for y, line in enumerate(area["terrain"]):
            for x, c in enumerate(line):
                if (x, y) in bad:
                    pen.rectangle([x * t, y * t, x * t + t - 1, y * t + t - 1], fill={"water": (255, 0, 255, 110), "cliff": (255, 255, 0, 110)}.get(bad[(x, y)], (0, 255, 255, 140)))
                elif c not in WALK + "=":
                    pen.point([(x * t + t // 2, y * t + t // 2)], fill=(255, 255, 255, 255))
        for g in area["groups"]:
            x, y = g["x"] * t + t // 2, g["y"] * t + t // 2
            pen.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(255, 0, 0, 255) if g["id"] in groups else (0, 255, 0, 255), outline=(0, 0, 0, 255))
        board.alpha_composite(lay)
        board.convert("RGB").save(out / f"{name}.jpg", quality=85)
        print(name, "water", len(found["water"]), "cliff", len(found["cliff"]), "no deck", len(found["no_deck"]), f"apart {apart:.1f}", groups)


if __name__ == "__main__":
    main()
