# Writes B-canh-quan/<zone>.md: the loose-object kit of each old zone (hand list below) plus, read from the data,
# every landmark and every hidden-area overlay the zone's maps need. Run from the project root:
#   py art_inbox/.codex/tron-bo-adventure/cong-cu/tao_khu_md.py
import json
import os

ROOT = os.getcwd()
BASE = os.path.join(ROOT, "art_inbox", ".codex", "tron-bo-adventure")
data = json.load(open(os.path.join(ROOT, "content", "adventure", "maps.json"), encoding="utf-8"))
MAPS = [m for m in (data if isinstance(data, list) else data["maps"])]
pd = json.load(open(os.path.join(ROOT, "content", "adventure", "props.json"), encoding="utf-8"))
PROPS = {p["id"]: p for p in (pd if isinstance(pd, list) else pd.get("props", list(pd.values())))}

# (file, layer, size in tiles, note) per zone. The Forest reuses the approved Deep Forest kit (tham-chieu/vat-mau/).
KIT = {
    "forest": ("RUNG", "Rừng Thì Thầm", "map_forest_edge", [
        ("dùng lại `tham-chieu/vat-mau/`: cây lớn a / b (thân + tán), cây nhỏ a / b, bụi a–c, đá a–c, sỏi, hoa thấp, lá sen, lau sậy, cầu (mặt + lan can), cổng vòm, vách kho, phủ khu ẩn", "", "", "đã duyệt: không vẽ lại; chỉ vẽ phần thêm dưới đây"),
        ("bark__cay_lon_c_than / foliage__cay_lon_c_tan", "2 / 3", "cao 7", "dáng thứ ba khác hẳn a và b: thân nghiêng, tán lệch"),
        ("bark__cay_chet_a, bark__cay_chet_b", "2", "cao 5–6", "Lõi Rừng: cây khô trơ cành, vỏ xám, không lá"),
        ("bark__re_troi_a, bark__re_troi_b", "2", "3 × 1,2", "rễ lớn trồi trên mặt đất (Lõi Rừng), đội không đi qua"),
        ("accent__nam_phat_sang_a..c", "2", "0,6–1,2", "Thung Nấm: cụm nấm nhỏ, mũ sáng dịu xanh ngọc"),
        ("sapling__nam_cao_a, sapling__nam_cao_b", "2", "cao 3", "Thung Nấm: nấm cao bằng cây nhỏ"),
        ("stone__da_reu_uot_a..c", "2", "1–2,5", "Thác Rêu: đá ướt phủ rêu dày quanh ao thác"),
        ("foliage__co_dam_a..c", "2", "1,5 × 1,2", "Đầm Sương: cỏ nước, cói cao"),
        ("bark__cay_ngap_a, bark__cay_ngap_b", "2", "cao 5", "Đầm Sương: cây đứng trong nước nông, rễ chống"),
        ("wood__cau_ngan", "1", "4,5 × 2", "mặt cầu gỗ ngắn cho suối hẹp (Bìa Rừng, Thung Nấm)"),
        ("stone__bac_da_thac", "1", "2 × 3", "bậc đá cạnh thác (Thác Rêu), đặt lên chỗ dốc của sơ đồ"),
    ]),
    "mountain": ("NUI", "Núi Đá Vọng", "map_mountain_foot", [
        ("stone__da_tang_a..c", "2", "1,5–3", "đá xám tím góc cạnh, vân phiến"),
        ("stone__cot_da_a, stone__cot_da_b", "2", "cao 4–5", "cột đá đứng, tháp đá chồng"),
        ("stone__vach_doan_a..c, stone__vach_dau_trai, stone__vach_dau_phai", "2", "đoạn 4 × 2,5", "vách đá ghép thành vách dài (chỉ đặt nơi nền chưa vẽ vách)"),
        ("sapling__thong_kho_a, sapling__thong_kho_b", "2", "cao 3,5–4", "cây thông còi, lá thưa, xanh xám"),
        ("foliage__bui_kho_a..c", "2", "1–1,4", "bụi khô gió thổi, ngả vàng xám"),
        ("stone__soi_nui_a, stone__soi_nui_b", "1", "1 × 0,6", "sỏi, đá vụn"),
        ("magic__tinh_the_quang_a..c", "2", "0,8–1,6", "cụm tinh thể quặng ấm (không phải tha hóa: màu hổ phách, không magenta)"),
        ("wood__ray_mo_ngang, wood__ray_mo_doc, wood__xe_gooong", "1 / 2", "đoạn 4 × 1 · 1,5", "đường ray và xe goòng (Mỏ Quặng)"),
        ("wood__khung_chong_ham", "2", "4 × 3", "khung gỗ chống trong hầm (Mỏ, Đường Hầm)"),
        ("stone__lo_ren_bo_hoang", "2", "3 × 2,5", "lò rèn đá nguội (Đường Hầm Cổ)"),
        ("stone__cau_da_mat, stone__cau_da_lan_can_sau, stone__cau_da_lan_can_truoc", "1 / 2", "6 × 4 · 6 × 1,5", "cầu đá qua dung nham (Đỉnh Dung Nham, Mỏ, Đèo Gió)"),
        ("wood__cau_go_nui", "1", "4,5 × 3", "cầu gỗ ván hẹp qua rạch dung nham nhỏ"),
    ]),
    "ruins": ("TAN-TICH", "Tàn Tích Cổ", "map_ruins_gate", [
        ("stone__cot_dung_a, stone__cot_dung_b", "2", "cao 4–5", "cột sa thạch chạm khắc, đứng nguyên"),
        ("stone__cot_gay_a..c", "2", "cao 1,5–3", "cột gãy, khúc cột nằm"),
        ("stone__tuong_doan_a..c, stone__tuong_dau_trai, stone__tuong_dau_phai", "2", "đoạn 4 × 3", "tường đền đổ ghép nối, mặt đứng quay về người xem"),
        ("stone__tuong_doc_a, stone__tuong_doc_b", "2", "1,2 × 4", "đoạn tường chạy dọc (thấy từ bên cạnh)"),
        ("stone__bac_da_a, stone__bac_da_b", "1", "4,5 × 2", "bậc đá lên bệ (Điện Phong Ấn), đặt lên chỗ dốc của sơ đồ"),
        ("stone__tuong_nho_a, stone__tuong_nho_b", "2", "cao 2–2,5", "tượng nhỏ canh đền, gốc tự thiết kế"),
        ("stone__be_tho", "2", "2 × 1,5", "bệ thờ thấp"),
        ("magic__den_rune_a, magic__den_rune_b", "2", "cao 2", "trụ đèn đá có rune sáng dịu vàng"),
        ("stone__da_lat_vo_a..c", "1", "1–2", "mảnh đá lát vỡ, nằm sát đất"),
        ("foliage__day_leo_tuong_a, foliage__day_leo_tuong_b", "2", "2 × 2,5", "dây leo khô bám mép tường"),
        ("foliage__bui_tan_tich_a..c", "2", "1–1,3", "bụi cỏ khô mọc khe đá"),
    ]),
    "coast": ("BIEN", "Bờ Biển Muối", "map_coast_beach", [
        ("bark__co_than_a, foliage__co_tan_a, bark__co_than_b, foliage__co_tan_b", "2 / 3", "cao 6–7", "cây cọ thân cong, tán xòe (tách thân, tán)"),
        ("foliage__bui_bien_a..c", "2", "1–1,5", "bụi cây bờ biển lá dày"),
        ("stone__da_bo_a..c", "2", "1,5–3", "đá bờ ướt chân, mặt trên khô sáng"),
        ("stone__da_ha_a, stone__da_ha_b", "2", "1–2", "đá bám hà, vỏ sò"),
        ("accent__san_ho_a..c", "2", "1–1,5", "san hô cạn (Rạn San Hô), màu dịu"),
        ("accent__vo_so_a, accent__vo_so_b, accent__rong_kho_a", "1", "0,5–1", "vỏ sò, rong khô trên cát"),
        ("wood__go_troi_a, wood__go_troi_b", "2", "2 × 1", "khúc gỗ trôi dạt"),
        ("wood__cau_van_ngang, wood__cau_van_doc, wood__cau_van_goc", "1", "đoạn 4 × 3", "cầu ván ghép nối cho đường ván dài ở Rạn San Hô; mặt ván đi được"),
        ("wood__coc_cau_van", "2", "0,6 × 1,5", "cọc gỗ hai bên cầu ván (game đặt dọc mép)"),
        ("wood__neo, wood__phao, wood__thung_hang", "2", "1–1,5", "neo gỉ, phao, thùng hàng (Vịnh Đắm Tàu, Bãi Vỏ Sò)"),
        ("wood__choi_ca", "2", "4 × 3,5", "chòi người đánh cá (Bãi Vỏ Sò)"),
    ]),
}


# Material prefix of each landmark (decides its tone kind).
MAT = {"f1": "bark", "f2": "stone", "f3": "bark", "n1": "sapling", "n2": "bark", "n3": "wood", "m1": "wood", "m2": "wood",
       "m3": "stone", "n4": "stone", "n5": "stone", "r1": "stone", "r2": "stone", "r3": "magic", "n6": "stone",
       "c1": "stone", "c2": "stone", "c3": "wood"}


def write(zkey):
    fname, zname, ref, kit = KIT[zkey]
    maps = [m for m in MAPS if m["zoneId"] == "zone_" + zkey]
    L = [f"# Bộ cảnh quan khu {zname}", "",
         "Vẽ theo `CHUAN-CHUNG.md` §6. **Chuẩn màu:** tranh nền đã vẽ của map ghi trong cột Ghi chú, nếu không ghi thì "
         f"`ket-qua/map/{ref}/chon/` (vẽ map đó trước). Lưu `ket-qua/canh-quan/{fname.lower()}/` kèm `ho-so.json`. "
         "Mỗi biến thể (`a..c`) là một dáng khác thật, không lật hay đổi màu của nhau.", "",
         "## Vật rời", "", "| File (`<loại>__<tên>.png`) | Lớp | Cỡ (ô) | Ghi chú |", "|---|---|---|---|"]
    L += [f"| {f} | {l} | {s} | {n} |" for f, l, s, n in kit]
    L += ["", "## Vật mốc (mỗi map một cái, đặt tay)", "", "| Map | Vật mốc | Chỗ trên map (ô) | Cỡ chiếm chân (ô) | File |", "|---|---|---|---|---|"]
    for m in maps:
        for p in m["props"]:
            pr = PROPS.get(p["prop"], {})
            L.append(f"| {m['nameVi']} | {pr.get('nameVi', p['prop'])} | {p['x']}, {p['y']} | {pr.get('w', 3)} × {pr.get('h', 3)} | `{MAT[p['prop'][-2:]]}__vat_moc_{p['prop'][-2:]}.png` |")
    L += ["", "Vật mốc cao từ 3 ô trở lên (≥ 1/8 khung 900 px), dáng nhận ra ngay khi thu nhỏ, chân khớp đúng ô chiếm. "
          "Vòng đá rêu của Rừng Sâu hiện là ảnh tạm: vẽ lại theo chuẩn này (đá không đều, không viền đậm).", "",
          "## Lớp phủ khu ẩn (lớp 4, mỗi khu ẩn một ảnh vừa đúng ô của nó)", "",
          "| Map | Khu ẩn | Kiểu | Cỡ (ô) | File |", "|---|---|---|---|---|"]
    look = {"canopy": "tán lá kín", "rock": "mái đá nhô, vòm hang", "roof": "mái đền đổ, xà và ngói đá"}
    for m in maps:
        for c in m["covers"]:
            kind = {"canopy": "foliage", "rock": "stone", "roof": "stone"}[c["look"]]
            L.append(f"| {m['nameVi']} | `{c['id']}` | {look[c['look']]} | {c['w']} × {c['h']} | `{kind}__phu_{c['id'].replace('cover_', '')}.png` |")
    L += ["", "Lớp phủ che kín hẳn phần bên trong, mép tự nhiên (không hình chữ nhật), cỡ đúng số ô × 80 px. Mẫu đã duyệt: "
          "`tham-chieu/vat-mau/phu_khu_an.png`.", "",
          "## Ảnh kiểm của bộ", "", f"Theo `CHUAN-CHUNG.md` §6, dựng trên tranh nền của {zname}. Thêm một ảnh "
          "`tong-ket.png`: mọi vật của bộ xếp hàng trên cùng nền, cùng tỷ lệ, cạnh một heo 1,55 ô và nhân vật 2,45 ô.", ""]
    open(os.path.join(BASE, "B-canh-quan", fname + ".md"), "w", encoding="utf-8", newline="\n").write("\n".join(L))


for z in KIT:
    write(z)
    print(z)
