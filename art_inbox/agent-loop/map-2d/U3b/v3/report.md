# U3b v3 — báo cáo coder opus (Chỉ đạo ghi từ hand-back)
HEAD bca752db trước và sau chụp. run_high 24/24 PASS (RTX); low, classic, noflag, badpack mã 0.
Sửa: logic/map2d/layers.ts (hidesParty, partyBodies; heo thân 62 px; vật đã mờ giữ mờ khi còn 1 điểm chạm; hằng số 500/160/0,42 giữ nguyên); test +5 (bỏ "cả đội" → đỏ, bỏ giữ mờ → đỏ); scene/map2d/alphaMasks.ts (mới, chép alpha một lần mỗi texture); packView, pilotScene (freeze/advance); devMap2d (hook, state().fading/followerSpots); tools/map2d/trial.ts dùng chung logic, khoảng cách heo 58 → 52 xếp như walker; scripts map2dPilotStrip.ts (mới) + map2dPilot*.
1 ✅ P2 cả 4 thành viên bị vật đục che 0/40 điểm; P3 thân đục; tập vật mờ pilot = trang thử ở t2–t4; alpha mỗi vật đổi chiều 0 lần trong hai dải.
2 ✅ strip_walk/ 29 khung, strip_hidden/ 15 khung, cách 100 ms giờ game, có *_sheet.png + frames.json.
3 ✅ m2d_p9_items_panel.png: Kho đồ hiện đủ, trên cùng; đội đứng yên khi mở; Esc đóng rồi đi 219 px.
4 ✅ C6 diff TB so khung gần nhất 0,0021 (nhiễu 0,0036–0,0048); diffCell 0,094 ≤ 0,128.
B2 #1–#6, C2–C5, C7–C9, C12 ✅. C10 ✅ verify:build chỉ còn 2 URL FXAA (lượt này không chạy lại phép thử bỏ DEV; đã chạy v2). C11 ✅ RTX 144,1 fps / chậm nhất 7,7 ms (trang thử 144,1 / 7,3); AMD 144,2 và 143,6 fps / 14 ms. Electron không đo. C13: checker. typecheck, eslint, guard, vitest map2d 52/52, build xanh.
Ghi chú: cuối dải walk v057 vẫn mờ vì heo đi sau còn đứng sau thân (đúng luật v3); điểm duyệt P3 thì đục. badpack trong Git Bash cần MSYS_NO_PATHCONV=1.

## reviewer
ĐIỂM: 7 / 10 — KHÔNG ĐẠT (cần > 7,5). TC1 1,5 · TC2 1,5 · TC3 1 (có dải khung, nhưng cây và sông đứng yên: f25→f28 vùng cây diff 0,000, sông 0,109 chỉ do hạt) · TC4 1,5 · TC5 1,5. Sàn đạt, thiếu tổng.
Kiểm: B2#1–#6 ✅ | v3 P2/P3 ✅ (đội trưởng + 3 heo đọc được) | v3(i) đi P1→P3 ✅ (29 khung, mờ dần, không chớp) | v3(i) BƯỚC VÀO khu ẩn ❌ | v3(ii) Kho đồ ✅ | C1 ⚠ (theo v3(i)) | C2–C9, C11, C12 ✅ (log; diff AdventureScene 1 dòng, mapCamera chỉ kiểu) | C10 ✅ còn đúng 2 URL FXAA (phép bỏ DEV không chạy lại ở v3) | C13 ✅ theo checker, wc <= 300 | Electron không đo.
Thân cây mờ cuối dải walk: XÁC NHẬN. f28: heo y=482 và 473 < chân thân v057 y=516, thân hiện mờ phía trên heo; ở p3_front (heo y 533/519/506, x xa hơn) v057 không nằm trong danh sách mờ. Đúng luật v3.
Lỗi (ưu tiên). Không lỗi nào chặn chủ dự án xem map.
1. [chặn C1/ĐẠT] strip_hidden bắt đầu khi khu ẩn ĐÃ mở: f00 (đội x=105,y=248, trong đa giác hiddenArea) rương hiện rõ, tán phủ đã mất; khi ở ngoài (strip_walk f00, p1) cùng chỗ là tán kín. Không khung nào thấy tán phủ mờ dần. V3_strip_hidden PASS giả: scripts/maps/map2dPilotStrip.ts:138-154 chỉ kiểm revealed cuối = 1. Sửa: điểm xuất phát ngoài đa giác; kiểm f00 revealed = 0; ghi revealed + alpha cover mỗi khung vào frames.json; >= 3 khung trung gian.
2. [TC5, TC2] strip_hidden f07–f14 (đứng yên): bụi sáng còn đục ở góc dưới phải che chân đội trưởng khoảng 1/3 thân, không mờ (dưới ngưỡng nửa thân, nhưng trái câu "che thì mờ").
3. [TC2] p5_seal_closed: heo thứ ba che hơn nửa đội trưởng (đội tự che nhau, không do vật). p4_hidden: đội xếp dọc chồng nhau, mặt đội trưởng có vệt vật mờ đè.
4. [TC2] p2: đội trưởng đọc được nhưng nhạt do nhiều lớp mờ chồng, ảnh xám gần chìm. Sói tím chìm nền (còn từ v2).
5. [TC4] Heo viền răng cưa sáng, lệch tông cảnh; bóng elip tách dưới chân heo, trông lơ lửng (p5, strip_walk f13–f19).
6. [nhỏ] Nút HUD và chuông che rương khu phong ấn ở p3_front, p2 (còn từ v2).
7. [nhỏ, đang chuyển] strip_walk f15: đội trưởng gần mất sau bụi nhỏ khi đang mờ dở (alpha 0,85/0,71), đọc lại được ở f16–f17 (khoảng 200 ms).
Đường tới >= 8: TC3 giữ 1 (nước, cây ngoài phạm vi U3) thì cần thêm 2 nấc 0,5 trong TC1/TC2/TC4/TC5: lỗi 1+2 (TC1, TC5), kế đó lỗi 3+4 (TC2).
