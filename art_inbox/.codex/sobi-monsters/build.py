# -*- coding: utf-8 -*-
# Builds one ready-to-paste prompt file per pack from roster.py.  Run: python build.py
import csv, glob, io, os, re, sys
from roster import PACKS

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "goi")
ART = "public/assets/props/enemy_%s.png"

RANK_VI = {"N": "thường", "E": "mạnh", "B": "trùm khu", "C": "chimera", "G": "cận vệ", "F": "trùm cuối", "M": "rương giả"}

ELEMENT = {
    "NATURE": "toxic yellow-green", "FIRE": "molten orange-red", "WATER": "cold cyan-blue", "LIGHTNING": "electric yellow",
    "DARK": "deep indigo-violet", "EARTH": "amber-ochre", "METAL": "cold steel and rusted copper",
    "LIGHT": "harsh pale gold", "VOID": "starless black with white-violet pinpoints",
}

RANK_LOOK = {
    "N": "NORMAL foe: 1 black stone cluster, a few magenta cracks, one clearly mutated feature. In-game height about 1x a party pig.",
    "M": "MIMIC: predatory trap creature. In-game height about 1.2x a party pig.",
    "E": "ELITE foe: black stone grown into armour or weapons, one body part grossly enlarged. In-game height about 1.5x a party pig.",
    "B": "ZONE BOSS: colossal, 2.5-3x the height of a party pig, adult proportions (small head and small deep-set eyes on a massive body), heavy corruption, exposed corruption core, mid-roar or mid-threat. It must NOT look like a mascot, a baby or a mini-boss.",
    "C": "CHIMERA mini-boss: about 2x the height of a party pig, a violent fusion of several creatures, parts joined by thick black stone seams and magenta veins, deliberately asymmetric, each source creature still recognisable.",
    "G": "FINAL GUARD: about 2.5x the height of a party pig, silent and overwhelming.",
    "F": "FINAL BOSS: about 3.5x the height of a party pig, fills the enemy side of the arena.",
}

CORRUPT = ("Corrupted by Umbraflux: glowing magenta eyes without friendly highlights, heavy angry brow; jagged black stone "
           "shards erupting asymmetrically; glowing violet-magenta cracks spreading from them; aggressive hunched posture; "
           "sharp, unbalanced silhouette. No smile, no blush, no cute face. Body colours darker and muted, but keep the element "
           "accent clearly readable.")

COMMON = ("Original creature design for the 2D game Sobi World. Hand-painted 2D digital illustration, soft thin outlines in a "
          "darker shade of the local colour (no thick uniform brown or black outline), soft volume shading, main light from the "
          "upper left. 3/4 side view FACING RIGHT. Full body, nothing cropped. Flat plain grey #C8C8C8 background. No ground, "
          "no base, no cast shadow, no text, no frame, no watermark. No blood, gore, exposed organs or wounds. "
          "Do not imitate any existing game, film, brand or artist.")

SHEET_RULE = ("Same creature as the attached MASTER image: identical anatomy, colours, shard and crack placement and relative "
              "size. 2x2 grid of four equal cells, no grid lines, wide empty gaps, nothing crosses a cell edge, every pose "
              "faces RIGHT, same scale and same foot line in all cells (flying creatures: same hover height).")

POSES_A = ["1 IDLE: tense threatening stance, breathing, ready to strike",
           "2 ATTACK: full-force lunge or strike toward the right, strongest silhouette",
           "3 CAST: gathering power, body reared back, element energy glowing at the source (keep effects tight to the body)",
           "4 HURT: recoiling to the left, snarling in pain"]
POSES_B = ["1 KNOCKED OUT: collapsed and limp, eyes dim, cracks fading, black stone starting to crumble (calm, no gore)",
           "2 VICTORY: dominant roar or taunt",
           "3 PROWL (world map): menacing walking or hovering pose, readable at very small size",
           "4 SLEEP (world map, ambush): curled or slumped asleep, cracks pulsing faintly, still clearly dangerous"]
BOSS_P1 = [("idle", "IDLE: looming, heavy breathing, weight forward"),
           ("intro", "ENTRANCE ROAR: rearing to full size, the most intimidating pose of all"),
           ("attack", "ATTACK: huge strike toward the right"),
           ("cast", "CAST: charging a devastating power, core blazing"),
           ("hurt", "HURT: staggering, enraged rather than weak"),
           ("ko", "DEFEATED: collapsing, core going dark, black stone crumbling off (calm, no gore)"),
           ("map", "WORLD MAP: dormant but ominous lair pose, readable at small size")]
BOSS_PHASE = [("transform", "TRANSFORMATION: the exact moment of breaking into this form"),
              ("idle", "IDLE in this form"), ("attack", "ATTACK in this form"),
              ("cast", "CAST in this form"), ("hurt", "HURT in this form")]
PURE = ["1 CALM IDLE: relaxed, gentle", "2 JOYFUL: happy, freed", "3 RESTING: lying down or sleeping peacefully",
        "4 WAKING: just freed, dazed and relieved, a last black stone flake falling away"]


def block(f, title, name, text, attach):
    f.write("#### %s\n\nFile: `%s`  \nĐính kèm: %s\n\n```text\n%s\n```\n\n" % (title, name, attach, text))


def story_board(text):
    """Attachment line for a "match story board Dxx" note (identity reference only)."""
    hit = re.search(r"story board (D\d\d)", text)
    if not hit:
        return None
    code = hit.group(1)
    found = glob.glob(os.path.join(HERE, "..", "story", "sobi_world_story", "00_thiet_ke", code + "_*.png"))
    assert found, code
    return "`art_inbox/.codex/story/sobi_world_story/00_thiet_ke/%s` (chỉ giữ nhận diện, KHÔNG giữ tỷ lệ và nét hiền)" % os.path.basename(found[0])


def has_pure(m):
    return not (m.get("nopure") or m["rank"] == "C")


def cells(lines):
    return "\n".join(lines)


def monster(f, m, rows):
    k, rank = m["key"], m["rank"]
    head = "%s\nCreature: %s. Element accent: %s.\n" % (COMMON, k.replace("_", " "), ELEMENT[m["el"]])
    old = (not m["new"])
    src = ("`%s` (chỉ lấy nhận diện, KHÔNG giữ nét hiền)" % (ART % ("mimic" if rank == "M" else k))) if old else "ảnh mẫu phong cách đã duyệt ở gói 00"
    f.write("## %s (`%s`) · %s · %s%s\n\n" % (m["vi"], k, m["el"], RANK_VI[rank], " · MỚI" if m["new"] else ""))
    if m.get("vai"):
        f.write("Vai trò đề xuất: %s.\n\n" % m["vai"])
    if m.get("note"):
        f.write("Ghi chú: %s.\n\n" % m["note"])
    n_img = 0

    if has_pure(m):
        txt = head + ("PURIFIED form (healthy, uncorrupted, gentle; warm clear eyes; NO black stone, NO magenta, NO cracks).\n"
                      "Design: %s.\n" % m["pure"])
        if rank == "B":
            txt += "It is a dignified, huge adult guardian, majestic rather than cute.\n"
        txt += "2x2 grid, four equal cells, same scale, wide gaps:\n" + cells(PURE)
        if story_board(m["pure"]):
            src += " + " + story_board(m["pure"])
        block(f, "1. Dạng thanh tẩy (4 tư thế)", "%s_pure_sheet.png" % k, txt, src)
        n_img += 1

    corr = head + RANK_LOOK[rank] + "\n" + CORRUPT + "\nDesign: " + m["corr"] + ".\n"
    attach = []
    if has_pure(m):
        attach.append("`%s_pure_sheet.png` (cùng một sinh vật, trước khi tha hóa)" % k)
    if m.get("parts"):
        corr += "Fusion source creatures (attached): %s.\n" % ", ".join(p.replace("_", " ") for p in m["parts"])
        attach.append("ảnh MASTER tha hóa đã duyệt của " + ", ".join("`%s`" % p for p in m["parts"]))
    if old and not has_pure(m):
        attach.append(src)
    board = story_board(m["corr"]) or story_board(m["pure"])
    if board:
        attach.append(board)
    attach.append("ảnh chuẩn tha hóa đã duyệt ở gói 00")
    block(f, "2. MASTER dạng tha hóa (1 ảnh lớn)", "%s_corr_master.png" % k,
          corr + "ONE single large image of this creature in a threatening idle stance, long side at least %d px." % (1536 if rank in "BCGF" else 1024),
          " + ".join(attach))
    n_img += 1
    master = "`%s_corr_master.png`" % k

    if rank in ("B", "F"):
        phases = [("p1", None)]
        if m.get("phase2"):
            phases.append(("p2", m["phase2"]))
        if m.get("phase3"):
            phases.append(("p3", m["phase3"]))
        for tag, change in phases:
            if change:
                block(f, "MASTER pha %s" % tag[1], "%s_corr_%s_master.png" % (k, tag),
                      corr + "PHASE %s, clearly more monstrous than before: %s.\nONE single large image, threatening idle stance." % (tag[1], change), master)
                n_img += 1
            ref = master if not change else "`%s_corr_%s_master.png`" % (k, tag)
            poses = BOSS_P1 if not change else list(BOSS_PHASE)
            if rank == "F" and tag == "p3":
                poses = poses + [("ko", "DEFEATED: the shell collapsing into drifting dark motes, warm light breaking through")]
            for pose, desc in poses:
                block(f, "Pha %s · %s" % (tag[1], pose), "%s_corr_%s_%s.png" % (k, tag, pose),
                      COMMON + "\nSame creature as the attached MASTER: identical anatomy, colours, shards and cracks.\n"
                      "ONE single large image. Pose: " + desc + ".", ref)
                n_img += 1
    else:
        for tag, title, poses in (("a", "3. Sheet tha hóa A (đánh)", POSES_A), ("b", "4. Sheet tha hóa B (gục, thắng, bản đồ)", POSES_B)):
            block(f, title, "%s_corr_sheet_%s.png" % (k, tag), COMMON + "\n" + SHEET_RULE + "\n" + cells(poses), master)
            n_img += 1
    rows.append([k, m["vi"], m["el"], RANK_VI[rank], "mới" if m["new"] else "vẽ lại", "có" if has_pure(m) else "không", n_img])
    return n_img


def main():
    os.makedirs(OUT, exist_ok=True)
    keys = [m["key"] for p in PACKS for m in p["mons"]]
    assert len(keys) == len(set(keys)), "duplicate key"
    for p in PACKS:
        for m in p["mons"]:
            assert m["corr"] and m["el"] in ELEMENT, m["key"]
            assert m["pure"] or not has_pure(m), m["key"]
            for part in m.get("parts", []):
                assert part in keys, (m["key"], part)
    rows, summary = [], []
    for p in PACKS:
        body, start = io.StringIO(), len(rows)
        total = sum(monster(body, m, rows) for m in p["mons"])
        name = "goi-%s-%s.md" % (p["code"], p["slug"])
        with open(os.path.join(OUT, name), "w", encoding="utf-8", newline="\n") as f:
            f.write("# Gói %s: %s\n\n%d sinh vật, %d ảnh (chưa tính lần vẽ lại). Đọc `../PROMPT.md` trước. "
                    "Vẽ đúng thứ tự trong file: ảnh trước là ảnh tham chiếu của ảnh sau.\n\n" % (p["code"], p["title"], len(rows) - start, total))
            f.write(body.getvalue())
        summary.append((name, p["title"], len(rows) - start, total))
    with open(os.path.join(HERE, "danh-sach.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["key", "ten", "he", "hang", "loai", "co_dang_thanh_tay", "so_anh"])
        w.writerows(rows)
    for s in summary:
        print("%-36s %2d con %3d anh" % (s[0], s[2], s[3]))
    print("TONG", len(rows), "con,", sum(r[6] for r in rows), "anh; moi:", sum(r[4] == "mới" for r in rows))


if __name__ == "__main__":
    sys.dont_write_bytecode = True
    main()
