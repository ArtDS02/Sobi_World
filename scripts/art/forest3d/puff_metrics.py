# Measures of the stacked-puff crowns (docs/agent-loop/forest-3d/design5-lookdev.md §A7), shared by kit_compare.py and the
# lookdev measuring step (puffs.json): the lookdev pictures' crown mask (they carry no id pass), the visible puffs (light tops),
# their size over the crown width, the inner ink, the rim's ripples, five k-means tones matched by L*, the largest one-tone patch,
# the brightest crown L*, the bare trunk's share of the height and the ground shadow (ratio to the open ground, sun spots).
# Tooling only (numpy, OpenCV).
import math

import cv2
import numpy as np

from tree_metrics import de2000, fill_holes, hexof, lab_of, lab_to_rgb, largest

# Visible puffs are the crown's lit tops: local maxima of the L* blurred by PEAK_SIGMA of the crown's width, standing PEAK_PROM L*
# over the darkest point within PEAK_WIN of the width. Tuned so that L2_render (the lookdev oak, 18 puffs on its shape map
# L2_map) counts 18 ± 2 (design5 §A7).
PEAK_SIGMA = 0.012
PEAK_WIN = 0.07
PEAK_PROM = 3.0
# The ink's L* (lookdev measure/colors.txt: outline ~ [38 52 41], L* 23.9); inner ink = crown points within +6 of it.
INK_L = 24.0
# The lookdev tables (design5 §A4, k-means on the pictures' leaf points): T1 … T5 hex and area share (%).
LOOKDEV = {
    "oak": (["#B6CB4B", "#89AF46", "#699644", "#4C7943", "#375C42"], [19, 21, 16, 20, 25]),
    "grove": (["#B3C950", "#8CB149", "#679047", "#4F7646", "#3B5E42"], [10, 17, 22, 28, 23]),
    "canopy": (["#B3C950", "#8CB149", "#679047", "#4F7646", "#3B5E42"], [10, 17, 22, 28, 23]),
    "pine": (["#A2BE5F", "#79A459", "#608E58", "#447951", "#35634C"], [8, 13, 19, 26, 34]),
    "sapling": (["#ACBD47", "#8AA742", "#698B3E", "#4C6B38", "#314A2D"], [18, 21, 23, 24, 14]),
    "bush": (["#ACBD47", "#8AA742", "#698B3E", "#4C6B38", "#314A2D"], [18, 21, 23, 24, 14]),
    "bushL": (["#ACBD47", "#8AA742", "#698B3E", "#4C6B38", "#314A2D"], [18, 21, 23, 24, 14]),
}


def hex_lab(h):
    rgb = np.array([[[int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)]]], np.uint8)
    return lab_of(rgb)[0, 0]


def hsv_of(rgb):
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV_FULL).astype(float)
    return hsv[..., 0] * 360 / 256, hsv[..., 1] / 255, hsv[..., 2] / 255


def lookdev_masks(rgb):
    """Crown and trunk of a lookdev crop: leaf greens clearly more saturated than the ground (its border's median + 0.08) or the
    near-black ink, the largest piece, holes filled; the trunk the brown below it."""
    hue, s, v = hsv_of(rgb)
    border = np.concatenate([s[:3].ravel(), s[-3:].ravel(), s[:, :3].ravel(), s[:, -3:].ravel()])
    thr = max(0.3, float(np.median(border)) + 0.08)
    leaf = (s >= thr) & (hue >= 62) & (hue <= 175)
    ink = v < 0.24
    m = (leaf | ink).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0
    crown = fill_holes(largest(m))
    brown = (hue >= 10) & (hue < 50) & (s > 0.35) & (v > 0.18) & ~crown
    trunk = largest(cv2.morphologyEx(brown.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0) if brown.any() else brown
    return crown, trunk


def game_crown(rgb, whole):
    """The game cell's crown: the id mask's pixels that are leaf green or ink (not the bark), largest piece, holes filled."""
    hue, s, v = hsv_of(rgb)
    bark = (hue >= 10) & (hue < 52) & (s > 0.3) & (v > 0.2)
    m = whole & ~bark
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    return fill_holes(largest(m)) if m.any() else m


def fit_width(rgb, width):
    """The crop scaled so its crown is `width` px wide (design5 §A7 "fit": "width"); returns the image and the scale."""
    crown, _ = lookdev_masks(rgb)
    xs = np.nonzero(crown)[1]
    if len(xs) < 50:
        return rgb, 1.0
    k = width / float(xs.max() - xs.min() + 1)
    h, w = rgb.shape[:2]
    out = cv2.resize(rgb, (max(1, round(w * k)), max(1, round(h * k))), interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
    return out, k


def peaks(lum, crown, w):
    lb = cv2.GaussianBlur(lum.astype(np.float32), (0, 0), max(1.0, PEAK_SIGMA * w))
    k = int(max(3, round(PEAK_WIN * w))) | 1
    ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
    inner = cv2.erode(crown.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    pk = (lb >= cv2.dilate(lb, ker) - 1e-3) & (lb - cv2.erode(lb, ker) >= PEAK_PROM) & inner
    n, _, _, cents = cv2.connectedComponentsWithStats(pk.astype(np.uint8), 8)
    return [tuple(cents[i]) for i in range(1, n)]


def ripples(crown, step=3, prom=1.0):
    """Local maxima of the outline's radius from the crown's centroid standing ≥ `prom` px over the minima either side."""
    cs, _ = cv2.findContours(crown.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    if not cs:
        return 0
    c = max(cs, key=cv2.contourArea)[:, 0, :].astype(float)
    m = cv2.moments(crown.astype(np.uint8))
    cx, cy = m["m10"] / max(1, m["m00"]), m["m01"] / max(1, m["m00"])
    r = np.hypot(c[:, 0] - cx, c[:, 1] - cy)
    r = np.convolve(np.concatenate([r[-2:], r, r[:2]]), np.ones(5) / 5, mode="valid")
    n = len(r)
    count = 0
    for i in range(0, n, 1):
        win = [r[(i + d) % n] for d in range(-step, step + 1)]
        if r[i] < max(win):
            continue
        # Prominence: the lowest point on each side within 6 steps.
        left = min(r[(i - d) % n] for d in range(1, 6 * step))
        right = min(r[(i + d) % n] for d in range(1, 6 * step))
        if r[i] - max(left, right) >= prom:
            count += 1
    return count


def kmeans5(px):
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 50, 0.2)
    sample = px if len(px) < 40000 else px[np.random.default_rng(1).choice(len(px), 40000, replace=False)]
    if len(sample) < 5:
        # Too few leaf points (a dark night crown, a tiny bush): five equal empty tones rather than a crash.
        return [np.array([0.0, 0.0, 0.0], np.float32)] * 5, [0.0] * 5
    sample = sample.reshape(-1, sample.shape[-1])
    k = 5
    if len(np.unique(np.round(sample, 1), axis=0)) < k:
        sample = sample + np.random.default_rng(2).normal(0, 0.05, sample.shape)
    _, lab, cen = cv2.kmeans(sample.astype(np.float32), 5, None, crit, 3, cv2.KMEANS_PP_CENTERS)
    order = np.argsort(-cen[:, 0])
    share = np.bincount(lab.ravel(), minlength=5) / float(len(sample))
    return [cen[i] for i in order], [float(share[i]) for i in order]


def puff_metrics(rgb, crown, kind=None, trunk=None, whole=None):
    """The design5 numbers of a crown (see the header)."""
    ys, xs = np.nonzero(crown)
    if len(xs) < 50:
        return {}
    w = xs.max() - xs.min() + 1
    lab = lab_of(rgb)
    L = lab[..., 0]
    pk = peaks(L, crown, w)
    area = float(crown.sum())
    inner = cv2.erode(crown.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    ink = inner & (L <= INK_L + 6)
    leaf = crown & (L > INK_L + 6)
    cen, share = kmeans5(lab[leaf])
    out = {
        "puffs": len(pk),
        "puffPerWidth": round(2 * math.sqrt(area / max(1, len(pk)) / math.pi) / w, 3),
        "innerInk": round(float(ink.sum()) / max(1.0, float(inner.sum())), 4),
        "ripples": ripples(crown),
        "maxL": round(float(np.percentile(L[crown], 99.5)), 1),
        "toneShare": [round(s * 100, 1) for s in share],
        "toneHex": [hexof(lab_to_rgb(c)) for c in cen],
        "toneL": [round(float(c[0]), 1) for c in cen],
    }
    # The largest patch of one k-means tone (4-connected), share of the crown (design5 A6 (13')).
    d = np.stack([np.linalg.norm(lab[leaf] - c, axis=1) for c in cen], 1)
    lbl = np.full(L.shape, -1, int)
    lbl[leaf] = np.argmin(d, 1)
    big = 0
    for t in range(5):
        n, _, st, _ = cv2.connectedComponentsWithStats((lbl == t).astype(np.uint8), 4)
        if n > 1:
            big = max(big, int(st[1:, cv2.CC_STAT_AREA].max()))
    out["bigPatch"] = round(big / area, 3)
    if kind in LOOKDEV:
        hexes, ref = LOOKDEV[kind]
        out["dE"] = [round(de2000(c, hex_lab(h)), 1) for c, h in zip(cen, hexes)]
        out["shareDiff"] = [round(s * 100 - r, 1) for s, r in zip(share, ref)]
    # The bare trunk: from the crown's lowest row over the trunk's columns to the foot, share of the whole height.
    body = crown | (trunk if trunk is not None else np.zeros_like(crown)) | (whole if whole is not None else np.zeros_like(crown))
    bys = np.nonzero(body)[0]
    if trunk is not None and trunk.any():
        tys, txs = np.nonzero(trunk)
        cols = [c for c in range(txs.min(), txs.max() + 1) if crown[:, c].any()]
        cb = int(np.median([np.nonzero(crown[:, c])[0].max() for c in cols])) if cols else ys.max()
        out["bareShare"] = round(max(0, tys.max() - cb) / float(bys.max() - bys.min() + 1), 3)
    return out


def ground_shadow(rgb, body, ppt):
    """The ground shadow next to an object: ground L* (the border's median), the shadow (the largest piece ≥ 10 L* under the ground
    outside the object), its ratio to the ground, the sun spots inside it (L* between shadow + 8 and ground − 5): share, count,
    median diameter (tiles), roundness."""
    L = lab_of(rgb)[..., 0]
    border = np.concatenate([L[:3].ravel(), L[-3:].ravel(), L[:, :3].ravel(), L[:, -3:].ravel()])
    g = float(np.median(border))
    sh = (L < g - 10) & ~cv2.dilate(body.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    sh = cv2.morphologyEx(sh.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    if sh.sum() < 30:
        return {"groundL": round(g, 1)}
    sh = largest(sh)
    region = fill_holes(cv2.morphologyEx(sh.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)) > 0) & ~body
    s = float(np.median(L[sh]))
    spot = region & ~sh & (L > s + 8) & (L < g - 5)
    n, _, st, _ = cv2.connectedComponentsWithStats(spot.astype(np.uint8), 8)
    blobs = [st[i] for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= 3]
    dia = [2 * math.sqrt(b[cv2.CC_STAT_AREA] / math.pi) / ppt for b in blobs]
    rnd = [b[cv2.CC_STAT_AREA] / max(1.0, math.pi / 4 * max(b[2], b[3]) ** 2) for b in blobs]
    return {
        "groundL": round(g, 1),
        "shadowL": round(s, 1),
        "shadowRatio": round(s / g, 3),
        "spots": round(float(spot.sum()) / max(1.0, float(region.sum())), 3),
        "spotCount": len(blobs),
        "spotDia": round(float(np.median(dia)), 3) if dia else 0,
        "spotRound": round(float(np.median(rnd)), 2) if rnd else 0,
    }
