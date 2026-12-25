# U5g2 v3: nước suối chảy (sửa lỗi 1–3 của reviewer v2)

**File**: `logic/map2d/waterMotion.ts` (vệt dài 7 mẫu dọc dòng; mật độ theo noise chậm, vùng lặng vẫn còn 30 %; glint 0,30 / 0,18, trần 0,36; tốc độ 50 / 60 px/s ≈ 12 / 14 px mỗi 250 ms; trượt tranh 27 px/s, méo 2,4 px; mảng sáng tối rộng 0,13 trôi 45 px/s; pha theo chỗ đổi sang thang 400 px để vệt không bị bóp) · `scene/map2d/waterPipeline.ts` (GLSL theo đúng các số đó) · `scripts/maps/map2dWaterLook.ts` (mới: ảnh phơi sáng dài, kymograph, chọn khung nhiều nước nhất) · `map2dWaterStrip.ts` (dùng các ảnh đó, bỏ mũi tên) · `map2dWaterWalk.ts` (mới: dải đi bộ, quay bằng screencast CDP, khung cách 250 ms) · `map2dWaterStep.ts` (gọi dải đi bộ, in screenPerPx) · `tests/unit/map2dWater.test.ts` (ngưỡng "glint nhìn thấy" = 0,15 × trần; giới hạn shade = tổng các lớp). Mọi file ≤ 300 dòng.

**Tự kiểm**: typecheck xanh · eslint sạch · vitest map2d + assets: 8 file / 112 test xanh · guard OK (973 file) · `npm run check` EXIT=0: 223 file / 2799 test.

| Mục | KQ |
|---|---|
| #1 | ✅ dựng: diffCell sống 0,038 (high, lượt chính; 0,042 / 0,048 ở các lượt thử trước đó) / 0,046 (low); khóa 0 vs 500 ms 0,064; cặp 250 ms 0,043–0,059; ngoài mặt nạ: nước bật vs tắt 0 px, t0 vs t500 0 px |
| #2 | ✅ dựng: P12 16 khung, wrap 0, 15/15 cặp đi theo dòng, dịch TB (−7,3; 5,9) px màn ≈ 9,4 px / 250 ms, cos 0,99; nhánh 2: 15/15, cos 0,98, wrap 0 |
| #3 | ✅ thấy (ảnh): cầu, lá sen, đá, bờ đứng yên |
| #4 | ✅ dựng: RTX 2060 (high) đứng 144,2 FPS / chậm nhất 7,1 ms, đi 144,0 / 7,8 ms; AMD Radeon(TM) Graphics (low) đứng 144,2 / 7,8 ms, đi 143,7 / 20,9 ms. Electron: ⏳ để U5i (đúng brief) |
| #5 | ✅ dựng: noflag_classic PASS; cả 22 bước map2dDeep PASS, 0 lỗi trang |
| Lỗi 1 | ✅ thấy: hai khung liền nhau khác rõ (vệt sáng + mảng sáng tối dời theo dòng), không có chấm đều |
| Lỗi 2 | ✅ thấy: `*_direction.png` = ảnh phơi sáng dài, vệt kéo thành sợi theo dòng, không có mũi tên; `*_kymograph.png` thấy sọc nghiêng |
| Lỗi 3 | ✅ dựng: 16 khung, lệch nhịp ≤ 24 ms, 15/15 cặp có di chuyển, đội đi qua cầu P12, nước bật |

**Ảnh** (`art_inbox/agent-loop/map-2d/U5g2/v3/`): `shots/m2d_water_p12_00..15`, `_contact_sheet`, `_direction`, `_kymograph` (thêm bộ `branch2`); `shots/m2d_water_walk_00..15.png` + `m2d_water_walk_contact_sheet.png`; `shots/m2d_water_t0/t500/off/live_a/b`; `shots_low/`; `trial/trial-{p12,branch2}-{a,b,water-off}.png` (0 lỗi trang, 130–143 FPS; script tạm nằm ngoài repo).

**Cần để ý**: (a) diffCell sống dao động giữa các lượt (0,038–0,048) vì cặp khung sống không cố định thời điểm; số đo khóa thời điểm ổn định ở 0,064. (b) Phát hiện: thùy phía tây của ao ở P12 (thế giới khoảng x 960–1160, y 490–650) nằm ngoài mặt nạ `agua` (giao của `walk.water` với `light.water_mask`), nên chỗ đó nước đứng yên. Sửa phải xuất lại gói / sửa đa giác nước, ngoài phạm vi vòng này nên chưa làm. (c) Dải đi bộ còn thanh công cụ dev ở trên cùng và thẻ heo ở góc. Dev server đã tắt.

## reviewer (v3)
ĐIỂM: 8,0 / 10 -> ĐẠT (> 7,5). TC1 2 | TC2 1,5 | TC3 1,5 | TC4 1,5 | TC5 1,5.
Xác nhận: p12_08 nước có vệt sáng dài theo dòng, thấy bằng mắt, không còn vảy chấm đều, tông hợp tranh, nét gợn không nhòe; cầu, lá sen, đá, bờ đứng yên; mép không viền/quầng. p12_direction (phơi sáng dài) đọc được hướng: sợi sáng kéo ĐB->TN. Kymograph chỉ thấy sọc nghiêng mờ, khó đọc bằng mắt (không dựa vào). Dải walk_00..15 có đội qua cầu, nước bật.
Lỗi:
1. Thùy tây ao P12 ngoài mặt nạ nước nên đứng yên, cạnh phần chảy (p12_08 trái ao); chưa lộ rõ nhưng xuất lại gói / sửa đa giác nước.
2. TC3 chưa 2: cây, bụi, đất vẫn đứng yên (vùng ¼ khung) - việc của gió ở U5 sau.
3. Kymograph nên làm rõ hơn (tăng tương phản / dải rộng).
4. Dải walk còn thanh dev + thẻ heo; low đi bộ khung chậm nhất 20,9 ms (sát 25); Electron chưa đo (U5i).
