"""Writes the painter's brief (de-bai.md) of every map still waiting for its finished mock, and one picture per region of the pieces the
library already has (docs/maps/MAP_2D_STANDARD.md §5).

    py scripts/art/map2d/mock_brief.py --out <mau-hoan-thien folder>        (run mock_guide.py for each map first: vi-tri.json is read here)

Numbers and places come from maps.json and vi-tri.json; the idea of each map and the region's looks come from mocks/ideas.json."""
import argparse
import json
import re
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
CHEST = {"wood": "rương gỗ", "silver": "rương bạc xám xanh", "gold": "rương gỗ đai vàng", "hidden": "rương cũ phủ lá, ánh nhẹ"}
GATE = {"FIRE": "bụi gai khô rậm, trông đốt được", "EARTH": "đá tảng nứt chồng kín", "NATURE": "dây leo dày đan kín",
        "DARK": "màn bóng tối tím sẫm giữa hai trụ", "LIGHT": "màn sáng vàng nhạt giữa hai trụ", "METAL": "cửa kim loại dày có chốt",
        "LIGHTNING": "lưới tia sét giữa hai cọc đồng", "WATER": "cửa cống có màn nước xanh"}
PUZZLE = {"FIRE": "lò lửa đang tắt", "WATER": "guồng nước đứng yên", "LIGHTNING": "cột thu lôi đang tắt", "METAL": "trục bánh răng đứng yên",
          "LIGHT": "phiến sáng đang tối", "DARK": "phiến đá đang tối", "EARTH": "bệ đá đang tắt"}
NODE = {"herb": "khóm thảo dược", "ore": "mạch quặng nhỏ"}
PERSON = {"event_miner": "thợ mỏ", "event_rune_altar": "bàn thờ rune", "event_ancient_cache": "hầm báu nhỏ, nắp đá hé", "event_shrine": "miếu nhỏ của dân chài",
          "event_clock_winder": "thợ lên dây đồng hồ", "event_fountain_keeper": "người giữ đài phun", "event_dream_mender": "người vá giấc mơ",
          "event_cloud_herder": "người chăn heo mây", "event_shell_guide": "người dò khe mai"}
RANK = {"normal": "thường", "elite": "tinh anh", "mutant": "đột biến", "subboss": "trùm phụ", "boss": "trùm", "special": "đặc biệt"}


def load(path):
    return json.loads(Path(path).read_text(encoding="utf8"))


def at(t):
    """Middle of the thing's foot, in tiles."""
    return f"({round(t['x'] + t['w'] / 2)}, {round(t['y'] + t['h'])})"


def kit(files, store, out):
    """The region's pieces on one grey sheet, without names: a name would leak into the painting."""
    cell, cols = 170, 12
    sheet = Image.new("RGB", (cols * cell, -(-len(files) // cols) * cell), (120, 118, 112))
    for i, f in enumerate(files):
        img = Image.open(store / f).convert("RGBA")
        img = img.crop(img.getchannel("A").getbbox())
        img.thumbnail((cell - 14, cell - 14), Image.LANCZOS)
        sheet.paste(img, (i % cols * cell + (cell - img.width) // 2, i // cols * cell + cell - 7 - img.height), img)
    sheet.save(out, quality=90)


def scene_files(scene):
    names = {p["file"] for p in scene["pieces"]}
    for look in (scene.get("objects") or {}).get("looks", {}).values():
        names |= {s["file"] for state in look["states"].values() for s in state}
    return names


def brief(game, idea, zone, things, names, order, first):
    by = {}
    for t in things:
        by.setdefault(t["kind"], []).append(t)
    chest = {c["id"]: c["type"] for c in game["chests"]}
    gate = {f"cổng {g['element']}": g["element"] for g in game["gates"]}
    person = {n["id"]: n["event"] for n in game["npcs"]}
    puzzle = {p["id"]: p["element"] for p in game["puzzles"]}
    node = {n["id"]: n["kind"] for n in game["nodes"]}
    group = {g["id"]: g for g in game["groups"]}
    rows = []

    def row(colour, what, kind, text=None):
        ts = by.get(kind, [])
        if ts:
            rows.append(f"| {colour} ({len(ts)}) | {what} | {' · '.join((text(t) + ' ' if text else '') + at(t) for t in ts)} |")

    first_id = lambda t: t["name"].split(" ")[0]
    row("Hồng đậm", f"Vật chắn lối đi: {zone['chan']}. Kín hết bề ngang", "barrier")
    row("Xanh nhạt, viền sáng, sát mép tranh", "Lối đi để trống, đi ra khỏi map được", "exit")
    row("Cam", "Cổng phụ, kín hết bề ngang", "gate", lambda t: GATE[next(e for k, e in gate.items() if t["name"] == k or t["name"].startswith(k + " "))])
    row("Hồng phấn", "Cơ quan, cao khoảng 2 ô", "puzzle", lambda t: PUZZLE[puzzle[first_id(t)]])
    decks = by.get("bridge", [])
    if decks:
        rows.append(f"| Vàng đậm ({len(decks)} mảng) | Cầu, ván hoặc sàn đi được. Mảng vụn, răng cưa nằm gần nhau: gộp thành **một** cây cầu thẳng, gọn | {' · '.join(at(t) for t in decks)} |")
    row("Xanh lá, bầu dục", f"Che khu ẩn: {zone['che']}. Liền với cảnh quanh nó, che kín đất bên dưới", "cover")
    row("Vàng nhạt", "Rương, rộng 2 ô", "chest", lambda t: CHEST[chest[first_id(t)]])
    row("Vàng nhạt, thêm", "Rương gỗ, vẽ y như rương thường", "disguise")
    row("Hình có sẵn", "Vật mốc của map: giữ đúng dáng, chỗ, cỡ; vẽ cho ăn vào cảnh", "landmark")
    row("Tím", "Vòng đá dịch chuyển cổ", "portal")
    row("Trắng", "Người (cao khoảng 2,3 ô) hoặc công trình nhỏ", "npc", lambda t: PERSON[person[first_id(t)]])
    row("Xanh ngọc", "Suối nước nhỏ có viền đá", "spring")
    row("Xanh nõn", "Đồ thu hoạch", "node", lambda t: NODE[node[first_id(t)]])
    row("Xám", "Bia đá nhỏ, ánh ấm rất nhẹ", "lore")

    foes = []
    for t in by.get("foe", []):
        g = group.get(first_id(t))
        if g:
            foes.append(f"{names[max(g['pool'], key=lambda p: p['weight'])['enemies'][0]]} ({RANK[g['kind']]}) {at(t)}")
    hidden = [t for t in by.get("hidden", [])]
    free = by.get("free", [])
    out = [
        f"# {game['nameVi']} · `{game['id']}`", "",
        f"Thứ tự {order[0]}/{order[1]} · khu **{zone['ten']}** · lưới {game['cols']} × {game['rows']} ô · "
        + ("map đầu của khu, **đặt kiểu chung cho cả khu**" if first is None else f"đính kèm thêm mẫu đầu khu: `{first}`"), "",
        "Luật chung ở `../PROMPT-TOAN-BO.md`. Toạ độ là (cột, hàng) của chân vật, tính từ góc trên trái.", "",
        "## Ý tưởng", f"**{idea['y']}**", "", *[f"- {c}." for c in idea["cho"]], "",
        f"Tông khu: {zone['tong']}. Lấp chỗ chặn bằng: {zone['lap']}.", "",
        "## Khối màu trong `huong-dan.png`", "| Màu (số lượng) | Vẽ thành | Chỗ |", "|---|---|---|", *rows, "",
        "Ô vuông xanh rêu đậm (nếu có): game chặn mà nền trông đi được. Lấp kín theo vật ở dòng Tông khu.", "",
        f"## Sinh vật phải thấy: {len(foes)}", "Dáng, hướng, cỡ như trong `huong-dan.png`.", "", *[f"- {f}" for f in foes],
        "- Nhân vật chính, cao 2,45 ô.", "",
    ]
    if hidden:
        out += [f"**Không vẽ {len(hidden)} thứ nằm dưới khu che** (kể cả lộ một góc).", ""]
    if free:
        out += ["**Chừa đất trống** (sinh vật ở đây chỉ hiện ban đêm hoặc lúc mưa): " + " · ".join(at(t) for t in free) + ". Trống khoảng 6 ô.", ""]
    out += ["## Tự đếm trước khi nộp",
            f"Vật chắn {len(by.get('barrier', []))} · lối mở {len(by.get('exit', []))} · cổng phụ {len(by.get('gate', []))} · khu che {len(by.get('cover', []))} · "
            f"rương thấy được {len(by.get('chest', [])) + len(by.get('disguise', []))} · sinh vật {len(foes)} · nhân vật 1.", ""]
    return "\n".join(out)


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument("--out", required=True, type=Path)
    out = cli.parse_args().out
    ideas = load(HERE / "mocks/ideas.json")
    maps = {m["id"]: m for m in load(ROOT / "content/adventure/maps.json")["maps"]}
    names = {e["id"]: e["nameVi"] for e in load(ROOT / "content/adventure/enemies.json")["enemies"]}
    todo = [(z, [m for m in maps if m in ideas["maps"] and m.startswith("map_" + z[5:] + "_")]) for z in ideas["zones"]]
    total, n, listing = sum(len(ms) for _, ms in todo), 0, []
    assert total == len(ideas["maps"])
    (out / "_kho").mkdir(exist_ok=True)
    for z, ms in todo:
        zone, files, store = ideas["zones"][z], set(), None
        listing.append(f"\n### {zone['ten']} · bảng vật `_kho/{z}.jpg`\n")
        for i, m in enumerate(ms):
            n += 1
            scene = load(HERE / f"scenes/{m}.json")
            store = ROOT / scene["sources"]["assets"]
            files |= scene_files(scene)
            first = None if i == 0 else f"../{ms[0]}/ve/mau-1.png"
            if z == "zone_forest":
                first = "../map_forest_edge/ve/mau-2.png"
            text = brief(maps[m], ideas["maps"][m], zone, load(out / m / "vi-tri.json"), names, (n, total), first)
            (out / m / "de-bai.md").write_text(text, encoding="utf8", newline="\n")
            listing.append(f"{n}. `{m}` · {maps[m]['nameVi']}")
        # No stand-ins, and only the shut or resting look of a thing with two looks: that is what the mock shows.
        files = sorted(f for f in files if (store / f).exists() and not f.startswith(("character__", "magic__chung__shrine")) and not re.search(r"_mo[_.]", f))
        kit(files, store, out / "_kho" / f"{z}.jpg")
        (out / "_kho" / f"{z}.txt").write_text("\n".join(f"hàng {i // 12 + 1} cột {i % 12 + 1}: {f}" for i, f in enumerate(files)) + "\n", encoding="utf8", newline="\n")
        print(z, len(ms), "maps,", len(files), "pieces")
    (out / "_kho" / "thu-tu.md").write_text("\n".join(listing).strip() + "\n", encoding="utf8", newline="\n")


if __name__ == "__main__":
    main()
