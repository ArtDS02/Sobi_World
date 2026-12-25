# The game's shot of a frame beside the Gemini reference of the same frame (docs/agent-loop/forest-3d/design.md §A, command 2):
# both scaled to one height, labelled, written as one JPEG for the review. Tooling only (PIL).
# Usage: python scripts/art/forest3d/side_by_side.py --game <shot png> --ref <ref png> --out <compare.jpg> [--height 720]
import argparse
from pathlib import Path

from PIL import Image, ImageDraw


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--game", required=True)
    ap.add_argument("--ref", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--height", type=int, default=720)
    a = ap.parse_args()
    h = a.height
    shots = []
    for path, label in ((a.game, "game"), (a.ref, "ref (Gemini)")):
        im = Image.open(path).convert("RGB")
        im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, 150, 26], fill=(0, 0, 0))
        d.text((8, 6), label, fill=(255, 255, 255))
        shots.append(im)
    gap = 12
    out = Image.new("RGB", (shots[0].width + gap + shots[1].width, h), (20, 20, 20))
    out.paste(shots[0], (0, 0))
    out.paste(shots[1], (shots[0].width + gap, 0))
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    out.save(a.out, quality=90)
    print(a.out)


if __name__ == "__main__":
    main()
