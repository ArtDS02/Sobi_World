# U5g2 v2: nước suối chảy (sửa theo reviewer 7,5 + checker)

**File**: `logic/map2d/water.ts` (bỏ chữ đuôi ảnh, chỉ còn schema + trường chảy, 64 dòng) · `logic/map2d/waterMotion.ts` (mới, thuần: hash/noise theo tọa độ, chu kỳ đan chéo, trượt tranh, 3 lớp gợn, gợn mép) · `scene/map2d/waterPipeline.ts` (shader mới dựng từ waterMotion) · `scripts/maps/map2dWaterStrip.ts` (mới: dải 250 ms, sheet, ảnh hướng) + `map2dWaterStep.ts` (dải ở P12 và cầu nhánh 2) · `tests/unit/map2dWater.test.ts` (13 test). Không đổi export.py / water.py, gói không xuất lại.

**Tự kiểm**: typecheck xanh · eslint sạch · vitest map2d + assets 8 file / 112 test xanh · guard OK · `npm run check` XANH: 223 file / 2799 test. Mọi file ≤ 300 dòng.

| Mục | KQ |
|---|---|
| #1 | ✅ dựng: trong nước diffCell sống 0,022 (high) / 0,041 (low), giữ cố định 0,022; ngoài mặt nạ nước bật vs tắt 0 px, t0 vs t500 0 px |
| #2 | ✅ dựng: P12 16 khung cách 250 ms + khung 7750/8000, wrap 0,0000, 15/15 cặp dịch theo dòng (dịch TB (-3,1; 3) px, cos 1,00); nhánh 2 (cầu 1540,340) 15/15, cos 0,99, wrap 0 |
| #3 | ✅ dựng (xem ảnh): cầu, lá sen, đá, bờ đứng yên; mép mềm, không viền |
| #4 | ✅ dựng: RTX 2060 (high) có nước, đứng P12 144,1 FPS chậm nhất 7,7 ms, đi 144,1 / 7,7 ms; AMD Radeon(TM) Graphics (low, iGPU) --fpsOnly 144,2 / 144,1; bước nước ở low: đứng 144 / 7,7 ms, đi 144 / 7,9 ms. Tích hợp Electron ≥ 30: ⏳ chưa đo (để U5i) |
| #5 | ✅ dựng: noflag_classic PASS; toàn bộ 24 bước map2dDeep PASS, 0 lỗi trang |
| Lỗi 0 | ✅ assets.test.ts xanh (trong check) |
| Lỗi 1 | ✅ thấy: không còn chấm đều; glint mỗi lớp 0,045–0,06, trần 0,065 (≈ 1/3 của 0,2), phủ khoảng 8 %, cỡ và pha theo noise, kéo dài dọc dòng; nền tranh tự trượt 18 px/s (2 bản đan chéo, giữ tương phản quanh trung bình cục bộ nên nét gợn vẽ không nhòe) |
| Lỗi 2 | ✅ dựng: tốc độ 18 / 28 / 45 px/s; gợn mép quanh lá sen, đá, bờ và vệt đuôi phía hạ lưu (đọc mặt nạ quanh điểm và phía thượng nguồn); ảnh hướng `*_direction.png` (màu theo thời điểm sáng nhất: xanh trước, đỏ sau; mũi tên trắng = dòng của gói, vàng = dịch đo được) |
| Lỗi 3 | ✅ dựng: 3 lớp gợn (2 / 3 / 5 nhịp mỗi 8 s, lệch 0° / +12° / −10°) + lớp trượt tranh (6 nhịp), mỗi lớp lệch pha theo chỗ. Dải ảnh động đi bộ: ⏳ chưa làm (không trong yêu cầu sửa) |
| Lỗi 4 | ✅ dựng (số ở #4) |

**Ảnh** (`art_inbox/agent-loop/map-2d/U5g2/v2/`): `shots/m2d_water_p12_00..15.png`, `_loop_end/_loop_wrap`, `m2d_water_p12_contact_sheet.png`, `m2d_water_p12_direction.png`; giống thế với `branch2`; `m2d_water_t0/t500/off.png`, `live_a/b`; `shots_low/` (fps) + `shots_low/water/`; trang thử `trial/trial-p12-a/b/water-off.png`, `trial-branch2-a/b/water-off.png` (0 lỗi trang, 140–144 FPS).

**Để ý**: diffCell sống ở high 0,022 sát ngưỡng 0,02 (giữ cố định 0,022 ổn định); gợn mép nhìn kỹ mới thấy. Ảnh trang thử chụp bằng script tạm ngoài repo (playwright). Dev server đã tắt.

## reviewer (v2)
ĐIỂM: 7,5 / 10 (ngưỡng > 7,5 → CHƯA ĐẠT, sát ngưỡng). TC1 1,5 | TC2 1,5 | TC3 1,5 | TC4 1,5 | TC5 1,5. Không tiêu chí < 1, TC2 = 1,5 đủ.
Lỗi vòng 1: (1) chấm bầu dục trắng: HẾT (t0 vs off: mặt nước giống tranh gốc, không vảy; tông hợp, không quầng). (2) hướng chảy: có trong số đo + ảnh direction (mũi tên trắng và vàng cùng hướng ĐB→TN ở P12 và branch2), nhưng mắt thường trên dải 16 khung (contact sheet) các khung gần như y hệt, không thấy dòng chảy; ảnh direction là nhiễu xanh/đỏ dạng hạt, không đọc ra hướng nếu không có mũi tên. (3) nhiều lớp: dựng 3 lớp + trượt, nhưng biên độ quá nhỏ để thấy. (4) FPS GPU yếu: ĐÃ có (iGPU 144/7,9 ms); Electron chưa đo (để U5i).
Soát thêm: cầu, lá sen, đá, bờ đứng yên, mặt nạ loại trừ đúng (vùng tối trong ảnh direction); mép không viền cứng/nhòe thấy ở t0/p12_08; nét gợn vẽ sẵn không nhòe.
Lỗi cần sửa: 1. Tăng biên độ nhìn thấy được (độ sáng glint 0,045–0,06 và tốc độ trượt 18 px/s quá nhẹ; dải p12_00..15 gần như không phân biệt bằng mắt); diffCell 0,022 sát ngưỡng 0,02. 2. Ảnh direction nên là dải/GIF hoặc vệt chồng khung để mắt đọc hướng, không dựa mũi tên. 3. Nộp dải ảnh động đi bộ (TC3 = 2 cần) + đo FPS Electron.
