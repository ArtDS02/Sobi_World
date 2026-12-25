# -*- coding: utf-8 -*-
# Trial only: puts the new Night Wolf and Old Treant frames into the game, keeping every id.
#   python apply.py            install (originals are backed up once)
#   python apply.py --restore  put every original file back (the unused phase 2 files stay)
import json, os, shutil, subprocess, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
SRC = os.path.join(HERE, "..", "ket-qua", "00")
BACKUP = os.path.join(HERE, "backup")
POSES = ["idle", "attack", "cast", "hurt", "ko", "victory"]

# k = rig units per frame pixel; base = foot line in the frame; ax = the pixel that stands on the unit's feet, per pose.
WOLF = dict(art="enemy_forest_wolf", key="forest_wolf", k=1.0, base=492, map="corr_prowl", map_size=(192, 192),
            frames={p: ("corr_" + p, 250 if p == "hurt" else 245) for p in POSES})
TREANT1 = {"idle": ("corr_p1_idle", 488), "attack": ("corr_p1_attack", 358), "cast": ("corr_p1_cast", 506),
           "hurt": ("corr_p1_hurt", 537), "ko": ("corr_p1_ko", 500), "victory": ("corr_p1_intro", 499)}
TREANT2 = {"idle": ("corr_p2_idle", 509), "attack": ("corr_p2_attack", 378), "cast": ("corr_p2_cast", 516),
           "hurt": ("corr_p2_hurt", 539), "ko": ("corr_p1_ko", 500), "victory": ("corr_p2_transform", 515)}


def treant(frames):
    return dict(art="enemy_old_treant", key="old_treant", k=0.737, base=960, map="corr_p1_map", map_size=(320, 360), frames=frames)


def targets(art):
    rig_dir = "public/assets/props/rig/%s/" % art
    out = ["content/anim/rigs/%s.json" % art, "public/assets/props/%s.png" % art]
    out += ["public/assets/props/combat/cb_%s_%s.png" % (art, p) for p in POSES]
    out += [rig_dir + "rig_%s_skin%s.png" % (art, "" if p == "idle" else "_" + p) for p in POSES]
    return out


FX = "content/adventure/battle_fx.json"


def all_targets():
    return targets("enemy_forest_wolf") + targets("enemy_old_treant") + [FX]


def backup():
    for rel in all_targets():
        dst = os.path.join(BACKUP, rel)
        if not os.path.exists(dst):
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy2(os.path.join(ROOT, rel), dst)


def restore():
    for rel in all_targets():
        shutil.copy2(os.path.join(BACKUP, rel), os.path.join(ROOT, rel))
    print("restored", len(all_targets()), "files")


def frame(m, name):
    return Image.open(os.path.join(SRC, m["key"], "cat-b3-lan-2", "%s_%s.png" % (m["key"], name))).convert("RGBA")


def install(m, out=None):
    """Writes the frames as `m["art"]`, or as the new id `out` (a later phase), built from the same original rig."""
    art, k = m["art"], m["k"]
    src_art = art
    art = out or art
    os.makedirs(os.path.join(ROOT, "public/assets/props/rig/%s" % art), exist_ok=True)
    rig_path = os.path.join(ROOT, "content/anim/rigs/%s.json" % art)
    rig = json.load(open(os.path.join(BACKUP, "content/anim/rigs/%s.json" % src_art), encoding="utf-8"))
    for pose in POSES:
        name, ax = m["frames"][pose]
        im = frame(m, name)
        part = "skin" if pose == "idle" else "skin_" + pose
        im.save(os.path.join(ROOT, "public/assets/props/rig/%s/rig_%s_%s.png" % (art, art, part)), optimize=True)
        rig["parts"][part]["img"] = "rig_%s_%s" % (art, part)
        rig["parts"][part]["box"] = [round(-ax * k, 1), round(-m["base"] * k, 1), round(im.width * k, 1), round(im.height * k, 1)]
        im.resize((512, 512), Image.LANCZOS).save(os.path.join(ROOT, "public/assets/props/combat/cb_%s_%s.png" % (art, pose)), optimize=True)
    rig["res"] = round(1 / k, 4)
    rig["id"] = art
    # Wider regions: the new drawings reach past the old 512 canvas.
    for r in rig["skin"]["regions"]:
        if r["bind"] in ("body", "root"):
            top = min(y for _, y in r["poly"])
            r["poly"] = [[-800, top], [800, top], [800, 80], [-800, 80]]
    if src_art == "enemy_old_treant":
        # One mass that breathes and leans: no separate head region on this silhouette.
        rig["skin"]["regions"] = [r for r in rig["skin"]["regions"] if r["bind"] != "head"]
        rig["height"] = 440
        at = {"head": [95, -290], "eyes": [112, -300], "mouth": [112, -272]}
        for b in rig["bones"]:
            if b["id"] in at:
                b["at"] = at[b["id"]]
    json.dump(rig, open(rig_path, "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=2)
    # World map picture: the diorama expects pictures that face LEFT; the new frames face right.
    im = frame(m, m["map"]).transpose(Image.FLIP_LEFT_RIGHT)
    im = im.crop(im.split()[3].point(lambda a: 255 if a > 12 else 0).getbbox())
    w, h = m["map_size"]
    s = min(w * 0.98 / im.width, h * 0.98 / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    canvas = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    canvas.alpha_composite(im, ((w - im.width) // 2, h - im.height - round(h * 0.02)))
    canvas.save(os.path.join(ROOT, "public/assets/props/%s.png" % art), optimize=True)


def main():
    if "--restore" in sys.argv:
        return restore()
    backup()
    install(WOLF)
    install(treant(TREANT1))
    install(treant(TREANT2), "enemy_old_treant_p2")
    fx = open(os.path.join(BACKUP, FX), encoding="utf-8", newline="").read()
    old = '"enemy_old_treant": { "body": "heavy" },'
    assert fx.count(old) == 1
    fx = fx.replace(old, '"enemy_old_treant": { "body": "heavy", "giant": true, "mapScale": 1.6, "phases": ["enemy_old_treant_p2"] },')
    open(os.path.join(ROOT, FX), "w", encoding="utf-8", newline="").write(fx)
    subprocess.run("npm run -s rig:fmt", cwd=ROOT, shell=True, check=True)
    print("installed")


if __name__ == "__main__":
    main()
