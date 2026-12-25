# Shared measures of a tree in a picture (design3-trees.md §A4 commands 1 and 4): the same numbers for a crop of the area's Gemini
# picture and for a shot of a code-built tree at the same scale (px per tile), so the two are compared like for like.
# Crown mask: green (hue 78–170°, S > 0.25) darker than the open grass round it, plus the dark ink; the largest piece, holes filled.
# Tooling only (numpy, OpenCV).
import cv2
import numpy as np


def lab_of(rgb):
    """CIE L*a*b* (D65) of an sRGB uint8 image, float."""
    c = rgb.astype(np.float64) / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    m = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = c @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def de2000(a, b):
    """CIEDE2000 between two Lab colours."""
    L1, a1, b1 = a
    L2, a2, b2 = b
    C1 = np.hypot(a1, b1)
    C2 = np.hypot(a2, b2)
    Cm = (C1 + C2) / 2
    G = 0.5 * (1 - np.sqrt(Cm**7 / (Cm**7 + 25**7)))
    a1p, a2p = a1 * (1 + G), a2 * (1 + G)
    C1p, C2p = np.hypot(a1p, b1), np.hypot(a2p, b2)
    h1p = np.degrees(np.arctan2(b1, a1p)) % 360
    h2p = np.degrees(np.arctan2(b2, a2p)) % 360
    dLp = L2 - L1
    dCp = C2p - C1p
    dh = h2p - h1p
    if C1p * C2p == 0:
        dh = 0
    elif dh > 180:
        dh -= 360
    elif dh < -180:
        dh += 360
    dHp = 2 * np.sqrt(C1p * C2p) * np.sin(np.radians(dh / 2))
    Lm = (L1 + L2) / 2
    Cmp = (C1p + C2p) / 2
    if C1p * C2p == 0:
        hm = h1p + h2p
    elif abs(h1p - h2p) <= 180:
        hm = (h1p + h2p) / 2
    else:
        hm = (h1p + h2p + 360) / 2 if h1p + h2p < 360 else (h1p + h2p - 360) / 2
    T = 1 - 0.17 * np.cos(np.radians(hm - 30)) + 0.24 * np.cos(np.radians(2 * hm)) + 0.32 * np.cos(np.radians(3 * hm + 6)) - 0.2 * np.cos(np.radians(4 * hm - 63))
    dt = 30 * np.exp(-(((hm - 275) / 25) ** 2))
    Rc = 2 * np.sqrt(Cmp**7 / (Cmp**7 + 25**7))
    Sl = 1 + 0.015 * (Lm - 50) ** 2 / np.sqrt(20 + (Lm - 50) ** 2)
    Sc = 1 + 0.045 * Cmp
    Sh = 1 + 0.015 * Cmp * T
    Rt = -np.sin(np.radians(2 * dt)) * Rc
    return float(np.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh)))


def hexof(rgb):
    return "#%02x%02x%02x" % tuple(int(round(v)) for v in rgb)


def fill_holes(m):
    h, w = m.shape
    pad = np.ones((h + 2, w + 2), np.uint8)
    pad[1:-1, 1:-1] = (~m).astype(np.uint8)
    cv2.floodFill(pad, None, (0, 0), 2)
    return m | (pad[1:-1, 1:-1] == 1)


def largest(m):
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8)
    if n <= 1:
        return m
    k = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    return lab == k


def brown_of(rgb, lab):
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    hue = hsv[..., 0].astype(np.float64) * 2
    sat = hsv[..., 1] / 255.0
    L = lab[..., 0]
    return (hue >= 12) & (hue <= 55) & (sat > 0.22) & (L > 15) & (L < 62)


def crown_mask(rgb, lab):
    """The crown: leaf greens (Lab hue ≥ 117°, a little bluer than the open grass's yellow-green and its shadows), darker than the
    grass, plus the near-black ink; the largest piece, holes (sunlit flecks) filled, the bark left out."""
    L = lab[..., 0]
    hab = np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360
    chroma = np.hypot(lab[..., 1], lab[..., 2])
    border = np.concatenate([L[:4].ravel(), L[-4:].ravel(), L[:, :4].ravel(), L[:, -4:].ravel()])
    grass = float(np.percentile(border, 75)) if border.size else 70.0
    leaf = (hab >= 117) & (hab <= 200) & (chroma >= 8) & (L < grass - 3)
    m = (leaf | (L < 22)) & ~brown_of(rgb, lab)
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)) > 0
    return fill_holes(largest(m)), grass


def trunk_mask(rgb, lab, crown):
    m = brown_of(rgb, lab) & ~crown
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    if m.sum() < 20:
        return np.zeros_like(m)
    return largest(m)


def kmeans3(px):
    data = px.astype(np.float32)
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 50, 0.2)
    cv2.setRNGSeed(7)
    _, lab, cen = cv2.kmeans(data, 3, None, crit, 4, cv2.KMEANS_PP_CENTERS)
    share = np.bincount(lab.ravel(), minlength=3) / len(lab)
    order = np.argsort(-cen[:, 0])  # light, mid, dark by L*
    return [(cen[i], float(share[i])) for i in order]


def lab_to_rgb(c):
    L, a, b = c
    fy = (L + 16) / 116
    fx = fy + a / 500
    fz = fy - b / 200
    f = np.array([fx, fy, fz])
    xyz = np.where(f**3 > 216 / 24389, f**3, (116 * f - 16) / (24389 / 27)) * np.array([0.95047, 1.0, 1.08883])
    m = np.array([[3.2404542, -1.5371385, -0.4985314], [-0.9692660, 1.8760108, 0.0415560], [0.0556434, -0.2040259, 1.0572252]])
    c = m @ xyz
    c = np.where(c <= 0.0031308, 12.92 * c, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)
    return np.clip(c * 255, 0, 255)


def morph5(m):
    """The colour mask's clean-up (5 × 5 close then open, largest piece, holes filled), applied to the game's exact mask too, so the
    rim counters see both silhouettes through the same filter (U3c v2 Chỉ đạo 2)."""
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)) > 0
    return fill_holes(largest(m))


# The rim counters look at the crown's upper 60 % only and skip the crop's border: below, a crop of the picture runs into the
# neighbouring crowns, the ground's shade and the trunk (its colour mask spills there), which a code-built tree on its own ground
# never does; the upper rim is where the picture's knobs read.
TOP = 0.6
EDGE = 3


def _contour(mask):
    cs, _ = cv2.findContours(mask.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    return max(cs, key=cv2.contourArea) if cs else None


def _counted(mask, x, y):
    ys = np.nonzero(mask.any(1))[0]
    h, w = mask.shape
    return y <= ys.min() + TOP * (ys.max() - ys.min()) and EDGE <= x < w - EDGE and EDGE <= y < h - EDGE


def rim_teeth(mask, prom=1.0):
    """Rim teeth (U3c v2): the knobs along the crown's upper rim — peaks of the contour's offset from itself smoothed along its
    length (Gaussian σ = max(4 px, 6 % of the width)), each standing ≥ `prom` px above the lowest point on both sides before a
    higher peak. The same counter for a picture's crop and a game shot (both masks through morph5)."""
    c = _contour(mask)
    if c is None or len(c) < 20:
        return 0
    c = c[:, 0, :].astype(np.float64)
    xs = np.nonzero(mask.any(0))[0]
    sig = max(4.0, 0.06 * (xs.max() - xs.min() + 1))
    k = int(3 * sig)
    g = np.exp(-0.5 * (np.arange(-k, k + 1) / sig) ** 2)
    g /= g.sum()
    n = len(c)
    sm = np.stack([np.convolve(np.concatenate([c[-k:, i], c[:, i], c[:k, i]]), g, "valid") for i in (0, 1)], 1)[:n]
    cen = c.mean(0)
    r = np.linalg.norm(c - cen, axis=1) - np.linalg.norm(sm - cen, axis=1)
    count = 0
    for i in range(n):
        if not _counted(mask, int(c[i, 0]), int(c[i, 1])):
            continue
        v = r[i]
        if v < r[np.arange(i - 3, i + 4) % n].max():
            continue
        ok = True
        for step in (1, -1):
            lo, j, hit = v, i, False
            for _ in range(n // 2):
                j = (j + step) % n
                if r[j] > v:
                    break
                lo = min(lo, r[j])
                if v - lo >= prom:
                    hit = True
                    break
            ok = ok and hit
        if ok:
            count += 1
    return count


def teeth(mask, width):
    """Rim teeth (rim_teeth) and deep notches: convexity defects ≥ 6 % of the width, on the upper rim (the same filter)."""
    c = _contour(mask)
    if c is None:
        return 0, 0
    hull = cv2.convexHull(c, returnPoints=False)
    try:
        d = cv2.convexityDefects(c, hull)
    except cv2.error:
        d = None
    deep = 0
    if d is not None:
        for _s, _e, f, depth in d.reshape(-1, 4):
            x, y = c[f][0]
            if depth / 256.0 >= 0.06 * width and _counted(mask, int(x), int(y)):
                deep += 1
    return rim_teeth(mask), deep


def upper_rim(mask):
    """Length (px) of the counted upper rim: the contour's steps whose both ends the rim counters look at (_counted)."""
    c = _contour(mask)
    if c is None:
        return 0.0
    c = c[:, 0, :]
    ok = np.array([_counted(mask, int(x), int(y)) for x, y in c])
    step = np.linalg.norm(np.diff(np.vstack([c, c[:1]]), axis=0), axis=1)
    return float(step[ok & np.roll(ok, -1)].sum())


def split_crown(rgb, lab, crown):
    """A picture crop whose crown runs into its neighbours by colour (the picture's cluster, A_T2): the crown without its ink
    (L* ≥ 26), the largest piece, grown back 2 px into the ink — the ink between two crowns parts them. Rim counters only."""
    inner = crown & (lab[..., 0] >= 26)
    inner = cv2.morphologyEx(inner.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    p = fill_holes(largest(inner))
    return (cv2.dilate(p.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0) & crown


def measure(rgb, ppt, given=None, whole=None, split=False, shade_hue=None):
    """The numbers of the tree in an RGB image at `ppt` px per tile; `given` an exact silhouette (a code-built tree's mask pass),
    from which the bark is taken out, else the crown is found by colour; `split` the rim counted on split_crown (a crop that runs
    into its neighbours); `shade_hue` the HSV hue (°) the shaded crown is checked against (default the crown's own dark tone)."""
    lab = lab_of(rgb)
    if given is not None:
        crown = morph5(given)
        border = np.concatenate([lab[:4, :, 0].ravel(), lab[-4:, :, 0].ravel()])
        grass = float(np.percentile(border, 75))
    else:
        crown, grass = crown_mask(rgb, lab)
    ys, xs = np.nonzero(crown)
    if len(xs) < 50:
        return {"error": "no crown"}, crown, None
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    w = x1 - x0 + 1
    h = y1 - y0 + 1
    out = {"crownW": round(w / ppt, 2), "crownH": round(h / ppt, 2), "crownHW": round(h / w, 3)}
    trunk = largest(whole & ~crown) if whole is not None and (whole & ~crown).sum() > 20 else trunk_mask(rgb, lab, crown)
    tys, txs = np.nonzero(trunk)
    if len(txs) > 20 and tys.max() > y1 - h * 0.25:
        cols = range(txs.min(), txs.max() + 1)
        low = [np.nonzero(crown[:, c])[0].max() for c in cols if crown[:, c].any()]
        cb = int(np.median(low)) if low else y1
        bottom = tys.max()
        shown = max(0, bottom - cb)
        rows = [r for r in range(cb, bottom + 1) if trunk[r].any()]
        widths = [int(trunk[r].sum()) for r in rows]
        thick = float(np.median(widths[: max(1, len(widths) // 2)])) if widths else 0
        foot = float(max(widths[-max(1, len(widths) // 5):])) if widths else 0
        out.update({"trunkShown": round(shown / ppt, 2), "trunkThick": round(thick / ppt, 2), "trunkCrown": round(thick / w, 3), "footTrunk": round(foot / max(1, thick), 2)})
    else:
        out.update({"trunkShown": 0, "trunkThick": 0, "trunkCrown": 0, "footTrunk": 0})
    px = lab[crown]
    tones = kmeans3(px)
    out["tones"] = [{"hex": hexof(lab_to_rgb(c)), "lab": [round(float(v), 1) for v in c], "share": round(s, 3)} for c, s in tones]
    Ll, Lm, Ld = (t[0][0] for t in tones)
    L = lab[..., 0]
    inner = cv2.erode(crown.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    ring = crown & ~(cv2.erode(crown.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0)
    inkL = float(np.percentile(L[ring], 10)) if ring.any() else 20.0
    n = max(1, int(crown.sum()))
    out["fleck"] = round(float(((L >= Ll) & crown).sum()) / n, 3)
    low_band = crown & (np.arange(rgb.shape[0])[:, None] > y0 + h * 0.6)
    out["darkBand"] = round(float(((L <= Ld) & low_band).sum()) / n, 3)
    out["innerInk"] = round(float(((L <= inkL + 8) & inner).sum()) / max(1, inner.sum()), 4)
    out["meanL"] = round(float(L[crown].mean()), 1)
    t, deep = teeth(split_crown(rgb, lab, crown) if split else crown, w)
    out["teeth"] = t
    out["notches"] = deep
    # Tooth density (U3c v3 Chỉ đạo 3): teeth per tile of the counted upper rim, so a small crown and a big one compare.
    rim = upper_rim(split_crown(rgb, lab, crown) if split else crown) / ppt
    out["rimTiles"] = round(rim, 2)
    out["teethDensity"] = round(t / rim, 2) if rim > 0 else 0.0
    # Toon softness: the vertical line through the crown's middle (inside, off the ink), the largest step between two pixels and
    # the number of light / dark patches along it (smoothed, a hysteresis of ± 0.5 σ round the mean).
    cx = int(np.median(xs))
    # 5 px in from the silhouette: the outline's anti-aliased fringe stays out ("trừ viền").
    core = cv2.erode(crown.astype(np.uint8), np.ones((11, 11), np.uint8)) > 0
    col = [r for r in range(y0, y1 + 1) if core[r, cx]]
    if len(col) > 10:
        line = L[col, cx]
        # Steps next to an ink pixel (L* ≤ the rim's ink + 8: a crown's outline crossing the line, the pine's tier rims) are the
        # outline's, not the toon's (check 3 "trừ viền").
        inkish = line <= inkL + 8
        # The ink line's anti-aliased fringe (one pixel each side) is the outline's too: a light tier next to a pine's inner tier
        # rim blends over one pixel (U3c v3).
        inkish = inkish | np.roll(inkish, 1) | np.roll(inkish, -1)
        steps = np.abs(np.diff(line))[~(inkish[1:] | inkish[:-1])]
        out["midJump"] = round(float(steps.max()), 1) if steps.size else 0.0
        sm = np.convolve(line, np.ones(9) / 9, mode="valid")
        mu, sd = sm.mean(), sm.std() + 1e-6
        state, patches = 0, 0
        for v in sm:
            s = 1 if v > mu + 0.5 * sd else -1 if v < mu - 0.5 * sd else 0
            if s and s != state:
                patches += 1
                state = s
        out["midPatches"] = patches
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    hue = hsv[..., 0].astype(np.float64) * 2
    sat = hsv[..., 1] / 255.0
    val = hsv[..., 2] / 255.0
    shade = crown & (L <= Ld)
    dark_rgb = lab_to_rgb(tones[2][0])
    own = float(cv2.cvtColor(np.uint8([[dark_rgb]]), cv2.COLOR_RGB2HSV)[0, 0, 0]) * 2
    out["darkHue"] = round(own, 1)
    ref = own if shade_hue is None else shade_hue
    if shade.any():
        out["shadeWarm"] = round(float(((hue >= 70) & (hue <= 115) & (sat >= 0.3) & shade).sum()) / shade.sum(), 3)
        dh = np.abs((hue - ref + 180) % 360 - 180)
        # Check 4 (U3c v2): the shaded crown within ± 15° of the picture's dark tone's hue, S ≥ 0.30.
        out["shadeHue"] = round(float(((dh <= 15) & (sat >= 0.3) & shade).sum()) / shade.sum(), 3)
        out["shadeHueMed"] = round(float(np.median(hue[shade])), 1)
    out["veryDark"] = round(float(((val < 0.15) & crown).sum()) / n, 4)
    # The ink: dark pixels in the crown's outer ring, their width (area over the rim's length) and colour.
    dark_ring = ring & (L <= max(inkL + 10, 32))
    per = cv2.arcLength(max(cv2.findContours(crown.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea), True)
    out["inkPx"] = round(float(dark_ring.sum()) / max(1.0, per), 2)
    if dark_ring.any():
        il = lab[dark_ring]
        out["inkL"] = round(float(np.median(il[:, 0])), 1)
        out["inkChroma"] = round(float(np.median(np.hypot(il[:, 1], il[:, 2]))), 1)
    out["grassL"] = round(grass, 1)
    return out, crown, trunk


def silhouette(mask, size=128):
    """The mask scaled to `size` px tall, its bottom centre at the bottom middle of a size × size square (IoU of shapes)."""
    ys, xs = np.nonzero(mask)
    if len(xs) == 0:
        return np.zeros((size, size), bool)
    crop = mask[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1].astype(np.uint8) * 255
    k = size / crop.shape[0]
    w = max(1, int(round(crop.shape[1] * k)))
    r = cv2.resize(crop, (w, size), interpolation=cv2.INTER_AREA) > 127
    # Aligned on the foot: the middle of the lowest rows (the trunk's foot), not the box.
    low = np.nonzero(r[-max(2, size // 30) :].any(0))[0]
    foot = int(low.mean()) if len(low) else w // 2
    out = np.zeros((size, size * 4), bool)
    x = out.shape[1] // 2 - foot
    x0, x1 = max(0, x), min(out.shape[1], x + w)
    out[:, x0:x1] = r[:, x0 - x : x1 - x]
    return out


def iou(a, b):
    w = max(a.shape[1], b.shape[1])
    pa = np.zeros((a.shape[0], w), bool)
    pb = np.zeros((b.shape[0], w), bool)
    pa[:, (w - a.shape[1]) // 2 : (w - a.shape[1]) // 2 + a.shape[1]] = a
    pb[:, (w - b.shape[1]) // 2 : (w - b.shape[1]) // 2 + b.shape[1]] = b
    u = (pa | pb).sum()
    return float((pa & pb).sum() / u) if u else 0.0
