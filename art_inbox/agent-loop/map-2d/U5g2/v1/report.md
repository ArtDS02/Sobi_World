# U5g2 — nước suối chảy (v1)

**File đã sửa / thêm**
- `scripts/art/map2d/water.py` (mới) + `export.py`: xuất `agua.png` (nền đã nướng cắt theo mặt nạ nước: màu nước của tranh trong `walk.water`, trừ cầu + bóng cầu + bóng cố định, mép mềm) và mục `water` trong `scene.json` (lưới 48 px, ô có nước, vector chảy tại góc ô, tính từ trục dòng nước, hướng hạ lưu = đầu trên → đầu dưới, `walk.water_flow` ghi đè được). Gói đã xuất lại (193 s, walk check 30/0 lỗi). README đã ghi.
- `src/areas/adventure/logic/map2d/water.ts` (mới, thuần): hằng số, `flowPhase`, `waterAt`, `flowAt`, mã hóa tint, `waterCells`, schema; `pack.ts`: nhận `water` (tùy chọn) và kiểm.
- `scene/map2d/waterPipeline.ts` (shader, GLSL dựng từ cùng hằng số), `waterLayer.ts` (mỗi ô nước một quad, tint góc = vector chảy), `map2dRenderer.ts` (tạo/ẩn/hủy lớp nước, hook dev `water(mode)`, `hold(on)`, `state().waterCells`).
- `tools/map2d/trial.ts` (+`trialWater.ts` mới): nước chạy trên trang thử, `window.trial.water(...)`. trial.ts nén bớt dòng còn 297.
- `scripts/maps/map2dWaterStep.ts` (mới) + `map2dDeep.ts`: bước `water` (U5g2_1, _2, _4). `tests/unit/map2dWater.test.ts` (mới, 14 test). README trang thử.

**Tự kiểm**: typecheck xanh; eslint sạch (mọi file đã sửa); vitest tests/unit/map2d* 7 file / 94 test xanh; guard OK; mọi file ≤ 300 dòng.

**Hợp đồng §B8b**
- #1 ✅ dựng: hai khung cách 500 ms, trong mặt nạ nước diffCell 0,050 (thực) / 0,054 (giữ cố định); ngoài mặt nạ (nở 2 px, bỏ vùng đội/quái, bụi bay đóng băng bằng hook hold) so nước bật với nước tắt: 0 pixel khác; t0 vs t500 ngoài mặt nạ: 0.
- #2 ✅ dựng (số) : dải 17 khung cách 500 ms ở P12 (cầu chính, ô (980,860)); wrap khung 16 vs 0 = 0,0000; khác biệt giữa các cặp 0,044–0,055 (không giật); 15/15 cặp dịch (-6,+8) px ngược chiều dòng chảy mong đợi (-0,67, 0,70) = chạy đúng hướng. Mình mới xem 1 ảnh tĩnh bằng mắt, chưa xem hết contact sheet.
- #3 ✅ dựng: cầu, lá sen, đá, bờ nằm ngoài mặt nạ hoặc ở lớp trên nước: 0 pixel khác do nước (số ở #1); xem ảnh live thấy lá sen, đá, lan can đứng yên.
- #4 ✅ dựng: GPU NVIDIA GeForce RTX 2060 (ANIM_GPU=high), 105 quad nước: đứng yên P12 144,0 FPS, khung chậm nhất 7,9 ms; đi dọc đường chính từ spawn qua P3 và cầu: 144,1 FPS, chậm nhất 7,8 ms. GPU yếu (ANIM_GPU=low) chưa chạy.
- #5 ✅ dựng: noflag_classic PASS; lớp nước chỉ do Map2dRenderer tạo (cờ ?dev&m2d); U5f / U5g (P1–P13, edges, battle, leave, foes...) vẫn PASS: 20/20 bước PASS, lỗi trang 0.
- Trang thử: ✅ nước chạy, 105 quad, diffCell hai khung 0,042 (so với tắt nước 0,027), 0 lỗi trang, 86 FPS.

**Đường dẫn**: ảnh rời `art_inbox/agent-loop/map-2d/U5g2/v1/shots/m2d_water_strip_00..16.png`; contact sheet `.../shots/m2d_water_contact_sheet.png` (16 khung, 4 cột); khung so sánh `m2d_water_live_a/b.png`, `m2d_water_t0/t500/off.png`; trang thử `.../v1/trial/trial-p12-a.png`, `trial-p12-b.png`, `trial-p12-water-off.png`.

**Chưa chắc / để ý**: (1) hướng chảy "đầu trên → đầu dưới" là suy từ hình dạng suối, hồ sơ chưa ghi `water_flow`: chủ dự án đổi được. (2) Hạt sáng trên mặt nước trông hơi như vảy chấm đều; chỉnh ở `WAVES`/`GLINT_*` trong water.ts nếu muốn thưa hơn. (3) `docs/maps/MAP_2D_LESSONS.md` §7 "Nước chưa chuyển động" cần sửa (ngoài phạm vi được sửa). (4) Canvas (không WebGL): nước đứng yên, như cũ. (5) Dev server đã tắt.

## reviewer
ĐIỂM: 7,5 / 10 (ngưỡng > 7,5 → KHÔNG ĐẠT). TC1 1,5 | TC2 2 | TC3 1,5 | TC4 1 | TC5 1,5.
Kiểm (nhìn ảnh t0/t500/off/strip_00,02/contact sheet; số lấy từ báo cáo coder, chưa tự đo lại):
- #1 ✅ (số) ngoài mặt nạ nước t0/t500/off trông y hệt (cầu, quái, đội); trong nước có khác.
- #2 ⚠️ không tự xác nhận được hướng chảy bằng mắt: ở contact sheet 16 khung chỉ thấy các vệt trắng gần như đứng im, dịch ~6–8 px/500 ms; không thấy rõ "chảy theo dòng". Không thấy giật khi lặp (strip_16 ≈ strip_00 theo số coder).
- #3 ✅ cầu, lá sen, đá, bờ, lan can đứng yên, mép mặt nạ mềm, không viền cứng / quầng thấy được.
- #4 ⚠️ FPS 144 là số coder; GPU yếu (low) chưa chạy.
- #5 ✅ (số coder).
- KHÔNG ĐƯỢC: không vi phạm.
Lỗi cần sửa:
1. m2d_water_t0/t500/strip_*, trial-p12-a: gợn/điểm sáng là hàng bầu dục trắng đều đặn, kích thước và khoảng cách như nhau, phủ đồng loạt thành "vảy / hoa văn chấm" nhân tạo; ảnh m2d_water_off cho thấy nước tranh vốn có gợn vẽ tinh tế hơn, bản bật nước làm xấu đi. Sửa: giảm GLINT mạnh (alpha ≤ ~1/3), thưa hơn, kích thước và pha ngẫu nhiên theo noise (không lưới đều), kéo dài theo hướng dòng; ưu tiên trượt chính nền tranh (UV scroll + nhiễu) thay vì chồng chấm.
2. Hướng chảy không đọc được: tăng tốc độ dịch / thêm vệt dài theo vector chảy (kéo giãn hạt dọc dòng), thêm gợn nhỏ quanh đá/lá sen; nộp lại dải khung cách ngắn hơn (250 ms) hoặc ảnh chồng hiệu để chứng minh hướng.
3. Chấm TC3: chưa thấy ≥ 3 nhịp so le (chỉ một lớp gợn một nhịp) và chưa có ảnh động đi bộ; thêm 2 lớp gợn khác tốc độ / hướng nhẹ để đạt 2.
4. Chạy thêm ANIM_GPU=low và nộp số FPS (TC5 lên 2).

## checker
KẾT QUẢ: ĐỎ (bước test: `npm run check`)
- Tổng: 223 file test, 2797 test: 2796 pass, 1 fail.
- Lỗi mới: tests/unit/assets.test.ts:188 — "no .png / .ogg / .mp3 literal outside the manifest" trả về `/src/areas/adventure/logic/map2d/water.ts`. Nguyên nhân: comment dòng 2 của water.ts ghi `agua.png`.
- Test đo giờ (simulation.test.ts, 30-day catch-up, 24 pigs < 3 s): pass ở lần chạy này, không cần chạy lại.
- Không có file nào trong danh sách > 300 dòng (25 file, tổng 3231 dòng).
- Không sửa file nào.
