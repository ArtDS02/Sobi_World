# Adventure · N13–N14 và kiểm tra cân bằng

Bản đo sau hai commit `ae567f56` và `1e8298f0` trên nhánh `ui-popup-standard`. So với [mốc 701bcfac](../dot-codex-20261220-14/NGHIEM-THU.md). Giữ cờ dev và save tạm trong bộ nhớ. Xem [báo cáo cân bằng](CAN-BANG.md), [dữ liệu hiệu năng](summary.json) và [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps).

## Kết quả

- 29/41 map đạt đồng thời N13 và N14 trên RTX 3050, trước đó 23/41. Edge đạt 39/41, Electron đạt 29/41. Đợt trước lần lượt là 37 và 25.
- Trong 18 map cũ, 12 map hết cờ gồm Rừng Sâu, Lõi Rừng, Chân Núi, Mỏ Quặng Bỏ Hoang, Cổng Tàn Tích, Hành Lang Rune, Điện Phong Ấn, Đường Hầm Cổ, Rạn San Hô, Vịnh Đắm Tàu, Hang Xoáy Nước, Bến Gió Lên.
- Còn 6 map giữ cờ gồm Thung Nấm, Đèo Gió, Bãi Vỏ Sò, Thành Chìm, Bãi Khung Dệt, Đài Chim Gió.
- Có 6 map mới ghi nhận mẫu chậm gồm Tháp Hải Đăng, Cửa Thung Mộng, Đồi Đồng Hồ Cát, Quần Đảo Neo Xích, Cột Thu Lôi, Bờ Mai Nứt.
- 18/13.470 mẫu chưa đạt, trước đó 26. Edge có 2 và Electron có 16. Trong đó 12 mẫu chậm hơn 25 ms và 10 mẫu dưới 60 FPS, có thể trùng nhau. Kết quả cuối tính trên cả 10 phiên. Lần đo riêng không xóa cờ.
- Thời gian nạp và dựng cao nhất trong đợt chấm là 453 ms. [Kiểm tra lặp](cycles.json) gồm 246 lượt trên 41 map. Sau khi rời map, cả 246 lượt còn 0 texture của map. Dựng lại chậm nhất 264 ms. Chưa đo RTX 2060 hay GPU tích hợp.

## Hiệu năng và tính đúng

1. Chế độ duyệt từng dựng nền cổ điển trong lúc chờ mô tả map, rồi thường hủy nền ngay vài khung sau. Bây giờ chỉ dựng khi tải lỗi, gói không phù hợp hoặc chờ hơn 500 ms. Nếu gói đến muộn, game vẫn chuyển sang nền nhiều lớp. [Thử thiếu, chậm và bình thường](fallback.json) đều qua, nút thắng nhanh đổi được cả hai chiều.
2. Tách phần gợi ý khỏi thanh trạng thái và bỏ qua lần vẽ bản đồ nhỏ khi vị trí, vùng đã khám phá, cổng và rương không đổi. Trong cùng bốn map đầu, số phần tử tạo mới giảm từ [11370](dom-before.json) xuống [2675](dom-after.json), giảm 76.5%. Số đo gồm createElement và createElementNS, loại cloneNode và đọc pixel. [Đối chiếu 41 map](hud-parity.json) kiểm từng ô, vị trí đội, mở bằng nút và đóng bằng phím M.
3. Bộ ghi thời gian khung giữ 900 mẫu trong bộ đệm vòng, chỉ tạo bản sao khi xem. Thử ghi vượt giới hạn, đọc từ mốc, giữ ảnh chụp cũ và xóa. [So hình trên 164 góc nhìn](control.json) chênh nhiều nhất 1 mức kênh màu, bằng mức dao động của đối chứng.
4. Kết quả kiểm gameplay ở [báo cáo riêng](CAN-BANG.md) gồm đội Chơi thử, 8 đội mô phỏng, 578 nhóm quái, 69 loài, Khe Nứt và kinh tế Đi nhanh. Chỉ sửa cách chọn cấp trong thế giới tạm và số điểm kỹ năng được giả định trong mô phỏng.

## Đo riêng 18 map trên Edge

Một phiên trước và một phiên sau dùng cùng danh sách. Các đỉnh lấy từ mẫu Runtime.getHeapUsage cuối từng map, đơn vị MB thập phân. Ba trường bộ nhớ không cộng lại để ước lượng RAM tiến trình. CDP ghi sự kiện V8 chính trên luồng vẽ khi vào map hoặc khi chạy điểm, không ép thu gom. Các số đo này tách khỏi chấm N13–N14.

| Phiên | CPU (s) | Heap JS | Heap trình duyệt | Bộ đệm | MinorGC | MajorGC vào map (ms) | MajorGC chạy điểm (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| [Edge 701bcfac](frames-browser-high-before.json) | 0.8 | 78.7 | 116.9 | 158.1 | 66 | 119.8 | — |
| [Edge 1e8298f0](frames-browser-high-after.json) | 0.886 | 78.6 | 137.8 | 81.8 | 45 | — | 11.7 |

Đỉnh bộ đệm giảm 158,1 xuống 81,8 MB. Heap JS gần như ngang nhau. Heap trình duyệt tăng 116,9 lên 137,8 MB. Thời gian MajorGC lớn nhất giảm 119,8 xuống 11,7 ms trong hai phiên riêng. Mỗi bản chỉ có một phép đo bật CDP nên chưa thể khẳng định mọi lần thu gom đều nhanh hơn. Không quy các khung chậm trong 10 phiên chính cho một nguyên nhân khi chưa có trace.

## Những lần khựng cần theo dõi

- Bờ Mai Nứt, rương ở ô (31, 27), Edge phiên 5 có một khoảng 542,2 ms. Đo lại đứng và đi đạt đỉnh 8,6 và 7,9 ms. Tại Quần Đảo Neo Xích, ô (35, 20), Electron phiên 5 có một khoảng 202,1 ms. Đo lại đạt đỉnh 19,9 và 18,2 ms.
- Bộ đo của map ghi lần lượt 0,1 và 0 ms cho phần cập nhật map trong khung tương ứng. Phép đo đó không bao trọn xử lý của Phaser, GPU và thời gian chờ bộ hẹn giờ. Không có thông tin xác định nguyên nhân của hai khoảng chậm trong phiên chính.
- Trung vị FPS trên các cửa sổ 12 khung ở 5 phiên Electron lần lượt là 155, 155, 76, 152 và 66. Ba map Thành Chìm, Đồi Đồng Hồ Cát và Bãi Khung Dệt chỉ trượt FPS, không có khoảng vượt 25 ms. [Thử hẹn giờ trên trang trống](timer.json) với cùng chu kỳ 1000/165 ms, hai phiên Electron và một Edge, mỗi phiên 480 khoảng, đều xấp xỉ 157 lần/giây. Không tái hiện được nhịp chậm trong phép thử trống.
- Nếu truy tiếp, ưu tiên thu đồng thời lịch chạy luồng chính và thời gian GPU ở cửa sổ Electron thật khi xuất hiện nhịp dưới 80 FPS kéo dài. Không nâng ngưỡng và không xóa mẫu chậm.

## Phép đo

Windows, nguồn điện Online, RTX 3050 với ANGLE Direct3D 11, `ANIM_GPU=high`, khung 1600 × 900. Mỗi môi trường chạy 5 tiến trình riêng, lần lượt đi qua 41 map trong thế giới thử ở bộ nhớ. Kiểm thời gian CPU trước khi chạy. Nếu vượt 3 giây thì dừng lượt. Cửa sổ Edge headless, Electron ẩn dùng thư mục tạm. Tắt giới hạn khung và VSync của trình duyệt như đợt trước. Chỉ đếm khung game vẽ xong, không ước lượng tốc độ màn hình vật lý.

Mỗi lượt có 1.347 điểm. Đặt đội tại ô hợp lệ gần điểm nhất, tránh đi vào cổng. Sau khi nạp mặt nạ và ổn định 2 khung, đo 12 khoảng khung đứng rồi 12 khoảng khi bắt đầu đi, gồm khung nhận lệnh. Mọi mẫu phải có độ dời. Ngưỡng từng tư thế ≥ 60 FPS và khung chậm nhất ≤ 25 ms. Nếu một tư thế vi phạm thì giữ cờ ở map đó. Trong JSON mỗi mẫu lần lượt ghi FPS đứng, ms đỉnh đứng, FPS đi, ms đỉnh đi và độ dời px. Không dùng trung bình giữa phiên để xóa cờ.

| Phiên | CPU (s) | FPS nhỏ nhất | Đỉnh (ms) | Mẫu > 25 ms | Mẫu < 60 FPS | Map đạt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Edge 1](frames-browser-high-1.json) | 0.8 | 125 | 20.3 | 0 | 0 | 41 |
| [Edge 2](frames-browser-high-2.json) | 0.801 | 138 | 13.7 | 0 | 0 | 41 |
| [Edge 3](frames-browser-high-3.json) | 0.8 | 127 | 19.6 | 0 | 0 | 41 |
| [Edge 4](frames-browser-high-4.json) | 0.89 | 84 | 33.8 | 1 | 0 | 40 |
| [Edge 5](frames-browser-high-5.json) | 0.921 | 20 | 542.2 | 1 | 1 | 40 |
| [Electron 1](frames-electron-high-1.json) | 0.802 | 142 | 13.9 | 0 | 0 | 41 |
| [Electron 2](frames-electron-high-2.json) | 0.792 | 134 | 17 | 0 | 0 | 41 |
| [Electron 3](frames-electron-high-3.json) | 0.848 | 48 | 88.9 | 5 | 8 | 33 |
| [Electron 4](frames-electron-high-4.json) | 2.108 | 61 | 33.3 | 3 | 0 | 38 |
| [Electron 5](frames-electron-high-5.json) | 0.867 | 33 | 202.1 | 2 | 1 | 39 |

## 41 map

Mỗi ô theo môi trường ghi FPS thấp nhất / thời gian khung chậm nhất (ms) trên mọi lượt. Nhãn so với đợt trước.

| Map | Điểm | N13 Edge | N14 Electron | Cờ trên RTX 3050 |
| --- | ---: | ---: | ---: | --- |
| [Bìa Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_edge) | 32 | 147 / 8.7 | 62 / 21.7 | Giữ đạt |
| [Rừng Sâu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_deep) | 34 | 146 / 11.6 | 62 / 21.5 | Hết cờ |
| [Lõi Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_heart) | 32 | 148 / 9.2 | 64 / 22.2 | Hết cờ |
| [Chân Núi](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_foot) | 36 | 130 / 22.9 | 63 / 21.9 | Hết cờ |
| [Mỏ Quặng Bỏ Hoang](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_mine) | 35 | 145 / 11.3 | 145 / 10.9 | Hết cờ |
| [Đỉnh Dung Nham](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_peak) | 31 | 146 / 9.7 | 141 / 14.5 | Giữ đạt |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | 35 | 141 / 14.2 | 113 / 17.7 | Hết cờ |
| [Hành Lang Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_hall) | 37 | 129 / 15.7 | 63 / 23.3 | Hết cờ |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | 28 | 147 / 8.9 | 64 / 22.4 | Hết cờ |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | 37 | 137 / 15.8 | 64 / 30.5 | Vẫn có |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | 35 | 125 / 15.9 | 63 / 22.3 | Giữ đạt |
| [Đầm Sương](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_marsh) | 35 | 136 / 18.3 | 63 / 21.8 | Giữ đạt |
| [Đèo Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_pass) | 37 | 149 / 9.7 | 59 / 40.2 | Vẫn có |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | 36 | 149 / 9.1 | 62 / 21.7 | Hết cờ |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | 36 | 149 / 9 | 63 / 22.3 | Giữ đạt |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | 33 | 147 / 8.8 | 62 / 33.3 | Vẫn có |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | 33 | 146 / 9.9 | 61 / 22.4 | Hết cờ |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | 29 | 135 / 14.7 | 63 / 21.9 | Hết cờ |
| [Phố Đồng Hồ Tắt](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_clock) | 39 | 136 / 15.6 | 60 / 22.4 | Giữ đạt |
| [Quảng Trường Đài Cạn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_fountain) | 34 | 147 / 9.7 | 63 / 24.6 | Giữ đạt |
| [Cổng Thành Lớn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_citadel) | 25 | 149 / 9.4 | 61 / 22.2 | Giữ đạt |
| [Thư Viện Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_library) | 35 | 140 / 12.2 | 61 / 22.6 | Giữ đạt |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | 28 | 84 / 33.8 | 63 / 30.5 | Mới ghi nhận |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | 29 | 148 / 9.8 | 59 / 21.9 | Vẫn có |
| [Hang Xoáy Nước](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_whirl) | 30 | 146 / 13.3 | 62 / 22.1 | Hết cờ |
| [Xưởng Tượng](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_workshop) | 30 | 135 / 19.2 | 62 / 22.1 | Giữ đạt |
| [Cửa Thung Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_gate) | 36 | 143 / 10.4 | 61 / 29.4 | Mới ghi nhận |
| [Bãi Khung Dệt](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_loom) | 36 | 149 / 8.6 | 59 / 21.9 | Vẫn có |
| [Đồi Đồng Hồ Cát](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_hill) | 24 | 149 / 9.6 | 58 / 21.6 | Mới ghi nhận |
| [Làng Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_village) | 39 | 133 / 16 | 60 / 22.3 | Giữ đạt |
| [Rừng Bóng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_shade) | 31 | 138 / 10.7 | 60 / 22 | Giữ đạt |
| [Bến Gió Lên](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_landing) | 36 | 148 / 9.5 | 60 / 21.8 | Hết cờ |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | 36 | 131 / 22.7 | 33 / 202.1 | Mới ghi nhận |
| [Đài Chim Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_eyrie) | 24 | 147 / 8.8 | 48 / 88.9 | Vẫn có |
| [Tổ Mây](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_nest) | 37 | 129 / 19.5 | 61 / 23.4 | Giữ đạt |
| [Cột Thu Lôi](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_rods) | 28 | 143 / 11.5 | 61 / 34.2 | Mới ghi nhận |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | 36 | 20 / 542.2 | 61 / 27.7 | Mới ghi nhận |
| [Sống Lưng Rùa](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_ridge) | 34 | 146 / 9.3 | 62 / 22.5 | Giữ đạt |
| [Ngọn Cây Mai](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_crown) | 26 | 149 / 9.9 | 61 / 22.2 | Giữ đạt |
| [Hốc Hóa Thạch](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_fossil) | 34 | 127 / 19.6 | 62 / 21.6 | Giữ đạt |
| [Vực Sạt Lở](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_slide) | 29 | 131 / 20.3 | 62 / 21.4 | Giữ đạt |

## Các mẫu chưa đạt

Ô tính từ 0 ở góc trái trên. Cột thao tác liệt kê từng tư thế không đạt, hai cột cuối tính chung cả hai tư thế.

| Map | Phiên | Điểm | Ô x, y | Thao tác | Đỉnh (ms) | FPS thấp nhất |
| --- | --- | --- | --- | --- | ---: | ---: |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | Edge 5 | chest_t1_pocket · đóng | 31, 27 | đứng 20 FPS, 542.2 ms | 542.2 | 20 |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | Electron 5 | Chỗ rậm 6 | 35, 20 | đứng 33 FPS, 202.1 ms | 202.1 | 33 |
| [Đài Chim Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_eyrie) | Electron 3 | Chỗ rậm 7 | 28, 23 | đứng 48 FPS, 88.9 ms | 88.9 | 48 |
| [Đài Chim Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_eyrie) | Electron 3 | chest_s3_a · mở | 37, 20 | đi 48 FPS, 71.9 ms | 71.9 | 48 |
| [Đèo Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_pass) | Electron 3 | exit_n4_north · mở | 51, 1 | đi 71 FPS, 40.2 ms | 40.2 | 63 |
| [Cột Thu Lôi](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_rods) | Electron 3 | Chỗ rậm 2 | 34, 22 | đứng 62 FPS, 34.2 ms | 34.2 | 62 |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | Edge 4 | chest_l5_hidden · đóng | 61, 23 | đứng 102 FPS, 33.8 ms / đi 84 FPS, 30.8 ms | 33.8 | 84 |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | Electron 4 | exit_n7_east · mở | 70, 9 | đi 101 FPS, 33.3 ms | 33.3 | 101 |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | Electron 4 | Nấm khổng lồ | 39, 21 | đứng 116 FPS, 30.5 ms | 30.5 | 116 |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | Electron 4 | chest_l5_hidden · đóng | 61, 23 | đứng 118 FPS, 30.5 ms | 30.5 | 118 |
| [Cửa Thung Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_gate) | Electron 5 | chest_v1_a · đóng | 6, 24 | đứng 72 FPS, 29.4 ms | 29.4 | 72 |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | Electron 3 | Toàn cảnh | 32, 18 | đứng 65 FPS, 27.7 ms | 27.7 | 65 |
| [Bãi Khung Dệt](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_loom) | Electron 3 | Chỗ rậm 2 | 36, 13 | đi 59 FPS, 21.6 ms | 21.6 | 59 |
| [Đồi Đồng Hồ Cát](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_hill) | Electron 3 | chest_v3_a · mở | 7, 20 | đi 58 FPS, 21.6 ms | 21.6 | 58 |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | Electron 3 | exit_c4_w · đóng | 1, 14 | đứng 59 FPS, 21.1 ms | 21.1 | 59 |
| [Bãi Khung Dệt](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_loom) | Electron 3 | exit_v2_s · đóng | 15, 34 | đứng 59 FPS, 20.5 ms | 20.7 | 59 |
| [Đèo Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_pass) | Electron 3 | puzzle_n4_rod_a · mở | 50, 9 | đi 59 FPS, 20.4 ms | 20.5 | 59 |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | Electron 3 | Chỗ rậm 3 | 49, 25 | đứng 59 FPS, 19.4 ms | 19.4 | 59 |

## Trace đo riêng

Đã chạy lại 18 tổ hợp điểm và môi trường. Đứng 3 giây, đi qua lại 2 giây. Trace qua CDP với `M2D_TRACE=1`, đánh dấu khung Phaser vẽ xong và ghi sự kiện trùng thời gian với các khoảng trên 25 ms. Bật trace làm tăng tải. Xem [Edge](trace-browser.json) và [Electron](trace-electron.json). Không mặc định mọi khoảng trễ là lỗi bộ vẽ hay thu gom rác.

Đo lại có 18/18 tổ hợp đạt hai ngưỡng. Còn 0 tổ hợp chưa đạt gồm không.

| Map | Môi trường | Điểm | Lượt cũ | FPS đứng | Đỉnh đứng (ms) | FPS đi | Đỉnh đi (ms) |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Tháp Hải Đăng | Edge | chest_l5_hidden · đóng | 4 | 155 | 7.7 | 155 | 8.8 |
| Bờ Mai Nứt | Edge | chest_t1_pocket · đóng | 5 | 154 | 8.6 | 157 | 7.9 |
| Bãi Vỏ Sò | Electron | exit_n7_east · mở | 4 | 66 | 17.5 | 78 | 19.5 |
| Thành Chìm | Electron | exit_c4_w · đóng | 3 | 71 | 21.7 | 91 | 22.1 |
| Tháp Hải Đăng | Electron | chest_l5_hidden · đóng | 4 | 67 | 21.5 | 79 | 18.4 |
| Thung Nấm | Electron | Nấm khổng lồ | 4 | 67 | 21.7 | 79 | 19.1 |
| Đèo Gió | Electron | exit_n4_north · mở | 3 | 68 | 21.3 | 79 | 20.7 |
| Đèo Gió | Electron | puzzle_n4_rod_a · mở | 3 | 67 | 22.2 | 78 | 21.1 |
| Cửa Thung Mộng | Electron | chest_v1_a · đóng | 5 | 67 | 21.7 | 78 | 24 |
| Đồi Đồng Hồ Cát | Electron | chest_v3_a · mở | 3 | 81 | 22.4 | 79 | 22.4 |
| Bãi Khung Dệt | Electron | exit_v2_s · đóng | 3 | 70 | 20.2 | 80 | 20.7 |
| Bãi Khung Dệt | Electron | Chỗ rậm 2 | 3 | 69 | 21.8 | 80 | 21.4 |
| Đài Chim Gió | Electron | chest_s3_a · mở | 3 | 66 | 21.4 | 84 | 18.1 |
| Đài Chim Gió | Electron | Chỗ rậm 7 | 3 | 67 | 21.2 | 77 | 20.4 |
| Quần Đảo Neo Xích | Electron | Chỗ rậm 3 | 3 | 66 | 21.6 | 76 | 21.2 |
| Quần Đảo Neo Xích | Electron | Chỗ rậm 6 | 5 | 65 | 19.9 | 79 | 18.2 |
| Cột Thu Lôi | Electron | Chỗ rậm 2 | 3 | 65 | 20.9 | 78 | 19.5 |
| Bờ Mai Nứt | Electron | Toàn cảnh | 3 | 66 | 20.9 | 77 | 21 |

Không ghi nhận khoảng trễ trùng MajorGC trên luồng chính trong lần đo riêng này.


## Số liệu từng phiên

| Map | Môi trường | FPS nhỏ nhất | Đỉnh (ms) | Mẫu chưa đạt |
| --- | --- | --- | --- | ---: |
| Bìa Rừng | Edge | 147 / 148 / 149 / 149 / 149 | 8.7 / 8.1 / 8.1 / 8.5 / 8.3 | 0 |
| Bìa Rừng | Electron | 150 / 134 / 135 / 147 / 62 | 7.9 / 17 / 18.1 / 8.5 / 21.7 | 0 |
| Rừng Sâu | Edge | 146 / 148 / 148 / 147 / 150 | 11.6 / 8.8 / 8.2 / 10 / 8.2 | 0 |
| Rừng Sâu | Electron | 147 / 147 / 146 / 151 / 62 | 9.2 / 10.2 / 10.3 / 9 / 21.5 | 0 |
| Lõi Rừng | Edge | 148 / 149 / 150 / 151 / 151 | 7.9 / 8.1 / 8.7 / 9.2 / 8 | 0 |
| Lõi Rừng | Electron | 148 / 151 / 149 / 147 / 64 | 7.9 / 7.8 / 8.7 / 7.9 / 22.2 | 0 |
| Chân Núi | Edge | 148 / 149 / 145 / 130 / 150 | 8.5 / 8.7 / 9.5 / 22.9 / 9.2 | 0 |
| Chân Núi | Electron | 149 / 150 / 149 / 128 / 63 | 8.8 / 9.5 / 7.9 / 19.5 / 21.9 | 0 |
| Mỏ Quặng Bỏ Hoang | Edge | 149 / 147 / 149 / 151 / 145 | 8 / 8.1 / 7.8 / 8.3 / 11.3 | 0 |
| Mỏ Quặng Bỏ Hoang | Electron | 145 / 150 / 148 / 149 / 147 | 10.9 / 7.9 / 7.8 / 10.6 / 8.1 | 0 |
| Đỉnh Dung Nham | Edge | 149 / 148 / 146 / 151 / 151 | 7.8 / 8.3 / 9.7 / 8.5 / 8.2 | 0 |
| Đỉnh Dung Nham | Electron | 150 / 149 / 141 / 147 / 149 | 7.8 / 8 / 14.5 / 8.7 / 8.6 | 0 |
| Cổng Tàn Tích | Edge | 150 / 150 / 147 / 141 / 150 | 8.1 / 9.1 / 8.7 / 14.2 / 8.8 | 0 |
| Cổng Tàn Tích | Electron | 149 / 151 / 148 / 148 / 113 | 8.1 / 8.7 / 10 / 8.3 / 17.7 | 0 |
| Hành Lang Rune | Edge | 148 / 146 / 147 / 150 / 129 | 9.3 / 8.5 / 8.2 / 8.1 / 15.7 | 0 |
| Hành Lang Rune | Electron | 150 / 150 / 149 / 151 / 63 | 8 / 8.2 / 8.3 / 8.4 / 23.3 | 0 |
| Điện Phong Ấn | Edge | 147 / 149 / 148 / 149 / 151 | 7.9 / 7.7 / 8.9 / 8.1 / 8 | 0 |
| Điện Phong Ấn | Electron | 151 / 152 / 147 / 150 / 64 | 7.9 / 8 / 8 / 7.9 / 22.4 | 0 |
| Thung Nấm | Edge | 147 / 148 / 137 / 149 / 152 | 8.5 / 8.4 / 15.8 / 10.7 / 8.6 | 0 |
| Thung Nấm | Electron | 149 / 149 / 150 / 116 / 64 | 8.1 / 9.1 / 8.5 / 30.5 / 20 | 1 |
| Thác Rêu | Edge | 125 / 138 / 148 / 149 / 151 | 15.9 / 13.7 / 9.7 / 10.6 / 9.8 | 0 |
| Thác Rêu | Electron | 150 / 146 / 150 / 143 / 63 | 11.8 / 7.8 / 8.5 / 12.6 / 22.3 | 0 |
| Đầm Sương | Edge | 149 / 149 / 149 / 136 / 152 | 7.8 / 8.4 / 7.9 / 18.3 / 8.3 | 0 |
| Đầm Sương | Electron | 151 / 149 / 63 / 146 / 64 | 7.8 / 10.7 / 21.8 / 11.4 / 21.8 | 0 |
| Đèo Gió | Edge | 150 / 149 / 149 / 150 / 151 | 7.9 / 9.7 / 8.3 / 8.1 / 8.4 | 0 |
| Đèo Gió | Electron | 148 / 148 / 59 / 143 / 64 | 8 / 7.9 / 40.2 / 11 / 21.8 | 2 |
| Đường Hầm Cổ | Edge | 149 / 150 / 149 / 149 / 150 | 8.1 / 8.1 / 8.6 / 9 / 9.1 | 0 |
| Đường Hầm Cổ | Electron | 149 / 146 / 62 / 141 / 64 | 8.3 / 7.9 / 21.7 / 12.1 / 21.1 | 0 |
| Hầm Mộ Rune | Edge | 149 / 149 / 153 / 149 / 149 | 9 / 8.2 / 8.1 / 8.2 / 8.3 | 0 |
| Hầm Mộ Rune | Electron | 151 / 151 / 63 / 145 / 64 | 8 / 7.8 / 22.3 / 12.5 / 17.1 | 0 |
| Bãi Vỏ Sò | Edge | 147 / 150 / 154 / 148 / 151 | 8.6 / 8.1 / 7.8 / 8.8 / 8.2 | 0 |
| Bãi Vỏ Sò | Electron | 151 / 149 / 62 / 101 / 64 | 8 / 8.1 / 21.9 / 33.3 / 20 | 1 |
| Rạn San Hô | Edge | 146 / 147 / 151 / 151 / 151 | 8.2 / 8.1 / 8.2 / 8.2 / 9.9 | 0 |
| Rạn San Hô | Electron | 147 / 149 / 63 / 61 / 64 | 8.1 / 7.9 / 22.4 / 22 / 21.5 | 0 |
| Vịnh Đắm Tàu | Edge | 148 / 149 / 135 / 149 / 141 | 7.8 / 8.1 / 12.4 / 8.7 / 14.7 | 0 |
| Vịnh Đắm Tàu | Electron | 149 / 151 / 64 / 65 / 63 | 7.9 / 7.8 / 21.1 / 17.7 / 21.9 | 0 |
| Phố Đồng Hồ Tắt | Edge | 136 / 148 / 152 / 149 / 152 | 15.6 / 11 / 8.7 / 9 / 8.5 | 0 |
| Phố Đồng Hồ Tắt | Electron | 150 / 150 / 60 / 149 / 60 | 7.9 / 8.1 / 22.4 / 8.2 / 21.5 | 0 |
| Quảng Trường Đài Cạn | Edge | 150 / 147 / 151 / 150 / 153 | 8.4 / 9.6 / 8.2 / 9.7 / 9.6 | 0 |
| Quảng Trường Đài Cạn | Electron | 150 / 151 / 63 / 147 / 63 | 7.9 / 7.8 / 21.6 / 10.8 / 24.6 | 0 |
| Cổng Thành Lớn | Edge | 150 / 151 / 150 / 149 / 149 | 8 / 7.7 / 8.7 / 9.1 / 9.4 | 0 |
| Cổng Thành Lớn | Electron | 150 / 151 / 61 / 147 / 63 | 7.9 / 8.2 / 22.2 / 9.5 / 20.5 | 0 |
| Thư Viện Chìm | Edge | 147 / 150 / 150 / 140 / 150 | 8.2 / 9 / 8.8 / 12.2 / 9.2 | 0 |
| Thư Viện Chìm | Electron | 150 / 145 / 61 / 148 / 66 | 7.9 / 9.4 / 22.6 / 8.6 / 16.8 | 0 |
| Tháp Hải Đăng | Edge | 149 / 149 / 150 / 84 / 151 | 7.9 / 7.8 / 8.3 / 33.8 / 8.7 | 1 |
| Tháp Hải Đăng | Electron | 150 / 146 / 63 / 118 / 63 | 9 / 8 / 22.1 / 30.5 / 22.1 | 1 |
| Thành Chìm | Edge | 149 / 148 / 153 / 148 / 152 | 8.8 / 8.4 / 8.4 / 9.8 / 8.1 | 0 |
| Thành Chìm | Electron | 146 / 146 / 59 / 63 / 63 | 8.5 / 8.2 / 21.8 / 21.3 / 21.9 | 1 |
| Hang Xoáy Nước | Edge | 146 / 148 / 152 / 150 / 150 | 13.3 / 8.2 / 8.2 / 9.1 / 11.2 | 0 |
| Hang Xoáy Nước | Electron | 142 / 149 / 62 / 62 / 63 | 10.3 / 7.9 / 21.3 / 22.1 / 21.1 | 0 |
| Xưởng Tượng | Edge | 148 / 146 / 149 / 150 / 135 | 8.6 / 8 / 9.2 / 8.3 / 19.2 | 0 |
| Xưởng Tượng | Electron | 150 / 147 / 62 / 145 / 63 | 7.9 / 7.9 / 22.1 / 9.8 / 20.7 | 0 |
| Cửa Thung Mộng | Edge | 149 / 149 / 152 / 143 / 151 | 8.9 / 8 / 8 / 10.4 / 7.8 | 0 |
| Cửa Thung Mộng | Electron | 149 / 146 / 61 / 147 / 64 | 8.7 / 8.4 / 22.5 / 8.6 / 29.4 | 1 |
| Bãi Khung Dệt | Edge | 150 / 150 / 151 / 149 / 150 | 7.9 / 8.6 / 7.7 / 8.6 / 8.4 | 0 |
| Bãi Khung Dệt | Electron | 148 / 149 / 59 / 147 / 64 | 8.1 / 8 / 21.9 / 11.5 / 21.9 | 2 |
| Đồi Đồng Hồ Cát | Edge | 150 / 149 / 152 / 149 / 154 | 7.9 / 8.8 / 7.7 / 9.6 / 8 | 0 |
| Đồi Đồng Hồ Cát | Electron | 151 / 151 / 58 / 148 / 63 | 7.9 / 7.8 / 21.6 / 9.3 / 20.8 | 1 |
| Làng Mộng | Edge | 133 / 148 / 150 / 140 / 148 | 16 / 7.9 / 8.1 / 11.5 / 8.3 | 0 |
| Làng Mộng | Electron | 147 / 145 / 60 / 63 / 64 | 8.6 / 9.6 / 22.3 / 21.9 / 18.2 | 0 |
| Rừng Bóng | Edge | 150 / 138 / 151 / 142 / 149 | 8 / 10.7 / 7.9 / 9.7 / 8.2 | 0 |
| Rừng Bóng | Electron | 149 / 151 / 60 / 63 / 64 | 8.4 / 8.4 / 22 / 21.6 / 20.3 | 0 |
| Bến Gió Lên | Edge | 150 / 148 / 152 / 149 / 150 | 8.3 / 8.1 / 8 / 9.5 / 8.8 | 0 |
| Bến Gió Lên | Electron | 148 / 149 / 60 / 63 / 64 | 8 / 8 / 21.8 / 20.9 / 21.6 | 0 |
| Quần Đảo Neo Xích | Edge | 146 / 147 / 138 / 133 / 131 | 8.6 / 9.4 / 14.6 / 22.7 / 17.8 | 0 |
| Quần Đảo Neo Xích | Electron | 147 / 147 / 59 / 62 / 33 | 7.8 / 7.9 / 22.5 / 22.4 / 202.1 | 2 |
| Đài Chim Gió | Edge | 147 / 149 / 151 / 150 / 150 | 8.4 / 8.8 / 7.8 / 8.7 / 8 | 0 |
| Đài Chim Gió | Electron | 151 / 149 / 48 / 63 / 64 | 7.9 / 8.1 / 88.9 / 22 / 19.4 | 2 |
| Tổ Mây | Edge | 149 / 148 / 149 / 129 / 147 | 8.7 / 8.1 / 8.6 / 19.5 / 9 | 0 |
| Tổ Mây | Electron | 146 / 147 / 61 / 64 / 64 | 10.9 / 9.2 / 23.4 / 21.9 / 19.8 | 0 |
| Cột Thu Lôi | Edge | 150 / 148 / 150 / 143 / 151 | 8.1 / 8 / 7.9 / 11.5 / 7.6 | 0 |
| Cột Thu Lôi | Electron | 148 / 147 / 61 / 62 / 64 | 8 / 8 / 34.2 / 21.3 / 20.9 | 1 |
| Bờ Mai Nứt | Edge | 148 / 149 / 153 / 145 / 20 | 8.3 / 8.5 / 7.9 / 9.6 / 542.2 | 1 |
| Bờ Mai Nứt | Electron | 150 / 150 / 62 / 61 / 64 | 8 / 8.1 / 27.7 / 22.1 / 21.6 | 1 |
| Sống Lưng Rùa | Edge | 147 / 146 / 151 / 148 / 151 | 8.3 / 8.5 / 7.9 / 9.3 / 7.9 | 0 |
| Sống Lưng Rùa | Electron | 150 / 151 / 62 / 63 / 64 | 8.1 / 8 / 22 / 22.5 / 21.5 | 0 |
| Ngọn Cây Mai | Edge | 149 / 149 / 149 / 149 / 150 | 8 / 8.7 / 8.6 / 9.9 / 8 | 0 |
| Ngọn Cây Mai | Electron | 148 / 148 / 64 / 61 / 64 | 8.1 / 7.9 / 21.7 / 22.2 / 20.4 | 0 |
| Hốc Hóa Thạch | Edge | 129 / 149 / 127 / 148 / 151 | 14.1 / 7.9 / 19.6 / 11.1 / 7.9 | 0 |
| Hốc Hóa Thạch | Electron | 146 / 151 / 143 / 62 / 64 | 13.9 / 7.7 / 12 / 21.6 / 20.9 | 0 |
| Vực Sạt Lở | Edge | 134 / 149 / 155 / 131 / 149 | 20.3 / 9.2 / 7.7 / 19.4 / 7.7 | 0 |
| Vực Sạt Lở | Electron | 150 / 151 / 150 / 62 / 63 | 7.8 / 7.9 / 8.1 / 21.4 / 21.4 | 0 |

## Xác minh

Bản mã qua npm run check trên bản sao riêng theo danh sách tệp commit với 2.918 bài kiểm thử. Chạy lại 52 bài chuyên biệt, kiểm tra tài sản phát hành và 2 E2E Adventure đều đạt. Các tệp đang sửa dở ngoài phạm vi không được đưa vào commit.

## Chạy lại

Chạy trên PowerShell từ gốc repo. Dùng thư mục kết quả riêng để bảo toàn các số đo đã lưu. Khởi động máy chủ cục bộ ở cửa sổ thứ nhất.

```powershell
$h = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure'
node --experimental-strip-types "$h/dot-codex-20261220-11/tool/qa11.mjs" (Get-Location).Path
```

Cửa sổ thứ hai dùng cùng biến $h. Đóng máy chủ sau khi đo.

```powershell
$k = "$h/dot-codex-20261220-15"
$env:ANIM_GPU = 'high'
$env:GC14 = '0'
# Trước bước chấm chính có thể đo riêng bằng GC14 trên máy chủ của từng phiên bản.
# Số liệu before lấy từ máy chủ QA chạy bản 701bcfac.
$ids = Get-Content "$k/ids.txt"
$env:GC14 = '1'
node "$k/tool/fps15.mjs" browser after @ids
node "$k/tool/domwalk15.mjs" browser dom-after
node "$k/tool/fallback.mjs"
$env:GC14 = '0'
node "$k/tool/checkHud.mjs"
node "$k/tool/timer.mjs"
node "$k/tool/control.mjs"
node "$k/tool/cycles15.mjs"
foreach ($i in 1..5) {
  foreach ($mode in 'browser','electron') {
    node "$k/tool/fps15.mjs" $mode $i
    if ($LASTEXITCODE) { throw "Lượt đo không hoàn tất" }
  }
}
$env:M2D_TRACE = '1'
foreach ($mode in 'browser','electron') {
  node "$k/tool/trace15.mjs" $mode
}
python -B "$k/tool/report15.py"
```
