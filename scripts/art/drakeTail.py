"""Turns the flame on the lava dragon's tail into a crest of dark quills (IP review, decision 109): a red winged dragon with a
burning tail tip is too close to a creature others own. The shape stays, only the colour changes, so sizes and poses do not move.

    python scripts/art/drakeTail.py [--out DIR]     without --out the pictures under public/assets are rewritten
"""
import argparse
import glob
import pathlib
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = pathlib.Path(__file__).resolve().parents[2]
PLACES = [
    'public/assets/props/enemy_magma_drake*.png',
    'public/assets/props/combat/cb_enemy_magma_drake_*.png',
    'public/assets/props/combat/adventure/magma_drake/*.webp',
    'public/assets/props/rig/enemy_magma_drake*/*_skin*.png',
]
DARK, MID, LIGHT = (np.array(c, float) for c in ((38, 16, 40), (112, 34, 70), (196, 92, 104)))


def flame_mask(px: np.ndarray, faces_left: bool, lying: bool) -> np.ndarray | None:
    """The flame at the tail end of one drawing: soft 0..1 mask, or None when the tail does not burn."""
    r, g, b, a = (px[..., i].astype(float) for i in range(4))
    ys, xs = np.nonzero(a > 40)
    left, right = xs.min(), xs.max()
    width = right - left
    x = np.arange(px.shape[1])[None, :]
    part = 0.13 if lying else 0.24  # lying down, the wing hangs right over the tail
    tail = (x > right - part * width) if faces_left else (x < left + part * width)
    for red, green in ((200, 105), (180, 80), (165, 66)):  # a beaten dragon's flame burns low
        core = (a > 60) & (r > red) & (g > green) & (b < 150) & (r - b > 95) & tail
        labels, n = nd.label(nd.binary_dilation(core, iterations=max(1, width // 200)))
        sizes = nd.sum(core, labels, range(1, n + 1)) if n else np.zeros(1)
        if sizes.max() >= (width * 0.028) ** 2:
            break
    else:
        return None
    seed = labels == int(np.argmax(sizes)) + 1
    # From its heart the flame reaches every warm pixel nearby that is not lower than its foot: below that the tail begins.
    grow = max(2, round(width * 0.016))
    foot = np.percentile(np.nonzero(seed)[0], 88)
    y = np.arange(px.shape[0])[:, None]
    reach = (nd.distance_transform_edt(~seed) < width * (0.04 if lying else 0.075)) & (y < foot)
    warm = (a > 0) & (r > 95) & (r - b > 28)
    flame = nd.binary_dilation(seed, iterations=0, mask=(warm & reach) | seed)
    flame = nd.binary_fill_holes(nd.binary_closing(flame, iterations=grow // 2)) & (a > 0)
    # Sparks and the thin glowing rim just outside the flame belong to it.
    near = nd.binary_dilation(flame, iterations=grow) & (y < foot)
    rim = near & (a > 0) & (a < 235) & (r > b)
    return np.clip(nd.gaussian_filter((flame | rim).astype(float), width * 0.003), 0, 1)


def quills(px: np.ndarray, mask: np.ndarray) -> np.ndarray:
    rgb = px[..., :3].astype(float)
    lum = rgb @ np.array([0.3, 0.59, 0.11])
    inside = mask > 0.5
    lo, hi = np.percentile(lum[inside], (4, 97))
    t = np.clip((lum - lo) / max(1, hi - lo), 0, 1)
    soft = nd.gaussian_filter(t * inside, 6) / np.maximum(nd.gaussian_filter(inside.astype(float), 6), 1e-3)
    # The flame is brightest in its heart; quills are dark there and catch the light on their edges.
    t = np.clip(0.62 - 0.55 * soft + 1.5 * (t - soft), 0, 1)[..., None]
    new = np.where(t < 0.5, DARK + (MID - DARK) * t * 2, MID + (LIGHT - MID) * (t * 2 - 1))
    out = px.copy()
    m = mask[..., None]
    out[..., :3] = np.round(rgb * (1 - m) + new * m).astype(np.uint8)
    return out


def one(f: pathlib.Path, out: str | None) -> str | None:
    """Rewrites one picture; gives back its name when it shows no flame."""
    px = np.array(Image.open(f).convert('RGBA'))
    mask = flame_mask(px, f.parent.name == 'props', '_ko' in f.name)  # only the portraits on the map look left
    if mask is None:
        return f.name
    img = Image.fromarray(quills(px, mask))
    img.save(pathlib.Path(out) / f.name if out else f, **({'quality': 95, 'method': 4, 'alpha_quality': 100} if f.suffix == '.webp' else {}))
    return None


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--out')
    out = ap.parse_args().out
    files = [pathlib.Path(f) for p in PLACES for f in sorted(glob.glob(str(ROOT / p)))]
    with ProcessPoolExecutor(4) as pool:
        none = [name for name in pool.map(one, files, [out] * len(files)) if name]
    done = len(files) - len(none)
    print(f'drakeTail: {done} pictures, no flame found in {none}')


if __name__ == '__main__':
    main()
