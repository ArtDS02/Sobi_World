# Overlap shading of a kit sheet (docs/agent-loop/forest-3d/design4.md §A3 O1–O6, §A4 command 5), measured on the passes of
# scripts/maps/kitSheet.ts (day): O1 the contact disc of every cell (drawn alone: the centre's L* drop, the drop at the rim, the
# largest L* step between two neighbouring pixels); per combination O2 the receiver's lowest 30 % alone with / without its contact
# shade, O3 the receiver's L* drop where the caster's shadow lies on it (the pair against the pair without the caster's shadow),
# O4 the sunlit flecks inside the caster's ground shadow, O5 the receiver in the pair against the receiver alone in the open, O6
# the front object's 1–2 px rim along the junction against its inside, and the junction: 4 px of the front object against 4 px
# of the one behind. Tooling only (PIL, numpy, OpenCV).
# Usage: python scripts/art/forest3d/junction.py --sheet <R>/sheet/sheet_<id>.json --out <R>/junction_<id>.json [--time day]
import argparse
import json
import math
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from tree_metrics import lab_of  # noqa: E402

# design4 §A3 numbers.
O1_CENTRE = (0.25, 0.35)
O1_RIM = 0.05
O1_STEP = 6
O2_BAND = (0.15, 0.25)
O3_MIN = 0.18
O4_BAND = (0.05, 0.15)
O5_MAX = 0.85
O6_MIN = 8
JUNCTION_MIN = 0.15


def L(path):
    return lab_of(np.asarray(Image.open(path).convert("RGB")))[..., 0]


def id_masks(path, n):
    rgb = np.asarray(Image.open(path).convert("RGB")).astype(int)
    cols = [(255, 0, 0), (0, 255, 0), (0, 0, 255), (255, 255, 0)]
    return [(np.abs(rgb - np.array(c)).sum(-1) < 90) for c in cols[:n]]


def dist_inside(m):
    return cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 3)


def dilate(m, r):
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    return cv2.dilate(m.astype(np.uint8), k) > 0


def r3(x):
    return None if x is None or (isinstance(x, float) and math.isnan(x)) else round(float(x), 3)


def o1(base, c, ppt, pitch):
    """The disc alone (no object, no grid, no shadow): ground L* far from it against the disc's centre and rim, the largest step."""
    lum = L(base / c["files"]["disc"])
    h, w = lum.shape
    fx, fy = c["feet"][0]
    rx = c["discR"] * ppt
    ry = rx * math.sin(math.radians(pitch))
    yy, xx = np.mgrid[0:h, 0:w]
    rr = np.sqrt(((xx - fx) / rx) ** 2 + ((yy - fy) / ry) ** 2)
    far = lum[rr > 1.6]
    ground = float(np.median(far)) if far.size else float(np.median(lum))
    centre = float(lum[rr < 0.08].mean()) if (rr < 0.08).any() else float(lum[fy, fx])
    rim = lum[(rr > 0.95) & (rr < 1.05)]
    rim_drop = (ground - float(rim.mean())) / ground if rim.size else None
    near = rr < 1.3
    step = max(float(np.abs(np.diff(lum, axis=0))[near[1:]].max()), float(np.abs(np.diff(lum, axis=1))[near[:, 1:]].max()))
    drop = (ground - centre) / ground
    ok = O1_CENTRE[0] - 0.005 <= drop <= O1_CENTRE[1] + 0.005 and rim_drop is not None and rim_drop <= O1_RIM and step <= O1_STEP
    return {"id": c["id"], "v": c["v"], "groundL": r3(ground), "centreDrop": r3(drop), "rimDrop": r3(rim_drop), "maxStepL": r3(step), "discR": c["discR"], "pass": bool(ok)}


def combo(base, cb):
    f = cb["files"]
    day, nocast, alone, alone0 = (L(base / f[k]) for k in ("png", "nocast", "alone", "aloneNoAo"))
    masks = id_masks(base / f["id"], len(cb["items"]))
    rec, cas = cb["receiver"], cb["caster"]
    R = masks[rec]
    out = {"name": cb["name"], "caster": cb["items"][cas]["kind"], "receiver": cb["items"][rec]["kind"], "receiverAo": cb["items"][rec]["ao"]}
    # O2: the receiver's lowest 30 % of its screen rows (where the shade reaches), alone with / without its contact shade.
    whole = R
    ys = np.nonzero(whole)[0]
    o2 = None
    if ys.size:
        # The shaded zone: the lowest 30 % of its rows where the shade changed anything (its fade included).
        low = whole & (np.arange(whole.shape[0])[:, None] >= ys.max() - 0.3 * (ys.max() - ys.min())) & (alone0 - alone > 0.5)
        if low.sum() > 8:
            a, b = float(alone[low].mean()), float(alone0[low].mean())
            o2 = (b - a) / b
    if not cb["items"][rec]["ao"]:
        out["O2"] = {"drop": r3(o2), "pass": None, "note": "receiver not within 0.8 tiles of a bigger object nor under a crown: no extra shade"}
    elif o2 is None:
        out["O2"] = {"drop": None, "pass": None, "note": "the shaded lowest part is hidden on screen (under the crown)"}
    else:
        out["O2"] = {"drop": r3(o2), "pass": bool(O2_BAND[0] - 0.005 <= o2 <= O2_BAND[1] + 0.005)}
    # O3: where the caster's shadow lies on the receiver.
    d = nocast - day
    shaded = R & (d > 2)
    share = float(shaded.sum() / max(1, R.sum()))
    o3 = float((d[shaded] / np.maximum(1, nocast[shaded])).mean()) if shaded.sum() > 10 else 0.0
    out["O3"] = {"shadedShare": r3(share), "drop": r3(o3), "pass": bool(share >= 0.05 and o3 >= O3_MIN)}
    # O4: sunlit flecks inside the caster's shadow on the ground (holes of the shadow region).
    groundm = ~np.any(masks, axis=0)
    sh = (groundm & (d > 4)).astype(np.uint8)
    filled = cv2.morphologyEx(sh, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))) > 0
    flecks = filled & groundm & ~(sh > 0)
    o4 = float(flecks.sum() / max(1, filled.sum()))
    out["O4"] = {"fleckShare": r3(o4), "pass": bool(O4_BAND[0] <= o4 <= O4_BAND[1]), "note": "dappled crown shadow is design4 §A2.5 (C1b leaf cells)"}
    # O5: the receiver in the pair against alone in the open (its pixels seen in the pair).
    o5 = float(day[R].mean() / max(1e-6, alone0[R].mean())) if R.any() else None
    out["O5"] = {"ratio": r3(o5), "pass": bool(o5 is not None and o5 <= O5_MAX)}
    # O6 and the junction: the front object's band along the object behind.
    F, B = masks[cb["front"]], masks[cb["back"]]
    dF, dB = dist_inside(F), dist_inside(B)
    nearB, nearF = dilate(B, 3), dilate(F, 6)
    rim = F & (dF >= 1) & (dF <= 2.5) & nearB
    inner = F & (dF >= 6) & (dF <= 12) & dilate(B, 14)
    o6 = float(day[rim].mean() - day[inner].mean()) if rim.sum() > 8 and inner.sum() > 8 else None
    out["O6"] = {"rimMinusInsideL": r3(o6), "rimPx": int(rim.sum()), "pass": None if o6 is None else bool(o6 >= O6_MIN)}
    fb = F & (dF >= 1) & (dF <= 4) & nearB
    bb = B & (dB >= 2) & (dB <= 5) & nearF
    j = None
    if fb.sum() > 8 and bb.sum() > 8:
        lf, lb = float(day[fb].mean()), float(day[bb].mean())
        j = (lf - lb) / lf
        out["junction"] = {"frontL": r3(lf), "backL": r3(lb), "contrast": r3(j), "pass": bool(j >= JUNCTION_MIN)}
    else:
        out["junction"] = {"contrast": None, "pass": None, "note": "the two objects do not meet on screen"}
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sheet", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--time", default="day")
    a = ap.parse_args()
    sj = json.loads(Path(a.sheet).read_text(encoding="utf-8"))
    base = Path(a.sheet).parent
    ppt, pitch = sj["ppt"], sj.get("pitch", 52)
    cells = [o1(base, c, ppt, pitch) for c in sj["cells"] if c["time"] == a.time]
    combos = [combo(base, cb) for cb in sj["combos"] if cb["time"] == a.time]
    keys = ("O2", "O3", "O4", "O5", "O6", "junction")
    summary = {"O1": f"{sum(c['pass'] for c in cells)}/{len(cells)}"}
    for k in keys:
        seen = [cb[k]["pass"] for cb in combos if cb[k]["pass"] is not None]
        summary[k] = f"{sum(seen)}/{len(seen)}"
    summary["O3andO5"] = f"{sum(cb['O3']['pass'] and cb['O5']['pass'] for cb in combos)}/{len(combos)}"
    res = {"sheet": sj["sheet"], "time": a.time, "adapter": sj.get("adapter"), "contract": "design4.md §A3", "summary": summary, "O1": cells, "pairs": combos}
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    Path(a.out).write_text(json.dumps(res, indent=1) + "\n", encoding="utf-8")
    print(json.dumps(summary))
    for c in cells:
        print("O1", c["id"], c["v"], c["centreDrop"], c["rimDrop"], c["maxStepL"], "PASS" if c["pass"] else "FAIL")
    for cb in combos:
        print(cb["name"], {k: {kk: vv for kk, vv in cb[k].items() if kk != "note"} for k in keys})


if __name__ == "__main__":
    main()
