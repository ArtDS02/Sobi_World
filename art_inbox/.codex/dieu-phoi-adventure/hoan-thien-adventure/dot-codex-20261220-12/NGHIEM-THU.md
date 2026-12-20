# Adventure · N13–N14 trên RTX 3050

Từ `46203faf`, nhánh `ui-popup-standard`. Xem [kết quả trước](../dot-codex-20261220-11/NGHIEM-THU.md) và [28 map có cờ ban đầu](baseline.json). Chạy `npm run admin`, mở [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps), chọn **Chơi thử**.

## Kết quả

- 25/41 map đạt cả hai ngưỡng trong cả 10 phiên trên RTX 3050. Edge đạt 34/41 và Electron đạt 30/41.
- Trong 28 map ban đầu, 15 map hết cờ. Còn 13 map gồm Chân Núi, Cổng Tàn Tích, Điện Phong Ấn, Thung Nấm, Thác Rêu, Đường Hầm Cổ, Hầm Mộ Rune, Bãi Vỏ Sò, Rạn San Hô, Vịnh Đắm Tàu, Xưởng Tượng, Bãi Khung Dệt, Làng Mộng.
- Có 3 map ngoài danh sách cũ ghi nhận mẫu chậm trong lần đo này. Danh sách gồm Lõi Rừng, Đỉnh Dung Nham, Quảng Trường Đài Cạn.
- 25/13.470 mẫu không đạt, gồm 9 trên Edge và 16 trên Electron. Có 1 mẫu dưới 60 FPS ở ít nhất một tư thế. Đỉnh dựng khi đo 487 ms. Phép kiểm rời map 6 lần thuộc N15 đợt trước.
- Kết luận chỉ áp dụng cho cấu hình chủ dự án yêu cầu lần này. Chưa xác nhận RTX 2060 hoặc GPU tích hợp theo chuẩn gốc. Các mẫu dài hơn ở phần trace không thay thế bất kỳ kết quả nào của năm lượt. [Số liệu tổng hợp](summary.json).

## Thay đổi trong chế độ duyệt

- Gộp các ô cùng màu trên bản đồ nhỏ theo từng dải ngang rồi nối dọc khi cùng vị trí, màu và độ dài. Giữ nguyên viền lưới, vùng chưa khám phá, biểu tượng và vị trí đội. Có kiểm thử giải ngược về từng ô.
- Tái sử dụng dữ liệu cảnh theo phiên bản trạng thái thế giới. Cập nhật thời gian và tạm dừng ở mỗi khung. Tính lại khi đổi trạng thái, khu, mưa hoặc ánh sáng.
- Chỉ phiên `adventureReview` sử dụng bộ hẹn giờ Phaser, mục tiêu 165 FPS. Bản thường giữ cấu hình mặc định. Bài thử trước đó với cửa sổ không giới hạn tạo hàng nghìn lượt gọi mỗi giây. [Đo Edge](points-browser-high-1.json) và [đo Electron](points-electron-high-1.json) khi mới gộp ô và dùng lại dữ liệu còn 26 và 7 mẫu trên 25 ms. [Thử giới hạn 240 FPS](cap240.json) còn 14 mẫu trên 25 ms sau 9 map nên đã dừng phương án này.
- Bản đo cũ dùng nhịp requestAnimationFrame. Bản này dùng sự kiện postrender của Phaser và thời gian thực tế performance.now. Thay đổi cách đo cùng lúc với cách chạy game nên không quy toàn bộ chênh lệch cho một sửa đổi.

## Phép đo

Windows, nguồn điện Online, RTX 3050 với ANGLE Direct3D 11, `ANIM_GPU=high`, khung 1600 × 900. Mỗi môi trường chạy 5 tiến trình riêng, lần lượt đi qua 41 map trong thế giới thử ở bộ nhớ. Kiểm thời gian CPU trước khi chạy. Nếu vượt 3 giây thì dừng lượt. Cửa sổ Edge headless, Electron ẩn dùng thư mục tạm. Tắt giới hạn khung và VSync của trình duyệt như đợt trước. Chỉ đếm khung game vẽ xong, không ước lượng tốc độ màn hình vật lý.

Mỗi lượt có 1.347 điểm. Đặt đội tại ô hợp lệ gần điểm nhất, tránh đi vào cổng. Sau khi nạp mặt nạ và ổn định 2 khung, đo 12 khoảng khung đứng rồi 12 khoảng khi bắt đầu đi, gồm khung nhận lệnh. Mọi mẫu phải có độ dời. Ngưỡng từng tư thế ≥ 60 FPS và khung chậm nhất ≤ 25 ms. Nếu một tư thế vi phạm thì giữ cờ ở map đó. Trong JSON mỗi mẫu lần lượt ghi FPS đứng, ms đỉnh đứng, FPS đi, ms đỉnh đi và độ dời px. Không dùng trung bình giữa phiên để xóa cờ.

| Phiên | CPU (s) | FPS nhỏ nhất | Đỉnh (ms) | Mẫu > 25 ms | Mẫu < 60 FPS | Map đạt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Edge 1](frames-browser-high-1.json) | 0.787 | 73 | 92.9 | 3 | 0 | 39 |
| [Edge 2](frames-browser-high-2.json) | 0.803 | 76 | 75.7 | 3 | 0 | 38 |
| [Edge 3](frames-browser-high-3.json) | 0.819 | 78 | 71.9 | 1 | 0 | 40 |
| [Edge 4](frames-browser-high-4.json) | 0.822 | 78 | 80 | 1 | 0 | 40 |
| [Edge 5](frames-browser-high-5.json) | 0.876 | 60 | 119.3 | 1 | 0 | 40 |
| [Electron 1](frames-electron-high-1.json) | 0.803 | 36 | 261.8 | 6 | 1 | 35 |
| [Electron 2](frames-electron-high-2.json) | 0.811 | 102 | 45.3 | 1 | 0 | 40 |
| [Electron 3](frames-electron-high-3.json) | 0.817 | 94 | 51.6 | 5 | 0 | 36 |
| [Electron 4](frames-electron-high-4.json) | 0.799 | 100 | 46.5 | 2 | 0 | 39 |
| [Electron 5](frames-electron-high-5.json) | 0.806 | 98 | 47.1 | 2 | 0 | 39 |

## 41 map

Mỗi ô theo môi trường ghi FPS thấp nhất / thời gian khung chậm nhất (ms) trên mọi lượt. Nhãn so với đợt trước.

| Map | Điểm | N13 Edge | N14 Electron | Cờ trên RTX 3050 |
| --- | ---: | ---: | ---: | --- |
| [Bìa Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_edge) | 32 | 144 / 13.1 | 142 / 9.1 | Giữ đạt |
| [Rừng Sâu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_deep) | 34 | 146 / 10.9 | 142 / 10.8 | Hết cờ |
| [Lõi Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_heart) | 32 | 147 / 9.7 | 108 / 39 | Mới ghi nhận |
| [Chân Núi](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_foot) | 36 | 145 / 10.5 | 101 / 45.7 | Vẫn có |
| [Mỏ Quặng Bỏ Hoang](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_mine) | 35 | 148 / 10.2 | 139 / 15.6 | Hết cờ |
| [Đỉnh Dung Nham](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_peak) | 31 | 148 / 9.1 | 100 / 46.5 | Mới ghi nhận |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | 35 | 78 / 80 | 94 / 51.6 | Vẫn có |
| [Hành Lang Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_hall) | 37 | 145 / 12 | 145 / 9.7 | Giữ đạt |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | 28 | 145 / 9.8 | 110 / 36.7 | Vẫn có |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | 37 | 145 / 11.4 | 116 / 31.4 | Vẫn có |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | 35 | 87 / 60.1 | 144 / 8.3 | Vẫn có |
| [Đầm Sương](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_marsh) | 35 | 145 / 10 | 145 / 9 | Hết cờ |
| [Đèo Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_pass) | 37 | 147 / 10.4 | 145 / 8.3 | Hết cờ |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | 36 | 147 / 9.6 | 98 / 48.3 | Vẫn có |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | 36 | 60 / 119.3 | 145 / 9.1 | Vẫn có |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | 33 | 143 / 15.2 | 106 / 42.2 | Vẫn có |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | 33 | 132 / 16.8 | 102 / 45.3 | Vẫn có |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | 29 | 73 / 92.9 | 102 / 44.1 | Vẫn có |
| [Phố Đồng Hồ Tắt](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_clock) | 39 | 147 / 9.7 | 145 / 13.4 | Giữ đạt |
| [Quảng Trường Đài Cạn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_fountain) | 34 | 78 / 71.9 | 144 / 8.9 | Mới ghi nhận |
| [Cổng Thành Lớn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_citadel) | 25 | 147 / 9.2 | 147 / 8.9 | Giữ đạt |
| [Thư Viện Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_library) | 35 | 142 / 15.3 | 143 / 12.1 | Hết cờ |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | 28 | 148 / 10.1 | 145 / 8.8 | Giữ đạt |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | 29 | 144 / 8.5 | 145 / 11.4 | Hết cờ |
| [Hang Xoáy Nước](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_whirl) | 30 | 148 / 11.5 | 145 / 11.2 | Hết cờ |
| [Xưởng Tượng](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_workshop) | 30 | 76 / 75.7 | 123 / 21.8 | Vẫn có |
| [Cửa Thung Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_gate) | 36 | 146 / 9.2 | 145 / 9.2 | Hết cờ |
| [Bãi Khung Dệt](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_loom) | 36 | 109 / 39.8 | 142 / 11.8 | Vẫn có |
| [Đồi Đồng Hồ Cát](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_hill) | 24 | 135 / 15.6 | 143 / 14.6 | Giữ đạt |
| [Làng Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_village) | 39 | 145 / 11.3 | 36 / 261.8 | Vẫn có |
| [Rừng Bóng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_shade) | 31 | 144 / 8.8 | 143 / 13.2 | Hết cờ |
| [Bến Gió Lên](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_landing) | 36 | 148 / 9.3 | 136 / 17 | Giữ đạt |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | 36 | 138 / 15.4 | 142 / 13.3 | Hết cờ |
| [Đài Chim Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_eyrie) | 24 | 130 / 16.2 | 145 / 8.1 | Hết cờ |
| [Tổ Mây](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_nest) | 37 | 147 / 10 | 137 / 17.7 | Hết cờ |
| [Cột Thu Lôi](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_rods) | 28 | 143 / 11.8 | 142 / 12.2 | Giữ đạt |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | 36 | 148 / 9.5 | 141 / 8.1 | Hết cờ |
| [Sống Lưng Rùa](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_ridge) | 34 | 122 / 17.9 | 128 / 15.3 | Hết cờ |
| [Ngọn Cây Mai](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_crown) | 26 | 147 / 9.3 | 144 / 11.6 | Hết cờ |
| [Hốc Hóa Thạch](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_fossil) | 34 | 148 / 8.4 | 141 / 13 | Giữ đạt |
| [Vực Sạt Lở](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_slide) | 29 | 127 / 19.4 | 146 / 9.9 | Giữ đạt |

## Các mẫu chưa đạt

Ô tính từ 0 ở góc trái trên. Cột thao tác chỉ tư thế có khung chậm nhất.

| Map | Phiên | Điểm | Ô x, y | Thao tác | Đỉnh (ms) | FPS thấp nhất |
| --- | --- | --- | --- | --- | ---: | ---: |
| [Làng Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_village) | Electron 1 | puzzle_v4_b · mở | 53, 30 | đi | 261.8 | 36 |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | Edge 5 | exit_n6_north · đóng | 31, 1 | đứng | 119.3 | 60 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | Edge 1 | Sau vật lớn | 56, 15 | đi | 92.9 | 73 |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | Edge 4 | Tượng cổ | 35, 9 | đi | 80 | 78 |
| [Xưởng Tượng](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_workshop) | Edge 2 | Chỗ rậm 7 | 66, 7 | đứng | 75.7 | 76 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | Edge 2 | Trước vật lớn | 56, 16 | đi | 75.1 | 82 |
| [Quảng Trường Đài Cạn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_fountain) | Edge 3 | Chỗ rậm 6 | 32, 15 | đứng | 71.9 | 78 |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | Edge 1 | Gốc cây cổ | 27, 34 | đứng | 60.1 | 87 |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | Electron 3 | Toàn cảnh | 32, 17 | đứng | 51.6 | 94 |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | Electron 3 | puzzle_n5_gear · đóng | 50, 20 | đứng | 48.3 | 98 |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | Electron 5 | Cửa đá phong ấn | 53, 24 | đứng | 47.1 | 98 |
| [Đỉnh Dung Nham](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_peak) | Electron 4 | chest_m3_boss · đóng | 42, 13 | đứng | 46.5 | 100 |
| [Chân Núi](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_foot) | Electron 3 | cover_m1_a | 29, 33 | đứng | 45.7 | 101 |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | Electron 2 | exit_n8_south · đóng | 37, 38 | đứng | 45.3 | 102 |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | Electron 1 | chest_n5_cavern · đóng | 55, 14 | đứng | 44.4 | 105 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | Electron 3 | Chỗ rậm 3 | 47, 26 | đứng | 44.1 | 102 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | Electron 1 | Chỗ rậm 4 | 41, 26 | đứng | 42.4 | 102 |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | Electron 3 | exit_n7_dock · mở | 70, 31 | đi | 42.2 | 106 |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | Electron 5 | cover_c1_a | 9, 28 | đi | 40.2 | 106 |
| [Bãi Khung Dệt](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_loom) | Edge 2 | Chỗ rậm 2 | 36, 13 | đi | 39.8 | 109 |
| [Lõi Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_heart) | Electron 4 | Chỗ rậm 6 | 34, 24 | đi | 39 | 108 |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | Electron 1 | Chỗ rậm 3 | 22, 8 | đứng | 36.7 | 110 |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | Electron 1 | Chỗ rậm 8 | 14, 8 | đi | 36.1 | 107 |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | Electron 1 | chest_n1_glade · đóng | 40, 5 | đi | 31.4 | 116 |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | Edge 1 | chest_n2_cave · mở | 62, 8 | đi | 26 | 127 |

## Trace đo riêng

Đã chạy lại 25 tổ hợp điểm và môi trường. Đứng 3 giây, đi qua lại 2 giây. Trace qua CDP với `M2D_TRACE=1`, đánh dấu khung Phaser vẽ xong và ghi sự kiện trùng thời gian với các khoảng trên 25 ms. Bật trace làm tăng tải. Xem [Edge](trace-browser.json) và [Electron](trace-electron.json). Không mặc định mọi khoảng trễ là lỗi bộ vẽ hay thu gom rác.

Đo lại còn 1 tổ hợp chưa đạt. Chân Núi (Electron, cover_m1_a).

| Map | Môi trường | Điểm | Lượt cũ | FPS đứng | Đỉnh đứng (ms) | FPS đi | Đỉnh đi (ms) |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Vịnh Đắm Tàu | Edge | Sau vật lớn | 1 | 156 | 8.3 | 158 | 10.1 |
| Vịnh Đắm Tàu | Edge | Trước vật lớn | 2 | 157 | 8.3 | 157 | 10.1 |
| Quảng Trường Đài Cạn | Edge | Chỗ rậm 6 | 3 | 158 | 7.7 | 158 | 9.6 |
| Thác Rêu | Edge | chest_n2_cave · mở | 1 | 157 | 9.2 | 158 | 10.1 |
| Thác Rêu | Edge | Gốc cây cổ | 1 | 158 | 8.2 | 158 | 10 |
| Hầm Mộ Rune | Edge | exit_n6_north · đóng | 5 | 158 | 7.7 | 159 | 9.5 |
| Cổng Tàn Tích | Edge | Tượng cổ | 4 | 158 | 7.9 | 158 | 9.5 |
| Xưởng Tượng | Edge | Chỗ rậm 7 | 2 | 157 | 8.4 | 158 | 8.8 |
| Bãi Khung Dệt | Edge | Chỗ rậm 2 | 2 | 157 | 7.6 | 156 | 8.8 |
| Bãi Vỏ Sò | Electron | exit_n7_dock · mở | 3 | 155 | 7.7 | 156 | 9.7 |
| Bãi Vỏ Sò | Electron | cover_c1_a | 5 | 153 | 8 | 155 | 11.7 |
| Vịnh Đắm Tàu | Electron | Chỗ rậm 4 | 1 | 150 | 8 | 151 | 10.8 |
| Vịnh Đắm Tàu | Electron | Chỗ rậm 3 | 3 | 151 | 8 | 151 | 9.1 |
| Rạn San Hô | Electron | exit_n8_south · đóng | 2 | 158 | 7.9 | 159 | 9.3 |
| Lõi Rừng | Electron | Chỗ rậm 6 | 4 | 155 | 7.8 | 156 | 9.3 |
| Thung Nấm | Electron | chest_n1_glade · đóng | 1 | 155 | 7.8 | 154 | 9.1 |
| Chân Núi | Electron | cover_m1_a | 3 | 149 | 94.1 | 155 | 11 |
| Đỉnh Dung Nham | Electron | chest_m3_boss · đóng | 4 | 156 | 7.7 | 157 | 9 |
| Đường Hầm Cổ | Electron | chest_n5_cavern · đóng | 1 | 155 | 7.7 | 155 | 9.2 |
| Đường Hầm Cổ | Electron | puzzle_n5_gear · đóng | 3 | 154 | 7.8 | 156 | 10.5 |
| Đường Hầm Cổ | Electron | Cửa đá phong ấn | 5 | 154 | 7.8 | 155 | 8.7 |
| Cổng Tàn Tích | Electron | Chỗ rậm 8 | 1 | 153 | 7.8 | 155 | 9.2 |
| Cổng Tàn Tích | Electron | Toàn cảnh | 3 | 153 | 7.9 | 156 | 9 |
| Điện Phong Ấn | Electron | Chỗ rậm 3 | 1 | 154 | 7.9 | 156 | 9.6 |
| Làng Mộng | Electron | puzzle_v4_b · mở | 1 | 156 | 7.8 | 157 | 9.3 |

### Chân Núi khi mở riêng

Khi đo lại điểm `cover_m1_a` bằng Electron, khung đứng 94,1 ms trùng với 87,3 ms V8 thu gom bộ nhớ trên luồng chính (`MajorGC`, khung 123 trong [trace](trace-electron.json)). Sự kiện lồng nhau không được cộng dồn. Đây là bằng chứng cho riêng khoảng trễ đó. Chưa có căn cứ gán 24 mẫu khác cùng nguyên nhân.

[Hồ sơ cấp phát](memory.json) là phép lấy mẫu riêng qua CDP trong 7 giây đứng ở mỗi map, tính cả bộ nhớ đã được thu hồi. Ở Chân Núi và Vịnh Đắm Tàu, hàm gửi sprite cho WebGL của Phaser (`batchSprite`) đứng đầu về số byte ước tính, tiếp theo là sắp xếp theo độ sâu. Các trị số này không phải dung lượng rò rỉ. Không ép thu gom bộ nhớ hay tắt hiệu ứng khi đo.

Kiểm chứng bổ sung bằng cách mở thẳng Chân Núi trong năm tiến trình Electron mới, đo đủ 36 điểm mỗi lần. Các lượt này không đi qua bản đồ khác. Lượt 1, 3 và 5 có khung trên 25 ms lần lượt ở lối đông, toàn cảnh và điểm xuất phát. Điểm cover_m1_a không lặp lại lỗi trong năm lượt mở riêng. Vẫn giữ cờ Chân Núi.

| Phiên | CPU (s) | FPS nhỏ nhất | Đỉnh (ms) | Mẫu > 25 ms |
| --- | ---: | ---: | ---: | ---: |
| [Electron 1](cold-electron-high-1.json) | 0.804 | 88 | 67 | 1 |
| [Electron 2](cold-electron-high-2.json) | 0.859 | 127 | 23.4 | 0 |
| [Electron 3](cold-electron-high-3.json) | 0.832 | 120 | 28.4 | 1 |
| [Electron 4](cold-electron-high-4.json) | 0.92 | 150 | 11 | 0 |
| [Electron 5](cold-electron-high-5.json) | 0.834 | 122 | 27.1 | 1 |

## Kiểm tra kỹ thuật

- Mốc mã `8b077135`. `npm run check` đạt, gồm kiểm kiến trúc, tài nguyên và 2.916 kiểm thử trong 239 tệp. Dùng bản sao danh sách tệp Git và thay đổi đã kiểm trước commit để tách hook Modernize ngoài Git của thư mục làm việc. Giữ nguyên quy tắc lint và hook.
- `npm run assets:release` đạt. Hai bài E2E Adventure trên bản đóng gói đạt với dữ liệu giả lập ở thư mục tạm. Giữ nguyên dữ liệu và phiếu duyệt của chủ dự án.

## Số liệu từng phiên

| Map | Môi trường | FPS nhỏ nhất | Đỉnh (ms) | Mẫu chưa đạt |
| --- | --- | --- | --- | ---: |
| Bìa Rừng | Edge | 146 / 149 / 147 / 144 / 144 | 12.8 / 8.7 / 12.5 / 10.3 / 13.1 | 0 |
| Bìa Rừng | Electron | 153 / 146 / 147 / 142 / 145 | 7.6 / 8.3 / 8 / 8.6 / 9.1 | 0 |
| Rừng Sâu | Edge | 152 / 147 / 149 / 147 / 146 | 9.1 / 9.1 / 10.9 / 8.7 / 9.3 | 0 |
| Rừng Sâu | Electron | 150 / 147 / 142 / 144 / 147 | 9.1 / 9.7 / 9 / 10.8 / 9 | 0 |
| Lõi Rừng | Edge | 155 / 149 / 147 / 149 / 147 | 8.5 / 8.4 / 8.8 / 8.5 / 9.7 | 0 |
| Lõi Rừng | Electron | 150 / 149 / 147 / 108 / 147 | 8.4 / 8.1 / 8.7 / 39 / 8.9 | 1 |
| Chân Núi | Edge | 152 / 147 / 148 / 145 / 147 | 9 / 9.1 / 9.1 / 8.9 / 10.5 | 0 |
| Chân Núi | Electron | 145 / 147 / 101 / 131 / 144 | 9.4 / 9.1 / 45.7 / 21.1 / 9.1 | 1 |
| Mỏ Quặng Bỏ Hoang | Edge | 152 / 151 / 148 / 149 / 150 | 7.7 / 10.2 / 8.3 / 8.2 / 8.2 | 0 |
| Mỏ Quặng Bỏ Hoang | Electron | 139 / 147 / 145 / 145 / 145 | 15.6 / 8.6 / 8.1 / 9.8 / 8.2 | 0 |
| Đỉnh Dung Nham | Edge | 154 / 150 / 152 / 148 / 148 | 8.5 / 8.4 / 8.1 / 9.1 / 8.5 | 0 |
| Đỉnh Dung Nham | Electron | 148 / 146 / 146 / 100 / 147 | 8.5 / 9.3 / 8.1 / 46.5 / 8 | 1 |
| Cổng Tàn Tích | Edge | 152 / 151 / 149 / 78 / 152 | 9.1 / 8.5 / 9.3 / 80 / 9.1 | 1 |
| Cổng Tàn Tích | Electron | 107 / 147 / 94 / 147 / 144 | 36.1 / 9.8 / 51.6 / 8.5 / 9.9 | 2 |
| Hành Lang Rune | Edge | 153 / 145 / 150 / 149 / 148 | 8.9 / 12 / 8.8 / 8 / 9.8 | 0 |
| Hành Lang Rune | Electron | 149 / 147 / 148 / 145 / 147 | 8.7 / 9.7 / 9.5 / 8.8 / 9.3 | 0 |
| Điện Phong Ấn | Edge | 154 / 148 / 151 / 149 / 145 | 7.6 / 9.8 / 7.8 / 8.3 / 8.2 | 0 |
| Điện Phong Ấn | Electron | 110 / 142 / 147 / 148 / 144 | 36.7 / 8.8 / 8.1 / 8 / 7.9 | 1 |
| Thung Nấm | Edge | 151 / 149 / 150 / 145 / 146 | 8.2 / 9.7 / 9.5 / 11.4 / 10.1 | 0 |
| Thung Nấm | Electron | 116 / 147 / 148 / 144 / 141 | 31.4 / 8 / 9.1 / 9.4 / 8.9 | 1 |
| Thác Rêu | Edge | 87 / 149 / 148 / 149 / 148 | 60.1 / 8 / 7.9 / 7.9 / 8 | 2 |
| Thác Rêu | Electron | 146 / 148 / 144 / 146 / 146 | 8 / 8.3 / 8.2 / 7.9 / 7.9 | 0 |
| Đầm Sương | Edge | 152 / 145 / 150 / 147 / 147 | 7.9 / 8.7 / 8.1 / 8.2 / 10 | 0 |
| Đầm Sương | Electron | 146 / 148 / 145 / 147 / 146 | 8.7 / 8.3 / 9 / 8 / 8.2 | 0 |
| Đèo Gió | Edge | 153 / 147 / 148 / 150 / 147 | 8.8 / 10.4 / 8.1 / 8.2 / 9.6 | 0 |
| Đèo Gió | Electron | 147 / 145 / 147 / 145 / 145 | 8.2 / 8 / 8 / 8 / 8.3 | 0 |
| Đường Hầm Cổ | Edge | 152 / 149 / 150 / 148 / 147 | 9.1 / 8.6 / 9.6 / 8.6 / 8.3 | 0 |
| Đường Hầm Cổ | Electron | 105 / 146 / 98 / 147 / 98 | 44.4 / 8.2 / 48.3 / 9.4 / 47.1 | 3 |
| Hầm Mộ Rune | Edge | 155 / 143 / 144 / 150 / 60 | 8.8 / 11.6 / 10.2 / 9.4 / 119.3 | 1 |
| Hầm Mộ Rune | Electron | 147 / 150 / 145 / 146 / 148 | 9.1 / 8 / 8.6 / 8.7 / 8.7 | 0 |
| Bãi Vỏ Sò | Edge | 143 / 150 / 147 / 148 / 147 | 15.2 / 8.5 / 9.1 / 8.8 / 8.6 | 0 |
| Bãi Vỏ Sò | Electron | 148 / 148 / 106 / 147 / 106 | 9.6 / 7.9 / 42.2 / 10.1 / 40.2 | 2 |
| Rạn San Hô | Edge | 149 / 132 / 150 / 149 / 147 | 8.6 / 16.8 / 8.2 / 8.6 / 8.2 | 0 |
| Rạn San Hô | Electron | 147 / 102 / 144 / 145 / 146 | 8.1 / 45.3 / 8.1 / 8.6 / 8.1 | 1 |
| Vịnh Đắm Tàu | Edge | 73 / 82 / 149 / 147 / 148 | 92.9 / 75.1 / 8.6 / 9 / 9.3 | 2 |
| Vịnh Đắm Tàu | Electron | 102 / 148 / 102 / 141 / 144 | 42.4 / 8.1 / 44.1 / 8.6 / 8.2 | 2 |
| Phố Đồng Hồ Tắt | Edge | 151 / 147 / 149 / 148 / 149 | 8 / 9.7 / 8.5 / 8.5 / 7.9 | 0 |
| Phố Đồng Hồ Tắt | Electron | 147 / 145 / 148 / 147 / 147 | 13.4 / 8.1 / 8 / 8 / 8.3 | 0 |
| Quảng Trường Đài Cạn | Edge | 138 / 136 / 78 / 146 / 147 | 13 / 17.3 / 71.9 / 9.3 / 8.5 | 1 |
| Quảng Trường Đài Cạn | Electron | 146 / 144 / 144 / 148 / 145 | 8.9 / 8.1 / 8.9 / 8.2 / 8 | 0 |
| Cổng Thành Lớn | Edge | 153 / 150 / 149 / 147 / 150 | 7.8 / 7.8 / 9.2 / 8.2 / 7.9 | 0 |
| Cổng Thành Lớn | Electron | 149 / 148 / 148 / 147 / 148 | 8.9 / 8 / 8.1 / 8 / 8.1 | 0 |
| Thư Viện Chìm | Edge | 152 / 142 / 144 / 148 / 148 | 9.2 / 15.3 / 10.3 / 8.3 / 8.9 | 0 |
| Thư Viện Chìm | Electron | 147 / 143 / 147 / 146 / 147 | 8.4 / 12.1 / 8.8 / 9.8 / 9 | 0 |
| Tháp Hải Đăng | Edge | 150 / 149 / 149 / 148 / 148 | 8.4 / 8.3 / 10.1 / 7.9 / 8.1 | 0 |
| Tháp Hải Đăng | Electron | 146 / 147 / 146 / 147 / 145 | 8.4 / 7.9 / 8.8 / 8 / 8.2 | 0 |
| Thành Chìm | Edge | 149 / 150 / 144 / 148 / 148 | 8.1 / 8.1 / 8.2 / 8.5 / 8 | 0 |
| Thành Chìm | Electron | 148 / 145 / 146 / 146 / 147 | 8.1 / 10.3 / 9.1 / 11.4 / 8.8 | 0 |
| Hang Xoáy Nước | Edge | 149 / 148 / 150 / 150 / 150 | 11.5 / 8.4 / 8.2 / 8.2 / 7.9 | 0 |
| Hang Xoáy Nước | Electron | 146 / 145 / 148 / 147 / 145 | 11.2 / 8.5 / 8.8 / 8.5 / 8.8 | 0 |
| Xưởng Tượng | Edge | 153 / 76 / 147 / 150 / 149 | 7.9 / 75.7 / 8.3 / 8.4 / 8.3 | 1 |
| Xưởng Tượng | Electron | 149 / 123 / 147 / 147 / 146 | 8 / 21.8 / 8.3 / 8.9 / 8.4 | 0 |
| Cửa Thung Mộng | Edge | 153 / 148 / 146 / 149 / 147 | 8.2 / 8.3 / 8.5 / 9.2 / 8.7 | 0 |
| Cửa Thung Mộng | Electron | 147 / 145 / 145 / 148 / 147 | 9 / 8.8 / 8 / 8 / 9.2 | 0 |
| Bãi Khung Dệt | Edge | 155 / 109 / 149 / 150 / 149 | 7.5 / 39.8 / 7.8 / 7.9 / 9.3 | 1 |
| Bãi Khung Dệt | Electron | 142 / 146 / 145 / 146 / 147 | 11.8 / 8.7 / 8.2 / 8.1 / 8 | 0 |
| Đồi Đồng Hồ Cát | Edge | 155 / 145 / 149 / 150 / 135 | 7.8 / 9.7 / 8.5 / 9.6 / 15.6 | 0 |
| Đồi Đồng Hồ Cát | Electron | 150 / 146 / 144 / 143 / 143 | 7.9 / 7.9 / 8.5 / 10.3 / 14.6 | 0 |
| Làng Mộng | Edge | 151 / 148 / 145 / 148 / 149 | 7.7 / 8.8 / 11.3 / 8.6 / 8.6 | 0 |
| Làng Mộng | Electron | 36 / 146 / 138 / 146 / 144 | 261.8 / 8.5 / 11.9 / 10.2 / 8.3 | 1 |
| Rừng Bóng | Edge | 153 / 150 / 144 / 148 / 148 | 7.9 / 8.6 / 8 / 8.1 / 8.8 | 0 |
| Rừng Bóng | Electron | 149 / 146 / 149 / 146 / 143 | 7.9 / 9.6 / 8.1 / 9.4 / 13.2 | 0 |
| Bến Gió Lên | Edge | 152 / 148 / 148 / 149 / 149 | 8.2 / 8.3 / 8.1 / 9.3 / 9.1 | 0 |
| Bến Gió Lên | Electron | 136 / 145 / 145 / 146 / 147 | 17 / 8.3 / 8 / 8.1 / 8.3 | 0 |
| Quần Đảo Neo Xích | Edge | 138 / 150 / 149 / 146 / 148 | 15.4 / 8.5 / 9.8 / 8.1 / 9.9 | 0 |
| Quần Đảo Neo Xích | Electron | 142 / 143 / 145 / 145 / 144 | 13.3 / 10.8 / 8.1 / 8.4 / 8.5 | 0 |
| Đài Chim Gió | Edge | 149 / 130 / 149 / 149 / 147 | 7.7 / 16.2 / 8.4 / 8 / 8.1 | 0 |
| Đài Chim Gió | Electron | 148 / 145 / 147 / 148 / 146 | 7.8 / 8 / 7.9 / 8 / 8.1 | 0 |
| Tổ Mây | Edge | 150 / 149 / 148 / 148 / 147 | 10 / 8.7 / 9 / 8.4 / 9 | 0 |
| Tổ Mây | Electron | 148 / 145 / 137 / 145 / 142 | 8.7 / 9.1 / 17.7 / 8.3 / 14.5 | 0 |
| Cột Thu Lôi | Edge | 143 / 146 / 147 / 149 / 148 | 11.8 / 8.2 / 8.5 / 7.9 / 8.1 | 0 |
| Cột Thu Lôi | Electron | 145 / 142 / 144 / 147 / 144 | 12.2 / 12.1 / 8.3 / 8.5 / 8.1 | 0 |
| Bờ Mai Nứt | Edge | 152 / 150 / 148 / 149 / 150 | 8 / 9 / 8.5 / 8.2 / 9.5 | 0 |
| Bờ Mai Nứt | Electron | 146 / 147 / 147 / 141 / 144 | 8.1 / 8.1 / 8.1 / 8.1 / 8 | 0 |
| Sống Lưng Rùa | Edge | 154 / 122 / 148 / 125 / 149 | 7.9 / 16.9 / 9.7 / 17.9 / 8.4 | 0 |
| Sống Lưng Rùa | Electron | 146 / 146 / 147 / 128 / 149 | 8 / 8.2 / 7.9 / 15.3 / 7.7 | 0 |
| Ngọn Cây Mai | Edge | 150 / 150 / 148 / 148 / 147 | 8 / 9.3 / 8.7 / 8.7 / 8.2 | 0 |
| Ngọn Cây Mai | Electron | 147 / 147 / 144 / 147 / 146 | 8.2 / 7.9 / 11.6 / 9.5 / 7.9 | 0 |
| Hốc Hóa Thạch | Edge | 152 / 148 / 149 / 149 / 148 | 8.1 / 8 / 8.4 / 8.1 / 8 | 0 |
| Hốc Hóa Thạch | Electron | 141 / 146 / 147 / 148 / 149 | 13 / 7.8 / 7.9 / 8.1 / 8 | 0 |
| Vực Sạt Lở | Edge | 132 / 149 / 127 / 150 / 149 | 15.2 / 8 / 19.4 / 7.9 / 8 | 0 |
| Vực Sạt Lở | Electron | 147 / 147 / 146 / 146 / 148 | 9.9 / 8 / 8 / 7.9 / 7.9 | 0 |

## Chạy lại

Chạy trên PowerShell từ gốc repo. Các lệnh sẽ ghi lại kết quả vào thư mục đợt này. Dữ liệu của lượt đã nghiệm thu nằm trong Git. Khởi động máy chủ cục bộ ở cửa sổ thứ nhất.

```powershell
$h = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure'
node --experimental-strip-types "$h/dot-codex-20261220-11/tool/qa11.mjs" (Get-Location).Path
```

Cửa sổ thứ hai dùng cùng biến $h. Đóng máy chủ sau khi đo.

```powershell
$k = "$h/dot-codex-20261220-12"
$env:ANIM_GPU = 'high'
foreach ($i in 1..5) {
  foreach ($mode in 'browser','electron') {
    node "$k/tool/fps12.mjs" $mode $i
    if ($LASTEXITCODE) { throw "Lượt đo không hoàn tất" }
  }
}
$env:M2D_TRACE = '1'
foreach ($mode in 'browser','electron') {
  node "$k/tool/trace12.mjs" $mode
}
node "$k/tool/memory12.mjs"
foreach ($i in 1..5) {
  node "$k/tool/foot.mjs" electron $i map_mountain_foot
}
python -B "$k/tool/report12.py"
```
