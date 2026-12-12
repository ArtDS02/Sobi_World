"""U5a round 3: edits scenes/forest_deep.json and assets/forest.json, always starting from the v2 copies kept next to
this file (safe to run again)."""
import json
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
REPO = Path(r"E:\AI_Project\Sobi_World\Sobi_World")
sys.path.insert(0, str(REPO / "scripts/art/map2d"))

SCENE = REPO / "scripts/art/map2d/scenes/forest_deep.json"
ASSET_PROFILE = REPO / "scripts/art/map2d/assets/forest.json"
ASSETS = REPO / "art_inbox/.codex/map-2d/rung-sau-asset"
SHADOW = [30, 24, 40]
LANDMARK = "adv_map_forest_landmark_stone_ring.png"

data = json.loads((HERE / "forest_deep.v2.json").read_text(encoding="utf-8"))
profile = json.loads((HERE / "assets-forest.v2.json").read_text(encoding="utf-8"))
pieces = data["pieces"]
by_id = {p["id"]: p for p in pieces}
counts = {}
for p in pieces:
    counts[p["file"][:-4]] = max(counts.get(p["file"][:-4], 0), int(p["id"].rsplit("-", 1)[1]))


def piece(file, chan, lop=2, lat=False, nhom=None, scale=1.0, **extra):
    stem = file[:-4]
    counts[stem] = counts.get(stem, 0) + 1
    with Image.open(ASSETS / file) as i:
        co = [round(i.width * scale), round(i.height * scale)]
    e = {"id": f"{stem}-{counts[stem]:03d}", "file": file, "chan": list(chan), "lop": lop, "lat": lat, "nhom": nhom,
         "co_px": co, "neo_px": [co[0] // 2, co[1] - 8], **extra}
    pieces.append(e)
    return e


# --- 1. light: no sun patch without a crown over it, no warm pool without a source. The open ground keeps the painted
#        grain of the accepted ground; its light comes from the one grade (a broad warm-to-cool ramp from the sun at the
#        top left) and the shade of the crowns that really stand there.
light = data["light"]
gl = light["ground_light"]
gl.pop("sun", None)
gl.pop("contrast", None)
light["glows"] = [g for g in light["glows"] if "warm" not in g["note"]]
light["grade"] = {"multiply": [250, 245, 240], "sun": [40, 28, 8], "shade": [206, 206, 234]}

# --- 2. the three flat clearings: mid-size low clumps along their edges (off the road, clear of the monsters), and young
#        trees on the sunny side whose crown shade falls into the clearing
for file, x, y, lop, scale, lat in [
    # south-west clearing (source x 400-1000, y 2000-2700)
    ("cay_nho_b.png", 440, 2380, 2, 0.95, False), ("cay_nho_a.png", 560, 2070, 2, 0.8, True),
    ("bui_c.png", 520, 2610, 2, 1.25, False), ("bui_b.png", 720, 2690, 2, 1.25, True), ("da_c.png", 905, 2650, 2, 0.75, False),
    ("bui_a.png", 1000, 2205, 2, 1.15, False), ("lau_say_b.png", 470, 2160, 2, 1.0, False), ("hoa_thap_a.png", 650, 2125, 1, 1.05, True),
    ("da_b.png", 800, 2100, 2, 0.6, True), ("hoa_thap_c.png", 610, 2520, 1, 1.0, False),
    # south clearing between the stream and the wood (source x 1950-2500, y 2000-2400; mossling at 2133, 2293)
    ("cay_nho_b.png", 2390, 2015, 2, 0.85, True), ("bui_a.png", 2475, 2130, 2, 1.15, False), ("da_c.png", 2445, 2385, 2, 0.7, True),
    ("bui_c.png", 1975, 2575, 2, 1.0, False), ("lau_say_a.png", 1985, 2120, 2, 1.0, False), ("hoa_thap_b.png", 2290, 2140, 1, 1.0, False),
    # the strip between the north-west wood and the main road (source y 1300-1440)
    ("bui_b.png", 300, 1392, 2, 1.1, False), ("da_b.png", 620, 1405, 2, 0.7, False), ("bui_c.png", 905, 1385, 2, 1.0, True),
    ("lau_say_b.png", 1120, 1398, 2, 0.9, True), ("hoa_thap_c.png", 455, 1425, 1, 1.0, False), ("bui_a.png", 1330, 1380, 2, 0.95, False)]:
    piece(file, (x, y), lop=lop, lat=lat, nhom="mep-bai", scale=scale)

# --- 3. the stand-in landmark: the pale flat bases go, the two toy shrines go, one inner stone falls out of the ring and
#        the rest shift and change size, so it reads as an old ring of stones instead of an even icon. Moss calmer and
#        darker so the tall stones do not read as young pines at 960; stronger light / dark split on the stones.
rule = next(r for r in profile["assets"] if r["match"] == "adv_map_forest_landmark_*.png")
boxes = [[18, 62, 92, 228], [88, 4, 174, 166], [146, 72, 252, 206], [232, 8, 320, 164], [312, 80, 390, 238], [76, 188, 136, 304],
         [254, 188, 314, 308], [144, 216, 248, 366], [6, 254, 82, 400], [318, 258, 392, 398], [68, 334, 170, 472], [244, 326, 340, 470]]
moves = [[-6, 12, 0.9], [4, 0, 1.0], None, [-16, 14, 0.86], [8, -2, 1.02], [18, 4, 0.88],
         None, None, [10, -10, 1.06], [-12, 8, 0.78], [18, -12, 0.94], [-24, 2, 1.06]]
bodies = {"size": [397, 472], "boxes": boxes, "moves": moves,
          "base": {"hue": [40, 95], "sat_min": 30, "sat_max": 125, "value_min": 150, "share": 0.24, "grow": 5}, "min_piece": 40}
data["retouch"][LANDMARK] = {"soften_lines": {"size": 5, "amount": 0.85}, "greens": {"hue": [40, 120], "sat": 0.22, "value": 0.8},
                             "balance": [1.1, 1.05, 1.0], "bodies": bodies}
# a little larger, so the ring holds its place at 960 now that the shrines are gone
mark = by_id["adv_map_forest_landmark_stone_ring-001"]
mark.update(co_px=[360, 428], neo_px=[180, 420])
profile["shading"]["kinds"]["marker"] = {"side": 205, "rim": 150, "foot": 95, "sun": 245, "foot_reach": 0.22}

# --- 4. the crossings (accepted art unchanged): on the bank a tight dark contact shade only, the water keeps the deck's
#        offset shadow; the straight plank ends fade into the earth over a ragged band
for deck in data["decks"]:
    deck["end_shadow"] = [{"offset": [9, 5], "blur": 4, "strength": 190, "on": "land"},
                          {"offset": [18, 12], "blur": 9, "strength": 105, "on": "land"}]
    deck["water_shadow"] = {"offset": [22, 58], "strength": 215, "blur": 10}
    deck["end_blend"] = {"width": 30, "seed": 7, "sides": ["left", "right"]}

# --- 5. the hidden place's cover: no tree with its trunk and roots lying on the leaves (crowns instead), another crown
#        size in the middle-right, and clumps that rise above the straight top edge (kept off the hint at x 4378-4554)
CLUMP = {"offset": [18, 24], "blur": 9, "strength": 150, "rgb": SHADOW}


def clump(file, x, y, scale, lat=False):
    piece(file, (x, y), lop=4, lat=lat, nhom="khu-an", scale=scale, an_khi="khu-an", bong_roi=dict(CLUMP))


inside = ["cay_nho_a-082", "cay_nho_b-057", "cay_nho_a-085", "cay_nho_b-058"]
data["pieces"] = pieces = [p for p in pieces if p["id"] not in inside]
clump("cay_lon_b_tan.png", 4505, 2385, 0.62)
clump("cay_lon_a_tan.png", 4840, 2440, 0.5, True)
clump("cay_lon_b_tan.png", 4865, 2190, 0.46, True)
clump("cay_lon_a_tan.png", 4175, 2290, 0.42)
clump("cay_lon_b_tan.png", 4745, 2345, 0.52)
clump("bui_c.png", 4620, 2300, 1.1)
for file, x, y, scale, lat in [("bui_c.png", 4215, 2050, 1.2, True), ("cay_lon_a_tan.png", 4300, 2075, 0.4, False),
                               ("bui_a.png", 4630, 2045, 1.15, False), ("cay_lon_b_tan.png", 4720, 2080, 0.42, True),
                               ("bui_b.png", 4135, 2075, 1.1, False)]:
    clump(file, x, y, scale, lat)

# --- 6. the walls of the north pocket: one shadow along the whole U, darkest at the foot, thinning out; the back wall
#        also lays its own top outline on the floor of the pocket
by_id["kho_vach_sau-001"]["bong"] = {"group": "wall", "offset": [22, 34], "strength": 175, "sweep": 8, "fade": 0.45,
                                      "cast": {"strength": 150, "kx": 0.5, "ky": 0.34, "dx": 10}}
by_id["kho_vach_trai-001"]["bong"] = {"group": "wall", "offset": [112, 34], "strength": 180, "sweep": 12, "fade": 0.55}
by_id["kho_vach_phai-001"]["bong"] = {"group": "wall", "offset": [104, 34], "strength": 180, "sweep": 12, "fade": 0.55}

# --- 7. creatures: softer rims that follow their own alpha, less of a dark cut-out line and a lighter warm rim
light["creature"].update({"dark_edge": 130, "rim": 95, "edge_soft": {"smooth": 1.4, "dark_blur": 2.6, "rim_blur": 3.0}})

data["note"] = data["note"].replace("light.ground_light / creature / bleed_edges.",
                                    "light.ground_light / creature / bleed_edges, deck end_blend, wall fade / cast, retouch bodies.")
NL = chr(10)
lines = ["{"]
keys = list(data)
for i, k in enumerate(keys):
    tail = "," if i + 1 < len(keys) else ""
    v = data[k]
    if k in ("pieces", "monsters", "decks"):
        body = ("," + NL).join("    " + json.dumps(x) for x in v)
        lines.append(f'  "{k}": [{NL}{body}{NL}  ]{tail}')
    else:
        lines.append(f'  "{k}": {json.dumps(v)}{tail}')
lines.append("}")
SCENE.write_bytes((NL.join(lines) + NL).encode("utf-8"))

# the asset profile is edited by hand (one line per rule); here only check it matches what the retouch produced
import profiles  # noqa: E402

now = json.loads(ASSET_PROFILE.read_text(encoding="utf-8"))
landmark_rule = next(r for r in now["assets"] if r["match"] == "adv_map_forest_landmark_*.png")
made = profiles.Scene(SCENE).toned(LANDMARK).info["boxes"]
if landmark_rule["parts"]["boxes"] != made:
    print("UPDATE assets/forest.json landmark parts.boxes to:", json.dumps(made))
if now["shading"]["kinds"]["marker"] != profile["shading"]["kinds"]["marker"]:
    print("UPDATE assets/forest.json marker shading to:", json.dumps(profile["shading"]["kinds"]["marker"]))
print(f"pieces {len(pieces)}")
