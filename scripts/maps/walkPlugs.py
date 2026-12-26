"""Rocks put into shipped packs where the painted ground runs on past a place the game keeps shut (or rails taken off a bridge that is
crossed the other way), so that whatever blocks can be seen (scripts/maps/walkPlugs.json: kind of piece, foot x, y in game px, width).
Uses pictures the pack already has. Run it after a pack was exported again, then walkGrid.py. Doing it twice changes nothing.

  py scripts/maps/walkPlugs.py
"""

import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
PACKS = Path("public/assets/maps2d")


def main():
    for name, plan in json.loads((HERE / "walkPlugs.json").read_text(encoding="utf-8")).items():
        path = PACKS / name / "scene.json"
        data = json.loads(path.read_text(encoding="utf-8"))
        kind = lambda p: (p.get("file") or "").removesuffix(".png")
        pieces = [p for p in data["pieces"] if not p["key"].startswith("plug-") and kind(p) not in plan.get("remove", [])]
        for i, (like, x, y, wide) in enumerate(plan.get("add", [])):
            near = sorted((p for p in pieces if kind(p) == like and p["layer"] < 3 and not p["key"].startswith("plug-")), key=lambda p: (abs(p["w"] - wide), p["key"]))
            model = near[i % min(3, len(near))]  # neighbours take turns with the nearest pictures
            model.setdefault("pic", model["key"])  # a picture two pieces share is named by both
            k = wide / model["w"]
            pieces.append({"key": f"plug-{i}", "pic": model["pic"], "x": x, "y": y, "ax": round(model["ax"] * k, 1), "ay": round(model["ay"] * k, 1),
                           "w": wide, "h": round(model["h"] * k), "layer": 2, "file": model["file"], "group": "plug", "order": 0})
        data["pieces"] = pieces
        text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
        path.write_text(text, encoding="utf-8", newline="\n")
        print(name, len(pieces), "pieces")


if __name__ == "__main__":
    main()
