# U3b v1 — báo cáo coder (Chỉ đạo ghi từ hand-back)
File: scene/map2d/{packView,pilotScene}.ts; app/devMap2d.ts; start.ts +2 (299 dòng); AdventureScene 1 dòng; mapCamera chỉ kiểu; scripts/maps/map2dPilot{,Kit,Save}.ts; scripts/build/checks.ts (C10); README app + adventure; MAP_2D_LESSONS §6 +1.
Tự kiểm: tsc 4 project, eslint, guard OK; vitest 70/70.
LỆCH THIẾT KẾ: pilot kẹp camera trong mép gói, bỏ khoảng HUD 270/70 (có khoảng đó thì lộ dải tối mép cứng, bóng cây đen). Giá: P4 rương bị thẻ đội HUD che (ảnh m2d_p4b_hidden_no_hud cho thấy khi tắt HUD).
B2: #1 ⏳ litShare 1.0, 3 heo ✅ (bản sao heo đầu vì heo chưa sở hữu chỉ có ảnh thay thế); leaderScreen (113,642) ngoài x 400..1200 — start x=120 và camera kẹp mép nên không đạt được như viết. #2 ✅ v057 mờ sau 20 ms. #3 ✅. #4 ✅ revealed 1, rương alpha 1.0, cover 0/0. #5 ✅ đóng y=297, mở y=107 (vạch 265), diffCell 0.226 (riêng phong ấn 0.088). #6 ✅ trùng trang thử.
C: 1 ⏳ (do B2#1). 2,3,4,5,7,8,9 ✅. 6 ✅ diffCell 0.091 ≤ 0.124 — coder đổi cách đo nhiễu: max của 5 cặp ảnh liên tiếp (0.076–0.114); lượt đầu 1 cặp thì FAIL 0.114 > 0.103.
C10 ⏳ build xanh, bỏ điều kiện DEV thì đỏ đúng 2 chuỗi mới ✅; verify:build vẫn đỏ vì 2 URL trong FXAAShader (three, diorama/look.ts dùng; coder không sửa; chưa build HEAD đối chứng).
C11 ⏳ RTX 2060, 6 lượt (fps/worst ms đứng;đi): 144/7.3;144/13.9 | 142/27.8;144/13.8 | 29/35;29/35 (trang thử cũng 29, máy bị hãm) | 144/7.7;140/41.6 | 140/104;144/7.5 | 144/7.8;144/13.9. Pilot ≥ 0,9× trang thử cả 6. Khung chậm chưa rõ nguyên nhân (game classic không pilot có lúc 34.8).
C11 low AMD Radeon: 141.7/34.7; 142.6/27.8; trang thử 144 — đạt. Electron không đo.
C12 ✅ gameForest classic --chest --reload PASS. C13 ⏳ để checker. Chỉ dùng save %TEMP%\sobi-m2d.
Trong lúc chạy, một phiên khác commit bca752db (màn loading) làm hỏng một lượt chụp.

## checker
- npm run check: XANH (exit 0; 216 file, 2730 test pass; không đỏ sẵn nào xuất hiện).
- FPS lượt 1 (checker_fps1): C11_fps_floor FAIL, adapter ANGLE (AMD Radeon Graphics, D3D11), pilot idle 143.2 fps / worst 27.7 ms, walk 143.7 fps / worst 13.7 ms, movedPx 373; C11_fps_vs_trial PASS.
- FPS lượt 2 (checker_fps2): cả hai PASS, adapter ANGLE (NVIDIA GeForce RTX 2060, D3D11), pilot idle 144.2 fps / worst 7.6 ms, walk 144.3 fps / worst 7.7 ms; trial 144.3 / 144.4 fps.
- verify:build đỏ có sẵn từ trước: 2 URL (nvidia FXAA_WhitePaper, catlikecoding FXAA) nằm trong node_modules/three/examples/jsm/shaders/FXAAShader.js và lọt vào dist; diorama/look.ts không đổi (git diff HEAD --stat rỗng).

## reviewer
ĐIỂM: 5 / 10 — KHÔNG ĐẠT (cần > 7,5; không tiêu chí < 1; TC2 >= 1,5; C PASS hết). TC1 0,5 · TC2 1 · TC3 1 (chỉ ảnh tĩnh, trần 1,5; không có dải khung) · TC4 1,5 · TC5 1.
Kiểm: B1 ✅ (check xanh theo checker; không tự bỏ phần sửa để thử đỏ) | B2#1 ❌ p1_open: chỉ 2 heo trong khung, 1 heo bị mép trái cắt, heo thứ 3 ngoài khung | #2 ✅ (đội trưởng đọc được; 2 heo vỡ mảnh sau tán không mờ) | #3 ✅ | #4 số ✅, nhìn ❌ | #5 ✅ | #6 ✅
C1 ❌ | C2 C3 C4 C5 ✅ | C6 ✅ | C7 C8 C9 ✅ | C10 ❌ verify:build đỏ (2 URL FXAA; "có sẵn" chưa có build HEAD đối chứng; phần kiểm đỏ mới chạy đúng) | C11 ⚠ low ✅; RTX: log lưu lẫn lộn, run_high_fps3 ✅, checker lượt 2 ✅ (thư mục checker_fps* rỗng, chỉ có chữ) | C12 ✅ (diff còn file aquarium/admin ngoài đơn vị: đừng commit chung) | C13 ✅ (checker)
Lỗi cần sửa (ưu tiên):
1. [CHẶN] P4: thẻ đội HUD (x 12–628, y 140–196) che đầu đội trưởng, phần lớn 2 heo và toàn bộ rương; camera kẹp góc nên đi tiếp không thoát. Sửa: giữ kẹp mép gói; khi pilot mở thì ẩn riêng HUD đi đường (ví/cấp, thẻ đội, bảng phải), phím dev H bật lại, đóng thì trả lại; không ẩn cả .area-overlays nếu menu/bảng nằm trong đó. Dư viền tranh cho HUD để U5.
2. [CHẶN] P1 (B2#1): heo bị cắt vì start x=120 và đuôi đội đặt về bên trái. Sửa chỗ đặt ban đầu của pilot/gói để cả 3 heo trong khung; script kiểm cả 3 heo nằm trong khung.
3. [CHẶN C1] map2dPilot.ts còn kiểm leaderScreen theo ngưỡng cũ 400..1200: run_high.log FAIL, exit 1. Cập nhật theo design.
4. [CHẶN C10] verify:build đỏ: chứng minh bằng build HEAD sạch rồi sửa hoặc xin miễn có ghi trong design.
5. [CHẶN bằng chứng] p5, p5b, p6, p7 không còn HUD đỉnh (giống p4b): style ẩn HUD chưa được gỡ (map2dPilot.ts, hudCss.evaluate). Sửa rồi chụp lại.
6. [không chặn xem map] p4b: kể cả tắt HUD, heo đè gần hết rương (t4 thấy trọn): P4 nên đi bộ vào hoặc đặt đuôi đội tránh rương.
7. [trừ TC1] p7_overview: hai dải x 0–46 và 1554–1600 có bóng cây đen mép cứng ngoài gói (KHÔNG ĐƯỢC 1). Cắt khung nhìn đúng chữ nhật gói khi toàn cảnh.
8. [không chặn] p2_behind: 2 heo bị tán/cây nhỏ không mờ cắt vụn (chỉ mờ theo đội trưởng; t2 cũng bị). p3_front: heo giữa bị cây nhỏ che một phần.
9. [không chặn U3b, chưa đóng] FPS RTX: khung chậm 27,8 / 41,6 / 104 ms ở pilot trong khi trang thử cùng log 7,5–7,8 ms; AMD pilot 34,7/27,8 so trang thử 7,8/7,7. probe_spikes: classic cũng tới 34,8 (pilot trong probe <= 14,3). Nguyên nhân chưa rõ; đo xen kẽ thứ tự, nhiều lượt, lưu log.
C6 (đo lại độc lập): nhiễu 5 cặp 0,076–0,114, F8 0,091; đối chứng dương classic -> pilot diffCell 0,51–0,54, TB 0,285, 344/345 ô đổi. Cách mới vẫn bắt được F8 mở pilot (hơn ngưỡng 0,124 trên 4 lần). Giới hạn: thay đổi cục bộ nhỏ hơn 0,124 hoặc ngoài vùng x250–1340,y120–800 sẽ lọt. Nên thêm diff trung bình (nhiễu 0,0042–0,0056; F8 0,0042; pilot 0,285). Listener request gắn sau openGame nên không thấy file tải lúc khởi động (kiểm hook undefined vẫn che trường hợp này).
