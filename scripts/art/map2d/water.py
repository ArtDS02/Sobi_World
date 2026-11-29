"""The water layer of a pack (design map-2d U5 §B8b): the picture of the stream (the baked ground cut to the water, so the game
can slide it) and the flow field the game moves it by. Pillow only; no art is drawn, nothing outside the water changes.

The mask is the painting's own water (`light.water_mask`) inside the traced `walk.water` polygons, minus what must stay still:
the bridge decks with their water shadow, and every fixed shadow (a rock's, a tree's). Pieces (lily pads, rocks, rails) are
their own pictures above the ground, so they never move with it. The flow at each corner of a 48 px grid is the local axis
of the stream (principal axis of the water within 144 px), turned to the downstream side: `walk.water_flow` [dx, dy] when
the profile says so, else from the mask's top end toward its bottom end.
"""

import math

from PIL import Image, ImageChops, ImageFilter

import light
import terrain_grid

CELL = 48  # game px of one flow cell
REACH = 144  # game px: how far around a corner the stream's axis is read
STEP = 8  # game px per sample of the coarse mask
MIN_SAMPLES = 12
FILE = "agua"


def _guide(coarse, spec):
    """The stream's overall downstream direction (a unit vector): from the profile, else top end of the water to its bottom end."""
    if spec.get("water_flow"):
        dx, dy = spec["water_flow"]
    else:
        rows = [(y, [x for x in range(coarse.width) if coarse.getpixel((x, y)) > 128]) for y in range(coarse.height)]
        rows = [(y, xs) for y, xs in rows if xs]
        n = max(1, len(rows) * 15 // 100)
        top, low = rows[:n], rows[-n:]
        mean = lambda part: (sum(sum(xs) / len(xs) for _, xs in part) / len(part), sum(y for y, _ in part) / len(part))
        (ax, ay), (bx, by) = mean(top), mean(low)
        dx, dy = bx - ax, by - ay
    length = math.hypot(dx, dy) or 1
    return dx / length, dy / length


def flow_field(raw, cols, rows, x0, y0, spec):
    """Flat [fx, fy, ...] for (cols + 1) x (rows + 1) corners of the cell grid whose top left lies at game px (x0, y0)."""
    coarse = raw.resize((raw.width // STEP, raw.height // STEP), Image.Resampling.BOX)
    px = coarse.load()
    guide = _guide(coarse, spec)
    reach = REACH // STEP
    flow = []
    for j in range(rows + 1):
        for i in range(cols + 1):
            cx, cy = (x0 + i * CELL) // STEP, (y0 + j * CELL) // STEP
            n = sx = sy = sxx = syy = sxy = 0
            for y in range(max(0, cy - reach), min(coarse.height, cy + reach + 1)):
                for x in range(max(0, cx - reach), min(coarse.width, cx + reach + 1)):
                    if px[x, y] > 128 and (x - cx) ** 2 + (y - cy) ** 2 <= reach * reach:
                        n += 1
                        sx, sy, sxx, syy, sxy = sx + x, sy + y, sxx + x * x, syy + y * y, sxy + x * y
            vx, vy = guide
            if n >= MIN_SAMPLES:
                mx, my = sx / n, sy / n
                a, b, c = sxx / n - mx * mx, syy / n - my * my, sxy / n - mx * my
                spread = math.hypot((a - b) / 2, c)
                strength = min(1.0, spread / max(1e-6, (a + b) / 2) * 1.5)
                angle = 0.5 * math.atan2(2 * c, a - b)
                ax, ay = math.cos(angle), math.sin(angle)
                if ax * guide[0] + ay * guide[1] < 0:
                    ax, ay = -ax, -ay
                vx, vy = strength * ax + (1 - strength) * guide[0], strength * ay + (1 - strength) * guide[1]
            length = math.hypot(vx, vy) or 1
            flow += [round(vx / length, 2), round(vy / length, 2)]
    return flow


def water_mask_game(scene, game, still):
    """(mask L at game size, raw mask before the still parts are taken out). `still`: L mask at game size of what must not move."""
    spec = scene.data["walk"]
    zone = terrain_grid.polygon_mask(game, spec["water"]).filter(ImageFilter.MaxFilter(25))
    painted = light.water_mask(scene.ground, scene.data["light"]["water_blue_over_red"]).resize(game, Image.Resampling.BOX)
    closed = painted.point(lambda v: 255 if v > 100 else 0).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))
    raw = ImageChops.multiply(closed, zone)
    kept = ImageChops.multiply(raw, ImageChops.invert(still.point(lambda v: 255 if v > 14 else 0).filter(ImageFilter.MaxFilter(5))))
    soft = kept.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(2.5))
    return soft.point(lambda v: max(0, min(255, (v - 90) * 255 // 110))), raw


def water_layer(scene, ground, still):
    """(RGBA picture of the water, pack entry) from the finished game-size ground and the still-mask; None when the profile has no water."""
    if not scene.data["walk"].get("water"):
        return None
    mask, raw = water_mask_game(scene, ground.size, still)
    box = mask.point(lambda v: 255 if v > 8 else 0).getbbox()
    if box is None:
        return None
    x0, y0 = box[0] // CELL * CELL, box[1] // CELL * CELL
    x1, y1 = min(ground.width, -(-box[2] // CELL) * CELL), min(ground.height, -(-box[3] // CELL) * CELL)
    picture = ground.convert("RGBA").crop((x0, y0, x1, y1))
    picture.putalpha(mask.crop((x0, y0, x1, y1)))
    cols, rows = -(-(x1 - x0) // CELL), -(-(y1 - y0) // CELL)
    wet = [j * cols + i for j in range(rows) for i in range(cols)
           if mask.crop((x0 + i * CELL, y0 + j * CELL, min(x1, x0 + (i + 1) * CELL), min(y1, y0 + (j + 1) * CELL))).getbbox()]
    entry = {"file": FILE, "x": x0, "y": y0, "w": x1 - x0, "h": y1 - y0, "cell": CELL, "cols": cols, "rows": rows,
             "flow": flow_field(raw, cols, rows, x0, y0, scene.data["walk"]), "cells": wet}
    return picture, entry
