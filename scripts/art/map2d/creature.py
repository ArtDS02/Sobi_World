"""Creatures of a map: who stands where and looks which way (maps.json), and the shadow each one casts. A grounded one
gets a contact patch around every foot (found on the lower outline of its picture, the feet stand at different heights
because the view is oblique) and one soft ground shade holding them all; a flying one a small pale oval under it.
Lists of flyers and hand-placed feet: "creatures" of assets/adventure.json. Pillow only.

  py scripts/art/map2d/creature.py --sheet <out folder>     every species with its shadow and numbered feet, to check by eye
"""

import json
import math
import sys
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

import shadows

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
T = 80  # source px of one tile
CONTACT, SOFT, AIR = 244, 166, 142  # alpha of the three shades before the region's strength


@lru_cache(maxsize=None)
def spec():
    return json.loads((HERE / "assets/adventure.json").read_text(encoding="utf-8"))["creatures"]


def listed(area, old=()):
    """The scene's "monsters" rebuilt from a content map: one per group, the first enemy of its first pool row. `old` =
    the list the scene had, whose extra fields ("pop") survive for a group that kept its species."""
    looks = json.loads((HERE / "mocks/creatures.json").read_text(encoding="utf-8"))
    ranks = json.loads((ROOT / "content/adventure/balance.json").read_text(encoding="utf-8"))["foes"]["classes"]
    kept = {m["id"]: m for m in old}
    out = []
    for group in area["groups"]:
        species = group["pool"][0]["enemies"][0].removeprefix("enemy_")
        if species not in looks:
            raise ValueError(f"no map picture for '{species}' in mocks/creatures.json")
        before = kept.get(group["id"], {})
        extra = {k: before[k] for k in ("pop", "block") if before.get("species") == species and k in before}
        out.append({"id": group["id"], "species": species, "picture": looks[species]["picture"], "record": looks[species]["record"], "tiles": ranks[group.get("kind", "normal")]["size"],
                    "feet": [group["x"] * T + T // 2, group["y"] * T + T // 2], **extra})
    return out


# --- feet ---

def profile(alpha):
    """Lowest solid row of every column, -1 where the column is empty."""
    w, h = alpha.size
    data = alpha.point(lambda v: 255 if v > 120 else 0).transpose(Image.Transpose.FLIP_TOP_BOTTOM).load()
    return [next((h - 1 - y for y in range(h) if data[x, y]), -1) for x in range(w)]


def feet(alpha):
    """[(centre x, lowest y, half width)] of what touches the ground, in the picture's px."""
    box = alpha.point(lambda v: 255 if v > 120 else 0).getbbox()
    width, height = box[2] - box[0], box[3] - box[1]
    low = profile(alpha)
    drop = [v if v >= 0 else box[3] - height for v in low]
    ground = max(low)
    found = []
    for x in range(box[0], box[2]):
        peak = drop[x]
        if low[x] < 0 or peak < ground - height * 0.36 or (x > 0 and drop[x - 1] >= peak):
            continue
        right = x
        while right + 1 < len(drop) and drop[right + 1] == peak:
            right += 1
        if right + 1 < len(drop) and drop[right + 1] > peak:
            continue
        sides = []
        for step, at in ((-1, x), (1, right)):
            lowest = peak
            while 0 <= at + step < len(drop) and drop[at + step] <= peak:
                at += step
                lowest = min(lowest, drop[at])
            sides.append(lowest if 0 <= at + step < len(drop) else box[3] - height)
        if peak - max(sides) < height * 0.035:
            continue
        a, b = x, right
        while a - 1 >= 0 and peak - height * 0.055 <= drop[a - 1] <= peak:
            a -= 1
        while b + 1 < len(drop) and peak - height * 0.055 <= drop[b + 1] <= peak:
            b += 1
        found.append([a, b, peak])
    merged = []
    for a, b, peak in sorted(found):
        if merged:
            c, d, other = merged[-1]
            if (a + b) / 2 - (c + d) / 2 < width * 0.11 and abs(peak - other) < height * 0.075:  # toes of one paw
                merged[-1] = [c, max(b, d), max(peak, other)]
                continue
        merged.append([a, b, peak])
    return [((a + b) / 2, peak, (b - a) / 2) for a, b, peak in merged]


def feet_of(img, species, mirrored):
    """Feet of a placed picture: the hand-placed ones of the profile, else the ones found on its outline."""
    alpha = img.getchannel("A")
    hand = spec()["feet"].get(species)
    if hand is None:
        return feet(alpha)
    box = alpha.point(lambda v: 255 if v > 24 else 0).getbbox()
    w, h = box[2] - box[0], box[3] - box[1]
    return [(box[0] + w * (1 - fx if mirrored else fx), box[1] + h * fy, w * half) for fx, fy, half in hand]


def _oval(size, cx, cy, rx, ry, level):
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=level)
    return mask


def ovals(img, found):
    """(cx, cy, rx, ry) of the contact patch of each foot."""
    box = img.getchannel("A").point(lambda v: 255 if v > 120 else 0).getbbox()
    width, height = box[2] - box[0], box[3] - box[1]
    out = []
    for x, y, half in found:
        rx = min(width * 0.42, max(half * 1.2 + width * 0.026, width * 0.066))
        ry = max(6.0, min(rx * 0.48, height * 0.085), height * 0.04)
        out.append((x, y - ry * 0.3, rx, ry))
    return out


def stance(img, species, mirrored):
    """The band of ground the creature stands on: (left, right, top, bottom) of its feet, or of its whole foot sole for
    one that rests on its body ("lying" of the profile: left, right, top as shares of the visible box)."""
    lying = spec()["lying"].get(species)
    if lying:
        box = img.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
        w, h = box[2] - box[0], box[3] - box[1]
        a, b, top = lying
        if mirrored:
            a, b = 1 - b, 1 - a
        return box[0] + w * a, box[0] + w * b, box[1] + h * top, box[3] - h * 0.02
    found = feet_of(img, species, mirrored)
    return min(x - half for x, _, half in found), max(x + half for x, _, half in found), min(y for _, y, _ in found), max(y for _, y, _ in found)


def _hull(rounds):
    """The convex outline round a set of ovals (cx, cy, rx, ry)."""
    points = sorted({(cx + rx * math.cos(k * math.pi / 16), cy + ry * math.sin(k * math.pi / 16)) for cx, cy, rx, ry in rounds for k in range(32)})
    chains = []
    for line in (points, points[::-1]):
        chain = []
        for p in line:
            while len(chain) > 1 and (chain[-1][0] - chain[-2][0]) * (p[1] - chain[-2][1]) <= (chain[-1][1] - chain[-2][1]) * (p[0] - chain[-2][0]):
                chain.pop()
            chain.append(p)
        chains += chain[:-1]
    return chains


def rounded(mask, radius):
    """The shape with every corner melted: no straight side longer than the shape itself asks for."""
    return mask.filter(ImageFilter.GaussianBlur(radius)).point(lambda v: max(0, min(255, (v - 96) * 5)))


def shadow(img, species, mirrored, strength, soft):
    """(L mask, left, top) of the creature's shade; left / top are relative to the picture's top left corner."""
    alpha = img.getchannel("A")
    box = alpha.point(lambda v: 255 if v > 120 else 0).getbbox()
    width, height = box[2] - box[0], box[3] - box[1]
    pad = int(width * 0.36) + 30
    size = (img.width + 2 * pad, img.height + 2 * pad)
    hold = 0.45 + 0.55 * strength  # a gloomy region pales the soft shade, but the feet still have to read
    if species in spec()["flying"]:
        solid = alpha.point(lambda v: 255 if v > 120 else 0).resize((img.width, 1), Image.Resampling.BOX).tobytes()
        middle = sum(i * v for i, v in enumerate(solid)) / max(1, sum(solid))  # where the body's mass is
        ground = box[3] + hover(img, species)
        mask = _oval(size, pad + middle, pad + ground - 4, width * 0.23, max(7, width * 0.075), round(AIR * strength))
        mask = mask.filter(ImageFilter.GaussianBlur(max(5, width * 0.035) * soft))
    else:
        left, right, top, bottom = stance(img, species, mirrored)
        firm = min(255, round(CONTACT * hold))
        contact = Image.new("L", size, 0)
        lying = species in spec()["lying"]
        if lying:  # the sole is one long edge: the shade follows it
            under, wide = shadows.hug(alpha, 1 - spec()["lying"][species][2], max(6, round(width * 0.028)), firm)
            contact = shadows.stamp_max(contact, under, (pad - wide, pad - wide + round(height * 0.012)))
            spots = []
        else:
            spots = ovals(img, feet_of(img, species, mirrored))
            for x, y, rx, ry in spots:
                contact = ImageChops.lighter(contact, _oval(size, pad + x, pad + y, rx, ry, firm))
        # one round pool centred on the band of the feet, let out a little wherever a foot stands near its rim
        half, mid = max((right - left) / 2, width * 0.13), (left + right) / 2 + width * 0.004
        ry = max((bottom - top) * 0.62 + height * 0.035, half * 0.24, 9)
        rounds = [(pad + mid, pad + (top + bottom) / 2 + height * 0.012, half * 1.36, ry)]
        rounds += [(pad + x, pad + y, rx * 1.4, oy * 2.0) for x, y, rx, oy in spots]
        pool = Image.new("L", size, 0)
        ImageDraw.Draw(pool).polygon(_hull(rounds), fill=255)  # one skin round them all: no foot stands outside the shade
        level = min(255, round(SOFT * strength))
        pool = rounded(pool, max(5, width * 0.05)).point(lambda v: v * level // 255)
        pool = pool.filter(ImageFilter.GaussianBlur(max(4, width * 0.026) * soft))
        mask = ImageChops.lighter(pool, contact.filter(ImageFilter.GaussianBlur(max(2.2, width * 0.011) * soft ** 0.5)))
    edge = mask.point(lambda v: v if v > 3 else 0).getbbox()
    return mask.crop(edge), edge[0] - pad, edge[1] - pad


def margins(img, species, mirrored=False):
    """How far the shade reaches past the feet, left and right, as shares of the band of the feet; None for a flyer."""
    if species in spec()["flying"]:
        return None
    left, right, _, _ = stance(img, species, mirrored)
    mask, x, _ = shadow(img, species, mirrored, 1.0, 1.0)
    seen = mask.point(lambda v: 255 if v > SOFT * 0.4 else 0).getbbox()
    span = max(right - left, 1)
    return (left - (x + seen[0])) / span, (x + seen[2] - right) / span


def turned(species, face):
    """Whether the picture has to be mirrored to look `face`: the pictures do not all look the same way."""
    return facing_of(species) != face


@lru_cache(maxsize=None)
def _looks():
    return json.loads((HERE / "mocks/creatures.json").read_text(encoding="utf-8"))


def facing_of(species):
    return _looks().get(species, {}).get("drawn", "right")


def hover(img, species):
    """Source px a flying creature's picture is lifted off its spot (the game bobs it on top of that); 0 on the ground."""
    if species not in spec()["flying"]:
        return 0
    box = img.getchannel("A").point(lambda v: 255 if v > 120 else 0).getbbox()
    return round(max(22, min(38, (box[3] - box[1]) * 0.15)))


def anchor_for(img, species, anchor):
    """The picture's foot point: a flyer's lies `hover` px under its lowest pixel."""
    if species not in spec()["flying"]:
        return anchor
    box = img.getchannel("A").point(lambda v: 255 if v > 120 else 0).getbbox()
    return anchor[0], box[3] + hover(img, species)


# --- the sheet to check by eye ---

def sheet(out):
    looks = json.loads((HERE / "mocks/creatures.json").read_text(encoding="utf-8"))
    out.mkdir(parents=True, exist_ok=True)
    rows = ["| loài | vẽ gốc quay | kiểu bóng | rộng hơn dải chân, trái | phải |", "|---|---|---|---|---|"]
    cell, names = 420, sorted(looks)
    for page in range(0, len(names), 12):
        board = Image.new("RGB", (cell * 4, cell * 3), (214, 172, 112))
        for i, name in enumerate(names[page:page + 12]):
            img = Image.open(ROOT / looks[name]["picture"]).convert("RGBA")
            img = img.crop(img.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox())
            k = min((cell - 80) / img.width, (cell - 80) / img.height)
            img = img.resize((round(img.width * k), round(img.height * k)), Image.Resampling.LANCZOS)
            mask, left, top = shadow(img, name, False, 1.0, 1.0)
            side = margins(img, name)
            rows.append(f"| {name} | {'trái' if facing_of(name) == 'left' else 'phải'} | " + ("bay | – | – |" if side is None else
                        f"{'thân nằm' if name in spec()['lying'] else 'chân'} | {side[0]:.0%} | {side[1]:.0%} |"))
            x, y = i % 4 * cell + (cell - img.width) // 2, i // 4 * cell + cell - 46 - img.height
            tile = Image.composite(ImageChops.multiply(board, Image.new("RGB", board.size, (112, 103, 108))), board,
                                   _placed(board.size, mask, x + left, y + top))
            board = tile.convert("RGBA")
            board.alpha_composite(img, (x, y))
            board = board.convert("RGB")
            pen = ImageDraw.Draw(board)
            pen.text((i % 4 * cell + 6, i // 4 * cell + 6), name + (" (bay)" if name in spec()["flying"] else ""), fill=(0, 0, 0))
            if name not in spec()["flying"] and name not in spec()["lying"]:
                for cx, cy, _, _ in ovals(img, feet_of(img, name, False)):
                    pen.ellipse([x + cx - 3, y + cy - 3, x + cx + 3, y + cy + 3], fill=(0, 255, 255), outline=(0, 0, 0))
        board.save(out / f"bong-quai-{page // 12}.jpg", quality=90)
    (out / "bang.md").write_text("\n".join(rows) + "\n", encoding="utf-8", newline="\n")


def _placed(size, mask, x, y):
    full = Image.new("L", size, 0)
    full.paste(mask, (x, y))
    return full


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] != "--sheet":
        sys.exit(__doc__)
    sheet(Path(sys.argv[2]))
