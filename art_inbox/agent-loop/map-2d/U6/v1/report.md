# U6 (map-2d): camera trong phạm vi map + thác chảy + thùy tây ao — báo cáo coder

**File đã sửa**
- Camera: `src/areas/adventure/scene/map2d/map2dCamera.ts` (mới; kẹp trong tranh, canh giữa khi khung lớn hơn map), `logic/map2d/edge.ts` (viết lại: clampCentre, scrollRange, rampAlpha, maxJump), `scene/map2d/edgeFill.ts` (viết lại: bỏ kéo dãn, chỉ dải chuyển 64 px màu nền, chỉ hiện ở chiều khung lớn hơn map), `scene/map2d/map2dRenderer.ts` (dùng Map2dCamera; hook dev place(x,y,facing)).
- Nước: `logic/map2d/waterMotion.ts` (SPEED_MAX, paceOf, tham số pace), `scene/map2d/waterPipeline.ts` (độ dài vector chảy = nhịp), `scripts/art/map2d/water.py` (walk.water_flow.segments nhiều đoạn + nhịp; mặt nạ nở 20 px; chỉ lõi bóng tối > 150 đứng yên), `export.py`, `scenes/forest_deep.json` (một đoạn thác: hướng (0,1), nhịp 2, nhạt dần 110 px về suối), `scripts/art/map2d/README.md`, `docs/maps/MAP_2D_LESSONS.md` §7.
- Script: `scripts/maps/map2dEdgeStep.ts` (viết lại theo luật mới), `map2dFallStep.ts` (mới: thác, ao, FPS), `map2dWaterStrip.ts`, `map2dWaterStep.ts`, `map2dDeepKit.ts`, `map2dDeep.ts` (bước `fall`). Test: `tests/unit/map2dEdge.test.ts`, `map2dWater.test.ts`.
- Gói xuất lại (`rung-sau-goi`): walk check 30 chỗ, 0 hỏng. Không đổi save, content, maps.json, tranh nền / vật / walk.areas.

**Tự kiểm**: typecheck, eslint file đã sửa, vitest tests/unit/map2d + assets (127 test), guard: sạch. `npm run check` tiền cảnh EXIT=0, 224 file / 2814 test xanh.
**Bước cũ sửa theo luật mới**: bước `edges` (đo dải viền dư kéo dãn + đường nối, U5f/U5h) bỏ, thay bằng U6a #1-#3 vì không còn dải kéo dãn.

| # | Kết quả |
|---|---|
| U6a #1 khoảng hở mỗi mép = 0 px | ✅ dựng: 8 điểm (4 mép + 4 góc) hở trái/phải/trên/dưới đều 0 px. Mép trên và 4 góc không có ô đi được đúng hàng 1 / cột 62: lấy ô đi được gần nhất (top y=2; góc (10,3) (62,5) (5,33) (59,31)). |
| U6a #2 3200×900: phần dư + dải chuyển, nhảy ≤ 0,04 | ✅ dựng: dư 320 px mỗi bên, lệch màu nền 0–1/255, nhảy sáng 0,011 (trái) / 0,013 (phải), đo ±64 px quanh mép tranh. Lưu ý: thẻ widget dev ở sát mép phải trang làm số lên 0,057 nên đã loại khỏi hộp đo. |
| U6a #3 đội luôn trong khung | ✅ dựng: cả 8 điểm + 2 ca 3200 (đội + 3 đồ đệ trong canvas). Mép trái đi vào bằng phím A (place() xếp đồ đệ ra ngoài tranh, lỗi của công cụ dịch chuyển, không phải camera). |
| U6a #4 classic + pilot F8 không đổi | ✅ chỉ đổi file trong scene/map2d/; mapCamera.ts, classic, pilot không đụng; noflag_classic PASS. |
| U6b #1 dải ≥ 12 khung 250 ms ở thác, cos ≥ 0,9 | ✅ dựng: 16 khung, dịch TB (−5, 24) px/250 ms, cos 0,98, 15/15 cặp đi xuống, wrap 0; nhanh 2,55× suối P12 (dịch (−5,3; 8)). Ảnh contact sheet, direction (phơi sáng dài), kymograph, 00..15. |
| U6b #2 ngoài mặt nạ 0 px | ✅ dựng: 0 px ở thác và ở ao (cả màn 1600×900, nước bật so với tắt, t0 so với t500). |
| U6b #3 thùy tây ao chảy | ✅ dựng: hộp x 960–1160, y 490–650 khác 0,026 giữa hai thời điểm, 12 ô; ảnh m2d_u6_pond_on / m2d_u6_pond_off. Soát cả tranh: nước còn đứng yên chỉ là mặt cầu + bóng cầu và viền bờ vài px. |
| U6b #4 FPS P12 và thác | ✅ dựng: RTX 2060 (ANIM_GPU=high, ANGLE D3D11, Chrome): P12 140–144 fps worst 7–14 ms; thác 144 fps worst 7,5 ms (2 lượt mỗi chỗ). |

**Còn FAIL ở lượt đầy đủ (trình duyệt high)**, cùng loại với U5i (một khung chậm 28–83 ms, GC): C7 (khung chậm nhất 69,5 ms ở P11), U5g2_3 / U5g2_4 (có lượt PASS có lượt FAIL), C12 (dựng 1518 ms so với 1500 ms), P4_strip_fade_in (10 < 12 khung giữa vì chụp chậm). Mọi bước camera, nước, vật, đồ đệ, rương, cổng, battle, leave, noflag khác PASS. Chưa chạy lại trên máy yên. Chưa chạy Electron --m2d. Gói cũ (trước lượt này) với mã mới sẽ chảy nhanh gấp đôi: phải dùng gói xuất lại.

**Ảnh** (`art_inbox/agent-loop/map-2d/U6/v1/shots`): m2d_edge_{left,right,top,bottom,top_left,top_right,bottom_left,bottom_right}.png (1600×900), m2d_edge_wide_{left,right}.png (3200×900), m2d_water_u6_fall_* (thác), m2d_u6_pond_{on,off,t0}.png, m2d_u6_fall_{on,off,t0}.png, m2d_water_u6_p12_* (suối).
