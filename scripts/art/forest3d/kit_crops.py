# Picture crops of the kit sheets (docs/agent-loop/forest-3d/design4.md §A4 command 2): each crop of kit_refs.json cut from its
# picture at 64 px per tile, saved 1x (`<name>.png`, what the sheet shows left of a row) and 4x nearest (`<name>_4x.png`), and
# measured with tree_metrics.py (crown width / height in tiles, tones, flecks ...) into `<out>/kit_ref.json` with the final boxes.
# Tooling only (PIL, numpy, OpenCV).
# Usage: python scripts/art/forest3d/kit_crops.py --refs docs/agent-loop/forest-3d/kit_refs.json --out art_inbox/agent-loop/forest-3d/D4
import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from tree_metrics import measure  # noqa: E402

ROOT = Path("art_inbox/agent-loop/forest-3d")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--refs", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    refs = json.loads(Path(a.refs).read_text(encoding="utf-8"))
    ppt = refs.get("ppt", 64)
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    result = {"ppt": ppt, "crops": {}}
    for name, c in refs["crops"].items():
        x, y, w, h = c["box"]
        im = Image.open(ROOT / c["picture"]).convert("RGB").crop((x, y, x + w, y + h))
        im.save(out / f"{name}.png")
        im.resize((w * 4, h * 4), Image.NEAREST).save(out / f"{name}_4x.png")
        try:
            m = measure(np.asarray(im), ppt, split=bool(c.get("split")))[0]
        except Exception as e:  # a crop that is not a crown (moss, a stone) keeps its box without the crown numbers
            m = {"error": str(e)}
        m.update({"box": [x, y, w, h], "picture": c["picture"], "sizeTiles": [round(w / ppt, 2), round(h / ppt, 2)]})
        result["crops"][name] = m
        print(name, m.get("crownW"), m.get("crownH"), m["box"])
    (out / "kit_ref.json").write_text(json.dumps(result, indent=1, default=float) + "\n", encoding="utf-8")
    print(out / "kit_ref.json")


if __name__ == "__main__":
    main()
