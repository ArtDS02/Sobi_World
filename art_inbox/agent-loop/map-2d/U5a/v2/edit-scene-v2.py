"""U5a round 2: edits scenes/forest_deep.json, always starting from the v1 copy (safe to run again)."""
import json
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
REPO = Path(r"E:\AI_Project\Sobi_World\Sobi_World")
SCENE = REPO / "scripts/art/map2d/scenes/forest_deep.json"
ASSETS = REPO / "art_inbox/.codex/map-2d/rung-sau-asset"

data = json.loads((HERE / "forest_deep.v1.json").read_text(encoding="utf-8"))
pieces = data["pieces"]
by_id = {p["id"]: p for p in pieces}
counts = {}
for p in pieces:
    counts[p["file"][:-4]] = max(counts.get(p["file"][:-4], 0), int(p["id"].rsplit("-", 1)[1]))


def piece(file, chan, lop=2, lat=False, nhom=None, scale=1.0, co=None, **extra):
    stem = file[:-4]
    counts[stem] = counts.get(stem, 0) + 1
    if co is None:
        with Image.open(ASSETS / file) as i:
            co = [round(i.width * scale), round(i.height * scale)]
    e = {"id": f"{stem}-{counts[stem]:03d}", "file": file, "chan": list(chan), "lop": lop, "lat": lat, "nhom": nhom,
         "co_px": co, "neo_px": [co[0] // 2, co[1] - 8], **extra}
    pieces.append(e)
    return e


def place(e, chan, co):
    e.update(chan=list(chan), co_px=list(co), neo_px=[co[0] // 2, co[1] - 8])


SHADOW = [30, 24, 40]

# 1. the hidden clearing's cover: warmer, a cast shadow that leaves with it, a ragged rim and clumps of other sizes on it.
#    Layer 4 is drawn by foot y, so the flat cover takes the smallest y (same place on the map) and the clumps lie over it.
cover = by_id["phu_khu_an-001"]
top = cover["chan"][1] - cover["neo_px"][1]
cover["chan"][1] = 2000
cover["neo_px"][1] = 2000 - top
cover["bong_roi"] = {"offset": [34, 42], "blur": 16, "strength": 165, "rgb": SHADOW}


def clump(file, x, y, scale, lat=False):
    piece(file, (x, y), lop=4, lat=lat, nhom="khu-an", scale=scale, an_khi="khu-an",
          bong_roi={"offset": [18, 24], "blur": 9, "strength": 150, "rgb": SHADOW})


# on the cover: crowns and young trees of different sizes break the repeated leaf tufts
clump("cay_lon_b_tan.png", 4285, 2205, 0.52)
clump("cay_lon_a_tan.png", 4690, 2250, 0.62, True)
clump("cay_nho_a.png", 4500, 2372, 0.92)
clump("cay_lon_a_tan.png", 4262, 2432, 0.46, True)
clump("cay_nho_b.png", 4850, 2420, 0.86, True)
clump("cay_lon_b_tan.png", 4640, 2520, 0.50)
# along the rim: trunks along the lower edge, bushes of three sizes elsewhere
for file, x, y, scale, lat in [
    ("bui_a.png", 4112, 2140, 1.15, False), ("cay_nho_b.png", 4150, 2268, 0.74, False), ("bui_c.png", 4078, 2352, 1.25, True),
    ("cay_nho_a.png", 4128, 2560, 0.86, True), ("bui_b.png", 4236, 2602, 1.1, False), ("cay_nho_b.png", 4350, 2628, 0.82, False),
    ("bui_a.png", 4470, 2604, 0.9, True), ("cay_nho_a.png", 4590, 2650, 0.7, False), ("bui_c.png", 4730, 2610, 1.2, False),
    ("cay_nho_b.png", 4885, 2590, 0.9, True), ("bui_a.png", 4955, 2300, 1.2, True), ("bui_b.png", 4925, 2130, 1.0, False),
    ("cay_nho_a.png", 4860, 2160, 0.68, False), ("bui_c.png", 4722, 2068, 0.95, False), ("bui_a.png", 4590, 2096, 0.72, True),
    ("bui_b.png", 4318, 2066, 0.86, True), ("bui_c.png", 4215, 2096, 1.05, False)]:
    clump(file, x, y, scale, lat)

# 2. the stand-in landmark: soft outlines, calm moss (it is lit and shadowed stone by stone through the asset profile);
#    7. lily pads a little brighter; the cover leans to the warmth of the crowns beside it
data["retouch"] = {
    "adv_map_forest_landmark_stone_ring.png": {"soften_lines": {"size": 5, "amount": 0.85},
                                                "greens": {"hue": [40, 120], "sat": 0.5, "value": 0.98}, "balance": [1.0, 0.97, 0.915]},
    "phu_khu_an.png": {"balance": [1.08, 1.0, 0.86]},
    "la_sen_a.png": {"balance": [1.0, 1.02, 1.04]},
    "la_sen_b.png": {"balance": [1.0, 1.02, 1.04]},
}

# 3. the walls of the north pocket: side walls flush with the ends of the back wall and starting on it, their lower ends
#    under rocks and bushes, a firm band of shade on the side away from the sun
back, left, right = by_id["kho_vach_sau-001"], by_id["kho_vach_trai-001"], by_id["kho_vach_phai-001"]
place(back, (2515, 172), (860, 190))
place(left, (2146, 405), (122, 354))
place(right, (2884, 405), (122, 354))
back["bong"] = {"group": "wall", "offset": [30, 58], "strength": 170, "sweep": 8}
left["bong"] = {"group": "wall", "offset": [62, 28], "strength": 170, "sweep": 8}
right["bong"] = {"group": "wall", "offset": [56, 30], "strength": 170, "sweep": 8}
for file, x, y, scale, lat in [("da_b.png", 2122, 428, 0.8, False), ("bui_a.png", 2186, 436, 0.78, True),
                               ("da_c.png", 2905, 430, 0.55, True), ("bui_c.png", 2842, 440, 0.8, False),
                               ("bui_a.png", 2092, 176, 0.82, False), ("bui_c.png", 2086, 104, 0.68, True), ("bui_c.png", 2938, 180, 0.82, True)]:
    piece(file, (x, y), lat=lat, nhom="kho-bac", scale=scale)

# 4. the hint lies flat on the ground: layer 1 (casts no block shadow), pressed down, a hair of shade under each leaf
hint = by_id["goi_y_loi_an-001"]
hint["lop"] = 1
place(hint, (4466, 1990), (176, 126))
hint["bong_roi"] = {"offset": [3, 5], "blur": 3, "strength": 110, "rgb": SHADOW}

# 7. the two crossings (accepted art unchanged): shade on the water and at both ends, stones and tufts over the corners
for deck in data["decks"]:
    deck["water_shadow"] = {"offset": [30, 66], "strength": 225, "blur": 9}
    deck["end_shadow"] = [{"offset": [30, 22], "blur": 11, "strength": 165}, {"offset": [-14, 12], "blur": 8, "strength": 110}]
for file, x, y, scale, lat in [
    ("soi_b.png", 1672, 1962, 0.85, False), ("lau_say_a.png", 1712, 1985, 0.7, False), ("soi_a.png", 2318, 1958, 0.8, True),
    ("da_a.png", 1668, 1530, 0.72, False), ("soi_b.png", 2312, 1528, 0.7, True),
    ("soi_a.png", 2832, 912, 0.75, False), ("soi_b.png", 3336, 906, 0.7, True), ("da_a.png", 2836, 548, 0.65, True),
    ("soi_a.png", 3326, 546, 0.62, False)]:
    piece(file, (x, y), lat=lat, nhom="goc-cau", scale=scale)

# 8. lily pads: a little larger, with the water's edge around them
for p in pieces:
    if p["file"].startswith("la_sen_"):
        place(p, p["chan"], [round(v * 1.12) for v in p["co_px"]])
        p["vien_nuoc"] = {"offset": [10, 13], "blur": 5, "strength": 185, "rgb": [10, 22, 36], "ring": 2,
                          "ring_rgb": [150, 184, 196], "ring_strength": 62}

# 6. low things along the edges of the two empty clearings, off the road
for file, x, y, lop, scale, lat in [
    # south-west clearing
    ("soi_a.png", 470, 1998, 1, 0.85, False), ("hoa_thap_a.png", 560, 2010, 1, 0.8, True), ("bui_b.png", 372, 2072, 2, 0.8, False),
    ("da_a.png", 428, 2096, 2, 0.8, True), ("hoa_thap_c.png", 960, 2036, 1, 0.8, False), ("soi_b.png", 1030, 2090, 1, 0.75, True),
    ("lau_say_b.png", 1245, 2110, 2, 0.75, False), ("bui_a.png", 396, 2420, 2, 0.85, True), ("soi_a.png", 640, 2330, 1, 0.65, True),
    ("hoa_thap_b.png", 870, 2290, 1, 0.65, False), ("da_a.png", 1130, 2330, 2, 0.62, False),
    # south clearing, between the stream and the wood
    ("soi_b.png", 2010, 2010, 1, 0.8, False), ("hoa_thap_b.png", 2095, 2000, 1, 0.75, True), ("bui_a.png", 2440, 2050, 2, 0.72, False),
    ("da_a.png", 2505, 2072, 2, 0.7, True), ("hoa_thap_a.png", 2330, 2330, 1, 0.7, False), ("soi_a.png", 2420, 2280, 1, 0.65, True),
    ("lau_say_a.png", 1972, 2210, 2, 0.8, True)]:
    piece(file, (x, y), lop=lop, lat=lat, nhom="mep-bai", scale=scale)

# 5, 6, 9. light
light = data["light"]
light["bleed_edges"] = True
light["grade"] = {"multiply": [250, 245, 238], "sun": [32, 22, 5], "shade": [212, 212, 238]}
for group in light["glows"]:
    for spot in group["spots"]:
        spot[4] = round(spot[4] * (0.55 if "warm" in group["note"] else 0.45))
for beam in light["shafts"]["beams"]:
    beam[3] = round(beam[3] * 0.6)
light["ground_light"] = {
    "contrast": 1.08,
    "canopy": {"offset": [112, 80], "blur": 20, "strength": 185, "rgb": [128, 118, 154]},
    "sun": {"seed": 5, "blur": 13, "gain": [1.30, 1.23, 1.05], "patches": [
        # [x, y, rx, ry, strength] in source px: open ground, strongest toward the sun (top left)
        [1000, 440, 330, 170, 255], [1080, 330, 330, 190, 255], [1500, 880, 300, 200, 235], [330, 1640, 420, 130, 245], [1180, 1590, 300, 120, 220],
        [660, 2180, 300, 190, 225], [2250, 2140, 230, 150, 190], [2420, 330, 250, 130, 210], [2330, 840, 330, 150, 240],
        [3560, 800, 360, 150, 215], [2650, 1700, 330, 130, 225], [3300, 1780, 330, 120, 185], [3860, 1500, 240, 170, 175],
        [2950, 1180, 220, 150, 190], [4260, 760, 240, 120, 170], [4560, 1500, 260, 200, 150]]},
}
light["creature"] = {"overlay": 0.33, "contrast": 1.14, "brightness": 1.03, "color": 1.1,
                     "dark_edge": 200, "dark_rgb": [66, 52, 72], "rim": 170, "rim_rgb": [104, 86, 52]}
POP = {"gale_sparrow": {"brightness": 0.84, "contrast": 1.24, "rim": 215, "dark_edge": 235},
       "mossling": {"brightness": 1.07, "color": 1.04, "rim": 190, "contrast": 1.2},
       "thorn_sprout": {"brightness": 1.12, "color": 1.12, "rim": 215}}
for m in data["monsters"]:
    if m["species"] in POP:
        m["pop"] = POP[m["species"]]
data["note"] += (" Optional fields of scripts/art/map2d/dress.py and tone.py retouch are used: bong_roi, vien_nuoc, bong, "
                 "deck end_shadow, retouch, light.ground_light / creature / bleed_edges.")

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
SCENE.write_bytes(("\n".join(lines) + "\n").encode("utf-8"))
print(len(pieces), "pieces")
