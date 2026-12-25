# Adventure · Hiệu năng bản duyệt và cân bằng

Mốc [c9e47269](../dot-codex-20261220-15/NGHIEM-THU.md), nhánh `ui-popup-standard`. Đo bản `70cd940e` sau hai commit `cf9309d8` và `ce997427`. [Kiểm cân bằng](CAN-BANG.md) · [Chỉ số từng map](summary.json) · [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps).

## Kết quả RTX 3050

- 31/41 map đạt cả N13 và N14, trước đó 29. Edge đạt 35/41 và Electron 35/41, trước đó lần lượt 39 và 29.
- Trong 12 map ban đầu, 10 hết cờ gồm Đèo Gió, Bãi Vỏ Sò, Tháp Hải Đăng, Thành Chìm, Cửa Thung Mộng, Bãi Khung Dệt, Đồi Đồng Hồ Cát, Quần Đảo Neo Xích, Đài Chim Gió, Cột Thu Lôi.
- 2 map cũ còn cờ gồm Thung Nấm, Bờ Mai Nứt. Có 8 map phát sinh cờ gồm Chân Núi, Mỏ Quặng Bỏ Hoang, Cổng Tàn Tích, Điện Phong Ấn, Đường Hầm Cổ, Cổng Thành Lớn, Xưởng Tượng, Bến Gió Lên.
- Có 15 mẫu trượt trên 13.470 mẫu, trước đó 18. Edge có 9, Electron có 6. Trong đó 15 mẫu vượt 25 ms, 3 dưới 60 FPS, có thể trùng nhau. Đỉnh 372.8 ms, trước đó 542,2 ms.
- Thời gian nạp và dựng cao nhất là 359 ms. [Thử rời và vào lại](cycles.json) đúng 246/246 lần, sau khi rời còn 0 texture map, dựng lại tối đa 187 ms.
- Trung vị FPS theo cửa sổ 12 khung trong từng phiên Edge là 159.0 / 158.0 / 156.0 / 156.0 / 157.0, Electron là 153.0 / 155.0 / 67.0 / 70.0 / 154.0. Đây là số mô tả, giữ từng mẫu trượt kể cả khi đo lại đạt. Chưa đo trên RTX 2060 hoặc GPU tích hợp.

## Kiểm lại khi đổi map liên tục

Bờ Mai Nứt chiếm 5/15 mẫu chậm, Xưởng Tượng có 2 mẫu, gồm đỉnh 372,8 ms tại rương mở ô (9, 6) trên Electron. Cả hai map trượt trên cả hai môi trường. Ở khung tương ứng, bộ đo phần cập nhật map ghi 0,2 ms tại Xưởng Tượng và 0,1 ms ở khung 310,6 ms tại Bờ Mai Nứt. Phần đo này chưa bao trọn cả khung Phaser hoặc thời gian chờ GPU. Phiên chính không bật trace, chưa xác định nguyên nhân của các khoảng chậm.

Sau khi đo lại 15/15 điểm riêng, thử thêm bốn vòng qua cả 10 map còn cờ trong mỗi môi trường. Mỗi vòng gồm ba điểm đầu và mọi điểm đã trượt trên mỗi map, loại điểm trùng. Ghi thời gian các khung vẽ xong và sự kiện V8 trên luồng chính, không ép thu gom. 328/328 mẫu đạt trên hai môi trường. [Edge](frames-browser-high-stress.json) thấp nhất 131 FPS, đỉnh 21,5 ms. [Electron](frames-electron-high-stress.json) thấp nhất 133 FPS, đỉnh 19,6 ms. Thu gom lớn nhất 10,3 ms. Các lần thử riêng không tái hiện các khung chậm nên vẫn giữ cờ. Nếu đo thêm, nên ghi lịch luồng và GPU trong chính phiên dài, ưu tiên hai map này.

## Thay đổi và đối chiếu hình

- Khi vẽ các mảnh hình không xoay, dùng lại hai biên trên mỗi trục, giữ các mốc làm tròn Float32 và độ dịch pixel như Phaser. Vẫn tính đủ ma trận nếu có xoay. Màu được ghi thẳng vào bộ đệm 32 bit. [So pixel trực tiếp với Phaser](control.json) ở 164 góc nhìn trên 41 map có chênh tối đa 1 mức màu, bằng đối chứng. Đã kiểm mặt nạ alpha và [bản đồ nhỏ](hud-parity.json).
- Vị trí và tầm chạm của quái dùng chung cho các khung liên tiếp, cập nhật khi quái đổi hình. Vẫn kiểm ngủ, đã hạ, thời gian miễn chạm và khoảng cách tại từng khung. Đối chiếu với phép kiểm tương tác gốc. Bộ vẽ không lặp lệnh đổi trạng thái hiển thị khi không có thay đổi.
- Đo riêng qua HeapProfiler trên Edge khi đứng tại điểm xuất hiện trong 7 giây mỗi map, lấy mẫu mỗi 16 KiB và tính cả đối tượng đã thu gom. Ước tính tổng cấp phát chia số khung từ [39933](before.json) xuống [35916](after.json) byte/khung, giảm 10.1%. Đây là phép lấy mẫu bộ nhớ JS độc lập với lượt chấm, không phải tổng RAM hoặc VRAM. Thay đổi dữ liệu duyệt được chạy trước lần đo bộ nhớ đầu tiên.

| Map | Khung trước | Byte/khung trước | Khung sau | Byte/khung sau |
| --- | ---: | ---: | ---: | ---: |
| Bãi Vỏ Sò | 1099 | 36626 | 1096 | 34541 |
| Đài Chim Gió | 1092 | 47365 | 1094 | 37686 |
| Bãi Khung Dệt | 1088 | 37645 | 1102 | 36683 |
| Bờ Mai Nứt | 1098 | 38118 | 1101 | 34759 |

## Cân bằng

Đã chạy 333.436 trận trong tập so sánh cuối. Với đội chuẩn ở cấp giữa, tỷ lệ thắng trọn tuyến Tàn Tích Cổ tăng 5% lên 43,8% và Thành Đèn Tắt từ 0% lên 58,8%. Số phương án gặp quái dưới 50% thắng khi đánh riêng giảm từ 14 xuống 0. Đội khởi tạo của Chơi thử vẫn chỉ thắng 2/80 trận riêng tại Điện Phong Ấn. Các mức thưởng và giới hạn của phép mô phỏng có trong [báo cáo chi tiết](CAN-BANG.md).

## Phép đo

Windows, nguồn điện Online, RTX 3050 với ANGLE Direct3D 11, `ANIM_GPU=high`, khung 1600 × 900. Mỗi môi trường chạy 5 tiến trình riêng, lần lượt đi qua 41 map trong thế giới thử ở bộ nhớ. Kiểm thời gian CPU trước khi chạy. Nếu vượt 3 giây thì dừng lượt. Cửa sổ Edge headless, Electron ẩn dùng thư mục tạm. Tắt giới hạn khung và VSync của trình duyệt như đợt trước. Chỉ đếm khung game vẽ xong, không ước lượng tốc độ màn hình vật lý.

Mỗi lượt có 1.347 điểm. Đặt đội tại ô hợp lệ gần điểm nhất, tránh đi vào cổng. Sau khi nạp mặt nạ và ổn định 2 khung, đo 12 khoảng khung đứng rồi 12 khoảng khi bắt đầu đi, gồm khung nhận lệnh. Mọi mẫu phải có độ dời. Ngưỡng từng tư thế ≥ 60 FPS và khung chậm nhất ≤ 25 ms. Nếu một tư thế vi phạm thì giữ cờ ở map đó. Trong JSON mỗi mẫu lần lượt ghi FPS đứng, ms đỉnh đứng, FPS đi, ms đỉnh đi và độ dời px. Không dùng trung bình giữa phiên để xóa cờ.

| Phiên | CPU (s) | FPS nhỏ nhất | Đỉnh (ms) | Mẫu > 25 ms | Mẫu < 60 FPS | Map đạt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Edge 1](frames-browser-high-1.json) | 0.849 | 124 | 24.4 | 0 | 0 | 41 |
| [Edge 2](frames-browser-high-2.json) | 0.831 | 77 | 85.8 | 1 | 0 | 40 |
| [Edge 3](frames-browser-high-3.json) | 0.941 | 57 | 137.1 | 1 | 1 | 40 |
| [Edge 4](frames-browser-high-4.json) | 0.871 | 32 | 310.6 | 4 | 1 | 39 |
| [Edge 5](frames-browser-high-5.json) | 0.938 | 80 | 67.2 | 3 | 0 | 38 |
| [Electron 1](frames-electron-high-1.json) | 0.862 | 113 | 32 | 3 | 0 | 38 |
| [Electron 2](frames-electron-high-2.json) | 0.873 | 61 | 41.6 | 1 | 0 | 40 |
| [Electron 3](frames-electron-high-3.json) | 0.852 | 61 | 24.7 | 0 | 0 | 41 |
| [Electron 4](frames-electron-high-4.json) | 0.852 | 22 | 372.8 | 2 | 1 | 39 |
| [Electron 5](frames-electron-high-5.json) | 0.864 | 62 | 23.6 | 0 | 0 | 41 |

## 41 map

Mỗi ô theo môi trường ghi FPS thấp nhất / thời gian khung chậm nhất (ms) trên mọi lượt. Nhãn so với đợt trước.

| Map | Điểm | N13 Edge | N14 Electron | Cờ trên RTX 3050 |
| --- | ---: | ---: | ---: | --- |
| [Bìa Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_edge) | 32 | 147 / 10.3 | 62 / 22.2 | Giữ đạt |
| [Rừng Sâu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_deep) | 34 | 146 / 12.2 | 63 / 24.7 | Giữ đạt |
| [Lõi Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_heart) | 32 | 149 / 8.5 | 63 / 22.6 | Giữ đạt |
| [Chân Núi](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_foot) | 36 | 144 / 13.6 | 63 / 26.5 | Mới ghi nhận |
| [Mỏ Quặng Bỏ Hoang](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_mine) | 35 | 122 / 29 | 62 / 22.3 | Mới ghi nhận |
| [Đỉnh Dung Nham](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_peak) | 31 | 151 / 14.3 | 63 / 24.1 | Giữ đạt |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | 35 | 77 / 85.8 | 61 / 22.2 | Mới ghi nhận |
| [Hành Lang Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_hall) | 37 | 137 / 12 | 62 / 23.6 | Giữ đạt |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | 28 | 149 / 8 | 64 / 32 | Mới ghi nhận |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | 37 | 123 / 27.6 | 62 / 22 | Vẫn có |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | 35 | 133 / 15.9 | 63 / 21.6 | Giữ đạt |
| [Đầm Sương](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_marsh) | 35 | 141 / 14.6 | 62 / 21.6 | Giữ đạt |
| [Đèo Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_pass) | 37 | 128 / 18 | 64 / 22.5 | Hết cờ |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | 36 | 150 / 9.7 | 64 / 25.3 | Mới ghi nhận |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | 36 | 136 / 16 | 63 / 22.4 | Giữ đạt |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | 33 | 151 / 9 | 63 / 22.3 | Hết cờ |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | 33 | 147 / 8.9 | 62 / 21.6 | Giữ đạt |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | 29 | 146 / 14.6 | 63 / 21.6 | Giữ đạt |
| [Phố Đồng Hồ Tắt](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_clock) | 39 | 146 / 8.3 | 62 / 21.5 | Giữ đạt |
| [Quảng Trường Đài Cạn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_fountain) | 34 | 147 / 8.3 | 64 / 22.3 | Giữ đạt |
| [Cổng Thành Lớn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_citadel) | 25 | 151 / 8.6 | 64 / 30.5 | Mới ghi nhận |
| [Thư Viện Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_library) | 35 | 148 / 11.1 | 62 / 21.9 | Giữ đạt |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | 28 | 126 / 24.5 | 61 / 22.2 | Hết cờ |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | 29 | 137 / 10.4 | 63 / 20.9 | Hết cờ |
| [Hang Xoáy Nước](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_whirl) | 30 | 149 / 9 | 63 / 22.1 | Giữ đạt |
| [Xưởng Tượng](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_workshop) | 30 | 57 / 137.1 | 22 / 372.8 | Mới ghi nhận |
| [Cửa Thung Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_gate) | 36 | 150 / 9.6 | 62 / 21.9 | Hết cờ |
| [Bãi Khung Dệt](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_loom) | 36 | 149 / 8.1 | 60 / 21.8 | Hết cờ |
| [Đồi Đồng Hồ Cát](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_hill) | 24 | 127 / 16.6 | 63 / 21.9 | Hết cờ |
| [Làng Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_village) | 39 | 147 / 11.6 | 62 / 22.2 | Giữ đạt |
| [Rừng Bóng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_shade) | 31 | 144 / 11.8 | 63 / 21.6 | Giữ đạt |
| [Bến Gió Lên](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_landing) | 36 | 125 / 26.2 | 63 / 21.5 | Mới ghi nhận |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | 36 | 148 / 9.2 | 62 / 22.4 | Hết cờ |
| [Đài Chim Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_eyrie) | 24 | 150 / 9.2 | 62 / 22.4 | Hết cờ |
| [Tổ Mây](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_nest) | 37 | 140 / 11.2 | 62 / 22.5 | Giữ đạt |
| [Cột Thu Lôi](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_rods) | 28 | 147 / 11.5 | 62 / 22.3 | Hết cờ |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | 36 | 32 / 310.6 | 61 / 41.6 | Vẫn có |
| [Sống Lưng Rùa](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_ridge) | 34 | 149 / 10.6 | 63 / 22.6 | Giữ đạt |
| [Ngọn Cây Mai](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_crown) | 26 | 138 / 18.7 | 63 / 21.9 | Giữ đạt |
| [Hốc Hóa Thạch](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_fossil) | 34 | 149 / 9.6 | 62 / 22.6 | Giữ đạt |
| [Vực Sạt Lở](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_slide) | 29 | 124 / 24.4 | 63 / 22.9 | Giữ đạt |

## Các mẫu chưa đạt

Ô tính từ 0 ở góc trái trên. Cột thao tác liệt kê từng tư thế không đạt, hai cột cuối tính chung cả hai tư thế.

| Map | Phiên | Điểm | Ô x, y | Thao tác | Đỉnh (ms) | FPS thấp nhất |
| --- | --- | --- | --- | --- | ---: | ---: |
| [Xưởng Tượng](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_workshop) | Electron 4 | chest_r5_a · mở | 9, 6 | đứng 22 FPS, 372.8 ms / đi 47 FPS, 100.6 ms | 372.8 | 22 |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | Edge 4 | chest_t1_a · đóng | 5, 11 | đứng 32 FPS, 310.6 ms | 310.6 | 32 |
| [Xưởng Tượng](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_workshop) | Edge 3 | Xuất phát | 33, 5 | đứng 57 FPS, 137.1 ms | 137.1 | 57 |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | Edge 2 | chest_r1_court · đóng | 19, 17 | đứng 77 FPS, 85.8 ms | 85.8 | 77 |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | Edge 4 | Dịch chuyển · mở | 4, 21 | đi 85 FPS, 69.8 ms | 69.8 | 85 |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | Edge 5 | gate_t1_water · mở | 32, 27 | đứng 80 FPS, 67.2 ms | 67.2 | 80 |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | Electron 2 | Dịch chuyển · đóng | 4, 21 | đi 111 FPS, 41.6 ms | 41.6 | 111 |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | Electron 1 | Toàn cảnh | 21, 14 | đi 113 FPS, 32 ms | 32 | 113 |
| [Cổng Thành Lớn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_citadel) | Electron 1 | Sau vật lớn | 34, 8 | đi 117 FPS, 30.5 ms | 30.5 | 117 |
| [Mỏ Quặng Bỏ Hoang](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_mine) | Edge 5 | Chỗ rậm 1 | 24, 19 | đứng 122 FPS, 29 ms | 29 | 122 |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | Edge 5 | Chỗ rậm 6 | 20, 11 | đứng 123 FPS, 27.6 ms | 27.6 | 123 |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | Edge 4 | chest_t1_b · đóng | 25, 22 | đứng 113 FPS, 27.5 ms | 27.5 | 113 |
| [Chân Núi](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_foot) | Electron 1 | Sau vật lớn | 26, 15 | đứng 115 FPS, 26.5 ms | 26.5 | 115 |
| [Bến Gió Lên](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_landing) | Edge 4 | gate_s1_cable · đóng | 56, 16 | đứng 125 FPS, 26.2 ms | 26.2 | 125 |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | Electron 4 | exit_n5_north · đóng | 37, 1 | đi 76 FPS, 25.3 ms | 25.3 | 70 |

## Trace đo riêng

Đã chạy lại 15 tổ hợp điểm và môi trường. Đứng 3 giây, đi qua lại 2 giây. Trace qua CDP với `M2D_TRACE=1`, đánh dấu khung Phaser vẽ xong và ghi sự kiện trùng thời gian với các khoảng trên 25 ms. Bật trace làm tăng tải. Xem [Edge](trace-browser.json) và [Electron](trace-electron.json). Không mặc định mọi khoảng trễ là lỗi bộ vẽ hay thu gom rác.

Đo lại có 15/15 tổ hợp đạt hai ngưỡng. Còn 0 tổ hợp chưa đạt gồm không.

| Map | Môi trường | Điểm | Lượt cũ | FPS đứng | Đỉnh đứng (ms) | FPS đi | Đỉnh đi (ms) |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Thung Nấm | Edge | Chỗ rậm 6 | 5 | 155 | 7.7 | 157 | 7.9 |
| Mỏ Quặng Bỏ Hoang | Edge | Chỗ rậm 1 | 5 | 155 | 7.9 | 156 | 8.1 |
| Cổng Tàn Tích | Edge | chest_r1_court · đóng | 2 | 157 | 8.1 | 158 | 8.1 |
| Xưởng Tượng | Edge | Xuất phát | 3 | 157 | 7.9 | 157 | 7.7 |
| Bến Gió Lên | Edge | gate_s1_cable · đóng | 4 | 156 | 7.9 | 158 | 9.1 |
| Bờ Mai Nứt | Edge | Dịch chuyển · mở | 4 | 156 | 7.4 | 156 | 8 |
| Bờ Mai Nứt | Edge | chest_t1_a · đóng | 4 | 156 | 7.6 | 156 | 8.6 |
| Bờ Mai Nứt | Edge | chest_t1_b · đóng | 4 | 157 | 7.8 | 158 | 8.4 |
| Bờ Mai Nứt | Edge | gate_t1_water · mở | 5 | 156 | 7.9 | 156 | 8.1 |
| Cổng Thành Lớn | Electron | Sau vật lớn | 1 | 157 | 7.7 | 158 | 7.7 |
| Chân Núi | Electron | Sau vật lớn | 1 | 156 | 7.9 | 157 | 8.4 |
| Đường Hầm Cổ | Electron | exit_n5_north · đóng | 4 | 156 | 9 | 156 | 9.6 |
| Điện Phong Ấn | Electron | Toàn cảnh | 1 | 66 | 18.8 | 80 | 20.8 |
| Xưởng Tượng | Electron | chest_r5_a · mở | 4 | 68 | 19.6 | 79 | 21.1 |
| Bờ Mai Nứt | Electron | Dịch chuyển · đóng | 2 | 69 | 20.7 | 78 | 20.6 |

Không ghi nhận khoảng trễ trùng MajorGC trên luồng chính trong lần đo riêng này.


## Số liệu từng phiên

| Map | Môi trường | FPS nhỏ nhất | Đỉnh (ms) | Mẫu chưa đạt |
| --- | --- | --- | --- | ---: |
| Bìa Rừng | Edge | 153 / 147 / 150 / 150 / 152 | 8 / 10.3 / 8.3 / 7.7 / 8.3 | 0 |
| Bìa Rừng | Electron | 149 / 147 / 64 / 62 / 146 | 8.4 / 8.3 / 20.2 / 22.2 / 12.7 | 0 |
| Rừng Sâu | Edge | 148 / 146 / 147 / 150 / 150 | 11.3 / 12.2 / 9.4 / 9.1 / 10 | 0 |
| Rừng Sâu | Electron | 149 / 144 / 64 / 63 / 146 | 11.4 / 8.9 / 24.7 / 21.8 / 11.2 | 0 |
| Lõi Rừng | Edge | 157 / 149 / 150 / 151 / 153 | 7.7 / 8.5 / 8 / 7.8 / 7.4 | 0 |
| Lõi Rừng | Electron | 149 / 151 / 64 / 63 / 148 | 8.3 / 8.6 / 20.3 / 22.6 / 9.5 | 0 |
| Chân Núi | Edge | 144 / 153 / 152 / 149 / 150 | 13.6 / 8.7 / 9.2 / 9.1 / 8.3 | 0 |
| Chân Núi | Electron | 115 / 150 / 63 / 63 / 64 | 26.5 / 9.5 / 19.5 / 21.8 / 21.4 | 1 |
| Mỏ Quặng Bỏ Hoang | Edge | 155 / 155 / 151 / 153 / 122 | 7.6 / 8.6 / 9.5 / 7.9 / 29 | 1 |
| Mỏ Quặng Bỏ Hoang | Electron | 147 / 149 / 62 / 62 / 64 | 8.1 / 7.9 / 21.9 / 22.2 / 22.3 | 0 |
| Đỉnh Dung Nham | Edge | 155 / 154 / 151 / 151 / 151 | 8.1 / 7.6 / 8.7 / 14.3 / 7.6 | 0 |
| Đỉnh Dung Nham | Electron | 148 / 150 / 64 / 63 / 146 | 7.9 / 7.8 / 24.1 / 22.3 / 8 | 0 |
| Cổng Tàn Tích | Edge | 149 / 77 / 149 / 153 / 150 | 8.7 / 85.8 / 8.4 / 8.2 / 8.7 | 1 |
| Cổng Tàn Tích | Electron | 149 / 150 / 64 / 61 / 148 | 8.1 / 8.6 / 21.9 / 22.2 / 8.7 | 0 |
| Hành Lang Rune | Edge | 155 / 137 / 152 / 150 / 152 | 8.5 / 12 / 8.8 / 8 / 7.6 | 0 |
| Hành Lang Rune | Electron | 148 / 132 / 64 / 63 / 62 | 12.1 / 15.2 / 20.2 / 21.9 / 23.6 | 0 |
| Điện Phong Ấn | Edge | 155 / 154 / 149 / 152 / 153 | 8 / 7.4 / 7.7 / 7.6 / 7.6 | 0 |
| Điện Phong Ấn | Electron | 113 / 149 / 64 / 152 / 64 | 32 / 7.8 / 22 / 8 / 21.8 | 1 |
| Thung Nấm | Edge | 152 / 154 / 150 / 152 / 123 | 9.3 / 8.3 / 8.1 / 9.1 / 27.6 | 1 |
| Thung Nấm | Electron | 148 / 147 / 63 / 147 / 62 | 8.7 / 9.6 / 20.9 / 9.9 / 22 | 0 |
| Thác Rêu | Edge | 155 / 155 / 149 / 145 / 133 | 7.5 / 7.8 / 7.9 / 12.5 / 15.9 | 0 |
| Thác Rêu | Electron | 143 / 147 / 64 / 146 / 63 | 10.9 / 7.8 / 21.6 / 8.2 / 21.6 | 0 |
| Đầm Sương | Edge | 153 / 150 / 141 / 149 / 145 | 7.5 / 10.1 / 13.3 / 7.7 / 14.6 | 0 |
| Đầm Sương | Electron | 147 / 147 / 64 / 63 / 62 | 7.9 / 9.1 / 21.6 / 21.6 / 21.4 | 0 |
| Đèo Gió | Edge | 152 / 150 / 149 / 128 / 150 | 8 / 12 / 7.8 / 18 / 8.5 | 0 |
| Đèo Gió | Electron | 147 / 148 / 64 / 64 / 64 | 9.7 / 8.1 / 21.1 / 22.5 / 21 | 0 |
| Đường Hầm Cổ | Edge | 151 / 153 / 151 / 150 / 152 | 8.9 / 8.8 / 9.4 / 9.7 / 7.9 | 0 |
| Đường Hầm Cổ | Electron | 146 / 141 / 64 / 64 / 64 | 8.3 / 14.2 / 20.5 / 25.3 / 18.1 | 1 |
| Hầm Mộ Rune | Edge | 151 / 150 / 150 / 151 / 136 | 8.2 / 10.2 / 9.8 / 7.9 / 16 | 0 |
| Hầm Mộ Rune | Electron | 147 / 149 / 64 / 63 / 139 | 8.7 / 8 / 22 / 22.4 / 12.6 | 0 |
| Bãi Vỏ Sò | Edge | 152 / 151 / 151 / 151 / 151 | 9 / 8.1 / 8.7 / 8.2 / 8.1 | 0 |
| Bãi Vỏ Sò | Electron | 147 / 147 / 64 / 63 / 152 | 8.2 / 8 / 22 / 22.3 / 8.4 | 0 |
| Rạn San Hô | Edge | 154 / 153 / 150 / 148 / 147 | 8.3 / 7.6 / 8.9 / 7.8 / 8 | 0 |
| Rạn San Hô | Electron | 149 / 145 / 64 / 62 / 152 | 7.8 / 10.7 / 21.6 / 21.2 / 9 | 0 |
| Vịnh Đắm Tàu | Edge | 146 / 154 / 150 / 151 / 149 | 14.6 / 7.8 / 7.8 / 8 / 7.9 | 0 |
| Vịnh Đắm Tàu | Electron | 146 / 149 / 64 / 63 / 152 | 8 / 8 / 21.5 / 21.6 / 7.8 | 0 |
| Phố Đồng Hồ Tắt | Edge | 154 / 152 / 146 / 153 / 151 | 7.6 / 7.8 / 8.3 / 8 / 7.6 | 0 |
| Phố Đồng Hồ Tắt | Electron | 148 / 149 / 64 / 62 / 152 | 8 / 8.3 / 21.1 / 21.5 / 7.8 | 0 |
| Quảng Trường Đài Cạn | Edge | 153 / 154 / 147 / 150 / 152 | 8.2 / 7.8 / 8.3 / 8.1 / 7.8 | 0 |
| Quảng Trường Đài Cạn | Electron | 146 / 148 / 64 / 65 / 153 | 8.1 / 8 / 22.3 / 16.3 / 7.8 | 0 |
| Cổng Thành Lớn | Edge | 153 / 153 / 151 / 151 / 152 | 8 / 8.1 / 7.7 / 8.6 / 8 | 0 |
| Cổng Thành Lớn | Electron | 117 / 136 / 64 / 68 / 151 | 30.5 / 14 / 21 / 21.5 / 10 | 1 |
| Thư Viện Chìm | Edge | 150 / 151 / 148 / 151 / 151 | 7.9 / 10.1 / 11.1 / 8.6 / 8.9 | 0 |
| Thư Viện Chìm | Electron | 146 / 149 / 64 / 62 / 149 | 8.1 / 8.3 / 19.5 / 21.9 / 9.4 | 0 |
| Tháp Hải Đăng | Edge | 140 / 154 / 150 / 150 / 126 | 17.8 / 7.9 / 9.2 / 8.7 / 24.5 | 0 |
| Tháp Hải Đăng | Electron | 149 / 149 / 64 / 61 / 147 | 7.9 / 8 / 21.7 / 22.2 / 8.1 | 0 |
| Thành Chìm | Edge | 150 / 154 / 150 / 137 / 151 | 8 / 8.5 / 7.7 / 10.4 / 8 | 0 |
| Thành Chìm | Electron | 148 / 149 / 64 / 63 / 144 | 8.5 / 9.2 / 20.2 / 20.9 / 10.2 | 0 |
| Hang Xoáy Nước | Edge | 154 / 153 / 149 / 152 / 152 | 7.5 / 8.7 / 8.3 / 9 / 8.1 | 0 |
| Hang Xoáy Nước | Electron | 149 / 147 / 63 / 63 / 154 | 7.8 / 7.8 / 22.1 / 21.6 / 7.7 | 0 |
| Xưởng Tượng | Edge | 132 / 155 / 57 / 151 / 152 | 18.7 / 8 / 137.1 / 7.7 / 7.9 | 1 |
| Xưởng Tượng | Electron | 147 / 148 / 61 / 22 / 152 | 8 / 7.9 / 22.4 / 372.8 / 8.4 | 1 |
| Cửa Thung Mộng | Edge | 151 / 154 / 150 / 151 / 150 | 8.6 / 8.1 / 8.1 / 9.6 / 8.3 | 0 |
| Cửa Thung Mộng | Electron | 147 / 143 / 64 / 62 / 147 | 8.1 / 14.7 / 19.8 / 21.9 / 9 | 0 |
| Bãi Khung Dệt | Edge | 153 / 151 / 149 / 152 / 153 | 7.6 / 8.1 / 7.9 / 7.7 / 7.9 | 0 |
| Bãi Khung Dệt | Electron | 148 / 151 / 64 / 60 / 147 | 7.9 / 8.1 / 19.3 / 21.8 / 8.1 | 0 |
| Đồi Đồng Hồ Cát | Edge | 127 / 152 / 151 / 152 / 153 | 16.6 / 9.4 / 8.3 / 8.3 / 7.6 | 0 |
| Đồi Đồng Hồ Cát | Electron | 143 / 149 / 64 / 63 / 147 | 13.6 / 8.1 / 21.9 / 21.9 / 8.1 | 0 |
| Làng Mộng | Edge | 150 / 154 / 149 / 147 / 151 | 11.1 / 8.7 / 7.9 / 11.6 / 8.3 | 0 |
| Làng Mộng | Electron | 148 / 131 / 64 / 62 / 147 | 9.6 / 21.8 / 21.1 / 22.2 / 9.5 | 0 |
| Rừng Bóng | Edge | 152 / 154 / 149 / 146 / 144 | 7.6 / 8.5 / 8.7 / 8.8 / 11.8 | 0 |
| Rừng Bóng | Electron | 149 / 144 / 64 / 63 / 147 | 8.2 / 10.7 / 18.3 / 21.6 / 8.1 | 0 |
| Bến Gió Lên | Edge | 138 / 154 / 149 / 125 / 153 | 18.2 / 7.6 / 8 / 26.2 / 8 | 1 |
| Bến Gió Lên | Electron | 147 / 63 / 64 / 63 / 147 | 8 / 19.2 / 19.5 / 21.5 / 9.9 | 0 |
| Quần Đảo Neo Xích | Edge | 151 / 152 / 148 / 149 / 149 | 9.2 / 8 / 8.7 / 7.8 / 8.2 | 0 |
| Quần Đảo Neo Xích | Electron | 147 / 63 / 63 / 62 / 147 | 10.5 / 21.8 / 22 / 22.4 / 8.3 | 0 |
| Đài Chim Gió | Edge | 155 / 154 / 151 / 151 / 150 | 7.6 / 7.4 / 7.9 / 8.8 / 9.2 | 0 |
| Đài Chim Gió | Electron | 136 / 62 / 149 / 63 / 147 | 13.9 / 21.9 / 7.7 / 22.4 / 8.5 | 0 |
| Tổ Mây | Edge | 154 / 153 / 140 / 149 / 149 | 8.1 / 8 / 11.2 / 8.8 / 10.4 | 0 |
| Tổ Mây | Electron | 149 / 63 / 147 / 62 / 145 | 9 / 21.7 / 8.2 / 22.5 / 9.7 | 0 |
| Cột Thu Lôi | Edge | 156 / 154 / 150 / 149 / 147 | 7.7 / 8.1 / 7.9 / 7.9 / 11.5 | 0 |
| Cột Thu Lôi | Electron | 147 / 63 / 142 / 62 / 147 | 8 / 21.8 / 10.7 / 22.3 / 8 | 0 |
| Bờ Mai Nứt | Edge | 151 / 132 / 149 / 32 / 80 | 11.6 / 13.8 / 8 / 310.6 / 67.2 | 4 |
| Bờ Mai Nứt | Electron | 148 / 61 / 145 / 63 / 144 | 9.5 / 41.6 / 8 / 22.6 / 8 | 1 |
| Sống Lưng Rùa | Edge | 151 / 154 / 149 / 149 / 149 | 10.6 / 9.1 / 9.8 / 9.8 / 9 | 0 |
| Sống Lưng Rùa | Electron | 146 / 148 / 148 / 63 / 148 | 7.9 / 7.9 / 8 / 22.6 / 7.9 | 0 |
| Ngọn Cây Mai | Edge | 152 / 138 / 150 / 149 / 150 | 9.1 / 18.7 / 7.9 / 8.5 / 8 | 0 |
| Ngọn Cây Mai | Electron | 147 / 148 / 146 / 63 / 147 | 10.6 / 8.2 / 8.3 / 21.9 / 9.8 | 0 |
| Hốc Hóa Thạch | Edge | 155 / 153 / 149 / 149 / 149 | 8.5 / 9.6 / 7.7 / 7.7 / 8.8 | 0 |
| Hốc Hóa Thạch | Electron | 140 / 149 / 151 / 62 / 147 | 11.9 / 8.8 / 7.8 / 22.6 / 7.9 | 0 |
| Vực Sạt Lở | Edge | 124 / 155 / 151 / 152 / 150 | 24.4 / 9.3 / 7.7 / 8.3 / 7.9 | 0 |
| Vực Sạt Lở | Electron | 148 / 144 / 152 / 63 / 147 | 7.8 / 10.3 / 11.5 / 22.9 / 8.3 | 0 |

## Xác minh

Đã chạy npm run check theo danh sách tệp ở bản sao riêng, 2.920 bài kiểm thử đạt. Chạy lại 115 bài Adventure, kiểm tra tài sản phát hành và hai E2E Adventure đều qua. Chạy lại từ gốc repo, cửa sổ PowerShell thứ nhất khởi động máy chủ QA cục bộ chỉ dùng thế giới thử.

    $h = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure'
    node --experimental-strip-types "$h/dot-codex-20261220-11/tool/qa11.mjs" (Get-Location).Path

Cửa sổ thứ hai cùng biến $h. Lệnh ghi vào thư mục đo, lưu bản sao trước khi chạy lại.

    $p = "$h/dot-codex-20261220-16"
    $env:ANIM_GPU = 'high'
    $env:GC14 = '0'
    node "$p/tool/checkHud.mjs"
    node "$p/tool/control.mjs"
    node "$p/tool/memory16.mjs" after
    foreach ($i in 1..5) {
      foreach ($mode in 'browser','electron') {
        node "$p/tool/fps16.mjs" $mode $i
        if ($LASTEXITCODE) { throw "Lượt đo không hoàn tất" }
      }
    }
    $env:M2D_TRACE = '1'
    foreach ($mode in 'browser','electron') {
      node "$p/tool/trace16.mjs" $mode
    }
    node "$p/tool/cycles16.mjs"
    # stress.mjs dùng danh sách cờ từ summary.json đã lưu của đợt này.
    foreach ($mode in 'browser','electron') {
      node "$p/tool/stress.mjs" $mode stress
    }
    python -B "$p/tool/report16.py"
