"""U5a round 4: only the landmark's retouch changes (one clean piece per stone). Starts from the v3 copy next to this file."""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = Path(r"E:\AI_Project\Sobi_World\Sobi_World")
sys.path.insert(0, str(REPO / "scripts/art/map2d"))
SCENE = REPO / "scripts/art/map2d/scenes/forest_deep.json"
LANDMARK = "adv_map_forest_landmark_stone_ring.png"
NL = chr(10)

data = json.loads((HERE / "forest_deep.v3.json").read_text(encoding="utf-8"))
bodies = data["retouch"][LANDMARK]["bodies"]
bodies["solid"] = {"open": int(sys.argv[1]) if len(sys.argv) > 1 else 5}
lines = ["{"]
keys = list(data)
for i, k in enumerate(keys):
    tail = "," if i + 1 < len(keys) else ""
    v = data[k]
    if k in ("pieces", "monsters", "decks"):
        body = ("," + NL).join("    " + json.dumps(x) for x in v)
        lines.append(f'  "{k}": [{NL}{body}{NL}  ]{tail}')
    else:
        lines.append(f'  "{k}": {json.dumps(v)}{tail}')
lines.append("}")
SCENE.write_bytes((NL.join(lines) + NL).encode("utf-8"))

import profiles  # noqa: E402

made = profiles.Scene(SCENE).toned(LANDMARK).info["boxes"]
print("landmark boxes:", json.dumps(made))
