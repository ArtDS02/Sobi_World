#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Puts approved corrupted monster drawings into the game, keeping every art id.

    python scripts/art/monsters/import_monsters.py --check KEY...   only report what is missing or wrong
    python scripts/art/monsters/import_monsters.py KEY...           write the rig, the six battle frames and the map picture

KEY is an entry of monsters.json next to this file. Frames are cut PNGs under art_inbox/.codex/monsters/ket-qua/<frames>/
named <filesKey>_<pose>.png, all of a monster at one body scale. Running twice gives the same result; undo with git.

Entry fields: art, frames (folder). Optional: k (rig units per frame pixel, 1), base (foot line in the frame; default: lowest
opaque row of the idle frame), ax (the column that stands on the unit's feet; default: the middle), axByPose, poses (rig pose ->
file suffix), mapSize, height (rig units; default: from the idle frame), keepHead (keep the old
head region: only when the new head sits where the old one did), bones (rig units) or anchors (idle frame pixels) for
head / eyes / mouth / tail, moves (extra rig poses such as a flying cycle: pose -> file suffix), rigFrom (a new art id copied from this rig), filesKey (file prefix, default: the entry key).
"""
import json
import os
import subprocess
import sys
import time

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
INBOX = os.path.join(ROOT, "art_inbox", ".codex", "monsters", "ket-qua")
POSES = ["idle", "attack", "cast", "hurt", "ko", "victory"]
SOLID = 12  # alpha above this counts as part of the drawing
COMBAT = 512


def retry_write(write, tries=12):
    """Windows now and then refuses a write (OSError 22) while another program holds the file for a moment."""
    for attempt in range(1, tries + 1):
        try:
            return write()
        except OSError:
            if attempt == tries:
                raise
            time.sleep(0.25 * attempt)


def save_png(image, path):
    retry_write(lambda: image.save(path, optimize=True))


def run_step(command, tries=4):
    """A project script after the import; it writes files too, so a refused write is tried again."""
    for attempt in range(1, tries + 1):
        if subprocess.run(command, cwd=ROOT, shell=True).returncode == 0:
            return
        time.sleep(1.5 * attempt)
    sys.exit("failed after %d tries: %s" % (tries, command))


def frame_path(key, m, suffix):
    return os.path.join(INBOX, m["frames"], "%s_%s.png" % (m.get("filesKey", key), suffix))


def suffixes(m):
    poses = {p: m.get("poses", {}).get(p, "corr_" + p) for p in POSES}
    return poses


def solid_box(im):
    return im.split()[3].point(lambda a: 255 if a > SOLID else 0).getbbox()


def rig_file(art):
    return os.path.join(ROOT, "content", "anim", "rigs", art + ".json")


def check(key, m):
    """Problems that stop an import, and warnings worth a look."""
    errors, warnings = [], []
    if not os.path.exists(rig_file(m.get("rigFrom", m["art"]))):
        errors.append("no rig to start from: %s" % m.get("rigFrom", m["art"]))
    if "mapSize" not in m and not os.path.exists(os.path.join(ROOT, "public", "assets", "props", m["art"] + ".png")):
        errors.append("new art id without mapSize: %s" % m["art"])
    poses = suffixes(m)
    sizes = set()
    for suffix in sorted(set(poses.values()) | set(m.get("moves", {}).values())):
        path = frame_path(key, m, suffix)
        if not os.path.exists(path):
            errors.append("missing frame %s" % os.path.relpath(path, ROOT))
            continue
        im = Image.open(path).convert("RGBA")
        sizes.add(im.size)
        box = solid_box(im)
        if box is None:
            errors.append("empty frame %s" % suffix)
        elif box[0] <= 0 or box[1] <= 0 or box[2] >= im.width or box[3] >= im.height:
            warnings.append("%s touches the edge of its frame (cut off?)" % suffix)
        if im.getpixel((0, 0))[3] > SOLID:
            errors.append("%s has an opaque corner (background not removed)" % suffix)
    if len(sizes) > 1:
        errors.append("frames differ in size: %s" % sorted(sizes))
    if not m.get("keepHead") and "bones" not in m and "anchors" not in m:
        warnings.append("no bones / anchors: head, eyes and mouth stay where the OLD drawing had them")
    return errors, warnings


def install(key, m):
    art, k = m["art"], m.get("k", 1.0)
    source = m.get("rigFrom", art)
    poses = suffixes(m)

    def frame(suffix):
        return Image.open(frame_path(key, m, suffix)).convert("RGBA")

    idle = frame(poses["idle"])
    base = m.get("base", solid_box(idle)[3])
    centre = m.get("ax", idle.width // 2)

    with open(rig_file(source), encoding="utf-8") as f:
        rig = json.load(f)
    rig_dir = os.path.join(ROOT, "public", "assets", "props", "rig", art)
    os.makedirs(rig_dir, exist_ok=True)
    # A pose the rig has but the entry does not name would keep showing the old drawing.
    wanted = dict(poses, **m.get("moves", {}))
    stale = [p for p in rig["skin"].get("poses", {}) if p != "idle" and p not in wanted and "skin_" + p in rig["parts"]]
    if stale:
        sys.exit("%s: the rig still has poses with the old drawing: %s (add them to moves)" % (key, ", ".join(stale)))
    for pose, suffix in wanted.items():
        ax = m.get("axByPose", {}).get(pose, centre)
        im = frame(suffix)
        part = "skin" if pose == "idle" else "skin_" + pose
        save_png(im, os.path.join(rig_dir, "rig_%s_%s.png" % (art, part)))
        rig["parts"][part]["img"] = "rig_%s_%s" % (art, part)
        rig["parts"][part]["box"] = [round(-ax * k, 1), round(-base * k, 1), round(im.width * k, 1), round(im.height * k, 1)]
        combat = os.path.join(ROOT, "public", "assets", "props", "combat", "cb_%s_%s.png" % (art, pose))
        save_png(im.resize((COMBAT, COMBAT), Image.LANCZOS), combat)
    rig["res"] = round(1 / k, 4)
    rig["id"] = art
    # Wider regions: the new drawings reach past the old canvas.
    for region in rig["skin"]["regions"]:
        if region["bind"] in ("body", "root"):
            top = min(y for _, y in region["poly"])
            region["poly"] = [[-800, top], [800, top], [800, 80], [-800, 80]]
    if not m.get("keepHead"):
        # One mass that breathes and leans: the old head outline does not fit the new silhouette.
        rig["skin"]["regions"] = [r for r in rig["skin"]["regions"] if r["bind"] != "head"]
        rig["height"] = m.get("height", round((base - solid_box(idle)[1]) * k))
    bones = dict(m.get("bones", {}))
    for name, (px, py) in m.get("anchors", {}).items():
        bones[name] = [round((px - centre) * k, 1), round((py - base) * k, 1)]
    for bone in rig["bones"]:
        if bone["id"] in bones:
            bone["at"] = bones[bone["id"]]
    def write_rig():
        with open(rig_file(art), "w", encoding="utf-8", newline="\n") as f:
            json.dump(rig, f, ensure_ascii=False, indent=2)

    retry_write(write_rig)

    # World map picture: the idle drawing, so a monster stands the same way on the map and in battle (decision 089).
    # The diorama expects pictures that face LEFT; the drawings face right.
    out = os.path.join(ROOT, "public", "assets", "props", art + ".png")
    if "mapSize" in m:
        w, h = m["mapSize"]
    else:
        with Image.open(out) as old:
            w, h = old.size
    im = idle.transpose(Image.FLIP_LEFT_RIGHT)
    im = im.crop(solid_box(im))
    s = min(w * 0.98 / im.width, h * 0.98 / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    canvas = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    canvas.alpha_composite(im, ((w - im.width) // 2, h - im.height - round(h * 0.02)))
    save_png(canvas, out)


def main():
    with open(os.path.join(HERE, "monsters.json"), encoding="utf-8") as f:
        book = json.load(f)
    only_check = "--check" in sys.argv
    keys = [a for a in sys.argv[1:] if not a.startswith("--")]
    unknown = [k for k in keys if k not in book]
    if not keys or unknown:
        sys.exit("usage: import_monsters.py [--check] KEY...  (unknown: %s; known: %s)" % (", ".join(unknown) or "-", ", ".join(book)))
    bad = False
    for key in keys:
        errors, warnings = check(key, book[key])
        bad = bad or bool(errors)
        print("%s: %s" % (key, "blocked" if errors else "ready"))
        for line in errors:
            print("  ERROR   " + line)
        for line in warnings:
            print("  warning " + line)
    # All or nothing: a half-imported batch is harder to read than a refused one.
    if bad:
        sys.exit(1)
    if only_check:
        return
    for key in keys:
        install(key, book[key])
    run_step("npm run -s rig:fmt")
    # The size ranks are computed from how much of each picture is drawn.
    run_step("npx tsx scripts/assets/extents.ts")
    print("installed: " + ", ".join(keys))


if __name__ == "__main__":
    main()
