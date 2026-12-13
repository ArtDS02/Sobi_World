# Writes A-map/<map>.md for every map except the locked Deep Forest, from content/adventure/maps.json, the atlas draft
# (docs/maps/atlas/) and the hand-written notes below. Run from the project root:
#   py art_inbox/.codex/tron-bo-adventure/cong-cu/tao_map_md.py
import json
import os
import sys
from collections import deque

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ghi_chu_map_moi import NOTE_NEW, STYLE_OF_MAP, ZONE_NEW  # noqa: E402

ROOT = os.getcwd()
BASE = os.path.join(ROOT, "art_inbox", ".codex", "tron-bo-adventure")
data = json.load(open(os.path.join(ROOT, "content", "adventure", "maps.json"), encoding="utf-8"))
MAPS = {m["id"]: m for m in (data if isinstance(data, list) else data["maps"])}
DRAFT = json.load(open(os.path.join(ROOT, "docs", "maps", "atlas", "maps_draft.json"), encoding="utf-8"))
ATLAS = json.load(open(os.path.join(ROOT, "docs", "maps", "atlas", "world_atlas.json"), encoding="utf-8"))
NEW = {m["id"]: m for m in json.load(open(os.path.join(ROOT, "docs", "maps", "atlas", "maps_new.json"), encoding="utf-8"))["maps"]}
MARKS = {}
for lm in json.load(open(os.path.join(ROOT, "docs", "maps", "atlas", "landmarks_new.json"), encoding="utf-8"))["landmarks"]:
    MARKS.setdefault(lm["map"], []).append(lm)
PROPS = {p["id"]: p for p in (lambda d: d if isinstance(d, list) else d.get("props", list(d.values())))(
    json.load(open(os.path.join(ROOT, "content", "adventure", "props.json"), encoding="utf-8")))}

ZONE = {
    "zone_forest": ("Rừng Thì Thầm", "forest", "rừng đang bị Umbraflux đe dọa: đất mùn, lá mục, rêu, cỏ dày; không phải đồng cỏ nắng vui, không phải đêm",
                    "cỏ dày, thảm cây thấp sát đất (cây lớn đặt sau thành ảnh riêng)"),
    "zone_mountain": ("Núi Đá Vọng", "mountain", "núi đá xám tím, đá phiến, sỏi, bụi tro mỏng, ánh ấm hắt từ dung nham; khô, gió, không có cỏ xanh tươi",
                      "khối đá núi, sườn đá lởm chởm không đi được (vách cao, cột đá đặt sau thành ảnh riêng)"),
    "zone_ruins": ("Tàn Tích Cổ", "ruins", "đền đá cổ màu sa thạch hồng xám, nền lát đá vỡ, rêu khô, cát bụi; trang nghiêm và đang suy tàn",
                   "đống đá đổ, nền đá vỡ chất cao, chân tường đổ thấp (tường, cột, tượng cao đặt sau thành ảnh riêng)"),
    "zone_coast": ("Bờ Biển Muối", "coast", "cát ấm, đá bờ, rong khô, nước biển xanh xám dưới trời bão nhẹ; muối và gió",
                   "bãi triều đá, gờ đá bờ, bụi cây bờ biển rậm không đi được (cọ, đá cao đặt sau thành ảnh riêng)"),
}
# role / mood / what makes this map different, in the owner's words where they exist
NOTE = {
    "map_forest_edge": "Map đầu của Rừng, sáng nhất khu (tha hóa 10%). Bìa rừng giáp thung: suối từ mép bắc chảy xuống mép nam, một cao nguyên có vách ở góc đông bắc. Vật mốc: sồi cổ thụ.",
    "map_forest_heart": "Lõi Rừng, hang ổ trùm Cổ Thụ Giận Dữ. Tán cây chết khép vòng, ánh sáng lọt yếu nhưng vẫn đọc rõ đường. Sân trùm rộng và phẳng. Vật mốc: cây khô khổng lồ.",
    "map_forest_hollow": "Thung Nấm, khu bí mật của Rừng: theo dấu nấm phát sáng. Thung lũng ẩm, nhiều nước và một cao nguyên. Hai lò lửa đố (đặt sau). Vật mốc: nấm khổng lồ.",
    "map_forest_falls": "Thác Rêu, khu thử thách của Rừng: cao nguyên giữa map có thác đổ xuống ao, hang sau thác. Bậc đá hai bên thác. Vật mốc: gốc cây cổ. **Suối từ hồ chảy xuống mép nam và chạm mép ở cột 38–40, nối liền suối của tranh Rừng Sâu đã chốt** (giữ nước trong đúng ba cột ở hai hàng cuối, không lấn cột 41, khớp `tham-chieu/nen-rung-sau.png`).",
    "map_forest_marsh": "Đầm Sương, đường nối từ Rừng sang Biển: đầm lầy rộng, sương thấp, nhiều mặt nước nông và bãi bùn đi được. Mép đông chuyển dần sang cát bờ biển. Vật mốc: chòi đổ nát.",
    "map_mountain_foot": "Chân Núi, map đầu của Núi: đường mòn đá dưới chân vách, cao nguyên, vài rạch dung nham nhỏ. Mép tây chuyển từ rừng sang núi. Vật mốc: lán thợ mỏ.",
    "map_mountain_mine": "Mỏ Quặng Bỏ Hoang, MAP NGẦM: lòng mỏ trong núi nhìn từ trên, khối đá hang tối, kênh dung nham chảy qua có cầu. Vật mốc: tháp nâng mỏ.",
    "map_mountain_peak": "Đỉnh Dung Nham, hang ổ trùm Rồng Dung Nham: hồ dung nham giữa map có cầu, cao nguyên đá phía đông là sân trùm. Vật mốc: sọ rồng cổ.",
    "map_mountain_pass": "Đèo Gió, khu thử thách của Núi: đèo cao lộng gió, vách và cao nguyên nhiều tầng, rạch dung nham. Hai cột thu lôi đố (đặt sau). Vật mốc: tượng cổ.",
    "map_mountain_tunnels": "Đường Hầm Cổ, MAP NGẦM, khu bí mật của Núi: hầm đá cổ có lò rèn bỏ hoang, hành lang rộng nối các phòng. Bánh răng đố (đặt sau). Vật mốc: cửa đá phong ấn.",
    "map_ruins_gate": "Cổng Tàn Tích, map đầu của Tàn Tích: sân đền lát đá rộng, lối vào uy nghi. Mép tây bắc chuyển từ đá núi sang đá đền. Vật mốc: tượng cổ vỡ.",
    "map_ruins_hall": "Hành Lang Rune: các sân và hành lang lộ thiên giữa khối đền đổ. Vật mốc: bức tường cổ.",
    "map_ruins_sanctum": "Điện Phong Ấn, hang ổ trùm Hộ Pháp Cổ Đại, tha hóa nặng nhất khu cũ (85%): bệ cao giữa điện, bậc đá hai bên. Vật mốc: đại phong ấn vỡ.",
    "map_ruins_crypt": "Hầm Mộ Rune, MAP NGẦM, khu bí mật của Tàn Tích: hầm mộ dưới đền, hành lang và phòng mộ. Hai phiến sáng đố (đặt sau). Vật mốc: bức tường cổ.",
    "map_coast_beach": "Bãi Vỏ Sò, map đầu của Biển: bãi cát, đụn cát, vách thấp, biển ở phía đông và nam, bậc gỗ xuống bãi. Mép tây chuyển từ đầm sang cát. Vật mốc: hải đăng cũ.",
    "map_coast_reef": "Rạn San Hô: các đảo rạn giữa biển, nối bằng cầu ván (cầu là ảnh riêng). Vật mốc: vòm mai rùa. Trai đố (đặt sau).",
    "map_coast_cove": "Vịnh Đắm Tàu, hang ổ trùm Bạch Tuộc Vực Thẳm: vịnh đá ôm mặt nước rộng, bãi đá đi được ven vịnh. Vật mốc: xác tàu đắm.",
}
CLASS = [(",", "đất nện: đường chính, lối mòn", "được"), (".", "nền thường của khu", "được"), ("^", "cao nguyên, nền cao hơn", "được"),
         ("s", "dốc / bậc đất đá lên xuống cao nguyên", "được"), ("F", "vách, mép đứng của cao nguyên (mặt đứng thấy được)", "không"),
         ("#", None, "không"), ("~", None, "không"), ("w", "thác: mặt nước rơi xuống", "không"), ("=", "chỗ đặt cầu (cầu là ảnh riêng, KHÔNG vẽ)", "được")]
COLOUR = {",": "vàng nhạt", ".": "nâu vàng sẫm", "^": "xanh ô liu nhạt", "s": "cam", "F": "nâu đậm", "#": "theo khu (xem trên)",
          "~": "xanh dương", "w": "xanh rất nhạt", "=": "xanh dương (nằm trong nước)"}
BLOCKED_NAME = {"forest": "xanh lá tối", "mountain": "xám tím", "ruins": "xám nâu", "coast": "xanh rêu xám"}
SIDE = {"N": "mép bắc", "S": "mép nam", "E": "mép đông", "W": "mép tây"}


def components(t, ch):
    rows, cols, seen, out = len(t), len(t[0]), set(), []
    for y in range(rows):
        for x in range(cols):
            if t[y][x] == ch and (x, y) not in seen:
                q, cells = deque([(x, y)]), []
                seen.add((x, y))
                while q:
                    cx, cy = q.popleft()
                    cells.append((cx, cy))
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < cols and 0 <= ny < rows and (nx, ny) not in seen and t[ny][nx] == ch:
                            seen.add((nx, ny))
                            q.append((nx, ny))
                xs, ys = [c[0] for c in cells], [c[1] for c in cells]
                out.append((min(xs), min(ys), max(xs) + 1, max(ys) + 1))
    return out


def neighbours(mid):
    ms = ATLAS["maps"]
    if mid not in ms:
        return {}
    v, out = ms[mid], {}
    for oid, o in ms.items():
        if oid == mid:
            continue
        for side, touch, lo, hi in (
            ("E", v["x"] + v["cols"] == o["x"], max(v["y"], o["y"]), min(v["y"] + v["rows"], o["y"] + o["rows"])),
            ("W", o["x"] + o["cols"] == v["x"], max(v["y"], o["y"]), min(v["y"] + v["rows"], o["y"] + o["rows"])),
            ("S", v["y"] + v["rows"] == o["y"], max(v["x"], o["x"]), min(v["x"] + v["cols"], o["x"] + o["cols"])),
            ("N", o["y"] + o["rows"] == v["y"], max(v["x"], o["x"]), min(v["x"] + v["cols"], o["x"] + o["cols"])),
        ):
            if touch and hi - lo > 0:
                off = v["y"] if side in "EW" else v["x"]
                out.setdefault(side, []).append((oid, o["name"], lo - off, hi - off))
    return out


def runs(tiles):
    spans = []
    for i in tiles:
        if not spans or i != spans[-1][1] + 1:
            spans.append([i, i])
        else:
            spans[-1][1] = i
    return ", ".join(str(a) if a == b else f"{a}–{b}" for a, b in spans) or "không"


def edge_note(t, side, lo, hi):
    edge = {"N": t[0], "S": t[-1], "E": [r[-1] for r in t], "W": [r[0] for r in t]}[side]
    axis = "hàng" if side in "EW" else "cột"
    water = runs(i for i in range(lo, hi) if edge[i] in "~w")
    road = runs(i for i in range(lo, hi) if edge[i] in ".,=^sc")
    return f" Ô nước ({axis}) {water}. Ô đường ({axis}) {road}."


def zone_info(mid, m):
    """Name, mood, blocked meaning, blocked colour name, water meaning (None = old rule), style reference row."""
    zone = m["zoneId"]
    if zone in ZONE_NEW:
        zname, key, mood, blocked, bname, water, wname = ZONE_NEW[zone]
        return zname, None, mood, blocked, bname, (water, wname), key
    zname, zkey, mood, blocked = ZONE[zone]
    if mid in STYLE_OF_MAP:
        key, mood, blocked, water = STYLE_OF_MAP[mid]
        return zname, zkey, mood, blocked, BLOCKED_NAME[zkey], (water, "xanh dương"), key
    return zname, zkey, mood, blocked, BLOCKED_NAME[zkey], None, None


def write(mid):
    new = mid in NEW
    m = NEW[mid] if new else dict(MAPS[mid], **DRAFT.get(mid, {}))
    t = m["terrain"]
    zname, zkey, mood, blocked, bname, water, style = zone_info(mid, m)
    under = mid in ATLAS["underground"]
    present = {c for r in t for c in r}
    ref = (f"| `ket-qua/khu-moi/{style}/khoa-phong-cach.png` (vẽ ở giai đoạn 5, phải có trước khi vẽ map này) | **bảng màu, chất đất"
           " và cách vẽ chỗ đi / chặn / nước** đã chốt của khu | không lấy bố cục (tranh khóa chỉ một màn hình) |") if style else (
           f"| `tham-chieu/nen-tran-{zkey}.png` | **bảng màu và không khí** của khu (map sáng hơn nền trận, cùng tông) | không lấy góc nhìn (nền trận nhìn ngang), không vẽ tha hóa |")
    L = [f"# {m['nameVi']} (`{mid}`)", "",
         f"Khu **{zname}** · {m['cols']} × {m['rows']} ô · tha hóa {m['corruption']}% · "
         + ("**map ngầm** (không nằm trên đại bản đồ mặt đất)" if under else "nằm trên đại bản đồ (`../A-map/atlas.png`)"), "",
         (NOTE_NEW[mid] if new else NOTE[mid]), "", f"**Không khí khu:** {mood}.", ""]
    if new:
        L += ["**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. "
              "Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.", ""]
    L += ["## Ảnh đính kèm khi vẽ", "", "| File | Lấy gì | KHÔNG lấy gì |", "|---|---|---|",
          f"| `A-map/so-do/{mid}.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |",
          "| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |",
          ref]
    nb = neighbours(mid)
    if nb:
        L.append("| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |")
    L += ["", "## Bảng màu của sơ đồ (chỉ là ký hiệu)", "", "| Màu | Là gì | Đội đi được? |", "|---|---|---|"]
    for ch, what, walk in CLASS:
        if ch not in present:
            continue
        if ch == "#":
            L.append(f"| {bname} | {blocked} | {walk} |")
            continue
        if ch in "~=" and water:
            if ch == "~":
                L.append(f"| {water[1]} | {water[0]} | không |")
            else:
                L.append(f"| {water[1]} (nằm trong nước) | chỗ đặt cầu / ván (cầu là ảnh riêng, KHÔNG vẽ) | được |")
            continue
        if ch == "~" and zkey == "mountain":
            L.append(f"| cam đỏ | dung nham (chảy chậm, sáng cam đỏ, mép nguội sẫm) | không |")
            continue
        if ch == "~":
            what = "dung nham (chảy chậm, sáng cam đỏ, mép nguội sẫm)" if zkey == "mountain" else ("biển" if zkey == "coast" else "suối, ao, nước đầm")
        L.append(f"| {COLOUR[ch]} | {what} | {walk} |")
    L += ["", "## Mép map và map hàng xóm", "",
          "Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. "
          "Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.", ""]
    if mid in ("map_forest_edge", "map_forest_marsh", "map_ruins_gate"):
        L += ["**Giữ tranh ĐẠT và địa hình khóa U6.** Quy ước bề rộng và sọc U7 chỉ áp dụng phía map chưa khóa.", ""]
    if under:
        L.append("Map ngầm không có mép chung trên đại bản đồ. Giữ các miệng hầm và địa hình sát mép theo sơ đồ.")
        for side in "NESW":
            L.append(f"- **{SIDE[side]}**" + edge_note(t, side, 0, m["cols"] if side in "NS" else m["rows"]))
    else:
        for side in "NESW":
            if side not in nb:
                L.append(f"- **{SIDE[side]}:** ngoài đại bản đồ (vùng chưa khám phá). Khối {blocked.split('(')[0].strip()} kín, trừ lối ra ghi ở dưới.")
                continue
            for oid, name, lo, hi in nb[side]:
                link = next((e for e in m["exits"] if e["to"] == oid), None)
                axis = "hàng" if side in "EW" else "cột"
                s = f"- **{SIDE[side]}, {axis} {lo}–{hi - 1}:** giáp **{name}** (`{oid}`)."
                s += edge_note(t, side, lo, hi)
                if link:
                    s += " Nối đường sang đúng dải ô trên."
                else:
                    s += " Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm."
                L.append(s)
        L.append("")
        L.append("Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.")
    L += ["", "## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)", "", "| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |", "|---|---|---|"]
    for e in m["exits"]:
        kind = {"trail": "đường đất chạm mép", "tunnel": "miệng hầm: nền đá có hõm tối trong vách, nền trước miệng phẳng",
                "stairs": "đầu bậc xuống: nền phẳng quanh, bậc là ảnh riêng", "shore": "bờ cát / bến chạm mép", "cave": "miệng hang: nền đá có hõm tối trong vách, nền trước miệng phẳng"}[e["kind"]]
        L.append(f"| lối ra → `{e['to']}` ({e['kind']}{', khóa sau trùm' if e.get('lock') == 'guardian' else ''}) | {e['x']}, {e['y']} ({e['w']}×{e['h']}) | {kind} |")
    for b in components(t, "="):
        L.append(f"| chỗ đặt cầu | {b[0]}–{b[2] - 1}, {b[1]}–{b[3] - 1} | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |")
    for b in components(t, "w"):
        L.append(f"| thác | {b[0]}–{b[2] - 1}, {b[1]}–{b[3] - 1} | đỉnh thác, mặt nước rơi xuống, vùng bọt ở chân thác nối liền ao bên dưới; nước đổ từ trên xuống |")
    for g in m["gates"]:
        L.append(f"| cổng nguyên tố {g['element']} | {g['x']}, {g['y']} ({g['w']}×{g['h']}) | dải đất phẳng đi được; cổng là ảnh riêng |")
    for c in m["covers"]:
        L.append(f"| khu ẩn ({c['look']}) | {c['x']}, {c['y']} ({c['w']}×{c['h']}) | vẽ đầy đủ nền bên trong dù sau này bị phủ |")
    for lm in MARKS.get(mid, []):
        L.append(f"| vật mốc: {lm['nameVi']} | {lm['x']}, {lm['y']} ({lm['w']}×{lm['h']}) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |")
    for p in m["props"]:
        pr = PROPS.get(p["prop"], {})
        L.append(f"| vật mốc: {pr.get('nameVi', p['prop'])} | {p['x']}, {p['y']} ({pr.get('w', 3)}×{pr.get('h', 3)}) | nền phẳng, chừa chỗ |")
    big = [g for g in m["groups"] if g["kind"] in ("boss", "subboss", "mutant")]
    for g in big:
        r = {"boss": 5, "subboss": 3, "mutant": 2}[g["kind"]]
        L.append(f"| sân {g['kind']} | quanh {g['x']}, {g['y']} (bán kính {r} ô) | phẳng, thoáng; phía trên không có vách cắt đầu |")
    if m.get("portal"):
        L.append(f"| cổng dịch chuyển | {m['portal']['x']}, {m['portal']['y']} | nền phẳng |")
    for key, label in (("springs", "suối hồi"), ("npcs", "NPC"), ("lore", "bia kể chuyện"), ("puzzles", "vật đố")):
        for o in m[key]:
            L.append(f"| {label} | {o['x']}, {o['y']} | nền phẳng 1 ô quanh |")
    L += ["", "## Xuất", "",
          f"- Tranh gốc tỷ lệ {m['cols']}:{m['rows']} (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **{m['cols'] * 64} × {m['rows'] * 64}** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.",
          f"- Lưu: `ket-qua/map/{mid}/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-{m['cols'] * 64}.png`, `kiem/`, `bao-cao.md`.",
          "- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.", ""]
    open(os.path.join(BASE, "A-map", mid + ".md"), "w", encoding="utf-8", newline="\n").write("\n".join(L))


for mid in list(MAPS) + [k for k in NEW if k not in MAPS]:
    if mid != "map_forest_deep":
        write(mid)
        print(mid)
