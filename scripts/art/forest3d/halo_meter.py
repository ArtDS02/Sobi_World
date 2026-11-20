# The halo of a sprite in a game shot (docs/agent-loop/forest-3d/design.md §B U1.5, redefined in U1 v2 after the owner's report):
# inside a box around the sprite, the background is what grows from the box's border by small colour steps (the sprite's outline
# stops it); the sprite is the rest. The rim is the sprite's outermost pixels (`--rim` px, default 1: touching the background; 2 also
# takes the next ring). A rim pixel is HALO when
#   (a) it is brighter, by >= 0.12 relative luminance, than the mean of the sprite's pixels just inside it (the next 2 px, 5 x 5
#       window) — this art draws a dark ink line at its edge, so a light outer pixel is the backdrop's grey mixed in — AND its colour
#       is not a mix of that inside and the background next to it (>= 20 RGB off the line between the two means): a dark sprite's
#       edge pixel blended with bright grass is antialiasing, not a halo; or
#   (b) it is close to the kit's grey backdrop (RGB ~195, low saturation): the colour the painter left in the clear pixels.
# Prints the halo share of the rim and writes a 4x crop with the rim (blue) and the halo (red) marked. Tooling only (PIL + numpy).
# Usage: python scripts/art/forest3d/halo_meter.py <shot png> [--box x,y,w,h] [--rim 1] [--step 22] [--out <debug png>]
import argparse
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

BRIGHTER = 0.12
MIX_OFF = 20
GREY, GREY_TOL, GREY_SAT = 195, 30, 22


def grow(mask, r):
    """Pixels within `r` px (disc) of `mask`."""
    h, w = mask.shape
    pad = np.pad(mask, r)
    out = np.zeros_like(mask)
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dy * dy + dx * dx <= r * r:
                out |= pad[r + dy:r + dy + h, r + dx:r + dx + w]
    return out


def box_sum(a, r):
    """Sum of `a` over the (2r+1)^2 window around each pixel."""
    p = np.pad(a, r).cumsum(0).cumsum(1)
    p = np.pad(p, ((1, 0), (1, 0)))
    k = 2 * r + 1
    return p[k:, k:] - p[:-k, k:] - p[k:, :-k] + p[:-k, :-k]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("shot")
    ap.add_argument("--box", default="")
    ap.add_argument("--step", type=float, default=22)
    ap.add_argument("--rim", type=int, default=1)
    ap.add_argument("--out", default="")
    a = ap.parse_args()
    im = Image.open(a.shot).convert("RGB")
    x, y, w, h = (int(v) for v in a.box.split(",")) if a.box else (0, 0, im.width, im.height)
    img = np.asarray(im.crop((x, y, x + w, y + h))).astype(np.float64)
    lum = (img @ np.array([0.2126, 0.7152, 0.0722])) / 255
    # Region growing from the box's border: a pixel joins the background when it differs from a background neighbour by less than
    # `step` (RGB distance) and is no brighter than 0.85; the sprite's outline (a sharp step) stops the growth.
    bg = np.zeros((h, w), bool)
    ok = lum <= 0.85
    q = deque((yy, xx) for yy in range(h) for xx in range(w) if (yy in (0, h - 1) or xx in (0, w - 1)) and ok[yy, xx])
    for p in q:
        bg[p] = True
    while q:
        cy, cx = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < h and 0 <= nx < w and not bg[ny, nx] and ok[ny, nx] and np.sqrt(((img[ny, nx] - img[cy, cx]) ** 2).sum()) < a.step:
                bg[ny, nx] = True
                q.append((ny, nx))
    sprite = ~bg
    rim = sprite & grow(bg, a.rim)
    inner = sprite & grow(bg, a.rim + 2) & ~rim
    n_in = box_sum(inner.astype(float), 2)
    mean_in = box_sum(lum * inner, 2) / np.maximum(n_in, 1)
    n_bg = box_sum(bg.astype(float), 2)
    col_in = np.stack([box_sum(img[..., c] * inner, 2) for c in range(3)], -1) / np.maximum(n_in, 1)[..., None]
    col_bg = np.stack([box_sum(img[..., c] * bg, 2) for c in range(3)], -1) / np.maximum(n_bg, 1)[..., None]
    seg = col_bg - col_in
    t = np.clip(((img - col_in) * seg).sum(-1) / np.maximum((seg * seg).sum(-1), 1e-6), 0, 1)
    off = np.linalg.norm(img - (col_in + t[..., None] * seg), axis=-1)
    brighter = rim & (n_in > 0) & (lum - mean_in >= BRIGHTER) & ((n_bg == 0) | (off >= MIX_OFF))
    sat = img.max(-1) - img.min(-1)
    grey = rim & (np.abs(img - GREY).max(-1) <= GREY_TOL) & (sat < GREY_SAT)
    halo = brighter | grey
    n_rim, n_halo = int(rim.sum()), int(halo.sum())
    share = n_halo / max(1, n_rim)
    print(f"box {x},{y},{w},{h}: sprite {int(sprite.sum())} px, rim {n_rim} px, halo {n_halo} px = {share * 100:.2f} % of the rim (brighter {int(brighter.sum())}, grey {int(grey.sum())})")
    if a.out:
        dbg = img.copy()
        dbg[rim] = dbg[rim] * 0.4 + np.array([40, 120, 255]) * 0.6
        dbg[halo] = [255, 0, 0]
        out = Image.fromarray(dbg.astype(np.uint8)).resize((w * 4, h * 4), Image.NEAREST)
        Path(a.out).parent.mkdir(parents=True, exist_ok=True)
        out.save(a.out)


if __name__ == "__main__":
    main()
