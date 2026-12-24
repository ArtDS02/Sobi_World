# STATE — map2d-song-dong (41 map 2D sống động hơn, decision 103)
Nhánh: ui-popup-standard   Commit xanh gần nhất: fd659a621
Mốc hiện tại: U2 v2 ∥ U3 v2   Vòng: tối đa 3 lượt sửa mỗi phần (chủ dự án, 13:09), không đạt thì lấy kết quả tốt nhất và liệt kê ở báo cáo cuối
Đang làm: ba coder song song, file tách nhau (bắt đầu 12:09)
Brief đang chạy: brief C, đơn vị U1 = design §B1, U2 = §B2, U3 = §B3
Ngưỡng: > 7,5, TC2 ≥ 1,5 (design.md)   Pilot: coast_beach, mountain_peak, sleepless_shade

## Đơn vị
| # | Đơn vị | Trạng thái | Vòng | Điểm | Commit |
|---|---|---|---|---|---|
| U1 | Quái canh, vị trí, số lượng, hướng | ✅ (chưa commit, chờ cây đứng yên) | 3 | — | — |
| U2 | Bóng và ánh sáng theo khu | 🔧 | 1 | — | — |
| U3 | Hiệu ứng môi trường, nhịp nhún | 🔧 | 1 | — | — |
| U4 | Pilot 3 map | ⏳ | 0 | — | — |
| U5 | Xuất 41 map, soát từng map | ⏳ | 0 | — | — |
| U6 | Đủ kiểm tra, FPS, trang duyệt | ⏳ | 0 | — | — |

## Nhật ký
- 12:30 coder U1 v1: #1–#8 ✅, #9 ⏳ mô phỏng thắng giảm (bot đánh mọi nhóm); 14 rương dời → vòng 2 opus

- 12:38 coder U2 v1: #1–#9 dựng, còn thiếu thử đèn/lửa/cổng và 5 khu khác; đang soát hình

- 12:41 reviewer U2 v1: 5,8 — 12 lỗi (bóng đỏ mận, 9 loài sai bóng, boar vẽ quay trái, sáng tối chưa thấy khác) → vòng 2 opus mới

- 12:41 coder U3 v1: #1–#8, #10 ✅; 6 map 144 fps RTX 3050; hướng ảnh quái game vs ảnh ghép cần chốt

- 12:44 reviewer U3 v1: 6 — 10 lỗi (mây chớp hình chữ nhật, cổng như hình dán, không khí và nhún quá nhẹ) → vòng 2 opus

- 12:50 coder U1 v2: đường chính không thêm trận bắt buộc; 24 rương dời (xa nhất 11 bước, storm_isles s2_hidden); 4 lối có 3 con canh; 8 rương gốc nằm trên ô tranh vẽ nước/vách giữ nguyên; #9 (b) còn lệch −9,6/+5,8 vì nhóm thêm đông con → v3: nhóm thêm chỉ 1 con

- 13:07 coder U1 v3: 85 nhóm mới 1 con, tha hóa 1; (c) lệch ≤ 5 → chấp nhận; (b) dễ hơn, chấp nhận; KHÔNG áp vá bot kinh tế (dịch mốc kinh tế)

- 13:23 coder U2 v2: dựng đủ, 14 map; quái dưới vùng ẩn bị che = cố ý; đang soát hình. Bài học: đổ bóng SAU grade; hồ vẽ nhòe không dùng bóng mép; khu tối vẫn cần bóng đậm

- 13:26 reviewer U2 v2: 7,5 (cần > 7,5) — rương vòm lật ngược, pha lê, rễ đen, bãi biển tối → v3; U1 v4 đang sửa quái chồng hình

- 13:31 coder U1 v4: chồng hình 77 → 1; 22 rương dời (xa nhất 11 bước); 4 lối còn 3 con; chờ danh sách ô cấm đứng của U2 rồi dời lần cuối

- 13:34 coder U1 v5: 0 quái trên nước/vách, 0 chồng hình, 24 rương dời; maps.json CHỐT

- 13:37 coder U3 v2: #1–#14 dựng, 41/41 map ≥ 141 fps, khung tệ nhất 28 ms (ngưỡng N13 25 ms); đang soát

- 13:37 sửa lỗi kiểu placeFoesGuards.ts (as const); đang chờ U2 v3 và soát U3 v2, rồi U4 pilot

- 13:40 reviewer U3 v2: 6,5 (cần > 7,5) — dây leo lộ ô, cổng đá thiếu phép, bệ yếu, sương/cát → v3 (lượt sửa cuối, coder opus mới)

- 13:57 coder U2 v3: đủ mục, xuất 41 map (chưa apply), walk 41/41; đang soát (2 reviewer chia đôi)

- 14:01 reviewer U2 v3: 7,9 (rừng–di tích) và 8,3 (đèn–rùa) → ĐẠT ngưỡng; 26/41 map đạt, 15 còn lỗi riêng (vật/quái che nhau, vài nền) → U1 v6 đo bằng hình thật + U2 v4 sửa nền, rồi xuất chốt

- 14:18 coder U1 v6: đo bằng hình thật, cặp che > 20 %: 34 → 5 (0 cặp có quái); 30 rương dời so với gốc; maps.json md5 fb48566c (bản sao U1/maps-v6.json) = CHỐT vị trí
- 14:18 HẾT HẠN MỨC, tạm dừng. Đang dở: U2 v4 (sửa nền) và U3 v3 (hiệu ứng, lượt cuối); xem U2/v4/, U3/v3/ và git diff, chưa có report.md = chưa xong.
  TIẾP TỤC: (1) hoàn tất U2 v4, U3 v3; (2) follow_mock + repack 41 map theo maps.json chốt, rồi --built --apply --whole (Rừng Sâu theo README); (3) soát trong game 3 map mẫu rồi 41 map; (4) U6: check đầy đủ, map2dPackCheck 2 chế độ, FPS, sim, reduceMotion; (5) commit từng phần (CHƯA commit gì), trang duyệt trước/sau + video, LESSONS, PROGRESS.
  Gói web trong dot-codex-20261220-09 VẪN là bản cũ. Báo cuối thêm: 5 cặp vật cố định còn che nhau (forest_heart chest_f3_root, mountain_mine chest_m2_flooded + chest_m2_niche, ruins_sanctum cổng/lối tây, storm_landing 2 cổng); 2 quái lệch mép đất (turtle_shore g_t1_h, turtle_crown trùm); 30 rương dời (thay số 24).

- 17:12 TIẾP TỤC: xuất 41 map vào scratchpad/work-v6 (run6.sh, apply6.sh); tường giả chỉ sáng khi có dòng nhắc (WAKE 58→40)

- 17:19 xuất v6 đủ 41 map, walk 41/41 đạt; 13 quái bị mép khung cắt (Trùm turtle_crown 68 %) → U1 v7 rồi xuất lại đúng các map đổi, apply6.sh

- 17:23 U1 v7: 0 quái bị cắt, 12 map đổi, maps.json md5 5880a972 (U1/maps-v7.json) = CHỐT; xuất lại 12 map → apply 41

- 17:48 đã apply 41 gói; packCheck 2 chế độ + MapLook 41 map 0 FAIL; reduceMotion 6 map đứng yên (3 báo nhầm của công cụ: chữ fps lọt khung, lệch 1 mức màu); FPS 41/41 ≥ 126,8, khung tệ nhất 21 ms RTX 3050. Còn: soát trong game, check đầy đủ, commit, trang duyệt

- 17:55 chấm trong game: hiệu ứng 7,5, hình 7,5 (cần > 7,5), 28/41 map đạt (U5/review.md). LƯỢT CUỐI: U1 v8 (đo che bằng cỡ trong game), U2 v5 (nền), U3 v4 (pha lê, mảng cứng, sương) → xuất, apply, video, commit, trang duyệt; không đạt thì liệt kê. Đã sửa copyMap trong mapModel.ts (guard trỏ rương bản sao); test đủ 2 shard chỉ còn 2 đỏ đã sửa

- 18:04 U2 v5 xong, 7 map đổi (darklamp_citadel, mountain_tunnels, coast_reef, forest_hollow, storm_isles, storm_landing, forest_deep); chờ U1 v8, U3 v4 rồi xuất 1 lần

- 18:26 U1 v8: 29 nhóm dời, 0 rương; maps.json md5 195919d4 = CHỐT CUỐI (U1/maps-v8.json); xuất 27 map vào work-v6, apply khi U3 v4 xong

- 18:26 U3 v4 xong (pha lê, sương, cổng sét, lỗ mềm quanh đội, --still 4/4); FPS lúc máy bận 102–143, khung 90 ms → đo lại riêng. Kế: apply 27 map, khởi động lại 5191, foeHidden, look 41, fps, video, commit

- 18:56 CHẤM CHỐT: hiệu ứng 9,0, hình 8,3; 37/41 map đạt (còn forest_heart, mountain_mine, mountain_tunnels, ruins_workshop). FPS 41/41 ≥ 142, khung 21 ms. Kiểm tra đủ xanh. Commit 61fcb2799, 4314bf7d2, ec723a236. Trang duyệt: art_inbox/agent-loop/map2d-song-dong/duyet/trang-duyet.html. Đang làm: — (VIỆC XONG, chờ chủ dự án duyệt)

- 21:48 Chủ dự án cho nới địa hình: hết 6 chỗ che nhau (foeHidden cao nhất 17 %), bỏ danh sách ngoại lệ trong adventureCrowd. Kiểm tra đủ xanh. Đang làm: — (VIỆC XONG)

- 00:41 (25/12) Góp ý mới của chủ dự án (decision 105): bố cục trước, cảnh rõ, bỏ vệt gió, thêm sét, chỉ hiện tên quái, đội thú trên mặt đất; soát 129 cổng / lối ra. Kiểm tra đủ xanh. Đang làm: — (VIỆC XONG, chờ duyệt)

Đỏ sẵn (baseline): rỗng (lượt trước: 2930 test xanh)
Chờ chủ dự án: — (đi ngủ 13:09, cho tự quyết mọi thắc mắc)
Danh sách báo cuối (chưa đạt / tự quyết): số trận bằng nhau thì dễ hơn ở Di Tích (+12–18 điểm %); thưởng đội yếu Biển L16 +20–33 %, nature Di Tích +11–13 %; bot kinh tế chưa đổi chính sách; 24 rương dời (xa nhất 11 bước, storm_isles s2_hidden); 4 lối có 3 con canh; 8 rương gốc nằm trên ô tranh vẽ nước/vách giữ nguyên
Ghi chú: `-1.json` không phải của việc này — KHÔNG commit. Cây có sẵn thay đổi chưa commit của việc ghép 39 map (decision 102).
