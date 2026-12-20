# Adventure · Thu gom bộ nhớ V8 và N13–N14 trên RTX 3050

Mốc gốc [553c2151](../dot-codex-20261220-13/NGHIEM-THU.md) trên nhánh `ui-popup-standard`. Bản duyệt sau hai mốc sửa mã `7a93fc78` và `696cf465`. Xem [số liệu tổng hợp](summary.json) hoặc mở [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps) sau khi chạy `npm run admin`.

## Kết quả

- 23/41 map đạt trên cả hai môi trường trong 10 lần chạy. Edge đạt 37/41, Electron đạt 25/41. Đợt trước lần lượt là 21, 32 và 25.
- Trong 20 map có cờ trước, 13 map hết cờ gồm Đỉnh Dung Nham, Thác Rêu, Đầm Sương, Hầm Mộ Rune, Phố Đồng Hồ Tắt, Thư Viện Chìm, Tháp Hải Đăng, Cửa Thung Mộng, Quần Đảo Neo Xích, Tổ Mây, Cột Thu Lôi, Bờ Mai Nứt, Hốc Hóa Thạch.
- Còn 7 map trong danh sách cũ có cờ gồm Rừng Sâu, Điện Phong Ấn, Thung Nấm, Đường Hầm Cổ, Bãi Vỏ Sò, Vịnh Đắm Tàu, Thành Chìm.
- Thêm 11 map ghi nhận mẫu không đạt gồm Lõi Rừng, Chân Núi, Mỏ Quặng Bỏ Hoang, Cổng Tàn Tích, Hành Lang Rune, Đèo Gió, Rạn San Hô, Hang Xoáy Nước, Bãi Khung Dệt, Bến Gió Lên, Đài Chim Gió.
- 26/13.470 mẫu trượt ít nhất một ngưỡng, đợt trước có 32. Edge có 7 mẫu, Electron có 19. Có 26 mẫu vượt 25 ms và 1 mẫu dưới 60 FPS. Một mẫu có thể trượt cả hai ngưỡng.
- Phạm vi máy theo yêu cầu là RTX 3050. Chưa kiểm lại trên RTX 2060 hay GPU tích hợp. Đỉnh tải và dựng khi chấm FPS là 567 ms. [Thử thêm 6 lần mỗi map](cycles.json) có 246 lần đúng map, sau khi rời đều còn 0 texture map, dựng lại chậm nhất 217 ms.

## Kiểm riêng V8 trên 20 map ban đầu

Dùng cùng danh sách và cùng thứ tự, chạy ba phiên riêng trên Edge và hai phiên riêng trên Electron. CDP ghi mốc lúc bắt đầu đổi map và trước khi chạy các điểm trên map, kèm sự kiện thu gom bộ nhớ. Không ép thu gom, không chỉnh cờ V8. Mỗi pha được phân loại theo lúc bắt đầu sự kiện. Khoảng chạy điểm gồm cả đặt đội và ổn định trước khi bấm giờ. Các con số này không thay thế các lượt chấm FPS.

| Bản | CPU (s) | JS (MB) | Heap phía trình duyệt (MB) | Bộ nhớ ngoài JS (MB) | Số MinorGC | MajorGC khi vào map (ms) | MajorGC khi chạy điểm (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| [Edge 553c2151](frames-browser-high-before.json) | 0.806 | 82.3 | 229.6 | 227.6 | 90 | 109.5 / 7.8 | 51.5 |
| [Edge HUD](frames-browser-high-hud.json) | 0.848 | 85.8 | 113.1 | 118.3 | 84 | — | 128.2 / 21.9 |
| [Edge cuối](frames-browser-high-after.json) | 1.112 | 82.3 | 112.7 | 115.1 | 75 | 174.5 | 28.0 |
| [Electron 553c2151](frames-electron-high-before.json) | 0.829 | 115.8 | 125.1 | 199.6 | 109 | 20.9 / 21.7 / 62.9 | 73.6 / 72.3 / 10.1 / 10.4 |
| [Electron cuối](frames-electron-high-after.json) | 0.822 | 113.7 | 105.0 | 80.1 | 110 | 205.3 | 48.7 / 6.2 / 6.8 |

Các cột bộ nhớ là giá trị lớn nhất trong 20 lần lấy mẫu cuối mỗi map theo Runtime.getHeapUsage, lần lượt là usedSize, embedderHeapUsedSize và backingStorageSize. Không cộng các trường này để suy ra RAM của cả tiến trình. Trên Edge, từ bản gốc tới bản cuối, số lần thu gom lớn giảm từ 3 xuống 2. Đỉnh trong lúc chạy điểm giảm từ 51,5 xuống 28,0 ms. Khi vào Vịnh Đắm Tàu có một lần dài 174,5 ms. Tổng thời gian MajorGC trên Edge tăng trong phép thử này. Mỗi bản chỉ có một lần đo chuyên biệt nên chưa đủ cơ sở kết luận thời gian dừng luôn giảm.

Trên Electron, bản cũ có 7 lần MajorGC, trong đó 4 lần khi chạy điểm, đỉnh khi chạy điểm 73.6 ms, đỉnh khi vào map 62.9 ms. Bản cuối có 4 lần MajorGC, trong đó 3 lần khi chạy điểm, đỉnh khi chạy điểm 48.7 ms, đỉnh khi vào map 205.3 ms. Số đo thay đổi theo từng phiên, đặc biệt với cửa sổ ẩn.

Đợt chấm điểm chính không bật thu sự kiện V8. Cụ thể, điểm ở Rừng Sâu có khung 278,6 ms và 34 FPS trong phiên Electron thứ tư chỉ đạt đỉnh 8,2 ms khi chạy lại. Vịnh Đắm Tàu có bốn mẫu lỗi, cả bốn đều đạt khi kiểm lại riêng. Giữ nguyên các cờ này. Chưa đủ căn cứ để quy tất cả cho V8.

## Các thay đổi và đối chiếu

1. Khi mở phiên duyệt, hoãn tạo 87 ảnh dự phòng cho heo đến khi vào Farm. Bộ đệm lưu ngoài heap JS sau khi lấy mẫu giảm khoảng 87 MiB tại Chân Núi. [Trước](heap-before.json), [sau](heap-defer.json) và [hai lần vào Farm](fallback.json) đều cho phép đối chiếu. Bản chơi thường vẫn tạo ảnh lúc khởi động.
2. Trong lúc duyệt, ngừng dựng lại thanh công cụ của các khu đang ẩn. Khi trở lại, mỗi khu đọc lại trạng thái hiện tại. Bản đồ nhỏ và bản mở rộng tái sử dụng các ô cùng vị trí. Bốn map đầu của tuyến đo ghi nhận số lần tạo phần tử qua createElement và createElementNS giảm từ 80150 xuống 11368. [Trước](domwalk-defer.json) và [sau](domwalk-hud.json). [Kiểm 41 map](hud-parity.json) khớp ô và vị trí đội khi mở rồi đóng bản mở rộng.
3. Bỏ lượt vẽ nằm hẳn ngoài camera trong chế độ duyệt. Thu gọn bộ đệm RGBA của mặt nạ ngay sau khi đọc. [Kiểm 164 góc nhìn](control.json) có 38330 lượt bỏ qua, tất cả đều ngoài khung. Đã kiểm 21532493 giá trị alpha với nguồn. So cặp ảnh đầy đủ có 213 pixel khác trong 222515200, tối đa 1 đơn vị màu, bằng mức lớn nhất khi vẽ hai lần không bỏ ảnh. [Lần kiểm ban đầu](pixels.json).

## Phép đo

Windows, nguồn điện Online, RTX 3050 với ANGLE Direct3D 11, `ANIM_GPU=high`, khung 1600 × 900. Mỗi môi trường chạy 5 tiến trình riêng, lần lượt đi qua 41 map trong thế giới thử ở bộ nhớ. Kiểm thời gian CPU trước khi chạy. Nếu vượt 3 giây thì dừng lượt. Cửa sổ Edge headless, Electron ẩn dùng thư mục tạm. Tắt giới hạn khung và VSync của trình duyệt như đợt trước. Chỉ đếm khung game vẽ xong, không ước lượng tốc độ màn hình vật lý.

Mỗi lượt có 1.347 điểm. Đặt đội tại ô hợp lệ gần điểm nhất, tránh đi vào cổng. Sau khi nạp mặt nạ và ổn định 2 khung, đo 12 khoảng khung đứng rồi 12 khoảng khi bắt đầu đi, gồm khung nhận lệnh. Mọi mẫu phải có độ dời. Ngưỡng từng tư thế ≥ 60 FPS và khung chậm nhất ≤ 25 ms. Nếu một tư thế vi phạm thì giữ cờ ở map đó. Trong JSON mỗi mẫu lần lượt ghi FPS đứng, ms đỉnh đứng, FPS đi, ms đỉnh đi và độ dời px. Không dùng trung bình giữa phiên để xóa cờ.

| Phiên | CPU (s) | FPS nhỏ nhất | Đỉnh (ms) | Mẫu > 25 ms | Mẫu < 60 FPS | Map đạt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Edge 1](frames-browser-high-1.json) | 1.047 | 141 | 18.4 | 0 | 0 | 41 |
| [Edge 2](frames-browser-high-2.json) | 1.044 | 61 | 118.7 | 1 | 0 | 40 |
| [Edge 3](frames-browser-high-3.json) | 0.853 | 69 | 103.4 | 1 | 0 | 40 |
| [Edge 4](frames-browser-high-4.json) | 0.882 | 67 | 104.5 | 2 | 0 | 39 |
| [Edge 5](frames-browser-high-5.json) | 0.941 | 68 | 102.1 | 3 | 0 | 38 |
| [Electron 1](frames-electron-high-1.json) | 1.139 | 62 | 60.9 | 3 | 0 | 38 |
| [Electron 2](frames-electron-high-2.json) | 0.976 | 60 | 77.2 | 5 | 0 | 36 |
| [Electron 3](frames-electron-high-3.json) | 0.85 | 61 | 49.5 | 5 | 0 | 36 |
| [Electron 4](frames-electron-high-4.json) | 0.865 | 34 | 278.6 | 4 | 1 | 37 |
| [Electron 5](frames-electron-high-5.json) | 0.861 | 111 | 37.5 | 2 | 0 | 39 |

## 41 map

Mỗi ô theo môi trường ghi FPS thấp nhất / thời gian khung chậm nhất (ms) trên mọi lượt. Nhãn so với đợt trước.

| Map | Điểm | N13 Edge | N14 Electron | Cờ trên RTX 3050 |
| --- | ---: | ---: | ---: | --- |
| [Bìa Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_edge) | 32 | 136 / 18.4 | 62 / 21.7 | Giữ đạt |
| [Rừng Sâu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_deep) | 34 | 145 / 10.3 | 34 / 278.6 | Vẫn có |
| [Lõi Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_heart) | 32 | 147 / 8.8 | 63 / 35 | Mới ghi nhận |
| [Chân Núi](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_foot) | 36 | 149 / 10.1 | 62 / 60.9 | Mới ghi nhận |
| [Mỏ Quặng Bỏ Hoang](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_mine) | 35 | 148 / 8.6 | 62 / 75.8 | Mới ghi nhận |
| [Đỉnh Dung Nham](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_peak) | 31 | 147 / 8.5 | 63 / 21.8 | Hết cờ |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | 35 | 148 / 9 | 63 / 43 | Mới ghi nhận |
| [Hành Lang Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_hall) | 37 | 148 / 9.8 | 62 / 33.5 | Mới ghi nhận |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | 28 | 150 / 8.6 | 63 / 36.2 | Vẫn có |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | 37 | 145 / 10.7 | 62 / 30.7 | Vẫn có |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | 35 | 141 / 9.4 | 62 / 22.2 | Hết cờ |
| [Đầm Sương](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_marsh) | 35 | 145 / 12.7 | 63 / 23.2 | Hết cờ |
| [Đèo Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_pass) | 37 | 112 / 31.8 | 62 / 22 | Mới ghi nhận |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | 36 | 61 / 118.7 | 62 / 49.5 | Vẫn có |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | 36 | 148 / 9.3 | 62 / 22.5 | Hết cờ |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | 33 | 150 / 8.9 | 62 / 39.8 | Vẫn có |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | 33 | 149 / 9.4 | 63 / 48.6 | Mới ghi nhận |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | 29 | 67 / 104.5 | 63 / 77.2 | Vẫn có |
| [Phố Đồng Hồ Tắt](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_clock) | 39 | 147 / 9 | 61 / 22.6 | Hết cờ |
| [Quảng Trường Đài Cạn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_fountain) | 34 | 149 / 8.7 | 63 / 22.2 | Giữ đạt |
| [Cổng Thành Lớn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_citadel) | 25 | 148 / 8.9 | 62 / 21.7 | Giữ đạt |
| [Thư Viện Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_library) | 35 | 149 / 9.8 | 61 / 23 | Hết cờ |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | 28 | 148 / 9.1 | 63 / 21.8 | Hết cờ |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | 29 | 122 / 27.8 | 63 / 22.7 | Vẫn có |
| [Hang Xoáy Nước](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_whirl) | 30 | 149 / 12.9 | 63 / 36.5 | Mới ghi nhận |
| [Xưởng Tượng](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_workshop) | 30 | 148 / 8.8 | 63 / 24.9 | Giữ đạt |
| [Cửa Thung Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_gate) | 36 | 147 / 9.5 | 60 / 21.8 | Hết cờ |
| [Bãi Khung Dệt](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_loom) | 36 | 147 / 13.4 | 62 / 32.4 | Mới ghi nhận |
| [Đồi Đồng Hồ Cát](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_hill) | 24 | 147 / 12.3 | 62 / 21.8 | Giữ đạt |
| [Làng Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_village) | 39 | 148 / 10.6 | 62 / 22.2 | Giữ đạt |
| [Rừng Bóng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_shade) | 31 | 149 / 9.2 | 61 / 22.3 | Giữ đạt |
| [Bến Gió Lên](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_landing) | 36 | 149 / 9.1 | 62 / 34.7 | Mới ghi nhận |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | 36 | 147 / 9.4 | 62 / 21.8 | Hết cờ |
| [Đài Chim Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_eyrie) | 24 | 150 / 8.5 | 63 / 32 | Mới ghi nhận |
| [Tổ Mây](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_nest) | 37 | 145 / 13.5 | 63 / 22.2 | Hết cờ |
| [Cột Thu Lôi](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_rods) | 28 | 128 / 21.2 | 63 / 24.3 | Hết cờ |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | 36 | 138 / 11 | 63 / 22.4 | Hết cờ |
| [Sống Lưng Rùa](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_ridge) | 34 | 150 / 8.3 | 61 / 22.2 | Giữ đạt |
| [Ngọn Cây Mai](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_crown) | 26 | 147 / 9.9 | 62 / 22.4 | Giữ đạt |
| [Hốc Hóa Thạch](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_fossil) | 34 | 150 / 10 | 61 / 22.1 | Hết cờ |
| [Vực Sạt Lở](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_slide) | 29 | 148 / 8.2 | 63 / 24.8 | Giữ đạt |

## Các mẫu chưa đạt

Ô tính từ 0 ở góc trái trên. Cột thao tác liệt kê từng tư thế không đạt, hai cột cuối tính chung cả hai tư thế.

| Map | Phiên | Điểm | Ô x, y | Thao tác | Đỉnh (ms) | FPS thấp nhất |
| --- | --- | --- | --- | --- | ---: | ---: |
| [Rừng Sâu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_deep) | Electron 4 | exit_f2_south · đóng | 45, 34 | đi 34 FPS, 278.6 ms | 278.6 | 34 |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | Edge 2 | chest_n5_entry · mở | 8, 20 | đi 61 FPS, 118.7 ms | 118.7 | 61 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | Edge 4 | chest_c3_cliff · mở | 12, 27 | đứng 67 FPS, 104.5 ms | 104.5 | 67 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | Edge 3 | Chỗ rậm 4 | 41, 26 | đứng 69 FPS, 103.4 ms | 103.4 | 69 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | Edge 5 | chest_c3_cliff · đóng | 12, 27 | đứng 68 FPS, 102.1 ms | 102.1 | 68 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | Electron 2 | cover_c3_a | 5, 4 | đứng 82 FPS, 77.2 ms | 77.2 | 77 |
| [Mỏ Quặng Bỏ Hoang](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_mine) | Electron 2 | chest_m2_hall · mở | 23, 22 | đứng 77 FPS, 75.8 ms | 75.8 | 65 |
| [Mỏ Quặng Bỏ Hoang](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_mine) | Electron 4 | chest_m2_flooded · đóng | 11, 21 | đứng 85 FPS, 64.5 ms | 64.5 | 85 |
| [Chân Núi](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_foot) | Electron 1 | exit_m1_back · đóng | 1, 29 | đứng 70 FPS, 60.9 ms | 60.9 | 70 |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | Electron 3 | chest_n5_grotto · đóng | 19, 26 | đi 62 FPS, 49.5 ms | 49.5 | 62 |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | Electron 1 | exit_n8_south · đóng | 37, 38 | đứng 73 FPS, 48.6 ms | 48.6 | 71 |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | Electron 3 | Tượng cổ | 35, 9 | đứng 69 FPS, 43 ms | 43 | 69 |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | Electron 3 | Trước vật lớn | 15, 8 | đứng 65 FPS, 39.8 ms | 39.8 | 65 |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | Electron 5 | chest_c2_cave · đóng | 62, 9 | đứng 111 FPS, 37.5 ms | 37.5 | 111 |
| [Hang Xoáy Nước](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_whirl) | Electron 1 | Chỗ rậm 1 | 39, 6 | đi 71 FPS, 36.5 ms | 36.5 | 65 |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | Electron 2 | chest_r3_metal · mở | 6, 2 | đi 67 FPS, 36.2 ms | 36.2 | 67 |
| [Lõi Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_heart) | Electron 3 | chest_forest_heart_3 · đóng | 23, 2 | đứng 64 FPS, 35 ms | 35 | 64 |
| [Bến Gió Lên](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_landing) | Electron 5 | exit_s1_s · đóng | 33, 34 | đứng 113 FPS, 34.7 ms | 34.7 | 113 |
| [Hành Lang Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_hall) | Electron 2 | Chỗ rậm 3 | 49, 8 | đứng 64 FPS, 33.5 ms | 33.5 | 64 |
| [Bãi Khung Dệt](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_loom) | Electron 2 | Chỗ rậm 7 | 59, 28 | đi 63 FPS, 32.4 ms | 32.4 | 63 |
| [Đài Chim Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_eyrie) | Electron 4 | Chỗ rậm 2 | 23, 19 | đứng 107 FPS, 32 ms | 32 | 107 |
| [Đèo Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_pass) | Edge 5 | chest_n4_nook · đóng | 57, 11 | đi 112 FPS, 31.8 ms | 31.8 | 112 |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | Electron 4 | Cầu chính | 21, 18 | đứng 114 FPS, 30.7 ms | 30.7 | 114 |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | Edge 4 | chest_c4_c · mở | 49, 6 | đứng 122 FPS, 27.8 ms | 27.8 | 122 |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | Edge 5 | chest_c4_c · đóng | 49, 6 | đứng 123 FPS, 26.7 ms | 26.7 | 123 |
| [Chân Núi](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_foot) | Electron 3 | Chỗ rậm 3 | 47, 28 | đứng 75 FPS, 25.9 ms | 25.9 | 66 |

## Trace đo riêng

Đã chạy lại 26 tổ hợp điểm và môi trường. Đứng 3 giây, đi qua lại 2 giây. Trace qua CDP với `M2D_TRACE=1`, đánh dấu khung Phaser vẽ xong và ghi sự kiện trùng thời gian với các khoảng trên 25 ms. Bật trace làm tăng tải. Xem [Edge](trace-browser.json) và [Electron](trace-electron.json). Không mặc định mọi khoảng trễ là lỗi bộ vẽ hay thu gom rác.

Đo lại có 24/26 tổ hợp đạt hai ngưỡng. Còn 2 tổ hợp chưa đạt gồm Đường Hầm Cổ (Edge, chest_n5_entry · mở), Lõi Rừng (Electron, chest_forest_heart_3 · đóng).

| Map | Môi trường | Điểm | Lượt cũ | FPS đứng | Đỉnh đứng (ms) | FPS đi | Đỉnh đi (ms) |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Vịnh Đắm Tàu | Edge | Chỗ rậm 4 | 3 | 154 | 8 | 156 | 8.7 |
| Vịnh Đắm Tàu | Edge | chest_c3_cliff · mở | 4 | 154 | 8.3 | 156 | 9.2 |
| Vịnh Đắm Tàu | Edge | chest_c3_cliff · đóng | 5 | 154 | 8.6 | 157 | 8.3 |
| Thành Chìm | Edge | chest_c4_c · mở | 4 | 156 | 8.3 | 156 | 9.3 |
| Thành Chìm | Edge | chest_c4_c · đóng | 5 | 155 | 7.7 | 156 | 7.7 |
| Đèo Gió | Edge | chest_n4_nook · đóng | 5 | 155 | 8.2 | 156 | 8.7 |
| Đường Hầm Cổ | Edge | chest_n5_entry · mở | 2 | 152 | 58.3 | 156 | 9.4 |
| Bãi Vỏ Sò | Electron | Trước vật lớn | 3 | 153 | 8.2 | 154 | 8.9 |
| Vịnh Đắm Tàu | Electron | cover_c3_a | 2 | 153 | 8 | 154 | 8.2 |
| Rạn San Hô | Electron | exit_n8_south · đóng | 1 | 151 | 8.2 | 155 | 9.6 |
| Rạn San Hô | Electron | chest_c2_cave · đóng | 5 | 153 | 8 | 154 | 10.9 |
| Hang Xoáy Nước | Electron | Chỗ rậm 1 | 1 | 153 | 7.9 | 153 | 8.9 |
| Rừng Sâu | Electron | exit_f2_south · đóng | 4 | 152 | 8.2 | 154 | 8.1 |
| Lõi Rừng | Electron | chest_forest_heart_3 · đóng | 3 | 153 | 8.3 | 152 | 39.1 |
| Thung Nấm | Electron | Cầu chính | 4 | 153 | 8 | 155 | 8.2 |
| Chân Núi | Electron | exit_m1_back · đóng | 1 | 154 | 7.8 | 155 | 8.9 |
| Chân Núi | Electron | Chỗ rậm 3 | 3 | 153 | 8.1 | 154 | 7.9 |
| Mỏ Quặng Bỏ Hoang | Electron | chest_m2_hall · mở | 2 | 153 | 7.9 | 153 | 7.9 |
| Mỏ Quặng Bỏ Hoang | Electron | chest_m2_flooded · đóng | 4 | 153 | 7.8 | 156 | 8.4 |
| Đường Hầm Cổ | Electron | chest_n5_grotto · đóng | 3 | 153 | 7.9 | 153 | 13.1 |
| Cổng Tàn Tích | Electron | Tượng cổ | 3 | 153 | 7.8 | 157 | 8.1 |
| Hành Lang Rune | Electron | Chỗ rậm 3 | 2 | 155 | 7.8 | 155 | 8.6 |
| Điện Phong Ấn | Electron | chest_r3_metal · mở | 2 | 156 | 8.2 | 157 | 9.2 |
| Bãi Khung Dệt | Electron | Chỗ rậm 7 | 2 | 66 | 21.4 | 79 | 21.5 |
| Đài Chim Gió | Electron | Chỗ rậm 2 | 4 | 67 | 21.8 | 79 | 21.2 |
| Bến Gió Lên | Electron | exit_s1_s · đóng | 5 | 68 | 21.5 | 81 | 22.1 |

Các khoảng trễ trùng MajorGC trên luồng chính được liệt kê bên dưới. Không cộng thời gian các sự kiện lồng nhau.

| Map | Môi trường | Điểm | Khung | Khung (ms) | MajorGC (ms) |
| --- | --- | --- | ---: | ---: | ---: |
| Đường Hầm Cổ | Edge | chest_n5_entry · mở | 65 | 58.348 | 52.108 |
| Lõi Rừng | Electron | chest_forest_heart_3 · đóng | 636 | 39.094 | 34.401 |


## Số liệu từng phiên

| Map | Môi trường | FPS nhỏ nhất | Đỉnh (ms) | Mẫu chưa đạt |
| --- | --- | --- | --- | ---: |
| Bìa Rừng | Edge | 141 / 136 / 150 / 150 / 149 | 18.4 / 17 / 8 / 9.3 / 9.3 | 0 |
| Bìa Rừng | Electron | 64 / 64 / 63 / 62 / 143 | 21.3 / 21.7 / 21.6 / 21.7 / 8.5 | 0 |
| Rừng Sâu | Edge | 148 / 150 / 150 / 145 / 149 | 9.9 / 8.9 / 9.5 / 9.1 / 10.3 | 0 |
| Rừng Sâu | Electron | 64 / 63 / 62 / 34 / 129 | 22.5 / 22.1 / 21.9 / 278.6 / 16.8 | 1 |
| Lõi Rừng | Edge | 151 / 147 / 151 / 150 / 150 | 8.7 / 8.6 / 8.3 / 8.6 / 8.8 | 0 |
| Lõi Rừng | Electron | 64 / 64 / 63 / 149 / 148 | 22.3 / 21.9 / 35 / 9.1 / 8.1 | 1 |
| Chân Núi | Edge | 149 / 149 / 150 / 151 / 151 | 9.2 / 10.1 / 8.1 / 8.9 / 8.8 | 0 |
| Chân Núi | Electron | 64 / 64 / 62 / 147 / 149 | 60.9 / 21.9 / 25.9 / 9.2 / 9.1 | 2 |
| Mỏ Quặng Bỏ Hoang | Edge | 148 / 151 / 151 / 151 / 151 | 8.6 / 8.2 / 7.7 / 8.1 / 8.1 | 0 |
| Mỏ Quặng Bỏ Hoang | Electron | 63 / 62 / 63 / 85 / 148 | 21.3 / 75.8 / 22.1 / 64.5 / 8.1 | 2 |
| Đỉnh Dung Nham | Edge | 147 / 149 / 149 / 150 / 148 | 8.5 / 8.5 / 7.9 / 8 / 8.1 | 0 |
| Đỉnh Dung Nham | Electron | 64 / 63 / 64 / 147 / 141 | 21.8 / 21.8 / 21.7 / 8.2 / 14.9 | 0 |
| Cổng Tàn Tích | Edge | 150 / 148 / 152 / 152 / 150 | 9 / 8.2 / 8.4 / 8.8 / 8.8 | 0 |
| Cổng Tàn Tích | Electron | 64 / 64 / 63 / 148 / 151 | 21.3 / 22.7 / 43 / 8.8 / 8.8 | 1 |
| Hành Lang Rune | Edge | 148 / 151 / 150 / 152 / 152 | 9.7 / 9.8 / 9.8 / 8.5 / 8.7 | 0 |
| Hành Lang Rune | Electron | 63 / 64 / 62 / 149 / 149 | 21.9 / 33.5 / 22.2 / 8.6 / 8.8 | 1 |
| Điện Phong Ấn | Edge | 151 / 150 / 152 / 150 / 150 | 8.1 / 7.8 / 7.9 / 8.6 / 8 | 0 |
| Điện Phong Ấn | Electron | 64 / 63 / 63 / 149 / 149 | 22.5 / 36.2 / 21.5 / 7.9 / 7.8 | 1 |
| Thung Nấm | Edge | 147 / 153 / 149 / 148 / 145 | 10.7 / 9.1 / 10.2 / 9.3 / 10 | 0 |
| Thung Nấm | Electron | 63 / 64 / 62 / 114 / 149 | 22.8 / 22.2 / 22.5 / 30.7 / 9.6 | 1 |
| Thác Rêu | Edge | 141 / 150 / 150 / 152 / 150 | 9.4 / 7.6 / 7.6 / 8.1 / 8.2 | 0 |
| Thác Rêu | Electron | 64 / 64 / 62 / 147 / 147 | 21.7 / 21.8 / 22.2 / 7.9 / 8.1 | 0 |
| Đầm Sương | Edge | 150 / 152 / 145 / 150 / 150 | 9.5 / 7.7 / 12.7 / 8.3 / 9.2 | 0 |
| Đầm Sương | Electron | 63 / 64 / 63 / 125 / 149 | 21 / 22.5 / 23.2 / 23.1 / 8.1 | 0 |
| Đèo Gió | Edge | 149 / 150 / 151 / 148 / 112 | 9 / 8.1 / 8.9 / 8.1 / 31.8 | 1 |
| Đèo Gió | Electron | 63 / 62 / 64 / 148 / 148 | 21.5 / 21.1 / 22 / 8.8 / 8.2 | 0 |
| Đường Hầm Cổ | Edge | 149 / 61 / 151 / 151 / 151 | 9.6 / 118.7 / 8.6 / 10.6 / 9.6 | 1 |
| Đường Hầm Cổ | Electron | 63 / 64 / 62 / 149 / 148 | 23.2 / 20.5 / 49.5 / 9 / 10.2 | 1 |
| Hầm Mộ Rune | Edge | 148 / 152 / 150 / 151 / 152 | 9.3 / 9.2 / 8.2 / 8.2 / 8.9 | 0 |
| Hầm Mộ Rune | Electron | 62 / 63 / 63 / 147 / 146 | 22.5 / 21 / 22 / 8.5 / 8.3 | 0 |
| Bãi Vỏ Sò | Edge | 151 / 152 / 152 / 152 / 150 | 8.1 / 7.8 / 8.7 / 7.9 / 8.9 | 0 |
| Bãi Vỏ Sò | Electron | 62 / 63 / 62 / 148 / 129 | 22.5 / 21 / 39.8 / 8.7 / 22.6 | 1 |
| Rạn San Hô | Edge | 149 / 151 / 151 / 151 / 149 | 8.6 / 7.8 / 7.8 / 7.8 / 9.4 | 0 |
| Rạn San Hô | Electron | 64 / 64 / 63 / 144 / 111 | 48.6 / 18.7 / 21.7 / 8.7 / 37.5 | 2 |
| Vịnh Đắm Tàu | Edge | 150 / 150 / 69 / 67 / 68 | 9.5 / 9.3 / 103.4 / 104.5 / 102.1 | 3 |
| Vịnh Đắm Tàu | Electron | 64 / 63 / 63 / 63 / 146 | 17.8 / 77.2 / 21.2 / 22.1 / 8 | 1 |
| Phố Đồng Hồ Tắt | Edge | 147 / 152 / 151 / 152 / 150 | 9 / 8.3 / 8 / 8.6 / 8.1 | 0 |
| Phố Đồng Hồ Tắt | Electron | 64 / 62 / 63 / 61 / 148 | 20.2 / 21.8 / 20.8 / 22.6 / 8.3 | 0 |
| Quảng Trường Đài Cạn | Edge | 149 / 152 / 153 / 151 / 150 | 8.7 / 8.1 / 7.6 / 8 / 8.5 | 0 |
| Quảng Trường Đài Cạn | Electron | 64 / 63 / 63 / 64 / 150 | 20.7 / 22.2 / 22.1 / 21.8 / 9.1 | 0 |
| Cổng Thành Lớn | Edge | 148 / 150 / 152 / 151 / 152 | 8.6 / 8.9 / 7.9 / 7.8 / 8.6 | 0 |
| Cổng Thành Lớn | Electron | 63 / 62 / 63 / 64 / 148 | 19.4 / 21.7 / 21.5 / 21.7 / 8.4 | 0 |
| Thư Viện Chìm | Edge | 149 / 151 / 149 / 151 / 149 | 9.8 / 8.4 / 8.3 / 7.8 / 9.5 | 0 |
| Thư Viện Chìm | Electron | 64 / 62 / 61 / 147 / 148 | 22 / 21.5 / 23 / 8.8 / 12.4 | 0 |
| Tháp Hải Đăng | Edge | 148 / 151 / 150 / 151 / 151 | 9.1 / 7.9 / 9 / 7.7 / 7.7 | 0 |
| Tháp Hải Đăng | Electron | 63 / 64 / 63 / 145 / 145 | 21.4 / 21.8 / 21.4 / 8 / 11.7 | 0 |
| Thành Chìm | Edge | 151 / 149 / 149 / 122 / 123 | 10 / 8.9 / 10.2 / 27.8 / 26.7 | 2 |
| Thành Chìm | Electron | 64 / 64 / 63 / 64 / 148 | 21.7 / 21.7 / 22.7 / 22.4 / 8.6 | 0 |
| Hang Xoáy Nước | Edge | 149 / 151 / 152 / 149 / 150 | 12.9 / 7.8 / 8.3 / 8.5 / 9.9 | 0 |
| Hang Xoáy Nước | Electron | 63 / 64 / 63 / 64 / 146 | 36.5 / 21 / 22.2 / 22.5 / 9.1 | 1 |
| Xưởng Tượng | Edge | 148 / 152 / 148 / 152 / 151 | 8.4 / 7.7 / 7.8 / 8.1 / 8.8 | 0 |
| Xưởng Tượng | Electron | 63 / 63 / 63 / 63 / 148 | 21.9 / 24.9 / 21.7 / 22.4 / 8.1 | 0 |
| Cửa Thung Mộng | Edge | 147 / 152 / 147 / 148 / 150 | 9.5 / 8 / 7.8 / 9.1 / 7.7 | 0 |
| Cửa Thung Mộng | Electron | 64 / 60 / 63 / 147 / 148 | 19.3 / 21.6 / 21.8 / 8.4 / 8.6 | 0 |
| Bãi Khung Dệt | Edge | 149 / 149 / 150 / 150 / 147 | 8.3 / 13.4 / 9.4 / 8.5 / 8.2 | 0 |
| Bãi Khung Dệt | Electron | 64 / 62 / 62 / 147 / 148 | 21.3 / 32.4 / 21.4 / 8.3 / 8 | 1 |
| Đồi Đồng Hồ Cát | Edge | 149 / 150 / 151 / 147 / 151 | 9.2 / 8.4 / 7.8 / 12.3 / 8.1 | 0 |
| Đồi Đồng Hồ Cát | Electron | 64 / 62 / 63 / 152 / 151 | 21.5 / 21.8 / 21.5 / 8 / 8.6 | 0 |
| Làng Mộng | Edge | 149 / 152 / 151 / 149 / 148 | 10.6 / 8.9 / 8.6 / 8.2 / 9.4 | 0 |
| Làng Mộng | Electron | 63 / 62 / 62 / 146 / 147 | 21.4 / 21.5 / 22.2 / 8.8 / 11.6 | 0 |
| Rừng Bóng | Edge | 151 / 150 / 151 / 151 / 149 | 9.2 / 8.1 / 9.2 / 9.1 / 8.3 | 0 |
| Rừng Bóng | Electron | 63 / 61 / 63 / 150 / 149 | 21.9 / 22.3 / 21.5 / 8.1 / 8.2 | 0 |
| Bến Gió Lên | Edge | 151 / 149 / 152 / 149 / 150 | 9.1 / 8.3 / 7.9 / 8.6 / 9.1 | 0 |
| Bến Gió Lên | Electron | 64 / 63 / 62 / 147 / 113 | 22.1 / 22.2 / 22 / 9.1 / 34.7 | 1 |
| Quần Đảo Neo Xích | Edge | 148 / 147 / 151 / 147 / 149 | 8.8 / 9.4 / 9 / 8.4 / 8.1 | 0 |
| Quần Đảo Neo Xích | Electron | 64 / 62 / 63 / 144 / 146 | 20.8 / 21.4 / 21.8 / 8.4 / 8.3 | 0 |
| Đài Chim Gió | Edge | 151 / 151 / 152 / 150 / 151 | 8.5 / 8.2 / 7.6 / 7.7 / 7.8 | 0 |
| Đài Chim Gió | Electron | 63 / 63 / 64 / 107 / 149 | 21 / 20.9 / 22.1 / 32 / 8.1 | 1 |
| Tổ Mây | Edge | 149 / 145 / 149 / 147 / 148 | 9 / 13.5 / 8.6 / 10.5 / 8.3 | 0 |
| Tổ Mây | Electron | 64 / 63 / 63 / 145 / 143 | 21 / 21.8 / 22.2 / 9.7 / 13.1 | 0 |
| Cột Thu Lôi | Edge | 152 / 128 / 149 / 146 / 147 | 8.3 / 21.2 / 8 / 12.7 / 8.6 | 0 |
| Cột Thu Lôi | Electron | 63 / 64 / 63 / 123 / 147 | 22.1 / 21.4 / 21.9 / 24.3 / 8.3 | 0 |
| Bờ Mai Nứt | Edge | 147 / 149 / 138 / 149 / 150 | 8.4 / 8.6 / 11 / 8.3 / 7.9 | 0 |
| Bờ Mai Nứt | Electron | 63 / 63 / 63 / 146 / 150 | 21.9 / 21.5 / 22.4 / 8.4 / 7.9 | 0 |
| Sống Lưng Rùa | Edge | 151 / 152 / 150 / 150 / 150 | 7.9 / 7.7 / 8.3 / 7.8 / 8.2 | 0 |
| Sống Lưng Rùa | Electron | 63 / 63 / 61 / 147 / 149 | 21.5 / 21.8 / 22.2 / 8 / 8.2 | 0 |
| Ngọn Cây Mai | Edge | 151 / 147 / 151 / 150 / 147 | 8.7 / 8.9 / 8.8 / 8.1 / 9.9 | 0 |
| Ngọn Cây Mai | Electron | 62 / 64 / 63 / 148 / 149 | 21.7 / 22.4 / 21.4 / 8.7 / 8 | 0 |
| Hốc Hóa Thạch | Edge | 152 / 152 / 152 / 150 / 152 | 10 / 8 / 7.9 / 8.2 / 8.6 | 0 |
| Hốc Hóa Thạch | Electron | 64 / 62 / 61 / 151 / 148 | 21.8 / 22.1 / 21.4 / 7.8 / 7.8 | 0 |
| Vực Sạt Lở | Edge | 148 / 150 / 148 / 149 / 152 | 8.1 / 8.2 / 7.6 / 7.9 / 7.7 | 0 |
| Vực Sạt Lở | Electron | 64 / 63 / 63 / 147 / 148 | 21 / 24.8 / 21 / 10.9 / 8.2 | 0 |

## Xác minh

Đối chiếu ảnh và mặt nạ trước khi chấm FPS. Đã kiểm riêng nhánh bộ đệm dùng chung và môi trường không có API thu nhỏ. Đã chạy kiểm kiểu, lint, kiến trúc, tài sản, kiểm thử tự động, kiểm tài sản phát hành và hai luồng E2E Adventure. Các lần chạy `npm run check` dùng bản sao riêng theo danh sách tệp commit, tránh các tệp đang sửa dở ở thư mục làm việc.

## Chạy lại

Chạy trên PowerShell từ gốc repo. Dùng thư mục kết quả riêng để bảo toàn các số đo đã lưu. Khởi động máy chủ cục bộ ở cửa sổ thứ nhất.

```powershell
$h = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure'
node --experimental-strip-types "$h/dot-codex-20261220-11/tool/qa11.mjs" (Get-Location).Path
```

Cửa sổ thứ hai dùng cùng biến $h. Đóng máy chủ sau khi đo.

```powershell
$k = "$h/dot-codex-20261220-14"
$env:ANIM_GPU = 'high'
$env:GC14 = '0'
# Trước bước chấm chính có thể đo riêng bằng GC14 trên máy chủ của từng phiên bản.
# Để so với mốc gốc, dùng tool/qaBase.mjs ở cổng 5193 thay cho qa11.mjs.
$ids = Get-Content "$k/ids.txt"
$env:GC14 = '1'
node "$k/tool/fps14.mjs" browser after @ids
node "$k/tool/fps14.mjs" electron after @ids
$env:GC14 = '0'
node "$k/tool/checkHud.mjs"
node "$k/tool/control.mjs"
node "$k/tool/cycles14.mjs"
foreach ($i in 1..5) {
  foreach ($mode in 'browser','electron') {
    node "$k/tool/fps14.mjs" $mode $i
    if ($LASTEXITCODE) { throw "Lượt đo không hoàn tất" }
  }
}
$env:M2D_TRACE = '1'
foreach ($mode in 'browser','electron') {
  node "$k/tool/trace14.mjs" $mode
}
python -B "$k/tool/report14.py"
```
