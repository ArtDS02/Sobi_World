# Writes C-quai/QUAI.md and C-quai/quai.csv: for every creature in the roster, which battle pack it belongs to,
# whether its battle art and its map pose are done, the map it lives on and the reference painting for its map pose.
# Run from the project root:  py art_inbox/.codex/tron-bo-adventure/cong-cu/tao_quai_md.py
import csv
import glob
import json
import os

ROOT = os.getcwd()
CODEX = os.path.join(ROOT, "art_inbox", ".codex")
MON = os.path.join(CODEX, "sobi-monsters")
BASE = os.path.join(CODEX, "tron-bo-adventure")
OUT = os.path.join(BASE, "C-quai")

roster = list(csv.DictReader(open(os.path.join(MON, "danh-sach.csv"), encoding="utf-8-sig")))
data = json.load(open(os.path.join(ROOT, "content", "adventure", "maps.json"), encoding="utf-8"))
MAPS = data if isinstance(data, list) else data["maps"]

# Pack file that holds each creature's prompts.
PACK = {}
for f in sorted(glob.glob(os.path.join(MON, "goi", "goi-*.md"))):
    text = open(f, encoding="utf-8").read()
    for r in roster:
        if f"(`{r['key']}`)" in text and r["key"] not in PACK:
            PACK[r["key"]] = os.path.basename(f)

# Maps each creature appears on (old zones only; new creatures are not in the game data yet).
LIVES = {}
for m in MAPS:
    for g in m["groups"]:
        for p in g["pool"]:
            for e in p["enemies"]:
                LIVES.setdefault(e.replace("enemy_", ""), []).append(m)

ZONE_OF_PACK = {"01": "Rừng", "02": "Núi", "03": "Biển", "04": "Tàn Tích", "05": "Đảo Mai Rùa", "06": "Đỉnh Giông Trôi",
                "07": "Thung Lũng Không Ngủ", "08": "Thành Đèn Tắt", "10": "Hồi cuối"}
ZONE_MAP = {"Rừng": "map_forest_edge", "Núi": "map_mountain_foot", "Biển": "map_coast_beach", "Tàn Tích": "map_ruins_gate"}
NEW_KEY = {"Đảo Mai Rùa": "dao_mai_rua", "Đỉnh Giông Trôi": "dinh_giong", "Thung Lũng Không Ngủ": "thung_khong_ngu",
           "Thành Đèn Tắt": "thanh_den_tat", "Hồi cuối": "the_hollow"}
# Chimeras and chest mimics live in the zone of their element / suffix.
CHIMERA_ZONE = {"thornfang": "Rừng", "forgewing": "Núi", "wreckmaw": "Biển", "idol_warden": "Tàn Tích",
                "quakeback": "Đảo Mai Rùa", "tempest": "Đỉnh Giông Trôi", "nightterror": "Thung Lũng Không Ngủ",
                "blackout": "Thành Đèn Tắt", "hollow_pack": "Hồi cuối", "first_wound": "Hồi cuối"}
MIMIC_ZONE = {"forest": "Rừng", "mountain": "Núi", "ruins": "Tàn Tích", "coast": "Biển"}
BIG = {"trùm khu", "chimera", "cận vệ", "trùm cuối"}
MAP_DONE = {os.path.basename(p)[:-8] for p in glob.glob(os.path.join(BASE, "tham-chieu", "quai-map-mau", "*_map.png"))}


def zone_of(r):
    k = r["key"]
    if k.startswith("chimera_"):
        return CHIMERA_ZONE[k[8:]]
    if k.startswith("mimic_"):
        return MIMIC_ZONE[k[6:]]
    return ZONE_OF_PACK.get(PACK.get(k, "goi-00")[4:6], "?")


def battle_done(k):
    cut = glob.glob(os.path.join(MON, "ket-qua", "*", k, "cat", "*.png"))
    master = glob.glob(os.path.join(MON, "ket-qua", "*", k, "**", f"{k}_corr*master*.png"), recursive=True)
    return "xong" if cut else ("có MASTER" if master else "chưa")


def ref_of(zone, maps):
    if zone in NEW_KEY:
        return f"`ket-qua/khu-moi/{NEW_KEY[zone]}/khoa-phong-cach.png` (vẽ ở giai đoạn 5)"
    mid = maps[0]["id"] if maps else ZONE_MAP[zone]
    if mid == "map_forest_deep":
        return "`tham-chieu/nen-rung-sau.png`"
    return f"`ket-qua/map/{mid}/chon/` (tranh nền đã vẽ ở giai đoạn 1)"


rows = []
for r in roster:
    k = r["key"]
    zone = zone_of(r)
    maps = [m for m in MAPS if m in LIVES.get(k, [])]
    seen = []
    for m in maps:
        if m["nameVi"] not in seen:
            seen.append(m["nameVi"])
    rows.append({"key": k, "ten": r["ten"], "hang": r["hang"], "khu": zone, "map": ", ".join(seen) or "(chưa có trong game)",
                 "goi": PACK.get(k, "?"), "tran": battle_done(k), "dang_map": "xong" if k in MAP_DONE else "chưa",
                 "co": "1024" if r["hang"] in BIG or k == "void_stalker" else "640", "tham_chieu": ref_of(zone, maps)})

os.makedirs(OUT, exist_ok=True)
with open(os.path.join(OUT, "quai.csv"), "w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    w.writeheader()
    w.writerows(rows)

need_battle = [x for x in rows if x["tran"] != "xong"]
has_eight = [x for x in rows if x["tran"] == "xong"]
need_map = [x for x in rows if x["dang_map"] != "xong"]
L = ["# Quái: bộ trận và dáng map", "",
     f"Danh sách đầy đủ {len(rows)} con: `quai.csv` (sinh từ `sobi-monsters/danh-sach.csv`, dữ liệu map của game và ảnh đã có).",
     f"Còn thiếu: **{len(need_battle)} bộ trận trọn vẹn**, **{len(has_eight)} bộ cần bổ sung khung** theo chuẩn 11 hành động, "
     f"**{len(need_map)} dáng map**.", "",
     "## 1. Bộ trận (giai đoạn 4)", "",
     "Làm đúng `sobi-monsters/PROMPT.md` và file gói ghi ở bảng, theo thứ tự trong file gói; **số hành động và khung theo "
     "`CHUAN-CHUYEN-DONG.md`** (thay bảng 8 tư thế của file đó). Bỏ các cổng dừng chờ duyệt, giữ nguyên cách tự chấm và "
     "chỗ lưu (`sobi-monsters/ket-qua/<số gói>/<key>/`, báo cáo `sobi-monsters/bao-cao/`, cập nhật cả "
     "`sobi-monsters/TIEN-DO.md`). Ảnh chuẩn: `tham-chieu/quai-chuan/` cùng các MASTER đã đạt của khu Núi, Biển, Tàn Tích.", "",
     "### 1a. Chưa có bộ trận", "",
     "Con nào đã có MASTER (Nanh Gai) thì giữ MASTER, chỉ vẽ phần còn thiếu. Thứ tự: bốn con khu cũ trước, rồi gói "
     "05 → 08, gói 09 (chimera), gói 10 (hồi cuối).", "",
     "| Con | Key | Hạng | Khu | Gói | Hiện có |", "|---|---|---|---|---|---|"]
order = ["Rừng", "Núi", "Biển", "Tàn Tích", "Đảo Mai Rùa", "Đỉnh Giông Trôi", "Thung Lũng Không Ngủ", "Thành Đèn Tắt", "Hồi cuối"]


def sort_key(x):
    return (x["goi"] in ("goi-09-chimera.md", "goi-10-hoi_cuoi.md"), x["goi"], order.index(x["khu"]))


for x in sorted(need_battle, key=sort_key):
    L.append(f"| {x['ten']} | `{x['key']}` | {x['hang']} | {x['khu']} | `{x['goi']}` | {x['tran']} |")
L += ["", "### 1b. Đã có 8 tư thế, cần bổ sung khung", "",
      "Giữ nguyên thanh tẩy, MASTER và 8 tư thế đã đạt (không vẽ lại). Vẽ các sheet hành động theo `CHUAN-CHUYEN-DONG.md` §1–§2 "
      "từ MASTER đã có. Ô nào trùng đúng một tư thế cũ (cùng góc, biểu cảm, điểm tựa, nhịp) thì dùng lại và ghi rõ trong "
      "`ho-so-khung.json` (`\"dung_lai\": \"<file cũ>\"`). Làm sau 1a của cùng khu, theo thứ tự khu Rừng → Núi → Biển → Tàn Tích.", "",
      "| Con | Key | Hạng | Khu | Gói |", "|---|---|---|---|---|"]
for x in sorted(has_eight, key=lambda x: order.index(x["khu"])):
    L.append(f"| {x['ten']} | `{x['key']}` | {x['hang']} | {x['khu']} | `{x['goi']}` |")
L += ["", "## 2. Dáng map (giai đoạn 3 cho khu cũ, giai đoạn 5–6 cho phần còn lại)", "",
      "Làm theo `CHUAN-CHUNG.md` §8. Ảnh nhận dạng là MASTER tha hóa đã đạt của đúng con (`sobi-monsters/ket-qua/*/<key>/`). "
      "Chỉ vẽ dáng map cho con đã có MASTER đạt; con chưa có thì làm sau khi bộ trận của nó xong. Lưu "
      "`ket-qua/quai/<key>_map.png`, hồ sơ `ket-qua/quai/ho-so-quai.json`. Chín con đã xong nằm trong "
      "`tham-chieu/quai-map-mau/`: dùng làm mẫu, không vẽ lại.", "",
      "Mỗi con giữ đúng điểm nhận dạng của MASTER (bảng dưới chỉ nhắc chỗ sống và cỡ). Rương giả: vẽ **dạng lộ mặt** "
      "(nắp hé, răng, chân); dạng nguỵ trang dùng `wood__ruong_gia_nguy_trang` của `B-canh-quan/CHUNG.md`. Trùm hai pha: "
      "chỉ vẽ pha 1. Trùm cuối: vẽ dạng vỏ chứa, không vẽ dạng lộ.", "",
      "| Con | Key | Hạng | Sống ở | Cỡ cạnh dài (px) | Tranh nền tham chiếu | Bộ trận |", "|---|---|---|---|---|---|---|"]
for x in sorted(need_map, key=lambda x: (x["tran"] != "xong", order.index(x["khu"]))):
    L.append(f"| {x['ten']} | `{x['key']}` | {x['hang']} | {x['khu']}: {x['map']} | {x['co']} | {x['tham_chieu']} | {x['tran']} |")
L += ["", "## 3. Ảnh kiểm thêm cho mỗi khu", "",
      "Khi xong dáng map của một khu, dựng một ảnh `ket-qua/quai/kiem-<khu>.png`: mọi con của khu đứng trên tranh nền khu, "
      "đúng cỡ theo hạng (thường 2,2 ô · mạnh 2,85 · trùm 3,65 · chimera, cận vệ 4,75 · trùm cuối 7,5; 1 ô = 80 px trên "
      "khung 1920), cạnh một heo 1,55 ô và nhân vật 2,45 ô. Không con nào chìm vào nền, không con nào chói hơn hẳn cả bầy.", ""]
open(os.path.join(OUT, "QUAI.md"), "w", encoding="utf-8", newline="\n").write("\n".join(L))
print(len(rows), "rows;", len(need_battle), "battle;", len(need_map), "map")
