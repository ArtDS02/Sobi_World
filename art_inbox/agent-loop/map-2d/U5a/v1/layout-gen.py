"""One-off layout helper for scenes/forest_deep.json (lives in the scratchpad: the JSON is the source of truth).
All positions below are traced on the ground painting shown 2000 px wide; K turns them into source px."""
import json
import random
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

REPO = Path(r"E:\AI_Project\Sobi_World\Sobi_World")
sys.path.insert(0, str(REPO / "scripts/art/map2d"))
import profiles  # noqa: E402

ASSETS = REPO / "art_inbox/.codex/map-2d/rung-sau-asset"
GROUND = REPO / "art_inbox/.codex/map-2d/nen-rung-sau/chon/nen-4096.png"
OUT = REPO / "scripts/art/map2d/scenes/forest_deep.json"
W, H = 5120, 2880
K = 2.56
rng = random.Random(95)


def S(x, y):
    return [round(x * K), round(y * K)]


ground = Image.open(GROUND).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
r, g, b = ground.split()
med = lambda m: m.filter(ImageFilter.GaussianBlur(6)).point(lambda v: 255 if v > 127 else 0)
earth = med(ImageChops.subtract(r, g).point(lambda v: 255 if v > 9 else 0))
water = med(ImageChops.subtract(b, r).point(lambda v: 255 if v > 18 else 0))
grass = ImageChops.invert(ImageChops.lighter(earth, water))

pieces = []
counts = {}


def size_of(name):
    with Image.open(ASSETS / name) as i:
        return i.size


def piece(file, chan, lop=2, lat=False, nhom=None, scale=1.0, co=None, neo=None, **extra):
    stem = file[:-4]
    counts[stem] = counts.get(stem, 0) + 1
    w, h = size_of(file)
    co = co or [round(w * scale), round(h * scale)]
    neo = neo or [co[0] // 2, co[1] - 8]
    e = {"id": f"{stem}-{counts[stem]:03d}", "file": file, "chan": [int(chan[0]), int(chan[1])], "lop": lop, "lat": lat,
         "nhom": nhom, "co_px": co, "neo_px": neo, **extra}
    pieces.append(e)
    return e


def alpha_at(e):
    """(solid mask of the placed piece, its top-left corner)."""
    a = Image.open(ASSETS / e["file"]).getchannel("A").resize(tuple(e["co_px"])).point(lambda v: 255 if v > 110 else 0)
    if e["lat"]:
        a = a.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    return a, (e["chan"][0] - e["neo_px"][0], e["chan"][1] - e["neo_px"][1])


def share(mask, e):
    """Share of the piece's visible (on-map) pixels lying on `mask`."""
    a, (x, y) = alpha_at(e)
    part = mask.crop((x, y, x + a.width, y + a.height))
    on_map = Image.new("L", (W, H), 255).crop((x, y, x + a.width, y + a.height))
    seen = ImageChops.multiply(a, on_map)
    total = seen.histogram()[255]
    return ImageChops.multiply(seen, part).histogram()[255] / total if total else 1.0


def fraction(mask, box):
    """Share of `box` (clipped to the map) set in `mask`; a box fully off the map counts as set."""
    x0, y0, x1, y1 = max(0, box[0]), max(0, box[1]), min(W, box[2]), min(H, box[3])
    if x1 <= x0 or y1 <= y0:
        return 1.0
    return mask.crop((x0, y0, x1, y1)).histogram()[255] / ((x1 - x0) * (y1 - y0))


# --- creatures: one per group of maps.json, at the group's tile (place.py proves the spot) ---------------------------
Q1, Q2 = "art_inbox/.codex/map-2d/quai-map", "art_inbox/.codex/map-2d/quai-map-2"
SOURCE = {s: (f"{Q1}/chon/{s}_map.png", f"{Q1}/ho-so.json") for s in ("forest_wolf", "bramble_boar")}
SOURCE.update({s: (f"{Q2}/chon/quai/{s}_map.png", f"{Q2}/ho-so.json")
               for s in ("wolf_alpha", "thorn_sprout", "mossling", "ember_fox", "gale_sparrow", "dew_frog")})
SIZE = {"wolf_alpha": 2.7, "forest_wolf": 2.1, "bramble_boar": 2.4, "ember_fox": 2.0, "thorn_sprout": 1.7, "mossling": 1.7,
        "gale_sparrow": 1.7, "dew_frog": 1.7}
# group id, species shown, feet in source px (moved off a drawn edge / grass line where place.py asked for it)
FEET = json.loads(Path(__file__).with_name("feet.json").read_text())
monsters = [{"id": gid, "species": sp, "picture": SOURCE[sp][0], "record": SOURCE[sp][1], "tiles": SIZE[sp], "feet": feet}
            for gid, sp, feet in FEET]

style_probe = {"style": "forest", "asset_profile": "forest", "size": [W, H], "tile_px": 80,
               "sources": {"ground": str(GROUND), "assets": str(ASSETS)}, "pieces": [], "monsters": monsters}
probe = Path(__file__).with_name("probe.json")
probe.write_text(json.dumps(style_probe))
scene = profiles.Scene(probe)
keep = Image.new("L", (W, H), 0)  # nothing may stand on these
pen = ImageDraw.Draw(keep)
for m in monsters:
    img, (ax, ay) = scene.monster_picture(m)
    x, y = m["feet"][0] - ax, m["feet"][1] - ay
    pen.rectangle([x - 36, y - 30, x + img.width + 36, y + img.height + 30], fill=255)
# the landmark, the two crossings and the places later units put their objects on
LANDMARK = (S(0, 0), [920, 480], [270, 321])
pen.rectangle([920 - 190, 480 - 340, 920 + 190, 520], fill=255)
for box in ((1640, 1440, 2330, 1980), (2790, 470, 3370, 920)):
    pen.rectangle(box, fill=255)
# maps.json objects (tile x, y, w, h): kept clear so they can be read and reached
OBJECTS = [(2, 21), (3, 23), (6, 25), (19, 4), (34, 16), (56, 30), (31, 3), (8, 31)]
for tx, ty in OBJECTS:
    pen.rectangle([tx * 80 - 30, ty * 80 - 60, tx * 80 + 110, ty * 80 + 100], fill=255)
# exits (west, east, south) and the two gate necks
for box in ((0, 1560, 260, 1860), (4900, 440, 5120, 780)):
    pen.rectangle(box, fill=255)
# the drawn ledges of the old mound: no extra ledge, and no tree that hides them
ledges = Image.new("L", (W, H), 0)
for box in ((255, 205, 445, 275), (545, 205, 738, 275)):
    ImageDraw.Draw(ledges).rectangle([*S(box[0], box[1]), *S(box[2], box[3])], fill=255)
# the walked clearings' hidden one: its cover decides what is seen there
pen.rectangle([4072, 1960, 4960, 2590], fill=255)

# --- the crossings -------------------------------------------------------------------------------------------------
DECKS = [{"file": "cau_mat.png", "at": [1690, 1512], "co_px": [600, 396]},
         {"file": "cau_mat.png", "at": [2850, 528], "co_px": [460, 340]}]
for n, d in enumerate(DECKS):
    d["water_shadow"] = {"offset": [22, 36], "strength": 130, "blur": 12}
    (x, y), (w, h) = d["at"], d["co_px"]
    rail = [w, round(136 * w / 656)]
    piece("cau_lan_can_sau.png", (x + w // 2, y + 8), nhom=f"cau-{n}", co=rail)
    piece("cau_lan_can_truoc.png", (x + w // 2, y + h + 28), nhom=f"cau-{n}", co=rail)

# --- built things --------------------------------------------------------------------------------------------------
lm = piece("adv_map_forest_landmark_stone_ring.png", (920, 480), nhom="moc", co=[300, 357])
# old walls closing the two locked pockets
piece("kho_vach_sau.png", (2515, 150), nhom="kho-bac", co=[760, 168])
piece("kho_vach_trai.png", (2128, 390), nhom="kho-bac", scale=0.7)
piece("kho_vach_phai.png", (2905, 390), nhom="kho-bac", scale=0.7)
# the old arch over the way to the tunnels
ax_, ay_ = 3566, 2640
piece("cong_cot_trai.png", (ax_ - 228, ay_), nhom="cong-vom")
piece("cong_cot_phai.png", (ax_ + 228, ay_), nhom="cong-vom")
piece("cong_vom.png", (ax_, ay_ - 308), lop=3, nhom="cong-vom", co=[600, 183])
# the hidden clearing: a leaf cover that opens, and the hint at its neck
piece("phu_khu_an.png", (4512, 2570), lop=4, nhom="khu-an", co=[890, 572], an_khi="khu-an")
piece("goi_y_loi_an.png", (4466, 1990), nhom="khu-an", an_khi="khu-an")

built = len(pieces)


def solid_at(e):
    a, (x, y) = alpha_at(e)
    layer = Image.new("L", (W, H), 0)
    layer.paste(a, (x, y))
    return layer


for e in pieces:
    if e["nhom"] in ("kho-bac", "kho-da", "cong-vom"):
        ImageDraw.Draw(keep).rectangle(solid_at(e).getbbox() or (0, 0, 0, 0), fill=255)

feet_taken = []


def free(x, y, gap, squash=1.35):
    return all((x - u) ** 2 + ((y - v) * squash) ** 2 >= (gap * q) ** 2 for u, v, q in feet_taken)


def candidates(step, jitter, y0=0, y1=H + 40):
    pts = [(x + rng.randint(-jitter, jitter), y + rng.randint(-jitter, jitter))
           for y in range(y0, y1, step) for x in range(0, W + 1, step)]
    rng.shuffle(pts)
    return pts


def try_piece(e, limits, ledge_max=0.02):
    ok = share(keep, e) <= 0.004 and share(earth, e) <= limits[0] and share(water, e) <= limits[1] and share(ledges, e) <= ledge_max
    if not ok:
        pieces.remove(e)
        counts[e["file"][:-4]] -= 1
    return ok


# --- big trees (trunk + crown), then young trees -----------------------------------------------------------------
BIG = {"a": ((0, -318), 1.0), "b": ((-16, -232), 1.0)}
trees = 0
for x, y in candidates(66, 28):
    if fraction(grass, (x - 90, y - 70, x + 90, y + 16)) < 0.9 or not free(x, y, 250):
        continue
    for kind, k in rng.sample([("a", 1.0), ("b", 1.0), ("a", 0.82), ("b", 0.84)], 4):
        (dx, dy), _ = BIG[kind]
        lat = rng.random() < 0.5
        group = f"cay-{trees:03d}"
        trunk = piece(f"cay_lon_{kind}_than.png", (x, y), lat=lat, nhom=group, scale=k)
        if not try_piece(trunk, (0.09, 0.02)):
            continue
        crown = piece(f"cay_lon_{kind}_tan.png", (x + round((-dx if lat else dx) * k), y + round(dy * k)), lop=3, lat=lat, nhom=group,
                      scale=k)
        if not try_piece(crown, (0.08, 0.2)):
            pieces.remove(trunk)
            counts[trunk["file"][:-4]] -= 1
            continue
        feet_taken.append((x, y, 1.0))
        trees += 1
        break

young = 0
for x, y in candidates(52, 22):
    if fraction(grass, (x - 50, y - 44, x + 50, y + 12)) < 0.9 or not free(x, y, 165):
        continue
    e = piece(rng.choice(["cay_nho_a.png", "cay_nho_b.png"]), (x, y), lat=rng.random() < 0.5, scale=rng.choice([0.8, 0.95, 1.05]))
    if try_piece(e, (0.07, 0.03)):
        feet_taken.append((x, y, 0.8))
        young += 1

# --- undergrowth: bushes, ferns, rocks in what is still bare of the blocked ground ---------------------------------
for x, y in candidates(58, 24):
    if fraction(grass, (x - 34, y - 34, x + 34, y + 8)) < 0.85 or not free(x, y, 120):
        continue
    name = rng.choice(["bui_a.png"] * 4 + ["bui_b.png"] * 4 + ["bui_c.png"] * 3 + ["da_a.png", "da_b.png", "da_c.png"])
    e = piece(name, (x, y), lat=rng.random() < 0.5, scale=rng.choice([0.85, 1.0, 1.15]) if name.startswith("bui") else rng.choice([0.8, 1.0]))
    if try_piece(e, (0.16, 0.05)):
        feet_taken.append((x, y, 0.55))

# --- edges: rocks and ferns where the grass meets the earth, reeds where it meets the water -------------------------
near_earth = earth.resize((W // 4, H // 4)).filter(ImageFilter.MaxFilter(15)).resize((W, H))
near_water = water.resize((W // 4, H // 4)).filter(ImageFilter.MaxFilter(15)).resize((W, H))


def edge_fill(near, names, count, gap, limits, y_lift=0):
    placed = 0
    for x, y in candidates(46, 20, 30, H - 10):
        if placed >= count:
            break
        if not (0 <= x < W and 0 <= y < H) or near.getpixel((x, y)) < 128 or grass.getpixel((x, y)) < 128 or not free(x, y, gap):
            continue
        name = rng.choice(names)
        e = piece(name, (x, y + y_lift), lat=rng.random() < 0.5, scale=rng.choice([0.85, 1.0]))
        if try_piece(e, limits):
            feet_taken.append((x, y, 0.45))
            placed += 1


edge_fill(near_water, ["lau_say_a.png", "lau_say_b.png"], 34, 130, (0.2, 0.3))
edge_fill(near_water, ["da_a.png", "da_b.png", "da_c.png", "da_b.png"], 16, 150, (0.12, 0.3))
edge_fill(near_earth, ["bui_b.png", "bui_c.png", "da_a.png", "bui_a.png"], 70, 110, (0.3, 0.05))

# the drawn ledges are broken up by a bush or a rock at their foot, never by another ledge
for n, (x, y) in enumerate([(668, 702), (1085, 668), (1470, 690), (1845, 640)]):
    piece(["da_b.png", "bui_a.png", "bui_c.png", "da_c.png"][n], (x, y), lat=n % 2 == 0, scale=0.8)


# --- ground cover (layer 1): flowers and pebbles along the edges of the earth, lily pads on the pond ----------------
def ground_cover(names, count, mask, min_share, gap, region=None):
    spots, tries = [], 0
    while len(spots) < count and tries < 20000:
        tries += 1
        x0, y0, x1, y1 = region or (60, 80, W - 60, H - 30)
        x, y = rng.randint(x0, x1), rng.randint(y0, y1)
        if mask.getpixel((x, y)) < 128 or any((x - u) ** 2 + (y - v) ** 2 < gap ** 2 for u, v in spots):
            continue
        e = piece(rng.choice(names), (x, y), lop=1, lat=rng.random() < 0.5, scale=rng.choice([0.75, 0.9]))
        if share(keep, e) > 0.0 or share(mask, e) < min_share or share(ledges, e) > 0:
            pieces.remove(e)
            counts[e["file"][:-4]] -= 1
            continue
        spots.append((x, y))


edge_band = ImageChops.multiply(earth, grass.resize((W // 4, H // 4)).filter(ImageFilter.MaxFilter(23)).resize((W, H)))
ground_cover(["hoa_thap_a.png", "hoa_thap_b.png", "hoa_thap_c.png"], 34, edge_band, 0.45, 260)
ground_cover(["soi_a.png", "soi_b.png"], 26, edge_band, 0.45, 300)
ground_cover(["la_sen_a.png", "la_sen_b.png"], 4, water, 0.96, 230, (2150, 960, 2900, 1380))

# --- the scene profile ----------------------------------------------------------------------------------------------
P = lambda pts: [[round(x * K / 2), round(y * K / 2)] for x, y in pts]
data = {
    "note": "Deep Forest, the whole map (map_forest_deep, 64x36). Source px at 80 per tile; the pack and the walk block are in game px "
            "(half). The ground painting is the only terrain: no tile or edge pictures, no loose ledge on a drawn one. Monsters are one "
            "per group of content/adventure/maps.json, for viewing only (the game places its own). Walk areas are a stand-in until the "
            "walk unit traces them. Source pictures live outside git.",
    "style": "forest",
    "asset_profile": "forest",
    "size": [W, H],
    "tile_px": 80,
    "sources": {"ground": "art_inbox/.codex/map-2d/nen-rung-sau/chon/nen-4096.png", "assets": "art_inbox/.codex/map-2d/rung-sau-asset"},
    "decks": DECKS,
    "pieces": pieces,
    "monsters": monsters,
    "corruption": {"rgb": [74, 20, 98], "strength": 92, "blur": 40, "stains": [
        [m["feet"][0], m["feet"][1] - 8, 230 if m["species"] == "wolf_alpha" else 130, 64 if m["species"] == "wolf_alpha" else 36]
        for m in monsters]},
    "light": {
        "shadow_rgb": [30, 24, 40], "water_blue_over_red": 18,
        "dapple": {"seed": 11, "count": 3900, "radius": [7, 20], "strength": [50, 120], "rgb": [104, 84, 56]},
        "grade": {"multiply": [248, 242, 247], "sun": [30, 20, 6], "shade": [226, 222, 244]},
        "glows": [
            {"note": "warm pools on the open ground, kept weak and beside the creatures", "rgb": [255, 214, 150], "blur": 170, "spots": [
                [600, 1700, 600, 240, 20], [1900, 420, 330, 220, 15], [2400, 720, 440, 220, 14], [3200, 1700, 560, 260, 16],
                [4300, 900, 520, 280, 18], [4300, 1420, 340, 360, 14], [900, 2400, 420, 300, 16], [2560, 2420, 400, 260, 14]]},
            {"note": "cool mist over the river", "rgb": [150, 168, 205], "blur": 80, "spots": [
                [3180, 220, 180, 260, 22], [2480, 1180, 360, 200, 24], [1900, 2200, 180, 280, 22], [1760, 2760, 220, 160, 22]]}],
        "shafts": {"rgb": [255, 226, 168], "blur": 46, "beams": [
            [100, 150, 1900, 28], [1250, 90, 1500, 20], [1850, 210, 2200, 22], [2500, 100, 1700, 18], [3300, 170, 2100, 20],
            [4150, 120, 1600, 16]]},
        "vignette": {"strength": 82, "rgb": [20, 16, 34], "blur": 260}},
    "walk": {
        "cell": 10, "earth_red_over_green": 9, "start": [100, 860], "hidden_area": P([(1590, 750), (1935, 750), (1935, 1005), (1590, 1005)]),
        "areas": [P([(0, 600), (700, 600), (1290, 600), (1290, 740), (700, 740), (0, 740)])]},
}
lines = ["{"]
keys = list(data)
for i, k in enumerate(keys):
    tail = "," if i + 1 < len(keys) else ""
    v = data[k]
    if k in ("pieces", "monsters", "decks"):
        body = ",\n".join("    " + json.dumps(x) for x in v)
        lines.append(f'  "{k}": [\n{body}\n  ]{tail}')
    else:
        lines.append(f'  "{k}": {json.dumps(v)}{tail}')
lines.append("}")
OUT.write_bytes(("\n".join(lines) + "\n").encode("utf-8"))
from collections import Counter  # noqa: E402

print(len(pieces), "pieces;", "trees", trees, "young", young)
print(sorted(Counter(p["file"] for p in pieces).items()))
