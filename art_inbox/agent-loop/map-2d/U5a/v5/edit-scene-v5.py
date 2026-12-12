"""U5a round 5: the landmark stone with a slanted foot is set level into the ground. Starts from the v4 copy next to this file."""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = Path(r"E:\AI_Project\Sobi_World\Sobi_World")
sys.path.insert(0, str(REPO / "scripts/art/map2d"))
SCENE = REPO / "scripts/art/map2d/scenes/forest_deep.json"
LANDMARK = "adv_map_forest_landmark_stone_ring.png"
NL = chr(10)

data = json.loads((HERE / "forest_deep.v4.json").read_text(encoding="utf-8"))
bodies = data["retouch"][LANDMARK]["bodies"]
bodies["flat_foot"] = [4]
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
