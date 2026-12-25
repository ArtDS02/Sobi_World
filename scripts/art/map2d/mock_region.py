"""Completes the short object list of a map (mocks/<map>.json with a "region") from what its whole region shares
(mocks/regions.json) and from maps.json: barriers and gates as wide as the painted way, covers, bridges with rails, chests,
springs, people, the growth of the region and a colour grade measured on the approved mock. Used by follow_mock.py.

A short list only says what is special about the map, units in tiles:
  put      {name: "x,y x,y*1.2 x,y~ x,y!"}   *size, ~mirrored, ^ in front of others, ! stays exactly there (default: moved off the way)
  objects  {object id: name or [name, wide]}  what the region's defaults do not give
  bridges  [[x, y, w, h, "h" or "v"], ...]    default: those in mocks/base.json
  landmark {"scale": n} or {"put": {...}}     default: the pictures and spots in mocks/base.json
  fill     rules laid before the region's own; "clear", "grade", "retouch" as in follow_mock.py
A name is "<set>/<picture>"; the kind in front of the file name is looked up."""

import json
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageStat

import mock_guide
import profiles

HERE = Path(__file__).resolve().parent
STORE = profiles.ROOT / "art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure"
MOCKS = STORE / "mau-hoan-thien"
FLAT = ("accent__",)
SIDES = {"h": "ngang", "v": "doc"}


@lru_cache(maxsize=None)
def pictures():
    """{"<set>/<picture>": path} of every drawn object; a newer picture of the same name wins."""
    found = {}
    folders = [STORE / "dot-codex-20261219-08/xuat/kho", MOCKS / "map_forest_edge/vat", *sorted((MOCKS / "_vat").glob("*/ve"))]
    for folder in folders:
        for path in sorted(folder.glob("*__*__*.png")):
            _, group, name = path.stem.split("__", 2)
            found[f"{group}/{name}"] = path
    return found


def picture(name):
    if name not in pictures():
        raise profiles.ProfileError(f"no picture '{name}'")
    return pictures()[name]


@lru_cache(maxsize=None)
def shown(name):
    """Width and height of what shows, in tiles at the drawn size."""
    with Image.open(picture(name)) as im:
        x0, y0, x1, y1 = im.convert("RGBA").getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
    return (x1 - x0) / 80, (y1 - y0) / 80


def spread(name, x, y, w, h):
    """Place and size of a deck so that what shows of the picture, not its empty edge, fills the box."""
    with Image.open(picture(name)) as im:
        (wide, high), box = im.size, im.convert("RGBA").getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
    kx, ky = w * 80 / (box[2] - box[0]), h * 80 / (box[3] - box[1])
    return {"at": [round(x * 80 - box[0] * kx), round(y * 80 - box[1] * ky)], "co_px": [round(wide * kx), round(high * ky)]}


def file_of(name):
    return picture(name).name


def spots(text):
    """[(x, y, size, mirrored, fixed, in front)] of a "put" line."""
    out = []
    for word in text.split():
        fixed, flip, front = "!" in word, "~" in word, "^" in word
        at, _, size = word.replace("!", "").replace("~", "").replace("^", "").partition("*")
        x, y = at.split(",")
        out.append((float(x), float(y), float(size or 1), flip, fixed, front))
    return out


def put(table, scale=1.0, layer=None, **more):
    out = []
    for name, text in table.items():
        file = file_of(name)
        flat = file.startswith(FLAT) and "san_ho" not in file and "ke_chim" not in file
        for x, y, size, flip, fixed, front in spots(text):
            out.append({"file": file, "wide": round(shown(name)[0] * size * scale, 2), "layer": layer or (3 if front else 1 if flat else 2), "at": [[x, y]],
                        "flip": flip, "loose": not (fixed or flat), **more})
    return out


def two_shades(reds):
    """The red value between the overgrown and the trodden part of a way; -1 when the way has one shade only."""
    counts, total = [reds.count(v) for v in range(256)], len(reds)
    best, limit, low, low_sum, whole = 0, -1, 0, 0, sum(reds)
    for v, n in enumerate(counts):
        low, low_sum = low + n, low_sum + v * n
        if not total * 0.08 < low < total * 0.92:
            continue
        gap = (whole - low_sum) / (total - low) - low_sum / low
        if gap > 22 and low * (total - low) * gap * gap > best:
            best, limit = low * (total - low) * gap * gap, v
    return limit


def without_pockets(game):
    """The terrain with every spot nobody can walk to turned into blocked ground, so that it grows shut."""
    cells = [list(line) for line in game["terrain"]]
    todo = [(e["x"], e["y"]) for e in game["exits"]]
    seen = set(todo)
    while todo:
        x, y = todo.pop()
        for a, b in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if (a, b) not in seen and 0 <= b < len(cells) and 0 <= a < len(cells[0]) and cells[b][a] not in "#~F":
                seen.add((a, b))
                todo.append((a, b))
    return ["".join(c if c in "#~F" or (x, y) in seen else "#" for x, c in enumerate(line)) for y, line in enumerate(cells)]


class Region:
    def __init__(self, name, mock, game):
        # where the first version of the map had its landmark and its bridges
        self.base = json.loads((HERE / "mocks/base.json").read_text(encoding="utf-8"))[name]
        whole = json.loads((HERE / "mocks/regions.json").read_text(encoding="utf-8"))
        self.name, self.mock, self.game = name, mock, game
        self.region = whole["regions"][mock["region"]]
        self.gates = {**whole["gates"], **self.region.get("gates", {}), **mock.get("gates", {})}
        self.pairs, self.common = whole["puzzles"], whole["retouch"]
        self.shapes = mock_guide.auto_plan(game)["shapes"]

    # --- objects ---

    def across(self, pair, box, foot_y, x=None):
        """A pair of pictures (shut, open) drawn as wide (or as high) as the box they close."""
        w, h = shown(pair[0])
        side = pair[2] if len(pair) > 2 else "h"
        wide = max(box["w"] * 1.06, w * 0.5) if side == "h" else max((box["h"] + 0.3) * w / h, w * 0.7)
        at = [round(x if x is not None else box["x"] + box["w"] / 2, 2), round(foot_y, 2)]
        return at, [file_of(pair[0]), round(wide, 2)], [file_of(pair[1]), round(wide, 2)]

    def exits(self):
        cols, rows, out = self.game["cols"], self.game["rows"], {}
        for e, box in zip(self.game["exits"], self.shapes):
            side = "v" if e["w"] == 1 and e["x"] in (0, cols - 1) else "h"
            if e.get("lock"):
                pair = [*self.region["barrier"][side], side]
                foot = box["y"] + box["h"] + 0.1 if side == "v" else (3.0 if e["y"] == 0 else rows - 0.1)
                x = (1.4 if e["x"] == 0 else cols - 1.4) if side == "v" else None
                at, shut, free = self.across(pair, box, foot, x)
                out[e["id"]] = {"at": at, "states": {"locked": shut, "open": free}, "cut": True}
                continue
            name, size = self.region["post"]
            half = shown(name)[0] * size
            if side == "v":
                x = 0.9 if e["x"] == 0 else cols - 0.9
                feet = [(x, box["y"] + 0.5), (x, box["y"] + box["h"] + 0.5)]
            else:
                y = 2.2 if e["y"] == 0 else min(rows - 0.2, e["y"] + 1.2)
                feet = [(box["x"], y), (box["x"] + box["w"], y)]
            parts = [[file_of(name), round(half, 2), *f] for f in feet]
            out[e["id"]] = {"states": {"locked": parts, "open": parts}, "cut": True}
        return out

    def gate_looks(self):
        out = {}
        for g, box in zip(self.game["gates"], self.shapes[len(self.game["exits"]):]):
            side = "h" if g["w"] >= g["h"] else "v"
            if g["w"] == g["h"] == 1:
                cells, x, y = self.game["terrain"], g["x"], g["y"]
                side = "v" if cells[y - 1][x] in "#F" and cells[y + 1][x] in "#F" else "h"
            looks = self.gates.get(g["id"]) or self.gates[g["element"]]
            look = looks if isinstance(looks, list) else looks.get("small" if side == "h" and box["w"] < 5 and "small" in looks else side) or looks["h"]
            foot = g["y"] + g["h"] + 0.1 if side == "h" else box["y"] + box["h"]
            at, shut, free = self.across([*look, side], box, foot)
            out[g["id"]] = {"at": at, "states": {"closed": shut, "open": free}}
            front = self.mock.get("gate_front", {}).get(g["id"])  # a second pair standing before the first: bars before the light
            if front:
                _, bars, bent = self.across([*front, side], box, foot)
                out[g["id"]]["states"] = {s: [[*a, *at], [*b, at[0], round(at[1] + 0.02, 2)]] for s, a, b in (("closed", shut, bars), ("open", free, bent))}
        return out

    def small_things(self):
        game, region, out = self.game, self.region, {}
        for c in game["chests"]:
            kind = {"wood": "go", "silver": "bac", "gold": "vang", "hidden": "an"}[c["type"]]
            out[c["id"]] = {"states": {"closed": [file_of(f"chung/ruong_{kind}"), 2], "open": [file_of(f"chung/ruong_{kind}_mo"), 2]}}
        one = [("springs", region["spring"]), ("lore", region["lore"])]
        for key, (name, wide) in one:
            out.update({t["id"]: {"states": {"default": [file_of(name), wide]}} for t in game.get(key, [])})
        for n in game["nodes"]:
            name, wide = ("chung/diem_quang_ngoc", 2.1) if n["kind"] == "ore" else ("rung/thao_moc_trang", 1.6)
            out[n["id"]] = {"states": {"default": [file_of(name), wide]}}
        for p in game.get("puzzles", []):
            off = self.mock.get("puzzle") or region.get("puzzle")
            on, wide = self.pairs[off]
            out[p["id"]] = {"states": {"off": [file_of(off), wide], "on": [file_of(on), wide]}}
        for n, name in zip(game.get("npcs", []), self.mock.get("npcs", [])):
            out[n["id"]] = {"states": {"default": [file_of(name), round(shown(name)[0], 2)]}}
        ring = self.mock.get("portal", 3.1)  # how wide it is drawn
        out[game["id"]] = {"states": {"off": [file_of("chung/cong_dich_chuyen_tat"), ring], "on": [file_of("chung/cong_dich_chuyen_bat"), ring]}}
        for oid, look in self.mock.get("objects", {}).items():
            name, wide = look if isinstance(look, list) else (look, shown(look)[0])
            out[oid] = {"states": {"default": [file_of(name), wide]}}
        return out

    # --- covers, bridges, the landmark ---

    def covers(self):
        """Pictures side by side and row by row until the whole hidden place lies under them."""
        out, names = [], self.mock.get("cover") or self.region["cover"]
        for c in self.game["covers"]:
            w, h = shown(names[0])
            size = min(1.15, max(0.8, (c["w"] + 1.4) / w))
            wide, high = w * size, h * size
            across = max(1, round((c["w"] + 1.2 - wide) / (wide * 0.6) + 1.35)) if c["w"] + 1 > wide * 1.1 else 1
            down = max(1, round((c["h"] + 1.2 - high) / (high * 0.5) + 1.35)) if c["h"] + 1 > high else 1
            left, right = c["x"] - 0.6 + wide / 2, c["x"] + c["w"] + 0.6 - wide / 2
            top, low = c["y"] - 0.6 + high, c["y"] + c["h"] + 0.6
            n = 0
            for j in range(down):
                for i in range(across):
                    name = names[n % len(names)]
                    x = c["x"] + c["w"] / 2 if across == 1 else left + (right - left) * i / (across - 1)
                    y = low if down == 1 else top + (low - top) * j / (down - 1)
                    out.append({"file": file_of(name), "wide": round(wide * (0.95 if n % 3 == 1 else 1), 2), "layer": 4, "flip": (i + j) % 2 == 1,
                                "at": [[round(x + (0.5 if j % 2 else 0) * (across > 1), 2), round(y, 2)]], "cover": c["id"]})
                    n += 1
        return out

    def way(self, x, y, w, h):
        """"h" when the bridge is walked from left to right, "v" from top to bottom."""
        cells = self.game["terrain"]

        def free(a, b):
            return 0 <= b < len(cells) and 0 <= a < len(cells[0]) and cells[b][a] not in "#~F"

        ys, xs = range(round(y), round(y + h)), range(round(x), round(x + w))
        sides = sum(free(round(x) - 1, b) + free(round(x + w), b) for b in ys) / max(1, len(ys))
        ends = sum(free(a, round(y) - 1) + free(a, round(y + h)) for a in xs) / max(1, len(xs))
        return "h" if sides >= ends else "v"

    def bridges(self):
        spec, decks, rails = self.region.get("bridge"), [], []
        wanted = self.mock.get("bridges")
        if wanted is None:
            wanted = self.base["decks"]
        for x, y, w, h, *how in wanted:
            side = how[0] if how else self.way(x, y, w, h)
            look = spec[side]
            decks.append({"file": file_of(look["deck"]), **spread(look["deck"], x - 0.2, y - 0.2, w + 0.4, h + 0.4),
                          "water_shadow": {"offset": [22, 58], "strength": 215, "blur": 10}, "them": True})
            worn = self.mock.get("worn_bridges")  # {"ends": px, "tips": px}: earth over the ends, boards of uneven length
            if worn:
                ends, seed = (["left", "right"] if side == "h" else ["top", "bottom"]), round(x * 7 + y * 13)
                decks[-1].update({"end_blend": {"width": worn["ends"], "seed": seed, "sides": ends},
                                  "tips": {"deep": worn["tips"], "seed": seed, "across": "x" if side == "h" else "y"},
                                  "end_shadow": [{"offset": [9, 5], "blur": 4, "strength": 190, "on": "land"},
                                                 {"offset": [18, 12], "blur": 9, "strength": 105, "on": "land"}]})
            if side == "h" and "rails" in look:
                back, front = look["rails"]
                rails += [{"file": file_of(back), "wide": round(w + 0.7, 2), "layer": 2, "at": [[x + w / 2, y + 0.35]]},
                          {"file": file_of(front), "wide": round(w + 0.7, 2), "layer": 2, "at": [[x + w / 2, y + h + 0.45]]}]
            elif "rails" in look:
                for name, px in zip(look["rails"], (x + 0.05, x + w - 0.05)):
                    a, b = shown(name)
                    rails.append({"file": file_of(name), "wide": round(max(a * 0.7, (h + 0.8) * a / b), 2), "layer": 2, "at": [[px, y + h + 0.4]]})
            if "posts" in look:
                name, size = look["posts"]
                rails += [{"file": file_of(name), "wide": round(shown(name)[0] * size, 2), "layer": 2, "at": [[px, py]], "flip": px > x + 1}
                          for px in (x - 0.1, x + w + 0.1) for py in (y + 0.2, y + h + 0.3)]
        return decks, rails

    def landmark(self):
        spec = self.mock.get("landmark", {})
        old = self.base["landmark"]
        if "put" in spec:
            fresh = put({k: v + "!" for k, v in spec["put"].items()}, group="landmark")
            main = next((e for e in old if e.get("prop")), None)
            for i, e in enumerate(fresh):
                e["layer"] = 3 if e["file"].endswith("_tan.png") else 2
                if i == 0 and main:
                    e.update(id=main["id"], prop=main["prop"])
            return fresh
        size = spec.get("scale", 1.0)
        return [{**e, "wide": round(e["wide"] * size, 2), "group": "landmark"} for e in old]

    # --- colour ---

    def grade(self):
        """One grade that brings the ground painting to the light of the approved mock."""
        folder = MOCKS / self.name
        spec = {"color": 1.12, **self.region.get("grade", {}), **self.mock.get("grade", {})}
        by, trust = spec.pop("by", 1.16), spec.pop("trust", 0.8)
        size = (self.game["cols"], self.game["rows"])
        with Image.open(folder / "nen.png") as a, Image.open(folder / "ve/mau-1.png") as b:
            mine, theirs = a.convert("RGB").resize(size, Image.Resampling.BOX), b.convert("RGB").resize(size, Image.Resampling.BOX)
        mask = Image.new("L", size, 0)
        mask.putdata([255 if c not in "#~F=^" else 0 for line in self.game["terrain"] for c in line])
        now, goal = (ImageStat.Stat(im, mask).mean for im in (mine, theirs))
        ratio = [1 + (g / n - 1) * trust for g, n in zip(goal, now)]
        top = max(ratio)
        multiply = [round(255 * r / top) for r in ratio]
        light = sum(now) / 3 * sum(ratio) / 3 / top  # the way's brightness after the tint, and what it should become
        want = min(light * 1.3, max(light * 0.95, sum(now) / 3 * sum(ratio) / 3 - 6))
        spec.setdefault("multiply", multiply)
        spec.setdefault("contrast", [by, round((light * by - want) / (by - 1))])
        spec.setdefault("sun", [34, 26, 8])
        spec.setdefault("shade", [224, 224, 238])
        return spec

    def fill(self):
        rules = []
        for rule in [*self.mock.get("fill", []), *self.region["fill"]]:
            pick = []
            for name, wide, weight, *crown in rule["pick"]:
                top = [{**crown[0], "file": file_of(crown[0]["file"])}] if crown else []
                pick.append([file_of(name), wide, weight, *top])
            wider = self.mock.get("fill_gap", 1) if rule["gap"] >= 1.9 and rule.get("on") != "way" else 1  # a map thinner than its region
            rules.append({**rule, "pick": pick, "gap": round(rule["gap"] * wider, 2)})
        return rules

    def full(self):
        decks, rails = self.bridges()
        pieces = self.landmark() + rails + self.covers() + put(self.mock.get("put", {}))
        thin = set(self.mock.get("skip", []))
        kinds = {**self.exits(), **self.gate_looks(), **self.small_things()}
        looks = {**self.common, **self.region.get("retouch", {}), **self.mock.get("retouch", {})}
        return {**self.mock, "pieces": pieces, "objects": {k: v for k, v in kinds.items() if k not in thin}, "decks": decks, "fill": self.fill(),
                "clear": self.mock.get("clear", []), "grade": self.grade(), "retouch": looks, **{k: self.region[k] for k in ("clouds", "lava", "water_by_colour") if k in self.region},
                "dress": {start: [[file_of(n), *rest] for n, *rest in extra] for start, extra in self.region.get("dress", {}).items()}}


def complete(name, mock, game):
    return Region(name, mock, game).full()


def copy_list(mock):
    """The files a completed list uses, to be copied into the scene's store."""
    files = {p["file"] for p in mock["pieces"]} | {d["file"] for d in mock["decks"]}
    for spec in mock["objects"].values():
        for state in spec["states"].values():
            files |= {part[0] for part in (state if isinstance(state[0], list) else [state])}
    files |= {extra[0] for more in mock["dress"].values() for extra in more}
    for rule in mock["fill"]:
        for file, _, _, *crown in rule["pick"]:
            files |= {file, *(c["file"] for c in crown)}
    return {f: next(p for p in pictures().values() if p.name == f) for f in files if any(p.name == f for p in pictures().values())}
