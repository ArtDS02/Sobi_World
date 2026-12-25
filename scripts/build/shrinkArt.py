"""Makes the player build light: every PNG of dist/ named by the manifest becomes WebP, and dist's manifest names the new files.

    python scripts/build/shrinkArt.py [dist folder]

public/ keeps its PNG originals (the art tools read them); only the build output changes. Each picture is compared with its PNG as it
looks on screen: too far from it, it is saved finer, and without loss at last. Results are cached by content in node_modules/.cache.
"""
import hashlib
import io
import json
import math
import pathlib
import re
import shutil
import sys
from concurrent.futures import ProcessPoolExecutor

from PIL import Image, ImageChops, ImageStat

ROOT = pathlib.Path(__file__).resolve().parents[2]
CACHE = ROOT / 'node_modules/.cache/shrink-art'
WORKERS = 4
MIN_DB = 36.0  # PSNR over the drawn pixels, edges included; the pictures at this limit look the same three times enlarged
VERSION = 'v2'


def on_grey(im: Image.Image) -> Image.Image:
    """The picture as it is blended on screen: colours under full transparency do not count."""
    back = Image.new('RGBA', im.size, (128, 128, 128, 255))
    return Image.alpha_composite(back, im).convert('RGB')


def psnr(a: Image.Image, b: Image.Image) -> float:
    """Over the drawn pixels only: an empty margin must not hide a bad picture."""
    drawn = a.getchannel('A').point(lambda v: 255 if v else 0)
    share = ImageStat.Stat(drawn).mean[0] / 255
    if share == 0:
        return 99.0
    mean = sum(v * v for v in ImageStat.Stat(ImageChops.difference(on_grey(a), on_grey(b))).rms) / 3 / share
    return 99.0 if mean == 0 else 10 * math.log10(255 * 255 / mean)


def encode(im: Image.Image, **how) -> bytes:
    out = io.BytesIO()
    im.save(out, 'WEBP', method=4, **how)
    return out.getvalue()


def shrink(path: str) -> tuple[str, str, int, int, float]:
    """(path, how it was saved, bytes before, bytes after, dB). The cached file is an empty one when the PNG is the smaller."""
    data = pathlib.Path(path).read_bytes()
    kept = CACHE / f'{VERSION}-{hashlib.sha1(data).hexdigest()}'
    note = kept.with_suffix('.json')
    if not note.exists():
        im = Image.open(io.BytesIO(data)).convert('RGBA')
        best, how, db = b'', 'png', 99.0
        for quality in (90, 96):
            packed = encode(im, quality=quality)
            db = psnr(im, Image.open(io.BytesIO(packed)).convert('RGBA'))
            if db >= MIN_DB:
                best, how = packed, f'q{quality}'
                break
        else:
            best, how, db = encode(im, lossless=True), 'lossless', 99.0
        if len(best) >= len(data):
            best, how, db = b'', 'png', 99.0
        kept.with_suffix('.webp').write_bytes(best)
        note.write_text(json.dumps({'how': how, 'db': db}))
    info = json.loads(note.read_text())
    size = kept.with_suffix('.webp').stat().st_size
    if info['how'] != 'png':
        shutil.copyfile(kept.with_suffix('.webp'), pathlib.Path(path).with_suffix('.webp'))
    return path, info['how'], len(data), size or len(data), info['db']


def main() -> None:
    assets = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'dist') / 'assets'
    manifest = assets / 'manifest/assets.json'
    text = manifest.read_text('utf8')
    names = sorted(set(re.findall(r'"([\w./-]+\.png)"', text)))
    clash = [n for n in names if (assets / n).with_suffix('.webp').exists()]
    if clash:
        sys.exit(f'shrinkArt: a WebP of the same name is already there: {clash[:5]}')
    CACHE.mkdir(parents=True, exist_ok=True)
    before = after = 0
    ways: dict[str, int] = {}
    with ProcessPoolExecutor(WORKERS) as pool:
        for path, how, was, now, _db in pool.map(shrink, [str(assets / n) for n in names], chunksize=8):
            before, after = before + was, after + now
            ways[how] = ways.get(how, 0) + 1
            if how != 'png':
                name = pathlib.Path(path).relative_to(assets).as_posix()
                text = text.replace(f'"{name}"', f'"{name[:-4]}.webp"')
                pathlib.Path(path).unlink()
    manifest.write_text(text, 'utf8', newline='\n')
    print(f'shrinkArt: {len(names)} pictures, {before / 1e6:.0f} -> {after / 1e6:.0f} MB, {ways}')


if __name__ == '__main__':
    main()
