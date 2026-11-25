# Straight toon band edges inside a crown's puffs (docs/agent-loop/forest-3d/design5-lookdev.md §A6 (19); C1b-3a v3 "gem"): on the
# sheet's cells, every crown pixel takes the nearest of its kind's five lookdev tones (ink, trunk and ground left out); each tone's
# region is magnified 4× (smoothed, so the pixel stairs do not read as edges), traced, and simplified to a polygon within 0.5 px
# (magnified). A circle of radius r then gives polygon edges shorter than 0.25 r (chord √(8 r · 0.5) < r / 4 for r ≥ 64 px
# magnified), so an edge longer than 0.25 r_puff with two different tones on its two sides is a straight band edge.
# The cells are best taken at 4× (kitSheet --ppt 256, `--up 1`): at 64 px a tile a puff is 7–15 px across its radius, too few for
# the 0.5 px test (a magnified small circle reads as straight runs).
# Usage: python scripts/art/forest3d/band_lines.py --cells <R>/sheet4x/cells --up 1 [--time day] [--json <R>/band_lines.json]
import argparse
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from tree_metrics import lab_of

TONES = {
    "L2": ["#B6CB4B", "#89AF46", "#699644", "#4C7943", "#375C42"],
    "L3": ["#B3C950", "#8CB149", "#679047", "#4F7646", "#3B5E42"],
    "L5": ["#ACBD47", "#8AA742", "#698B3E", "#4C6B38", "#314A2D"],
}
KIND_TONES = {"oak": "L2", "grove": "L3", "canopy": "L3", "sapling": "L5", "bush": "L5", "bushL": "L5"}
# Puff radius as a share of the crown's width on screen (half the measured clump size, compare_C1.json ≈ 0.13–0.2).
PUFF_R = 0.075
EPS = 0.5


def hex_lab(h):
    rgb = np.array([[[int(h[i:i + 2], 16) for i in (1, 3, 5)]]], dtype=np.uint8)
    return lab_of(rgb)[0, 0]


def count(path, tones, up):
    rgb = np.asarray(Image.open(path).convert("RGB"))
    lab = lab_of(rgb)
    pal = np.stack([hex_lab(h) for h in tones])
    d = np.linalg.norm(lab[..., None, :] - pal[None, None], axis=-1)
    lbl = d.argmin(-1)
    near = d.min(-1) < 14
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(int)
    leaf = near & (hsv[..., 0] >= 25) & (hsv[..., 0] <= 75) & (hsv[..., 1] > 60)
    if leaf.sum() < 200:
        return {"edges": 0, "puffR": 0}
    xs = np.nonzero(leaf.any(0))[0]
    r4 = PUFF_R * (xs.max() - xs.min()) * up
    big = cv2.resize(lbl.astype(np.uint8), None, fx=up, fy=up, interpolation=cv2.INTER_NEAREST)
    leafB = cv2.resize(leaf.astype(np.uint8), None, fx=up, fy=up, interpolation=cv2.INTER_NEAREST) > 0
    edges = []
    for k in range(5):
        m = ((lbl == k) & leaf).astype(np.float32)
        if m.sum() < 20:
            continue
        mb = cv2.resize(cv2.GaussianBlur(m, (3, 3), 0.7), None, fx=up, fy=up, interpolation=cv2.INTER_CUBIC) > 0.5
        cs, _ = cv2.findContours(mb.astype(np.uint8), cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
        for c in cs:
            if len(c) < 8:
                continue
            p = cv2.approxPolyDP(c, EPS, True)[:, 0, :].astype(float)
            for i in range(len(p)):
                a, b = p[i], p[(i + 1) % len(p)]
                L = np.hypot(*(b - a))
                if L <= 0.25 * r4:
                    continue
                n = np.array([a[1] - b[1], b[0] - a[0]]) / L
                ok = True
                tl = []
                for t in (0.3, 0.5, 0.7):
                    m0 = a + (b - a) * t
                    sides = []
                    for s in (-1.5 * up, 1.5 * up):
                        x, y = (m0 + n * s).round().astype(int)
                        if not (0 <= y < big.shape[0] and 0 <= x < big.shape[1]) or not leafB[y, x]:
                            ok = False
                            break
                        sides.append(int(big[y, x]))
                    if not ok:
                        break
                    tl.append(sides[0] != sides[1])
                if ok and all(tl):
                    edges.append(round(L / r4, 2))
    # Each edge is traced from both of its regions: count it once.
    return {"edges": len(edges) // 2, "longest": max(edges) if edges else 0, "puffR": round(r4 / up, 1)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cells", required=True)
    ap.add_argument("--time", default="day")
    ap.add_argument("--json")
    ap.add_argument("--up", type=int, default=4)
    a = ap.parse_args()
    out = {}
    for kind, t in KIND_TONES.items():
        for v in range(4):
            f = Path(a.cells) / f"{kind}_v{v}_{a.time}.png"
            if f.exists():
                out[f"{kind}_v{v}"] = count(f, TONES[t], a.up)
    total = sum(x["edges"] for x in out.values())
    for k, x in out.items():
        print(k, x)
    print("straight band edges > 0.25 r_puff:", total)
    if a.json:
        Path(a.json).write_text(json.dumps({"total": total, "cells": out}, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
