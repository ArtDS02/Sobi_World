"""Reads a shipped 2D map pack (public/assets/maps2d) for walkGrid.py and walkAudit.py: its painting, what stands on it and the foot
of each thing, cells of 10 game px."""

import io
import json
import re
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree

CELL = 10
WALK = ".,=^sc"
PACKS = Path("public/assets/maps2d")
SCENES = Path("scripts/art/map2d/scenes")
# Plants and small things the party walks through: they never block, whatever tile they stand on.
SOFT = re.compile(r"foliage|co_dam|hoa_|lau_say|soi_[ab]$|bui_|la_sen|bong|vet_|nam_nau|ke_chim|ken_to|re_da_troi|re_troi|dem_chan")
DECK_SIDE = {"map_coast_whirl": 42}  # the empty margin of the deck's picture, game px (5 elsewhere)
FLAT = re.compile(r"stone__(mau__da_b|rung__da_phang|bien__da_bo|dinh_giong__granit)")
RAIL = re.compile(r"lan_can")


def areas():
    data = json.loads(Path("content/adventure/maps.json").read_text(encoding="utf-8"))["maps"]
    return {m["id"]: m for m in data}


MOVABLE = dict(chest="chests", node="nodes", puzzle="puzzles", spring="springs", npc="npcs", lore="lore")


def stands(area):
    """{(kind, id): foot (game px)} of the things maps.json places by themselves: the game draws them there, wherever the pack was baked
    (src/areas/adventure/logic/map2d/placeObjects.ts)."""
    t = area["tile"]
    out = {(kind, o["id"]): ((o["x"] + 0.5) * t, (o["y"] + 1) * t) for kind, key in MOVABLE.items() for o in area[key]}
    if area.get("shrine"):
        out["shrine", area["shrine"]["id"]] = ((area["shrine"]["x"] + 1) * t, (area["shrine"]["y"] + 2) * t)
    return out


def ellipse(shape, cx, cy, rx, ry):
    """Cells whose middle lies in the oval (game px)."""
    ys, xs = np.mgrid[0 : shape[0], 0 : shape[1]]
    return (((xs + 0.5) * CELL - cx) / rx) ** 2 + (((ys + 0.5) * CELL - cy) / ry) ** 2 <= 1


class Pack:
    def __init__(self, name):
        self.name = name
        self.data = json.loads((PACKS / name / "scene.json").read_text(encoding="utf-8"))
        raw = (PACKS / name / "pictures.bin").read_bytes()
        end = raw.index(b"\n")
        self.raw, at = {}, end + 1
        for key, size in json.loads(raw[:end]):
            self.raw[key] = raw[at : at + size]
            at += size
        self.w, self.h = self.data["width"], self.data["height"]
        self.shape = (self.h // CELL, self.w // CELL)
        self.stands = stands(areas()[name])
        self.taken = {o["file"] for o in self.data.get("objects", [])}
        self.pieces = [p for p in self.data["pieces"] if not p.get("monster") and not p.get("variantOf") and p["key"] not in self.taken]

    @lru_cache(maxsize=None)
    def picture(self, key):
        return Image.open(io.BytesIO(self.raw[self.data["files"][key]])).convert("RGBA")

    @lru_cache(maxsize=None)
    def alpha(self, key, w, h):
        return np.asarray(self.picture(key).getchannel("A").resize((max(1, round(w)), max(1, round(h)))), dtype=np.uint8)

    def kind(self, piece):
        return re.sub(r"\.png$", "", piece.get("file") or "")

    # --- what is painted ---

    def looks(self):
        """Colour of every cell of the ground (blue-red, green-magenta, light) and how rough it is."""
        img = self.picture("nen").convert("RGB").resize((self.shape[1] * 2, self.shape[0] * 2), Image.Resampling.BOX)
        a = np.asarray(img, dtype=float)
        a = a.reshape(self.shape[0], 2, self.shape[1], 2, 3).mean((1, 3))
        a = nd.uniform_filter(a, (3, 3, 1), mode="nearest") * 0.6 + a * 0.4
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        light = (r + g + b) / 3
        rough = nd.generic_gradient_magnitude(light, nd.sobel) / 8
        return np.stack([b - r, 1.4 * (g - (r + b) / 2), 0.55 * light, 0.3 * nd.uniform_filter(rough, 3)], -1)

    def ground_like(self, area, way):
        """Cells painted like the ways around them, not like the water, cloud, cliff or wall of this map."""
        look = self.looks()
        rows = area["terrain"]
        k = area["tile"] // CELL
        up = lambda grid: np.repeat(np.repeat(grid, k, 0), k, 1)
        kinds = {c: up(np.array([[t in c for t in row] for row in rows])) for c in ("~w", "F#")}
        yy, xx = np.mgrid[0 : self.shape[0], 0 : self.shape[1]]
        full = np.concatenate([look, 0.12 * xx[..., None], 0.12 * yy[..., None]], -1)
        bridge = up(np.array([[t == "=" for t in row] for row in rows]))
        good = nd.binary_erosion(way, iterations=3, border_value=1) & ~bridge
        good_pts = full[good]
        tree = cKDTree(good_pts)
        bad = []
        for name, mask in kinds.items():
            inner = nd.binary_erosion(mask, iterations=3, border_value=1) & ~self.covered()
            pts = full[inner]
            if len(pts):  # ground left open under a wood looks like a way: it teaches nothing
                far = tree.query(pts, k=5)[0].mean(1)
                pts = pts[far > (7 if name == "~w" else 9)]
            if len(pts) > 30:
                bad.append(pts)
        if not bad:
            return np.ones(self.shape, bool)
        near_bad = cKDTree(np.concatenate(bad)).query(full.reshape(-1, full.shape[-1]), k=5)[0].mean(1)
        near_good = tree.query(full.reshape(-1, full.shape[-1]), k=5)[0].mean(1)
        like = (near_good < near_bad * 1.05).reshape(self.shape)
        return nd.median_filter(like, 5)

    @lru_cache(maxsize=None)
    def covered(self):
        """Cells hidden under a tree, a bush or a rock: what the player sees there is not open ground."""
        acc = np.zeros((self.h, self.w), np.uint8)
        for p in self.pieces:
            if p["layer"] >= 2 and not p.get("onlyOpen") and not RAIL.search(self.kind(p)):
                self._paste(acc, p)
        return (acc > 110).reshape(self.shape[0], CELL, self.shape[1], CELL).mean((1, 3)) > 0.55

    def _paste(self, acc, p):
        a = self.alpha(p.get("pic") or p["key"], p["w"], p["h"])
        x, y = round(p["x"] - p["ax"]), round(p["y"] - p["ay"])
        x0, y0 = max(x, 0), max(y, 0)
        x1, y1 = min(x + a.shape[1], self.w), min(y + a.shape[0], self.h)
        if x1 > x0 and y1 > y0:
            part = acc[y0:y1, x0:x1]
            np.maximum(part, a[y0 - y : y1 - y, x0 - x : x1 - x], out=part)

    # --- what stands ---

    def box(self, p):
        """The drawn part of a picture, game px: left, top, right, bottom."""
        a = self.alpha(p.get("pic") or p["key"], p["w"], p["h"]) > 128
        rows, cols = np.flatnonzero(a.any(1)), np.flatnonzero(a.any(0))
        x, y = p["x"] - p["ax"], p["y"] - p["ay"]
        return x + cols[0], y + rows[0], x + cols[-1] + 1, y + rows[-1] + 1

    def foot(self, p, key=None):
        """(left, right, bottom) of the lowest part of a picture, game px, or None."""
        a = self.alpha(key or p.get("pic") or p["key"], p["w"], p["h"]) > 128
        rows = np.flatnonzero(a.any(1))
        if not len(rows):
            return None
        base = rows[-1]
        low = a[max(0, base - max(6, round((base - rows[0]) * 0.16))) : base + 1].any(0)
        cols = np.flatnonzero(low)
        x, y = p["x"] - p["ax"], p["y"] - p["ay"]
        return x + cols[0], x + cols[-1] + 1, y + base + 1

    def solids(self):
        """(centre x, centre y, half width, half depth) of every standing thing that blocks, biggest first."""
        out = []
        for p in self.pieces:
            kind = self.kind(p)
            if p.get("onlyOpen") or p.get("hiddenCover"):
                continue
            if p["layer"] == 1 and FLAT.search(kind) and p["w"] >= 58 and p["h"] >= 40:  # a low rock the party is drawn over: all of it blocks
                box = self.box(p)
                out.append(((box[0] + box[2]) / 2, (box[1] + box[3]) / 2 + 2, (box[2] - box[0]) * 0.46, (box[3] - box[1]) * 0.42, kind))
            if p["layer"] != 2:
                continue
            rail = RAIL.search(kind)
            if not rail and (SOFT.search(kind) or p["w"] < 40):
                continue
            foot = self.foot(p)
            if foot is None:
                continue
            left, right, base = foot
            half = (right - left) / 2
            if rail:
                if p["h"] > p["w"]:  # beside a bridge that runs up the map: the whole rail is its foot
                    x0, y0, x1, y1 = self.box(p)
                    out.append(((x0 + x1) / 2, (y0 + y1) / 2 + 12, 4, (y1 - y0) / 2 - 14, "rail"))
                else:
                    out.append(((left + right) / 2, base - 6, half - 4, 4, "rail"))
                continue
            trunk = re.search(r"bark.*than|sapling|cay_", kind)
            rx = max(10, half * (0.5 if trunk else 0.86))
            ry = min(max(8, rx * 0.5), 30 if half < 70 else 44)
            out.append(((left + right) / 2, base - ry - 1, rx, ry, kind))
        return out

    def feet(self):
        """Cells under the feet of what stands."""
        out = np.zeros(self.shape, bool)
        for cx, cy, rx, ry, kind in [*self.solids(), *self.things().values()]:
            if kind == "rail":
                x0, x1, y0, y1 = (int(v // CELL) for v in (cx - rx, cx + rx, cy - ry, cy + ry))
                out[max(y0, 0) : y1 + 1, max(x0, 0) : x1 + 1] = True
            else:
                out |= ellipse(self.shape, cx, cy, rx, ry)
        return out

    def things(self):
        """The same for the usable things that stay where they are, from their pictures (gates, exits and portals come and go)."""
        out = {}
        for o in self.data.get("objects", []):
            if o["kind"] in ("gate", "exit", "portal") or o["state"] in ("open", "on"):
                continue
            x, y = self.stands.get((o["kind"], o["id"]), o["chan"])
            p = dict(o, x=x, y=y, key=o["file"])
            lab, n = nd.label(self.alpha(p["key"], p["w"], p["h"]) > 128) if o["kind"] == "prop" else (None, 1)
            parts = [b for b in nd.find_objects(lab) if b[1].stop - b[1].start >= 14 and b[0].stop - b[0].start >= 24] if n > 1 else []
            if len(parts) > 2:  # stones in a ring: each on its own foot, the middle is open
                for i, (rows, cols) in enumerate(parts):
                    rx = max(12, (cols.stop - cols.start) * 0.46)
                    out[f'{o["id"]}:{i}'] = (p["x"] - p["ax"] + (cols.start + cols.stop) / 2, p["y"] - p["ay"] + rows.stop - 9, rx, 8, "stone")
                continue
            foot = self.foot(p)
            if foot:
                left, right, base = foot
                rx = max(14, (right - left) / 2 * (0.7 if o["kind"] in ("npc", "node") else 0.92))
                ry = min(max(12, rx * 0.55), 40)
                out[f'{o["kind"]}:{o["id"]}'] = ((left + right) / 2, base - ry - 1, rx, ry, o["kind"])
        return out

    # --- bridges ---

    def decks(self):
        """Cells of the bridge decks (the scene profile places them at two px to a game px)."""
        path = SCENES / f"{self.name}.json"
        if self.name == "map_forest_deep":
            path = SCENES / "forest_deep.json"
        out = np.zeros(self.shape, bool)
        for d in json.loads(path.read_text(encoding="utf-8")).get("decks") or []:
            x, y = (v / 2 for v in d["at"])
            w, h = (v / 2 for v in d["co_px"])
            side = DECK_SIDE.get(self.name, 5)
            top, low = y + 9, y + h - 9
            for p in self.pieces:  # a deck ends at its rails
                if RAIL.search(self.kind(p)) and p["w"] > p["h"] and abs(p["x"] - x - w / 2) < w / 2:
                    base = self.box(p)[3]
                    top, low = (max(top, base - 10), low) if "sau" in self.kind(p) and base < y + h / 2 else (top, low)
            out[int(top // CELL) : int(low // CELL), int((x + side) // CELL) : int((x + w - side) // CELL) + 1] = True
        return out
