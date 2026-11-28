"""Loads a scene profile (scenes/*.json) and its asset profile (assets/*.json), checks every source before any work,
and hands out the placed pictures: toned (tone.py), resized, then mirrored. Shading always happens after this. Pillow only.

Piece fields keep the names of the layout files: file, chan (foot x, y in source px), lop (layer), lat (mirrored),
nhom (group), co_px (size), neo_px (anchor), thu_tu (order), an_khi / chi_hien_khi (states), ban_vo (broken picture).
"""

import fnmatch
import json
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageOps

import tone

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]  # repository root: source paths in a scene profile start here
R = Image.Resampling.LANCZOS
ANCHOR_LIFT = 8  # default anchor: bottom centre, this far above the picture's lower edge


class ProfileError(Exception):
    """A problem the author of a profile has to fix: shown as a message, never as a traceback."""


def read_json(path, what):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    except FileNotFoundError:
        raise ProfileError(f"missing {what}: {path}") from None
    except json.JSONDecodeError as error:
        raise ProfileError(f"{what} is not valid JSON: {path}: {error}") from None


def draw_order(entry):
    return entry["lop"], entry["chan"][1], entry.get("thu_tu", 0)


def monster_asset(monster_id):
    """The name a monster's map picture is classified under, in both the tone style and the asset profile."""
    return f"quai/{monster_id}.png"


class Scene:
    def __init__(self, path):
        self.data = read_json(path, "scene profile")
        try:
            style_path = tone.STYLES / f"{self.data['style']}.json"
            self.style = read_json(style_path, "tone style")
            self.assets = read_json(HERE / "assets" / f"{self.data['asset_profile']}.json", "asset profile")
            self.size = tuple(self.data["size"])
            self.tile_px = self.data["tile_px"]
            self.pieces = [dict(e) for e in self.data["pieces"]]
            self.monsters = self.data.get("monsters", [])
            self.stands = [dict(e) for e in self.data.get("stands", [])]
            self.assets_dir = ROOT / self.data["sources"]["assets"]
            self.ground_path = ROOT / self.data["sources"]["ground"]
            self.deck_spec = self.data.get("deck")
            self._validate()
            self._complete()
        except KeyError as error:
            raise ProfileError(f"scene profile {path}: missing field {error}") from None

    # --- checks that run before any picture is made ---

    def _asset_names(self):
        """Every asset the scene places, in the order the profile names them."""
        names = []
        for e in self.pieces + self.stands:
            names.append(e["file"])
            if e.get("ban_vo"):
                names.append(e["ban_vo"])
        if self.deck_spec:
            names.append(self.deck_spec["file"])
        return list(dict.fromkeys(names))

    def _validate(self):
        problems = []
        if not self.ground_path.is_file():
            problems.append(f"missing source file (ground): {self.ground_path}")
        files = self._asset_names()
        for name in files:
            if not (self.assets_dir / name).is_file():
                problems.append(f"missing source file: {self.assets_dir / name}")
        for monster in self.monsters:
            if not (ROOT / monster["picture"]).is_file():
                problems.append(f"missing source file ({monster['id']} picture): {ROOT / monster['picture']}")
            if not (ROOT / monster["record"]).is_file():
                problems.append(f"missing source file ({monster['id']} record): {ROOT / monster['record']}")
        for name in files + [monster_asset(m["id"]) for m in self.monsters]:
            if self._rule(name) is None:
                problems.append(f"asset not in the asset profile '{self.data['asset_profile']}': {name}")
            try:
                tone.kind_of(self.style, name)
            except KeyError:
                problems.append(f"asset not in the tone style '{self.data['style']}': {name}")
        for e in self.pieces:
            if e.get("ban_vo") and not str(e.get("id", "")).rsplit("-", 1)[-1].isdigit():
                problems.append(f"piece with a broken picture needs an id ending in -<number>: {e['file']} at {e['chan']}")
        if problems:
            raise ProfileError("\n".join(problems))

    def _complete(self):
        """Fills the size, anchor and mirror fields an author may leave out."""
        for e in self.pieces + self.stands:
            if "co_px" not in e:
                with Image.open(self.assets_dir / e["file"]) as img:
                    e["co_px"] = list(img.size)
            e.setdefault("neo_px", [e["co_px"][0] // 2, e["co_px"][1] - ANCHOR_LIFT])
            e.setdefault("lat", False)

    # --- the asset profile ---

    def _rule(self, name):
        return next((r for r in self.assets["assets"] if fnmatch.fnmatch(name, r["match"])), None)

    def rule(self, name):
        found = self._rule(name)
        if found is None:
            raise ProfileError(f"asset not in the asset profile '{self.data['asset_profile']}': {name}")
        return found

    def flag(self, name, key):
        return bool(self.rule(name).get(key))

    def shadow_of(self, name):
        return self.rule(name).get("shadow") or {"group": "none"}

    # --- the two states of the scene ---

    def closed_view(self):
        """Everything that stands in the closed state, in drawing order."""
        return sorted((e for e in self.pieces if not e.get("chi_hien_khi")), key=draw_order)

    def only_open(self):
        """What only shows once a hidden place is open: exported too, the game switches it."""
        return [e for e in self.pieces if e.get("chi_hien_khi")]

    # --- pictures ---

    @property
    @lru_cache(maxsize=None)
    def ground(self):
        return Image.open(self.ground_path).convert("RGB").resize(self.size, R)

    @property
    @lru_cache(maxsize=None)
    def ground_tone(self):
        return tone.measure(self.ground)

    def harmonize(self, name, image):
        return tone.harmonize(self.style, name, image, self.ground_tone)

    @lru_cache(maxsize=None)
    def toned(self, name):
        return self.harmonize(name, Image.open(self.assets_dir / name).convert("RGBA"))

    def sprite(self, e):
        """The piece as placed. Treat the result as read only: it may be the cached toned picture."""
        img = self.toned(e["file"])
        if tuple(e["co_px"]) != img.size:
            img = img.resize(tuple(e["co_px"]), R)
        return ImageOps.mirror(img) if e.get("lat") else img

    def deck(self):
        """(picture, position) of a flat deck baked into the ground, or None."""
        if not self.deck_spec:
            return None
        return self.toned(self.deck_spec["file"]), tuple(self.deck_spec["at"])
