# Adventure · N13–N14 trên RTX 3050

Từ `80f43f3a`, nhánh `ui-popup-standard`. Xem [kết quả trước](../dot-codex-20261220-12/NGHIEM-THU.md) và [16 map có cờ ban đầu](../dot-codex-20261220-12/summary.json). Chạy `npm run admin`, mở [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps), chọn **Chơi thử**.

## Kết quả

- 15/41 map đạt cả hai ngưỡng trong cả 10 phiên trên RTX 3050. Edge đạt 33/41 và Electron đạt 19/41.
- Trong 16 map ban đầu, 4 map hết cờ. Còn 12 map gồm Đỉnh Dung Nham, Cổng Tàn Tích, Điện Phong Ấn, Thung Nấm, Thác Rêu, Đường Hầm Cổ, Hầm Mộ Rune, Bãi Vỏ Sò, Rạn San Hô, Vịnh Đắm Tàu, Xưởng Tượng, Làng Mộng.
- Có 14 map ngoài danh sách cũ ghi nhận mẫu chậm trong lần đo này. Danh sách gồm Bìa Rừng, Mỏ Quặng Bỏ Hoang, Đầm Sương, Đèo Gió, Phố Đồng Hồ Tắt, Thư Viện Chìm, Tháp Hải Đăng, Thành Chìm, Hang Xoáy Nước, Cửa Thung Mộng, Đồi Đồng Hồ Cát, Quần Đảo Neo Xích, Sống Lưng Rùa, Ngọn Cây Mai.
- 47/13.470 mẫu không đạt, gồm 10 trên Edge và 37 trên Electron. Có 24 mẫu dưới 60 FPS ở ít nhất một tư thế. Đỉnh dựng khi đo 555 ms. Phép kiểm rời map 6 lần thuộc N15 đợt trước.
- Kết luận chỉ áp dụng cho cấu hình chủ dự án yêu cầu lần này. Chưa xác nhận RTX 2060 hoặc GPU tích hợp theo chuẩn gốc. Các mẫu dài hơn ở phần trace không thay thế bất kỳ kết quả nào của năm lượt. [Số liệu tổng hợp](first-summary.json).

## Phân loại độ trễ

- 29 mẫu có khung trên 25 ms ở 19 map. Trong đó 7 map thuộc danh sách cũ. 7 map chỉ trượt ngưỡng FPS gồm Đỉnh Dung Nham, Thác Rêu, Hầm Mộ Rune, Bãi Vỏ Sò, Thư Viện Chìm, Xưởng Tượng, Đồi Đồng Hồ Cát. Mọi cờ trên đều được giữ trong trang duyệt.
- [Đo nhịp riêng trên Electron ẩn](cadence.json) sau lượt Edge thứ ba. Trên map đầu, trung vị thời gian khung vào khoảng 15,4–15,5 ms khi hẹn giờ ở 165, 200 và 251 FPS. Cả ba đạt khoảng 66 FPS. Thử requestAnimationFrame kèm giới hạn 120 hoặc 165 bằng vòng lặp Phaser đạt 33 FPS. Giữ nguyên cấu hình game. Thử nghiệm này không xác định nguyên nhân của từng lần chậm.
- [Số liệu đợt trước](../dot-codex-20261220-12/summary.json) có 25 mẫu vượt 25 ms và 1 mẫu dưới 60 FPS. Bộ nhớ cấp phát giảm không đảm bảo mọi khung đạt ngưỡng.

## Cấp phát bộ nhớ và kiểm tra hình

- Khi duyệt map dev bằng WebGL, các ảnh của map dùng chung hai ma trận và ghi sáu đỉnh trực tiếp vào bộ đệm của pipeline Phaser. Phaser vẫn quản lý texture, thứ tự vẽ và lệnh xuất bộ đệm. Ảnh cắt, lật, có ma trận cha hoặc hiệu ứng hậu kỳ dùng đường vẽ có sẵn. Không đổi thư viện, dữ liệu map hay điều kiện mở cờ.
- Chỉ cập nhật độ sâu khi thay đổi. Tái sử dụng các điểm trên đường đi của đội đến khi đặt lại vị trí hoặc có bước mới. Lấy danh sách vật tương tác khi vào map. Các tối ưu này cũng dùng cho cảnh Adventure thường.
- [So dữ liệu đỉnh](parity.json) trên 41 map, cùng ảnh và camera, vẽ từng ảnh bằng hai cách, đối chiếu từng từ 32 bit trong 42 từ của mỗi hình. Tổng 22,346 ảnh, 111,475 lượt, 65,550 lượt nước, 4,510 có xoay và 285 có alpha dưới 1. Số sai khác bằng 0. Đây là đối chiếu đầu vào GPU.
- CDP HeapProfiler lấy mẫu mỗi 16 KiB trong 7 giây đứng yên trên mỗi map, kể cả đối tượng đã thu gom. Chia số byte ước lượng cho số lần Phaser vẽ xong. Đây là tốc độ cấp phát ước lượng, không phải RAM hay VRAM thường trú. [Ban đầu](before.json), [thử batchQuad](quad.json), [ghi đỉnh trực tiếp](direct.json), [thêm tối ưu độ sâu và bộ nhớ đệm](after.json).

| Map | Byte/khung trước | Qua batchQuad | Ghi trực tiếp | Sau cùng | Giảm |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chân Núi | 222682 | 239972 | 122115 | 91746 | 58.8% |
| Vịnh Đắm Tàu | 253516 | 268919 | 129285 | 92513 | 63.5% |
| Rừng Sâu | 293206 | 317102 | 173796 | 126975 | 56.7% |
| Làng Mộng | 299215 | 325504 | 152899 | 109188 | 63.5% |

### Khi đội di chuyển

Đo bổ sung ở 16 map ban đầu trong Edge trên RTX 3050. Đội đi qua lại 7 giây tại điểm đầu tiên ngoài chế độ toàn cảnh của từng map. So [trước](walk-before.json) với [sau](walk-after.json) ở cùng vị trí và hướng ban đầu, mỗi lần đều kiểm tra đội thực sự đổi hướng. Lần trước lấy các tệp cảnh từ `80f43f3a` trong thư mục tạm. Lần sau chạy ở `edc0f8f9`. Đây là phép đo cấp phát riêng, không thay cho các lần chấm FPS.

Mức giảm ước tính từ 21.4% đến 63.2%, trung vị 48.4%.

| Map | Byte/khung trước | Sau | Giảm | Số lượt quay về trước / sau |
| --- | ---: | ---: | ---: | ---: |
| Bãi Vỏ Sò | 195798 | 86870 | 55.6% | 17 / 18 |
| Vịnh Đắm Tàu | 246388 | 99139 | 59.8% | 17 / 17 |
| Rạn San Hô | 341651 | 125698 | 63.2% | 17 / 17 |
| Thác Rêu | 136310 | 71084 | 47.9% | 17 / 17 |
| Thung Nấm | 313486 | 246282 | 21.4% | 18 / 17 |
| Chân Núi | 206352 | 83963 | 59.3% | 17 / 17 |
| Đường Hầm Cổ | 111578 | 66031 | 40.8% | 17 / 17 |
| Hầm Mộ Rune | 105385 | 60261 | 42.8% | 17 / 18 |
| Cổng Tàn Tích | 89096 | 56876 | 36.2% | 17 / 17 |
| Điện Phong Ấn | 75310 | 45703 | 39.3% | 17 / 17 |
| Xưởng Tượng | 141261 | 72128 | 48.9% | 17 / 17 |
| Bãi Khung Dệt | 140884 | 62472 | 55.7% | 17 / 17 |
| Làng Mộng | 289369 | 111700 | 61.4% | 17 / 17 |
| Quảng Trường Đài Cạn | 111124 | 51815 | 53.4% | 18 / 17 |
| Lõi Rừng | 82259 | 51387 | 37.5% | 17 / 17 |
| Đỉnh Dung Nham | 101246 | 59402 | 41.3% | 17 / 18 |

## Phép đo

Windows, nguồn điện Online, RTX 3050 với ANGLE Direct3D 11, `ANIM_GPU=high`, khung 1600 × 900. Mỗi môi trường chạy 5 tiến trình riêng, lần lượt đi qua 41 map trong thế giới thử ở bộ nhớ. Kiểm thời gian CPU trước khi chạy. Nếu vượt 3 giây thì dừng lượt. Cửa sổ Edge headless, Electron ẩn dùng thư mục tạm. Tắt giới hạn khung và VSync của trình duyệt như đợt trước. Chỉ đếm khung game vẽ xong, không ước lượng tốc độ màn hình vật lý.

Mỗi lượt có 1.347 điểm. Đặt đội tại ô hợp lệ gần điểm nhất, tránh đi vào cổng. Sau khi nạp mặt nạ và ổn định 2 khung, đo 12 khoảng khung đứng rồi 12 khoảng khi bắt đầu đi, gồm khung nhận lệnh. Mọi mẫu phải có độ dời. Ngưỡng từng tư thế ≥ 60 FPS và khung chậm nhất ≤ 25 ms. Nếu một tư thế vi phạm thì giữ cờ ở map đó. Trong JSON mỗi mẫu lần lượt ghi FPS đứng, ms đỉnh đứng, FPS đi, ms đỉnh đi và độ dời px. Không dùng trung bình giữa phiên để xóa cờ.

| Phiên | CPU (s) | FPS nhỏ nhất | Đỉnh (ms) | Mẫu > 25 ms | Mẫu < 60 FPS | Map đạt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Edge 1](frames-browser-high-1.json) | 0.845 | 73 | 83.3 | 4 | 0 | 37 |
| [Edge 2](frames-browser-high-2.json) | 0.832 | 130 | 23.9 | 0 | 0 | 41 |
| [Edge 3](frames-browser-high-3.json) | 0.809 | 59 | 112.3 | 3 | 1 | 38 |
| [Edge 4](frames-browser-high-4.json) | 0.81 | 82 | 76.5 | 1 | 0 | 40 |
| [Edge 5](frames-browser-high-5.json) | 0.855 | 60 | 123.7 | 2 | 0 | 39 |
| [Electron 1](frames-electron-high-1.json) | 0.89 | 50 | 70.1 | 3 | 19 | 26 |
| [Electron 2](frames-electron-high-2.json) | 0.81 | 45 | 100 | 4 | 1 | 37 |
| [Electron 3](frames-electron-high-3.json) | 0.798 | 43 | 111 | 4 | 3 | 37 |
| [Electron 4](frames-electron-high-4.json) | 0.805 | 60 | 66.6 | 5 | 0 | 36 |
| [Electron 5](frames-electron-high-5.json) | 0.831 | 62 | 54.5 | 3 | 0 | 38 |

## 41 map

Mỗi ô theo môi trường ghi FPS thấp nhất / thời gian khung chậm nhất (ms) trên mọi lượt. Nhãn so với đợt trước.

| Map | Điểm | N13 Edge | N14 Electron | Cờ trên RTX 3050 |
| --- | ---: | ---: | ---: | --- |
| [Bìa Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_edge) | 32 | 145 / 11.1 | 59 / 26.2 | Mới ghi nhận |
| [Rừng Sâu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_deep) | 34 | 147 / 11.8 | 61 / 23.9 | Giữ đạt |
| [Lõi Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_heart) | 32 | 150 / 9.5 | 62 / 22.2 | Hết cờ |
| [Chân Núi](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_foot) | 36 | 138 / 18.1 | 61 / 22.2 | Hết cờ |
| [Mỏ Quặng Bỏ Hoang](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_mine) | 35 | 150 / 9.2 | 59 / 66.6 | Mới ghi nhận |
| [Đỉnh Dung Nham](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_peak) | 31 | 150 / 8.7 | 59 / 22.2 | Vẫn có |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | 35 | 73 / 84.9 | 62 / 36.5 | Vẫn có |
| [Hành Lang Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_hall) | 37 | 130 / 24.6 | 62 / 22.5 | Giữ đạt |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | 28 | 59 / 112.3 | 62 / 22.1 | Vẫn có |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | 37 | 147 / 11.8 | 62 / 34.4 | Vẫn có |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | 35 | 149 / 8.7 | 58 / 22.3 | Vẫn có |
| [Đầm Sương](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_marsh) | 35 | 82 / 76.5 | 61 / 22.9 | Mới ghi nhận |
| [Đèo Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_pass) | 37 | 149 / 8.3 | 59 / 34.4 | Mới ghi nhận |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | 36 | 99 / 48.6 | 60 / 54.5 | Vẫn có |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | 36 | 148 / 11 | 58 / 22.8 | Vẫn có |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | 33 | 150 / 8.6 | 57 / 22.4 | Vẫn có |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | 33 | 60 / 123.7 | 59 / 22.2 | Vẫn có |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | 29 | 147 / 9.7 | 60 / 47.4 | Vẫn có |
| [Phố Đồng Hồ Tắt](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_clock) | 39 | 75 / 80 | 60 / 23.2 | Mới ghi nhận |
| [Quảng Trường Đài Cạn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_fountain) | 34 | 150 / 8.9 | 60 / 21.9 | Hết cờ |
| [Cổng Thành Lớn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_citadel) | 25 | 150 / 8.9 | 60 / 22 | Giữ đạt |
| [Thư Viện Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_library) | 35 | 139 / 16 | 59 / 22.6 | Mới ghi nhận |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | 28 | 89 / 62 | 58 / 22.6 | Mới ghi nhận |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | 29 | 148 / 9 | 59 / 30 | Mới ghi nhận |
| [Hang Xoáy Nước](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_whirl) | 30 | 150 / 10.2 | 59 / 40.7 | Mới ghi nhận |
| [Xưởng Tượng](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_workshop) | 30 | 152 / 8.6 | 59 / 22.1 | Vẫn có |
| [Cửa Thung Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_gate) | 36 | 96 / 57.1 | 60 / 22.4 | Mới ghi nhận |
| [Bãi Khung Dệt](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_loom) | 36 | 150 / 8.6 | 62 / 21.8 | Hết cờ |
| [Đồi Đồng Hồ Cát](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_hill) | 24 | 131 / 15.5 | 59 / 22.7 | Mới ghi nhận |
| [Làng Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_village) | 39 | 130 / 19.5 | 46 / 99.2 | Vẫn có |
| [Rừng Bóng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_shade) | 31 | 150 / 9.2 | 61 / 22.6 | Giữ đạt |
| [Bến Gió Lên](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_landing) | 36 | 147 / 9 | 61 / 22.4 | Giữ đạt |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | 36 | 130 / 23.9 | 62 / 27.8 | Mới ghi nhận |
| [Đài Chim Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_eyrie) | 24 | 148 / 8.1 | 63 / 22 | Giữ đạt |
| [Tổ Mây](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_nest) | 37 | 128 / 21 | 63 / 22.6 | Giữ đạt |
| [Cột Thu Lôi](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_rods) | 28 | 141 / 13.9 | 62 / 21.6 | Giữ đạt |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | 36 | 149 / 9.3 | 63 / 22.2 | Giữ đạt |
| [Sống Lưng Rùa](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_ridge) | 34 | 130 / 14.4 | 45 / 100 | Mới ghi nhận |
| [Ngọn Cây Mai](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_crown) | 26 | 115 / 21.5 | 43 / 111 | Mới ghi nhận |
| [Hốc Hóa Thạch](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_fossil) | 34 | 148 / 9.3 | 62 / 21.6 | Giữ đạt |
| [Vực Sạt Lở](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_slide) | 29 | 148 / 9.7 | 63 / 22.4 | Giữ đạt |

## Các mẫu chưa đạt

Ô tính từ 0 ở góc trái trên. Cột thao tác liệt kê từng tư thế không đạt, hai cột cuối tính chung cả hai tư thế.

| Map | Phiên | Điểm | Ô x, y | Thao tác | Đỉnh (ms) | FPS thấp nhất |
| --- | --- | --- | --- | --- | ---: | ---: |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | Edge 5 | Vòm mai rùa | 40, 23 | đứng 60 FPS, 123.7 ms | 123.7 | 60 |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | Edge 3 | Chỗ rậm 8 | 28, 13 | đứng 59 FPS, 112.3 ms | 112.3 | 59 |
| [Ngọn Cây Mai](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_crown) | Electron 3 | exit_t3_e · mở | 46, 8 | đi 43 FPS, 111 ms | 111 | 43 |
| [Sống Lưng Rùa](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_ridge) | Electron 2 | exit_t2_e · đóng | 62, 20 | đứng 45 FPS, 100 ms | 100 | 45 |
| [Làng Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_village) | Electron 3 | Toàn cảnh | 36, 20 | đứng 46 FPS, 99.2 ms | 99.2 | 46 |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | Edge 5 | Chỗ rậm 1 | 14, 32 | đứng 74 FPS, 84.9 ms | 84.9 | 74 |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | Edge 1 | Chỗ rậm 7 | 44, 26 | đứng 73 FPS, 83.3 ms | 83.3 | 73 |
| [Phố Đồng Hồ Tắt](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_clock) | Edge 1 | Dịch chuyển · đóng | 6, 22 | đứng 75 FPS, 80 ms | 80 | 75 |
| [Đầm Sương](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_marsh) | Edge 4 | Chỗ rậm 1 | 10, 33 | đứng 82 FPS, 76.5 ms | 76.5 | 82 |
| [Đầm Sương](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_marsh) | Edge 1 | Chòi đổ nát | 50, 42 | đứng 85 FPS, 71 ms | 71 | 85 |
| [Sống Lưng Rùa](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_ridge) | Electron 1 | exit_t2_s · mở | 39, 34 | đi 50 FPS, 70.1 ms | 70.1 | 50 |
| [Mỏ Quặng Bỏ Hoang](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_mine) | Electron 4 | exit_m2_south · đóng | 35, 34 | đứng 63 FPS, 66.6 ms | 66.6 | 63 |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | Edge 3 | Dịch chuyển · đóng | 19, 6 | đứng 89 FPS, 62 ms | 62 | 89 |
| [Cửa Thung Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_gate) | Edge 3 | chest_v1_pocket · mở | 55, 27 | đi 96 FPS, 57.1 ms | 57.1 | 96 |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | Electron 5 | exit_n5_west · mở | 1, 21 | đứng 71 FPS, 54.5 ms | 54.5 | 67 |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | Edge 1 | Chỗ rậm 8 | 23, 9 | đứng 99 FPS, 48.6 ms | 48.6 | 99 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | Electron 4 | cover_c3_a | 5, 4 | đứng 68 FPS, 47.4 ms | 47.4 | 68 |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | Electron 4 | gate_n5_metal · đóng | 55, 14 | đứng 71 FPS, 46.3 ms | 46.3 | 66 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | Electron 5 | Chỗ rậm 4 | 41, 26 | đứng 101 FPS, 45.2 ms | 45.2 | 101 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | Electron 2 | Dịch chuyển · đóng | 4, 7 | đứng 68 FPS, 42.9 ms | 42.9 | 64 |
| [Hang Xoáy Nước](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_whirl) | Electron 5 | cover_c5_b | 13, 33 | đi 102 FPS, 40.7 ms | 40.7 | 102 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | Electron 3 | npc_c3_shrine | 35, 10 | đứng 78 FPS, 40.2 ms | 40.2 | 65 |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | Electron 4 | exit_r1_pass · đóng | 27, 34 | đứng 69 FPS, 36.5 ms | 36.5 | 69 |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | Electron 2 | Sau vật lớn | 27, 25 | đi 74 FPS, 34.4 ms | 34.4 | 68 |
| [Đèo Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_pass) | Electron 3 | chest_n4_shelf · đóng | 15, 14 | đứng 59 FPS, 34.4 ms | 34.4 | 59 |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | Electron 4 | chest_c4_b · mở | 27, 28 | đi 72 FPS, 30 ms | 30 | 69 |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | Electron 1 | chest_s2_pocket · đóng | 53, 17 | đứng 67 FPS, 27.8 ms | 27.8 | 65 |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | Electron 2 | chest_c4_vault · mở | 53, 36 | đứng 73 FPS, 26.6 ms | 26.6 | 65 |
| [Bìa Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_edge) | Electron 1 | Sau vật lớn | 11, 32 | đi 125 FPS, 26.2 ms | 26.2 | 125 |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | Electron 1 | Chỗ rậm 3 | 49, 35 | đứng 58 FPS, 21.6 ms | 22.6 | 58 |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | Electron 1 | Cầu chính | 19, 9 | đi 59 FPS, 20.3 ms | 22.2 | 59 |
| [Thư Viện Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_library) | Electron 1 | chest_l4_hidden · đóng | 3, 13 | đứng 59 FPS, 22.1 ms | 22.1 | 59 |
| [Thư Viện Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_library) | Electron 1 | chest_l4_vault · mở | 56, 22 | đi 59 FPS, 21.7 ms | 21.7 | 59 |
| [Đồi Đồng Hồ Cát](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_hill) | Electron 1 | Trước vật lớn | 22, 13 | đứng 59 FPS, 21.6 ms | 21.6 | 59 |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | Electron 1 | chest_c2_bar · mở | 24, 11 | đi 59 FPS, 21.5 ms | 21.5 | 59 |
| [Đỉnh Dung Nham](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_peak) | Electron 1 | Cầu chính | 30, 13 | đi 59 FPS, 21.4 ms | 21.4 | 59 |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | Electron 1 | Chỗ rậm 1 | 65, 25 | đi 58 FPS, 21.4 ms | 21.4 | 58 |
| [Bìa Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_edge) | Electron 1 | chest_f1_meadow · đóng | 24, 6 | đi 59 FPS, 21.2 ms | 21.2 | 59 |
| [Xưởng Tượng](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_workshop) | Electron 1 | Chỗ rậm 5 | 28, 24 | đi 59 FPS, 21.2 ms | 21.2 | 59 |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | Electron 1 | Dịch chuyển · mở | 2, 11 | đi 57 FPS, 21.1 ms | 21.1 | 57 |
| [Hang Xoáy Nước](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_whirl) | Electron 1 | chest_c5_a · mở | 36, 19 | đi 59 FPS, 21.1 ms | 21.1 | 59 |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | Electron 1 | exit_c4_w · đóng | 1, 14 | đứng 59 FPS, 20.9 ms | 20.9 | 59 |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | Electron 1 | Sau vật lớn | 61, 31 | đứng 59 FPS, 20.9 ms | 20.9 | 59 |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | Electron 1 | Bức tường cổ | 33, 22 | đi 58 FPS, 20.8 ms | 20.8 | 58 |
| [Thư Viện Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_library) | Electron 1 | chest_l4_vault · đóng | 56, 22 | đi 59 FPS, 20.7 ms | 20.7 | 59 |
| [Mỏ Quặng Bỏ Hoang](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_mine) | Electron 1 | exit_m2_south · đóng | 35, 34 | đi 59 FPS, 20.4 ms | 20.4 | 59 |
| [Bìa Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_edge) | Electron 1 | chest_f1_hidden · mở | 54, 27 | đi 59 FPS, 20 ms | 20 | 59 |

## Trace đo riêng

Đã chạy lại 46 tổ hợp điểm và môi trường. Đứng 3 giây, đi qua lại 2 giây. Trace qua CDP với `M2D_TRACE=1`, đánh dấu khung Phaser vẽ xong và ghi sự kiện trùng thời gian với các khoảng trên 25 ms. Bật trace làm tăng tải. Xem [Edge](trace-browser.json) và [Electron](trace-electron.json). Không mặc định mọi khoảng trễ là lỗi bộ vẽ hay thu gom rác.

Đo lại có 45/46 tổ hợp đạt hai ngưỡng. Còn 1 tổ hợp chưa đạt gồm Thư Viện Chìm (Electron, chest_l4_vault · mở).

| Map | Môi trường | Điểm | Lượt cũ | FPS đứng | Đỉnh đứng (ms) | FPS đi | Đỉnh đi (ms) |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Rạn San Hô | Edge | Vòm mai rùa | 5 | 156 | 8.7 | 157 | 12.5 |
| Phố Đồng Hồ Tắt | Edge | Dịch chuyển · đóng | 1 | 155 | 8 | 156 | 10 |
| Tháp Hải Đăng | Edge | Dịch chuyển · đóng | 3 | 156 | 8.1 | 156 | 10.7 |
| Đầm Sương | Edge | Chòi đổ nát | 1 | 156 | 8.9 | 156 | 10.8 |
| Đầm Sương | Edge | Chỗ rậm 1 | 4 | 155 | 8 | 156 | 9.1 |
| Đường Hầm Cổ | Edge | Chỗ rậm 8 | 1 | 156 | 7.7 | 156 | 9.6 |
| Cổng Tàn Tích | Edge | Chỗ rậm 7 | 1 | 156 | 7.7 | 156 | 10.1 |
| Cổng Tàn Tích | Edge | Chỗ rậm 1 | 5 | 156 | 7.6 | 157 | 9.6 |
| Điện Phong Ấn | Edge | Chỗ rậm 8 | 3 | 157 | 7.6 | 157 | 10.8 |
| Cửa Thung Mộng | Edge | chest_v1_pocket · mở | 3 | 156 | 8.2 | 157 | 10.3 |
| Bãi Vỏ Sò | Electron | Dịch chuyển · mở | 1 | 157 | 7.7 | 157 | 10.1 |
| Vịnh Đắm Tàu | Electron | Dịch chuyển · đóng | 2 | 156 | 7.8 | 157 | 9.4 |
| Vịnh Đắm Tàu | Electron | npc_c3_shrine | 3 | 155 | 9.9 | 157 | 9.3 |
| Vịnh Đắm Tàu | Electron | cover_c3_a | 4 | 155 | 7.6 | 155 | 12 |
| Vịnh Đắm Tàu | Electron | Chỗ rậm 4 | 5 | 155 | 8.1 | 158 | 11.3 |
| Rạn San Hô | Electron | chest_c2_bar · mở | 1 | 155 | 8.1 | 157 | 10.8 |
| Rạn San Hô | Electron | Cầu chính | 1 | 155 | 7.8 | 157 | 9.6 |
| Thành Chìm | Electron | exit_c4_w · đóng | 1 | 156 | 8.7 | 156 | 10 |
| Thành Chìm | Electron | chest_c4_vault · mở | 2 | 155 | 7.9 | 157 | 10.5 |
| Thành Chìm | Electron | chest_c4_b · mở | 4 | 156 | 7.8 | 156 | 9.7 |
| Hang Xoáy Nước | Electron | chest_c5_a · mở | 1 | 157 | 8.1 | 157 | 10 |
| Hang Xoáy Nước | Electron | cover_c5_b | 5 | 155 | 7.8 | 156 | 9.8 |
| Thư Viện Chìm | Electron | chest_l4_hidden · đóng | 1 | 155 | 8.3 | 156 | 9.3 |
| Thư Viện Chìm | Electron | chest_l4_vault · đóng | 1 | 155 | 7.8 | 156 | 10.8 |
| Thư Viện Chìm | Electron | chest_l4_vault · mở | 1 | 156 | 7.7 | 150 | 77.2 |
| Tháp Hải Đăng | Electron | Sau vật lớn | 1 | 156 | 8.1 | 157 | 11.9 |
| Tháp Hải Đăng | Electron | Chỗ rậm 3 | 1 | 155 | 7.9 | 157 | 10.4 |
| Bìa Rừng | Electron | Sau vật lớn | 1 | 156 | 8 | 157 | 8.9 |
| Bìa Rừng | Electron | chest_f1_hidden · mở | 1 | 156 | 8.2 | 157 | 11.3 |
| Bìa Rừng | Electron | chest_f1_meadow · đóng | 1 | 157 | 7.7 | 158 | 9.4 |
| Thác Rêu | Electron | Chỗ rậm 1 | 1 | 155 | 8 | 157 | 9 |
| Thung Nấm | Electron | Sau vật lớn | 2 | 157 | 7.6 | 157 | 9.7 |
| Mỏ Quặng Bỏ Hoang | Electron | exit_m2_south · đóng | 1 / 4 | 156 | 8.2 | 158 | 10.4 |
| Đèo Gió | Electron | chest_n4_shelf · đóng | 3 | 156 | 9.7 | 156 | 9.1 |
| Đỉnh Dung Nham | Electron | Cầu chính | 1 | 155 | 8.1 | 158 | 9.4 |
| Đường Hầm Cổ | Electron | gate_n5_metal · đóng | 4 | 156 | 8.5 | 157 | 10.4 |
| Đường Hầm Cổ | Electron | exit_n5_west · mở | 5 | 157 | 7.8 | 158 | 10.8 |
| Hầm Mộ Rune | Electron | Bức tường cổ | 1 | 156 | 8.8 | 157 | 9.1 |
| Cổng Tàn Tích | Electron | exit_r1_pass · đóng | 4 | 153 | 8 | 155 | 9.1 |
| Xưởng Tượng | Electron | Chỗ rậm 5 | 1 | 153 | 8 | 154 | 9.5 |
| Đồi Đồng Hồ Cát | Electron | Trước vật lớn | 1 | 154 | 8.1 | 155 | 9.1 |
| Làng Mộng | Electron | Toàn cảnh | 3 | 152 | 10.7 | 155 | 9.6 |
| Quần Đảo Neo Xích | Electron | chest_s2_pocket · đóng | 1 | 152 | 8 | 155 | 9.2 |
| Ngọn Cây Mai | Electron | exit_t3_e · mở | 3 | 153 | 7.9 | 155 | 9.2 |
| Sống Lưng Rùa | Electron | exit_t2_s · mở | 1 | 153 | 8.1 | 155 | 9.4 |
| Sống Lưng Rùa | Electron | exit_t2_e · đóng | 2 | 153 | 8.6 | 155 | 9.3 |

Khi đo riêng trên Electron tại `chest_l4_vault · mở`, khung 515 kéo dài 77,2 ms, trùng với 71,28 ms V8 thu gom bộ nhớ trên luồng chính (MajorGC). Các sự kiện lồng nhau không cộng dồn. Việc trùng thời gian ở lần đo riêng không giải thích được tất cả các mẫu trượt trong 10 phiên. Tần suất khung Electron cũng thay đổi giữa các lần chạy, từ khoảng 66 FPS trong những phiên đầu lên khoảng 156 FPS từ giữa phiên thứ năm.

Đã thử riêng cách nạp ảnh HTMLImageElement thay cho XHR trong phiên duyệt tạm. CDP sau khi lấy mẫu heap tại Chân Núi cho thấy dung lượng lưu bên ngoài heap JS vẫn xấp xỉ 159 MB và heap JS còn sống khoảng 41 MB ở cả hai cách. Giữ trình nạp hiện có. Xem [cách đang dùng](heap13.json) và [thử nạp trực tiếp](heap-element.json). Các tệp chỉ chứa số liệu tổng hợp.

## Số liệu từng phiên

| Map | Môi trường | FPS nhỏ nhất | Đỉnh (ms) | Mẫu chưa đạt |
| --- | --- | --- | --- | ---: |
| Bìa Rừng | Edge | 145 / 150 / 151 / 152 / 151 | 11.1 / 10.8 / 10.5 / 9.7 / 8.5 | 0 |
| Bìa Rừng | Electron | 59 / 63 / 64 / 62 / 64 | 26.2 / 20.3 / 20.5 / 21.3 / 22.2 | 3 |
| Rừng Sâu | Edge | 149 / 153 / 153 / 153 / 147 | 8.9 / 10.2 / 8.6 / 11.8 / 8.8 | 0 |
| Rừng Sâu | Electron | 61 / 63 / 63 / 62 / 63 | 23.9 / 20 / 21.3 / 21.5 / 21.3 | 0 |
| Lõi Rừng | Edge | 150 / 153 / 152 / 153 / 151 | 9.5 / 8.5 / 8.1 / 7.9 / 8.3 | 0 |
| Lõi Rừng | Electron | 62 / 64 / 63 / 63 / 62 | 21.6 / 21.7 / 21.2 / 20.3 / 22.2 | 0 |
| Chân Núi | Edge | 151 / 152 / 155 / 138 / 150 | 10.2 / 8.5 / 8.9 / 18.1 / 9 | 0 |
| Chân Núi | Electron | 62 / 63 / 64 / 61 / 64 | 22.2 / 20.7 / 21.2 / 21.8 / 20.1 | 0 |
| Mỏ Quặng Bỏ Hoang | Edge | 151 / 155 / 153 / 153 / 150 | 8 / 9.2 / 8.4 / 7.9 / 7.7 | 0 |
| Mỏ Quặng Bỏ Hoang | Electron | 59 / 64 / 64 / 62 / 63 | 22 / 21.1 / 22.3 / 66.6 / 21.5 | 2 |
| Đỉnh Dung Nham | Edge | 151 / 156 / 155 / 154 / 150 | 7.8 / 8.7 / 7.8 / 8 / 8.4 | 0 |
| Đỉnh Dung Nham | Electron | 59 / 64 / 63 / 62 / 63 | 22.2 / 18.8 / 21.4 / 21.5 / 21.3 | 1 |
| Cổng Tàn Tích | Edge | 73 / 156 / 154 / 155 / 74 | 83.3 / 8.9 / 8.4 / 8.6 / 84.9 | 2 |
| Cổng Tàn Tích | Electron | 62 / 63 / 64 / 62 / 64 | 23.8 / 21.4 / 21.4 / 36.5 / 22.1 | 1 |
| Hành Lang Rune | Edge | 130 / 147 / 153 / 155 / 151 | 24.6 / 12.2 / 8.1 / 8.5 / 8.2 | 0 |
| Hành Lang Rune | Electron | 62 / 64 / 63 / 62 / 62 | 22.5 / 22.3 / 21.4 / 22.1 / 21.8 | 0 |
| Điện Phong Ấn | Edge | 151 / 153 / 59 / 154 / 150 | 8.5 / 8.6 / 112.3 / 8 / 9.3 | 1 |
| Điện Phong Ấn | Electron | 62 / 64 / 64 / 62 / 63 | 21.5 / 20.5 / 20.9 / 22.1 / 20.7 | 0 |
| Thung Nấm | Edge | 147 / 149 / 148 / 152 / 148 | 9 / 9.4 / 11.8 / 8.3 / 9.2 | 0 |
| Thung Nấm | Electron | 62 / 63 / 62 / 62 / 63 | 21.7 / 34.4 / 21.8 / 22.1 / 22 | 1 |
| Thác Rêu | Edge | 152 / 149 / 154 / 154 / 149 | 8.7 / 8.1 / 8.3 / 7.9 / 8 | 0 |
| Thác Rêu | Electron | 58 / 64 / 63 / 64 / 65 | 22.3 / 19.2 / 21.7 / 21.4 / 20.7 | 1 |
| Đầm Sương | Edge | 85 / 151 / 155 / 82 / 152 | 71 / 8.3 / 7.9 / 76.5 / 8.2 | 2 |
| Đầm Sương | Electron | 61 / 64 / 64 / 63 / 147 | 22.9 / 19.5 / 21.7 / 21.7 / 9.7 | 0 |
| Đèo Gió | Edge | 149 / 151 / 153 / 152 / 151 | 8.3 / 7.9 / 7.7 / 7.6 / 8 | 0 |
| Đèo Gió | Electron | 63 / 63 / 59 / 61 / 62 | 21.2 / 21.9 / 34.4 / 21.4 / 22.2 | 1 |
| Đường Hầm Cổ | Edge | 99 / 156 / 156 / 155 / 149 | 48.6 / 8.6 / 9.3 / 9.2 / 8.1 | 1 |
| Đường Hầm Cổ | Electron | 60 / 64 / 64 / 63 / 62 | 21.8 / 18.8 / 20.2 / 46.3 / 54.5 | 2 |
| Hầm Mộ Rune | Edge | 148 / 150 / 155 / 151 / 150 | 8.7 / 11 / 8 / 9.6 / 8.3 | 0 |
| Hầm Mộ Rune | Electron | 58 / 62 / 63 / 62 / 63 | 22.5 / 20.5 / 21.3 / 22.1 / 22.8 | 1 |
| Bãi Vỏ Sò | Edge | 150 / 155 / 152 / 152 / 151 | 8.6 / 7.8 / 7.7 / 8.3 / 8.1 | 0 |
| Bãi Vỏ Sò | Electron | 57 / 63 / 64 / 61 / 64 | 22.1 / 21.5 / 21.7 / 22.4 / 21.7 | 1 |
| Rạn San Hô | Edge | 150 / 151 / 153 / 151 / 60 | 8.1 / 8 / 7.7 / 8.1 / 123.7 | 1 |
| Rạn San Hô | Electron | 59 / 64 / 63 / 64 / 63 | 22.2 / 19.9 / 21.3 / 22.1 / 21.8 | 2 |
| Vịnh Đắm Tàu | Edge | 147 / 152 / 154 / 154 / 148 | 8.4 / 8.3 / 8.1 / 9.7 / 9.7 | 0 |
| Vịnh Đắm Tàu | Electron | 60 / 63 / 64 / 64 / 80 | 22.5 / 42.9 / 40.2 / 47.4 / 45.2 | 4 |
| Phố Đồng Hồ Tắt | Edge | 75 / 153 / 155 / 152 / 151 | 80 / 8.6 / 8.1 / 8.1 / 8.3 | 1 |
| Phố Đồng Hồ Tắt | Electron | 60 / 64 / 64 / 63 / 151 | 23.2 / 21.7 / 21.6 / 22.3 / 8.4 | 0 |
| Quảng Trường Đài Cạn | Edge | 150 / 155 / 154 / 153 / 152 | 7.8 / 7.7 / 8.9 / 8.6 / 8.4 | 0 |
| Quảng Trường Đài Cạn | Electron | 60 / 62 / 64 / 63 / 149 | 21.9 / 21 / 21.4 / 21.6 / 12.8 | 0 |
| Cổng Thành Lớn | Edge | 150 / 153 / 155 / 155 / 151 | 8.2 / 8.3 / 8.9 / 8.8 / 7.8 | 0 |
| Cổng Thành Lớn | Electron | 60 / 64 / 64 / 62 / 152 | 22 / 21.3 / 20.8 / 21.4 / 8.3 | 0 |
| Thư Viện Chìm | Edge | 139 / 153 / 152 / 150 / 149 | 16 / 8.1 / 8.1 / 8.3 / 8.5 | 0 |
| Thư Viện Chìm | Electron | 59 / 64 / 64 / 61 / 151 | 22.6 / 18.4 / 21.8 / 21.6 / 8.2 | 3 |
| Tháp Hải Đăng | Edge | 152 / 151 / 89 / 152 / 150 | 8.3 / 8 / 62 / 8 / 8 | 1 |
| Tháp Hải Đăng | Electron | 58 / 64 / 64 / 64 / 148 | 22.6 / 21 / 21.4 / 21.5 / 9.7 | 2 |
| Thành Chìm | Edge | 148 / 153 / 152 / 152 / 150 | 8.8 / 9 / 7.8 / 8.1 / 8.5 | 0 |
| Thành Chìm | Electron | 59 / 63 / 63 / 62 / 150 | 22.1 / 26.6 / 20.9 / 30 / 8.3 | 3 |
| Hang Xoáy Nước | Edge | 151 / 152 / 154 / 156 / 150 | 9.8 / 10.2 / 8.1 / 9.1 / 9.8 | 0 |
| Hang Xoáy Nước | Electron | 59 / 62 / 64 / 63 / 102 | 22.5 / 21.9 / 21.7 / 22.2 / 40.7 | 2 |
| Xưởng Tượng | Edge | 152 / 154 / 154 / 155 / 152 | 7.9 / 8 / 7.8 / 7.8 / 8.6 | 0 |
| Xưởng Tượng | Electron | 59 / 64 / 64 / 60 / 149 | 22.1 / 19.2 / 21.5 / 22.1 / 8.7 | 1 |
| Cửa Thung Mộng | Edge | 149 / 154 / 96 / 152 / 134 | 8 / 8 / 57.1 / 7.9 / 13.6 | 1 |
| Cửa Thung Mộng | Electron | 60 / 64 / 64 / 61 / 151 | 22.3 / 19.6 / 22.2 / 22.4 / 10.4 | 0 |
| Bãi Khung Dệt | Edge | 150 / 155 / 153 / 154 / 150 | 8.2 / 7.7 / 8 / 8.6 / 8 | 0 |
| Bãi Khung Dệt | Electron | 62 / 63 / 64 / 62 / 151 | 21.6 / 21.2 / 21.7 / 21.8 / 8 | 0 |
| Đồi Đồng Hồ Cát | Edge | 150 / 131 / 156 / 155 / 151 | 7.8 / 15.5 / 8.1 / 7.8 / 9 | 0 |
| Đồi Đồng Hồ Cát | Electron | 59 / 64 / 64 / 63 / 151 | 22.7 / 20.9 / 21.1 / 21.2 / 8.3 | 1 |
| Làng Mộng | Edge | 148 / 151 / 153 / 130 / 149 | 9.3 / 9.2 / 7.9 / 19.5 / 8.5 | 0 |
| Làng Mộng | Electron | 63 / 63 / 46 / 62 / 150 | 22.3 / 21.6 / 99.2 / 22.1 / 11.8 | 1 |
| Rừng Bóng | Edge | 150 / 152 / 155 / 152 / 151 | 9.2 / 8.4 / 8 / 8.6 / 7.8 | 0 |
| Rừng Bóng | Electron | 61 / 63 / 64 / 62 / 150 | 21.2 / 21 / 21.8 / 22.6 / 8.2 | 0 |
| Bến Gió Lên | Edge | 147 / 152 / 153 / 150 / 149 | 9 / 8.6 / 8.5 / 8.7 / 9 | 0 |
| Bến Gió Lên | Electron | 64 / 64 / 63 / 61 / 151 | 21.5 / 20 / 21 / 22.4 / 8.2 | 0 |
| Quần Đảo Neo Xích | Edge | 148 / 130 / 154 / 149 / 149 | 8.4 / 23.9 / 9.4 / 8.2 / 8.2 | 0 |
| Quần Đảo Neo Xích | Electron | 62 / 64 / 63 / 63 / 149 | 27.8 / 20.3 / 21.8 / 22.2 / 9.5 | 1 |
| Đài Chim Gió | Edge | 150 / 153 / 154 / 151 / 148 | 8.1 / 8.1 / 7.6 / 8 / 8 | 0 |
| Đài Chim Gió | Electron | 64 / 64 / 64 / 63 / 152 | 21 / 20.2 / 20.3 / 22 / 7.7 | 0 |
| Tổ Mây | Edge | 151 / 152 / 128 / 150 / 150 | 8.6 / 8.5 / 21 / 8.5 / 8.6 | 0 |
| Tổ Mây | Electron | 63 / 64 / 63 / 63 / 135 | 20.9 / 21.7 / 21.9 / 22.6 / 14.7 | 0 |
| Cột Thu Lôi | Edge | 151 / 150 / 141 / 149 / 150 | 9.4 / 8 / 13.9 / 8.5 / 7.9 | 0 |
| Cột Thu Lôi | Electron | 63 / 64 / 62 / 64 / 150 | 20.5 / 21.4 / 21.6 / 21.6 / 8.1 | 0 |
| Bờ Mai Nứt | Edge | 150 / 151 / 154 / 149 / 150 | 7.9 / 9.3 / 7.9 / 8 / 7.9 | 0 |
| Bờ Mai Nứt | Electron | 64 / 63 / 63 / 63 / 151 | 22.2 / 21.4 / 22.1 / 21.8 / 7.8 | 0 |
| Sống Lưng Rùa | Edge | 149 / 154 / 144 / 149 / 130 | 8.1 / 7.6 / 12.4 / 8.2 / 14.4 | 0 |
| Sống Lưng Rùa | Electron | 50 / 45 / 64 / 63 / 141 | 70.1 / 100 / 22 / 22.5 / 14.2 | 2 |
| Ngọn Cây Mai | Edge | 115 / 136 / 153 / 150 / 150 | 21.5 / 18.7 / 8.3 / 8.1 / 9.3 | 0 |
| Ngọn Cây Mai | Electron | 64 / 63 / 43 / 63 / 149 | 19.5 / 21.6 / 111 / 22.5 / 7.8 | 1 |
| Hốc Hóa Thạch | Edge | 151 / 156 / 155 / 148 / 151 | 9.3 / 7.5 / 7.6 / 8.1 / 9.1 | 0 |
| Hốc Hóa Thạch | Electron | 63 / 63 / 64 / 62 / 151 | 20.8 / 21.3 / 20.8 / 21.6 / 8 | 0 |
| Vực Sạt Lở | Edge | 149 / 155 / 153 / 150 / 148 | 9.6 / 8 / 8 / 7.8 / 9.7 | 0 |
| Vực Sạt Lở | Electron | 63 / 63 / 64 / 63 / 151 | 20.8 / 17.9 / 21 / 22.4 / 7.8 | 0 |

## Chạy lại

Chạy trên PowerShell từ gốc repo. Dùng thư mục kết quả riêng để bảo toàn các số đo đã lưu. Khởi động máy chủ cục bộ ở cửa sổ thứ nhất.

```powershell
$h = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure'
node --experimental-strip-types "$h/dot-codex-20261220-11/tool/qa11.mjs" (Get-Location).Path
```

Cửa sổ thứ hai dùng cùng biến $h. Đóng máy chủ sau khi đo.

```powershell
$k = "$h/dot-codex-20261220-13"
$env:ANIM_GPU = 'high'
node "$k/tool/parity.mjs"
node "$k/tool/memory13.mjs" after
node "$k/tool/walk13.mjs" after
node "$k/tool/heap13.mjs"
node "$k/tool/heap13.mjs" element
node "$k/tool/cadence.mjs"
foreach ($i in 1..5) {
  foreach ($mode in 'browser','electron') {
    node "$k/tool/fps13.mjs" $mode $i
    if ($LASTEXITCODE) { throw "Lượt đo không hoàn tất" }
  }
}
$env:M2D_TRACE = '1'
foreach ($mode in 'browser','electron') {
  node "$k/tool/trace13.mjs" $mode
}
python -B "$k/tool/report13.py"
```
