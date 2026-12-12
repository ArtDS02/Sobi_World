# Bàn giao: trọn bộ art Adventure (Codex) + bố cục map — 2026-12-12

Viết khi chuyển sang máy khác. Codex hết hạn mức giữa lượt (khoảng 20:15 cùng ngày mới mở lại trên tài khoản cũ).
Máy mới không có `art_inbox/` cũ: phần cần mang theo đã được đưa vào git (xem §2). Đọc file này trước, rồi
`docs/AGENT_RULES.md`, `docs/PROGRESS.md`.

## 1. Dựng máy mới

```powershell
git clone https://github.com/ArtDS02/Sobi_World.git
cd Sobi_World
git checkout ui-popup-standard
npm ci
npm run check
```

- Python: dùng `py` (không phải `python`). Cần Pillow cho `scripts/art/map2d/*.py` (`py -m pip install pillow`).
- Brief Codex nằm ở `art_inbox/.codex/tron-bo-adventure/PROMPT.md`, đúng đường dẫn cũ, nên prompt cũ dùng lại được.
- `art_inbox/` **vẫn bị gitignore**. File đã theo dõi thì sửa sẽ hiện trong `git status`; file Codex **tạo mới thì không**.
  Muốn lưu lại (trước khi đổi máy lần nữa): `bash scripts/art/save_art_inbox.sh` (thử trước bằng `--dry`), rồi commit.
  Script chặn file > 95 MB và bỏ mọi ảnh thử `goc/`, ảnh kiểm `kiem/`.

## 2. Cái gì đã lên git, cái gì không

| Thư mục | Lên git | Không lên git (chỉ còn ở máy cũ) |
|---|---|---|
| `art_inbox/.codex/tron-bo-adventure/` | brief (PROMPT, DANH-SACH, CHUAN-CHUNG), `A-map/` (sơ đồ, atlas, md 39 map), `B-`/`C-`/`D-`, `cong-cu/`, `tham-chieu/`, `TIEN-DO.md`, `ket-qua/BAO-CAO.md`, mọi ảnh đã chọn/xuất (`chon/`, cảnh quan, dáng map quái, khu mới), mọi file chữ (prompt đã dùng, số đo lát cắt) | ảnh thử `*/goc/*.png`, ảnh kiểm `*/kiem/*.png` (~1,5 GB) |
| `art_inbox/.codex/sobi-monsters/` | PROMPT*, TIEN-DO, `danh-sach.csv`, `goi/`, `chuan/`, `nen/`, toàn bộ `ket-qua/*/<quái>/cat/` (sheet + khung cắt), `ho-so-khung.json`, prompt đã dùng | `goc/`, `kiem/`, `.kiem-tra/`, `trial/`, ảnh trong `bao-cao/` (~2,8 GB) |
| `art_inbox/.codex/combat-clip-demo/` | demo roster, `void-pangolin/`, `cast-prelude-template-v6.js`, hướng dẫn | 11 bản demo html cũ > 10 MB |
| `art_inbox/.codex/map-2d/` | các file `.md` (prompt Rừng Sâu đã duyệt) | ảnh (tranh Rừng Sâu chuẩn đã có ở `tham-chieu/nen-rung-sau.png`) |
| `art_inbox/agent-loop/` | file chữ: `new-map-layouts/paintable_probe.py`, report.md, metrics.json các vòng | ảnh blockout của các vòng (sinh lại được) |

Tổng lên git: 2.930 file, 619 MB. Thiếu ảnh thử không làm hỏng việc tiếp: Codex không làm lại ảnh ĐẠT, còn ảnh
BỊ CHẶN sẽ vẽ lại theo sơ đồ mới (§4). Dòng "giữ lần N để đối chiếu" trong TIEN-DO trỏ vào `goc/` ở máy cũ; máy
mới coi như không có.

## 3. Trạng thái từng giai đoạn (theo `TIEN-DO.md`, 816 dòng, cập nhật 12/12 17:12)

### Giai đoạn 1 — tranh nền 17 map cũ (lượt theo sơ đồ 08/12)

| Map | Kết quả | Lý do chặn (Codex đo) |
|---|---|---|
| Rừng Sâu | giữ tranh chuẩn | — |
| Bìa Rừng `forest_edge` | **ĐẠT** `ket-qua/map/map_forest_edge/chon/nen-4096.png` | — |
| Đầm Sương `forest_marsh` | **ĐẠT** `.../map_forest_marsh/chon/nen-5120.png` | — |
| Cổng Tàn Tích `ruins_gate` | **ĐẠT** `.../map_ruins_gate/chon/nen-4096.png` | — |
| Thác Rêu `forest_falls` | BỊ CHẶN | suối nam lấn sang cột 41 (Rừng Sâu: 38–40); nhánh tây nam hàng 29 ≈ 3,4 ô |
| Lõi Rừng `forest_heart` | BỊ CHẶN | cổ nhánh tây nam hàng 18: **sơ đồ chỉ 0,78 ô** |
| Thung Nấm `forest_hollow` | BỊ CHẶN | lối nam lấn tới cột 44,7 (Bìa Rừng hết ở 42,1); đầu cầu cột 27 hẹp |
| Chân Núi `mountain_foot` | BỊ CHẶN | cổ đường bắc vũng dung nham cột 23: **sơ đồ ≈ 2,0 ô** |
| Đèo Gió `mountain_pass` | BỊ CHẶN | nhánh đông bắc cột 58 ≈ 2,9 ô |
| Bãi Vỏ Sò `coast_beach` | BỊ CHẶN | lối đông lệch hàng; vẽ khối đá chặn đông thành vũng nước; lệch màu mép Đầm Sương |
| Đỉnh Dung Nham `mountain_peak` | BỊ CHẶN | lối nam lệch 1,3 ô; đường vòng cột 25 ≈ 2,6 ô |
| Rạn San Hô `coast_reef` | BỊ CHẶN | lối tây 2,8 ô, nam 3,9 ô (miệng lối nằm trong biển) |
| Vịnh Đắm Tàu `coast_cove` | BỊ CHẶN | gờ miệng hầm hàng 29 ăn vào nền trước hầm ≈ 1,9 ô |
| Hành Lang Rune `ruins_hall` | BỊ CHẶN | hành lang chính cột 16 ≈ 3,7 ô; nhánh tây nam hàng 26 ≈ 3,3 ô |
| Điện Phong Ấn `ruins_sanctum` | BỊ CHẶN | miệng tây 4,4 ô, trùng với Hành Lang Rune chỉ 4,0 ô; vòng đông hàng 15 ≈ 3,6 ô |
| Mỏ Quặng `mountain_mine` | BỊ CHẶN | vẽ băng đá cắt dung nham ở chỗ cầu; bãi nâu trên vùng chặn |
| Đường Hầm Cổ `mountain_tunnels` | BỊ CHẶN | nhánh tây nam hàng 21–22 ≈ 2,2–2,5 ô |
| Hầm Mộ Rune `ruins_crypt` | BỊ CHẶN | nhánh tây nam hàng 27 ≈ 3,1 ô; nhánh giữa hàng 28 ≈ 2,6 ô |

**Gốc rễ (quyết định của Claude):** lối ra mép đã đủ ~5 ô nhờ U6, nhưng U6 cho phép tới 10 % ô "mảnh" (không nằm
trong hộp 4×4 đi được). Codex lại đo **mọi** cổ đường theo CHUAN-CHUNG §5.6 (đường chính ≥ 4,5 ô, phụ ≥ 4 ô), nên
các cổ hẹp còn sót trên sơ đồ chặn 9/14 map. 5 map còn lại chặn vì lỗi vẽ (lấn mép, đổi vùng chặn thành nước/đất)
— đó là việc của Codex ở lượt sau, không phải lỗi sơ đồ.

### Giai đoạn 2 — cảnh quan khu cũ

- Lượt 08/12 (theo 3 nền đạt): 60 ĐẠT, 29 CHƯA ĐẠT, 6 BỊ CHẶN, 4 CHỜ KIỂM CẶP.
- Các lượt trước: 53 ĐẠT trên nền Rừng Sâu, 45 ĐẠT trên nền khóa riêng (Thành Chìm, Hang Xoáy Nước, Xưởng Tượng).
- Ảnh tổng hợp: `ket-qua/canh-quan/rung/tong-ket.png`, `ket-qua/canh-quan/tan-tich/tong-ket.png`.
- Phần Núi và Biển chờ tranh nền đạt của khu đó.

### Giai đoạn 3 — dáng map quái

- ĐẠT lượt này: Lính Gác Đá, Nanh Gai, Hồn Ma Thủy Triều, Tượng Lửa, Hồn Rune (`ket-qua/quai/*_map.png`).
- 20 dáng BỊ CHẶN vì chờ nền đúng map (1 Rương Giả Rừng, 8 quái Núi, 8 quái Biển, Thầy Tế Bóng Tối, Hộ Pháp Cổ Đại,
  Rương Giả Tàn Tích). 47 con chưa có MASTER thì làm sau MASTER.

### Giai đoạn 4 — bộ trận (11 hành động × 4 khung + 2 dáng ngoài trận)

- Theo dõi ở `ket-qua/tien-do-bo-tran.json` (22 con trong lượt này).
- **Đủ bộ (20):** Nấm Rình Mồi, Kền Kền Tro, Cá Chuông Chìm, Lư Xích, Rêu Con, Mầm Gai, Chim Sẻ Sấm, Cáo Lửa,
  Ếch Sương, Sói Đêm, Heo Rừng Gai, Sói Đầu Đàn, Cổ Thụ Giận Dữ, Nanh Gai, Rương Giả (Rừng), Bọ Giáp Thép,
  Ưng Vách Đá, Kỳ Nhông Dung Nham, Dê Tuyết, Người Đá Quặng.
- **Đang làm dở:** Cừu Sừng Sấm `thunder_ram` thiếu `sacrifice`, `victory` (victory lần 1 CHƯA ĐẠT: sừng vượt vạch);
  Rồng Dung Nham `magma_drake` (trùm 2 pha) mới có `p1_cast`, `p1_attack`; thiếu 18 (p1 idle/guard/hurt/stun/dodge/
  ultimate/ko/victory/intro, p2 transform/idle/attack/guard/cast/hurt/stun/ultimate/ko). **Dòng cuối TIEN-DO:**
  `p1_guard` lần 1 CHƯA ĐẠT (cánh xòe + màng cánh thừa) — Codex dừng ở đây.
- Chưa bắt đầu: phần còn lại trong 43 bộ mới; 34 bộ cũ (8 tư thế) cần bổ sung đủ 11 hành động.
- Ảnh nằm ở `art_inbox/.codex/sobi-monsters/ket-qua/<gói>/<id>/cat/`.

### Giai đoạn 5–7 — chưa làm

Tranh khóa + cảnh quan Đảo Mai Rùa, Đỉnh Giông Trôi, Thung Lũng Không Ngủ, Thành Đèn Tắt; tranh khóa Khoảng Lặng,
The Hollow; 10 nền trận gói E/F; tranh nền 23 map mới; hồi cuối. (Tranh khóa Thành Chìm, Hang Xoáy Nước, Xưởng
Tượng đã ĐẠT ở `ket-qua/khu-moi/`.)

## 4. Việc tiếp theo (theo thứ tự)

1. **Claude — U7 "cổ đường trên sơ đồ" (làm trước khi Codex vẽ lại map).** Chạy `/agent-loop` tiếp task
   `new-map-layouts` (đọc `docs/agent-loop/new-map-layouts/STATE.md`, design §G; thêm §H):
   - Mọi ô đi được của 39 map (trừ Rừng Sâu) phải nằm trong một hộp đi được ≥ 5×5 (đường chính) hoặc ≥ 4×4
     (nhánh phụ, khu ẩn). Dải mảnh cụt không dẫn đi đâu thì chuyển thành vùng chặn thay vì để lại.
   - Không phá luật U6: giữ ≥ 60 % nước mỗi khối, cầu ≤ 6 ô, sông có đoạn ≥ 6 ô không cầu, nước khớp qua mép.
   - Sửa riêng: Thác Rêu nước mép nam đúng cột 38–40 (không chạm cột 41); Thung Nấm lối nam không quá cột 42 của
     Bìa Rừng; Rạn San Hô miệng lối tây/nam là đất ≥ 5 ô, không nằm trong biển; Điện Phong Ấn miệng tây ≥ 5 ô và
     trùng khớp với mép đông Hành Lang Rune.
   - Kiểm: `atlasCheck` không lỗi mới; `paintable_probe` thin5 = 0 trên đường chính; reviewer chấm ảnh `--sheet`.
   - Sinh lại `A-map/` bằng `py art_inbox/.codex/tron-bo-adventure/cong-cu/tao_map_md.py` + ảnh sơ đồ (xem
     `scripts/art/map2d/README.md`), **không đụng** 3 map đã ĐẠT trừ khi sơ đồ của chúng đổi (nếu đổi thì ghi rõ để
     Codex vẽ lại).
   - Ghi vào `PROMPT.md` một mục "Cập nhật <ngày>" liệt kê map có sơ đồ đổi; mỗi map BỊ CHẶN được 3 lần thử mới.
2. **Chủ dự án — chạy Codex** (prompt ở §6) khi hạn mức mở lại. Trong lúc chờ U7, Codex vẫn làm được giai đoạn 4
   (bộ trận, không phụ thuộc nền map) và giai đoạn 2 phần dùng chung.
3. **Claude — kiểm tranh nền ĐẠT** theo `docs/maps/MAP_2D_STANDARD.md` N1–N16 trước khi dựng vào game; ghép mép
   với hàng xóm trên atlas.
4. **Chủ dự án — duyệt** `docs/ADVENTURE_STORY_ARCS_MYSTERY.md` §11 và `docs/agent-loop/new-map-layouts/design.md` §F.

## 5. Luật giữ nguyên

- Không sửa/commit `src/areas/aquarium/**`, `tools/admin/**` (phiên khác đang làm; 11 file bẩn ở máy cũ không lên git).
- Không đụng save thật hay `%APPDATA%\SobiWorld Dev`; kiểm save trên bản sao thư mục tạm.
- `content/adventure/maps.json` chưa đổi; bố cục mới vào game từng map một, chỉ khi map có tranh nền ĐẠT chuẩn.
- Bản 2D chỉ bật bằng cờ dev. Không vẽ art mới bằng code; art do Codex vẽ.
- Decision 048: mọi tên và thiết kế phải gốc.
- `npm run check` xanh trước commit code. Commit chỉ đường dẫn cụ thể.

## 6. Prompt cho máy mới

**Claude Code (máy mới):**

```
Đọc docs/BAN_GIAO_ART_ADVENTURE.md rồi docs/AGENT_RULES.md, docs/PROGRESS.md. Làm mục §4 bước 1 (U7 cổ đường trên
sơ đồ) bằng /agent-loop tiếp task new-map-layouts, chạy tới hết, tự quyết, báo cáo các quyết định. Xong thì sinh lại
A-map, ghi mục cập nhật vào PROMPT.md của Codex, lưu art bằng bash scripts/art/save_art_inbox.sh, commit và push.
```

**Codex (máy mới, sau khi U7 xong; nếu U7 chưa xong thì chỉ làm giai đoạn 4):**

```
Đọc art_inbox/.codex/tron-bo-adventure/PROMPT.md (mục cập nhật mới nhất trước) và TIEN-DO.md, làm tiếp, không làm
lại ảnh ĐẠT. Máy này không có ảnh thử goc/ và ảnh kiểm kiem/ của lượt trước: dòng "giữ lần N để đối chiếu" coi như
không còn; không cần tạo lại chúng.
Thứ tự: (1) bộ trận đang dở — Rồng Dung Nham từ p1_guard, rồi Cừu Sừng Sấm sacrifice, victory, rồi các con còn lại
theo ket-qua/tien-do-bo-tran.json; (2) tranh nền các map BỊ CHẶN theo sơ đồ mới, mỗi map 3 lần thử mới, ghép mép với
map hàng xóm đã ĐẠT; (3) cảnh quan và dáng map quái của khu vừa có nền ĐẠT; (4) giai đoạn 5–7.
Tự chấm, tối đa 3 lần mỗi ảnh, cập nhật TIEN-DO.md sau mỗi ảnh. Mọi thiết kế phải gốc. Hết hạn mức thì dừng ở
điểm sạch và ghi "Điểm tiếp tục" vào TIEN-DO.md. Xong thì cập nhật ket-qua/BAO-CAO.md.
```
