# Bài thử map 2D: một góc Rừng Sâu

> **ĐÃ NGỪNG DÙNG (2026-11-28).** Không chạy tiếp theo file này. Lớp nền ghép từ ô lặp bị bỏ; dùng `PROMPT-NEN.md`.

Bạn là họa sĩ vẽ map cho **Sobi World**. Đây là bài thử để quyết định có chuyển map Adventure sang **2D nhiều lớp** hay không. Làm theo **2 chặng**, mỗi lượt một chặng. Chặng 1 xong thì DỪNG chờ chủ dự án duyệt.

**PHẠM VI GHI:** chỉ ghi vào `art_inbox/.codex/map-2d/`. Không sửa code, content, manifest, `public/`. Không commit. Trả lời và ghi tài liệu bằng tiếng Việt.

**Chống mất việc:** cập nhật `art_inbox/.codex/map-2d/TIEN-DO.md` sau mỗi ảnh. Khi được bảo "tiếp tục": đọc `TIEN-DO.md`, chỉ làm phần thiếu. Giữ mọi lần tạo trong `goc/`, không ghi đè. Tối đa 3 lần mỗi ảnh; vẫn lỗi thì ghi BỊ CHẶN và lý do, làm tiếp ảnh khác. Tự chấm không phải chủ dự án duyệt, đừng ghi "đã duyệt".

## Tham chiếu (đính kèm khi vẽ)

| File | Dùng để làm gì | KHÔNG dùng để làm gì |
|---|---|---|
| `tham-chieu/so-do-goc-thu.png` | **Bố cục và tỷ lệ bắt buộc.** Lưới 48 x 27 ô | không lấy màu, không lấy nét |
| `tham-chieu/rung-sau-hien-tai.png` | Địa danh và góc nhìn của Rừng Sâu hiện tại | không lấy màu nắng tươi, không lấy viền nâu dày |
| `tham-chieu/trong-game-co-doi.png` | Cỡ thật của đội và quái trên map | không lấy phong cách nền |
| `public/assets/environment/bg_battle_forest.png`, `bg_battle_forest_boss.png` | **Bảng màu và không khí mốc** | không lấy góc nhìn (nền trận nhìn ngang) |
| `art_inbox/.codex/monsters/chuan/forest_wolf_corr_master.png`, `old_treant_corr_p1_master.png` | Chất vẽ tay và mức chi tiết | |

## Quy cách chung (cả hai chặng)

- **Góc nhìn:** 3/4 nhìn từ trên xuống: thấy mặt trước và một phần mặt trên của vật đứng. Mặt đất nhìn từ trên. Mọi vật cùng một góc.
- **Hướng sáng:** từ trên bên trái.
- **Tỷ lệ:** 1 ô = 40 px trong game = **80 px ảnh nguồn**.
- **Cỡ đội:** nhân vật cao 2,45 ô, heo cao 1,55 ô.
- **Cỡ vật:** bụi 1–1,5 ô · đá 1–3 ô · cây nhỏ 3–4 ô · cây lớn 6–8 ô · cổng vòm cao 5–6 ô.
- **Nét:** vẽ tay mềm, viền mảnh màu đậm hơn của chính mảng màu đó. Không viền đen hay nâu dày đồng đều. Không ảnh chụp, không 3D bóng, không pixel art.
- **Bảng màu mốc Rừng:** trời `#726d88` `#5c526b` `#84839e`; đất `#866a68` `#655052` `#967876`. **Map sáng hơn nền trận nhưng cùng tông.** Đây là rừng đang bị Umbraflux đe dọa, không phải đồng cỏ nắng vui, cũng không phải đêm.
- **Độ đọc:** nền kém tương phản và kém bão hòa hơn đội và quái. Nhìn vào là biết ngay chỗ nào đi được, chỗ nào bị chặn.
- **Tha hóa là lớp riêng:** đá đen nhọn, vết nứt magenta, sương tím do game phủ thêm để sau này thanh tẩy được. **Không vẽ chết tha hóa vào nền và vật cảnh.**
- Không chữ, không biểu tượng, không khung, không watermark. Hợp mọi lứa tuổi.
- **Bản quyền:** thiết kế gốc. Không bắt chước game, phim, họa sĩ hay thương hiệu nào. Soi kỹ cây khổng lồ, cổng vòm, phong ấn, bia đá. Thấy gợi tới thứ đã có thì vẽ lại và ghi trong báo cáo.

## Bố cục góc thử (theo `so-do-goc-thu.png`)

| # | Thành phần | Yêu cầu |
|---|---|---|
| 1 | Khu ẩn có rương, góc trên trái | tán rừng phủ kín, không lộ rương; lối vào chỉ có gợi ý nhỏ (lá hở, tia sáng lọt ra) |
| 2 | Cụm cây đi được trước và sau | thấy rõ gốc từng cây (chỗ bị chặn); có khoảng trống đi vòng sau thân |
| 3 | Một quái thường đứng khuất một phần sau cây | chừa chỗ, không che kín quái |
| 4 | Sông uốn tự nhiên và cầu gỗ | đường chính rộng 4 ô, mặt cầu rộng đúng bằng đường; bờ có viền bọt, đá, cỏ che đường nối |
| 5 | Cổng vòm trên nhánh đường đi lên | hai cột hai bên đường, vòm ở trên; đội đi từ dưới lên chui qua |
| 6 | Sân canh 17 x 10 ô | phẳng, thoáng, đủ cho quái cỡ 7,5 ô (rộng khoảng 9, cao khoảng 6,3 ô) mà không che mất lối; phía trên quái không có tán hay vách cắt đầu |
| 7 | Kho phía sau phong ấn | hốc kín một mặt trước; rào phong ấn **nhìn xuyên được**, đứng ở sân canh thấy rõ rương bên trong |

Giữa đường chính và sân canh phải có thứ chặn rõ ràng (bờ đất, bụi dày, đá), để chỉ vào sân qua cổng vòm. Giao diện game che góc trên trái và góc trên phải một ít, nên đừng đặt chi tiết quan trọng sát hai góc đó. Rương của khu ẩn cũng nằm dưới lớp phủ nên không bị ảnh hưởng.

---

# CHẶNG 1: tranh chuẩn tổng thể

Mục đích: chốt **hình dáng và không khí** trước khi vẽ từng mảnh. Tranh này không dùng làm nền trong game và sẽ không bị cắt lớp.

1. Vẽ **3 phương án khác nhau thật** về không khí và mật độ, cùng một bố cục, tỷ lệ 16:9, cỡ lớn nhất công cụ cho phép:
   - **A:** sáng nhất, rừng còn sức sống, dấu đe dọa chỉ ở trời và ánh sáng.
   - **B:** trung gian, bám sát bảng màu mốc.
   - **C:** tối và nặng nhất mà vẫn đọc rõ đường đi.
2. Mỗi phương án vẽ **không có nhân vật, quái, rương mở, giao diện**; khu ẩn đang phủ; phong ấn đang đóng, thấy rương trong kho.
3. Mỗi phương án làm thêm 1 **ảnh ghép tỷ lệ** (ghép ảnh có sẵn, không vẽ lại): 3 heo từ `public/assets/props/` cao 1,55 ô, một hình nhân vật tạm cao 2,45 ô, Cổ Thụ từ `art_inbox/.codex/monsters/ket-qua/00/old_treant/cat-b3-lan-2/old_treant_corr_p1_idle.png` cỡ 7,5 ô (tính theo căn bậc hai của rộng x cao phần nhìn thấy) đứng trong sân canh, một quái thường 2,2 ô sau cây. Ảnh ghép đúng 1920 x 1080 (1 ô = 40 px). Heo và quái quay đúng hướng nhìn nhau.
4. Thu ảnh ghép còn 960 x 540 để kiểm độ đọc.

**Lưu:** `chang-1/goc/` (mọi lần tạo), `chang-1/chon/tranh-chuan-A.png`, `-B.png`, `-C.png`, `chang-1/ghep/`.

**Tự chấm từng phương án, ĐẠT / CHƯA ĐẠT:** (1) đúng 7 thành phần và vị trí theo sơ đồ, sai lệch tối đa khoảng 2 ô; (2) đúng góc nhìn 3/4 ở mọi vật; (3) đội và quái nổi rõ, cả ở 960 x 540; (4) nhìn là biết đường đi và chỗ bị chặn; (5) rương trong kho thấy rõ qua phong ấn; (6) quái 7,5 ô không bị cắt, không che mất lối; (7) sạch, không chữ, không sinh vật, không tha hóa vẽ chết vào cảnh.

**Báo cáo** `chang-1/bao-cao.md`: ảnh 3 phương án cạnh nhau và cạnh `rung-sau-hien-tai.png`, bảng tự chấm, phương án bạn đề xuất và lý do, cỡ ảnh gốc thật nhận được.

**DỪNG.** Chờ chủ dự án chọn phương án. Không vẽ asset chặng 2.

---

# CHẶNG 2: bộ asset thử

Chỉ làm khi chủ dự án nói rõ phương án được chọn. Đính kèm tranh chuẩn đã chọn cho **mọi** lần vẽ. Vẽ **từng thành phần riêng**; không cắt từ tranh chuẩn.

## Danh sách

Cỡ ghi bằng ô (rộng x cao). Lớp: 0 nền · 1 sát đất · 2 vật đứng, sắp theo chân · 3 trên đầu · 4 phủ khu ẩn.

| # | File | Lớp | Cỡ (ô) | Ghi chú |
|---|---|---|---|---|
| G1 | `nen_co_a`, `nen_co_b` | 0 | 8 x 8 | ô nền **lặp liền mạch** cả 4 cạnh |
| G2 | `nen_duong` | 0 | 8 x 8 | lặp liền mạch |
| G3 | `nen_nuoc` | 0 | 8 x 8 | lặp liền mạch; nước tĩnh, chuyển động do game |
| G4 | `vien_bo_song_a..c` | 0 | 6 x 2 | đoạn mép bờ nối được vào nhau |
| G5 | `vien_duong_a..c` | 0 | 6 x 2 | đoạn mép cỏ đè lên đường |
| D1 | `hoa_thap_a..c`, `soi_a..b`, `la_sen_a..b` | 1 | 1–2 | |
| C1 | `cau_mat` | 1 | 8 x 4 | mặt cầu, đội đi trên |
| C2 | `cau_lan_can_sau`, `cau_lan_can_truoc` | 2 | 8 x 1,5 | tách riêng để đội đứng giữa |
| T1 | `cay_lon_a_than`, `cay_lon_a_tan` | 2, 3 | cao 8 | thân và tán tách riêng, ghép lại khớp |
| T2 | `cay_lon_b_than`, `cay_lon_b_tan` | 2, 3 | cao 6 | dáng khác hẳn cây a |
| T3 | `cay_nho_a`, `cay_nho_b` | 2 | cao 3–4 | |
| B1 | `bui_a..c` | 2 | 1–1,5 | |
| R1 | `da_a..c` | 2 | 1–3 | |
| W1 | `bo_dat_a..c`, `bo_dat_dau_trai`, `bo_dat_dau_phai` | 2 | đoạn 4 x 2,5 | ghép thành vách dài; mỗi đoạn một điểm chân |
| A1 | `cong_cot_trai`, `cong_cot_phai` | 2 | cao 4 | |
| A2 | `cong_vom` | 3 | 7 x 2 | khớp lên hai cột, tổng cao 5–6 ô |
| S1 | `phong_an_doan_a`, `phong_an_doan_b` | 2 | 3 x 3 | **nhìn xuyên được**: khe hở thật sự trong suốt; ghép liền thành 12 ô |
| S2 | `phong_an_vo` | 2 | 3 x 3 | trạng thái đã vỡ, đi qua được |
| S3 | `kho_vach_sau`, `kho_vach_trai`, `kho_vach_phai` | 2 | vừa kho 12 x 5 | |
| H1 | `phu_khu_an` | 4 | 11 x 7 | tán rừng kín hẳn, mép tự nhiên |
| H2 | `goi_y_loi_an` | 2 | 2 x 2 | lá hở, dấu nhỏ |
| P1 | `lau_say_a..b` | 2 | 1 x 1,5 | bờ sông |

Rương, heo, nhân vật và quái dùng ảnh có sẵn trong game, **không vẽ**.

## Quy tắc ảnh

- Vật ở lớp 1–4: PNG RGBA nền trong suốt, **không đế đất, không bóng đổ** (bóng do game tạo). Tách cả khe kín giữa cành, lá, nan rào, khe phong ấn. Kiểm trên nền TỐI và nền ĐỎ, phóng 400%: không mảng xám kẹt, không viền sáng, mép khử răng cưa.
- Cỡ xuất = số ô x 80 px, cộng lề trong suốt 8 px. Tạo ảnh lớn rồi cắt và **thu nhỏ**; không phóng to ảnh nhỏ hơn cỡ đích (không đủ thì ghi rõ).
- Mọi vật cùng tỷ lệ, góc nhìn, hướng sáng. Đừng vẽ mỗi vật chiếm đầy khung rồi quên tỷ lệ: bụi phải nhỏ hơn đá lớn, đá lớn nhỏ hơn cây.
- Ô nền lặp: ghép thử 3 x 3 và dịch nửa ô để soi đường nối. Không có chi tiết nổi bật gây lặp lộ liễu.
- Mảnh ghép (viền, bờ đất, phong ấn): ghép thử 3 đoạn liền, không hở, không lệch chân.

## Hồ sơ asset: `chang-2/ho-so.json`

Mỗi file một mục, tọa độ tính bằng px trên ảnh đã xuất:

```json
{ "file": "cay_lon_a_than.png", "lop": 2, "co_o": [3, 8], "chan": [128, 636], "o_chiem": [2, 1], "nhom_cao": "lon", "bong": "tron", "lay": false, "ghep_voi": "cay_lon_a_tan.png", "lech_ghep": [0, 0] }
```

- `chan`: điểm chân dùng để sắp trước sau. `o_chiem`: số ô phần chân chặn đường (cây chỉ chặn gốc; vật đi xuyên được ghi [0, 0]).
- `bong`: `tron`, `dai` hoặc `khong`. `lay`: có đung đưa theo gió không.
- `ghep_voi`, `lech_ghep`: cho cặp thân và tán, cột và vòm.

## Kiểm cuối chặng 2 (bắt buộc)

1. **Dựng lại góc thử chỉ bằng asset đã xuất**, dùng đúng `chan` và `lop` trong hồ sơ, đúng 1920 x 1080 (viết script ghép, lưu trong `chang-2/cong-cu/`).
2. Từ cùng script, xuất 3 ảnh: (a) đội đứng **sau** thân cây và cổng, bị che đúng; (b) đội đứng **trước**, che vật đúng; (c) khu ẩn đã mở, thấy rương.
3. Đặt ảnh dựng lại cạnh tranh chuẩn đã chọn. Chỗ nào kém tranh chuẩn thì ghi rõ, sửa asset tương ứng.
4. Tự chấm: đúng tỷ lệ, không lộ đường nối, che khuất đúng, độ đọc ở 960 x 540, khe phong ấn trong suốt, bản quyền.

**Báo cáo** `chang-2/bao-cao.md`: các ảnh kiểm, bảng asset (đạt / bị chặn, số lần tạo, cỡ ảnh gốc), điều cần chủ dự án quyết.

Lưu asset đã chọn ở `chang-2/asset/`, mọi lần tạo ở `chang-2/goc/`. Xong thì **DỪNG**. Không vẽ asset cho map khác.
