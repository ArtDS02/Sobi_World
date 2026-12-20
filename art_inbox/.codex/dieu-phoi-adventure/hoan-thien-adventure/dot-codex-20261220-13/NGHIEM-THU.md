# Adventure · N13–N14 trên RTX 3050

Từ `80f43f3a`, nhánh `ui-popup-standard`. Xem [kết quả trước](../dot-codex-20261220-12/NGHIEM-THU.md) và [16 map có cờ ban đầu](../dot-codex-20261220-12/summary.json). Chạy `npm run admin`, mở [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps), chọn **Chơi thử**.

## Kết quả

- 21/41 map đạt cả hai ngưỡng trong cả 10 phiên trên RTX 3050. Edge đạt 32/41 và Electron đạt 25/41.
- Trong 16 map ban đầu, 8 map hết cờ. Còn 8 map gồm Đỉnh Dung Nham, Điện Phong Ấn, Thung Nấm, Thác Rêu, Đường Hầm Cổ, Hầm Mộ Rune, Bãi Vỏ Sò, Vịnh Đắm Tàu.
- Có 12 map ngoài danh sách cũ ghi nhận mẫu chậm trong lần đo này. Danh sách gồm Rừng Sâu, Đầm Sương, Phố Đồng Hồ Tắt, Thư Viện Chìm, Tháp Hải Đăng, Thành Chìm, Cửa Thung Mộng, Quần Đảo Neo Xích, Tổ Mây, Cột Thu Lôi, Bờ Mai Nứt, Hốc Hóa Thạch.
- 32/13.470 mẫu không đạt, gồm 12 trên Edge và 20 trên Electron. Có 5 mẫu dưới 60 FPS ở ít nhất một tư thế. Đỉnh dựng khi đo 922 ms. Đã kiểm lại cả vòng đời bộ ảnh vì thay đổi cách vẽ nhãn.
- Kết luận chỉ áp dụng cho cấu hình chủ dự án yêu cầu lần này. Chưa xác nhận RTX 2060 hoặc GPU tích hợp theo chuẩn gốc. Các mẫu dài hơn ở phần trace không thay thế bất kỳ kết quả nào của năm lượt. [Số liệu tổng hợp](summary.json).

## Kiểm lại vòng đời ảnh

[Edge, 6 vòng mỗi map](final/cycles.json) có 246 lần giải phóng và dựng lại đúng map, trong đó 54 lần đang có nền nhãn lưu sẵn. Sau mỗi lần giải phóng, số texture map và số nền nhãn còn lại đều bằng 0. Thời gian dài nhất từ ngừng cảnh tới khi dựng lại là 224 ms. Đỉnh tải và dựng ban đầu ở phép đo riêng này là 473 ms.

## Hai đợt kiểm

- [Đợt đầu ở edc0f8f9](DO-LAN-DAU.md) có 47/13.470 mẫu trượt trên 26 map. Tại Thư Viện Chìm, phép đo riêng trong Electron ghi nhận khung 77,2 ms trùng 71,28 ms V8 thu gom bộ nhớ trên luồng chính. Đây là kết quả riêng của đợt đầu.
- Sau đợt đầu, khi đi ở Thung Nấm, việc dựng lại viền và nền nhãn quái chiếm nhiều cấp phát do Phaser chia hình bo góc thành các tam giác ở mỗi khung. Bản cuối tái sử dụng nền nhãn cùng kích thước trên từng map duyệt và giải phóng cùng bộ ảnh map. Chữ và biểu tượng vẫn dùng cách vẽ cũ. [Ảnh so sánh trước ở trên, sau ở dưới](label.png) cho thấy khác biệt nhỏ ở khử răng cưa đường viền. [Số đo](label.json) có 588 pixel chênh trên 5 đơn vị màu trong vùng 440 × 140, lớn nhất 32. Các ảnh map đọc trực tiếp số đo gốc và tỉ lệ khi có, với đường dự phòng dùng thuộc tính công khai của Phaser.
- Toàn bộ số liệu chấm điểm dưới đây thuộc 10 phiên mới trên bản cuối `f6ee3b03`. Bảng trong trang duyệt dùng riêng đợt này.

## Phân loại độ trễ

- 31 mẫu có khung trên 25 ms ở 19 map. Trong đó 8 map thuộc danh sách cũ. 1 map chỉ trượt ngưỡng FPS gồm Tổ Mây. Mọi cờ trên đều được giữ trong trang duyệt.
- [Đo nhịp riêng trên Electron ẩn](cadence.json) sau lượt Edge thứ ba của đợt đầu. Trên map đầu, trung vị thời gian khung vào khoảng 15,4–15,5 ms khi hẹn giờ ở 165, 200 và 251 FPS. Cả ba đạt khoảng 66 FPS. Thử requestAnimationFrame kèm giới hạn 120 hoặc 165 bằng vòng lặp Phaser đạt 33 FPS. Giữ nguyên cấu hình game. Thử nghiệm này không xác định nguyên nhân của từng lần chậm.
- [Số liệu đợt trước](../dot-codex-20261220-12/summary.json) có 25 mẫu vượt 25 ms và 1 mẫu dưới 60 FPS. Bộ nhớ cấp phát giảm không đảm bảo mọi khung đạt ngưỡng.

## Cấp phát bộ nhớ và kiểm tra hình

- Khi duyệt map dev bằng WebGL, các ảnh của map dùng chung hai ma trận và ghi sáu đỉnh trực tiếp vào bộ đệm của pipeline Phaser. Phaser vẫn quản lý texture, thứ tự vẽ và lệnh xuất bộ đệm. Ảnh cắt, lật, có ma trận cha hoặc hiệu ứng hậu kỳ dùng đường vẽ có sẵn. Không đổi thư viện, dữ liệu map hay điều kiện mở cờ.
- Chỉ cập nhật độ sâu khi thay đổi. Tái sử dụng các điểm trên đường đi của đội đến khi đặt lại vị trí hoặc có bước mới. Lấy danh sách vật tương tác khi vào map. Các tối ưu này cũng dùng cho cảnh Adventure thường.
- [So dữ liệu đỉnh](final/parity.json) trên 41 map, cùng ảnh và camera, vẽ từng ảnh bằng hai cách, đối chiếu từng từ 32 bit trong 42 từ của mỗi hình. Tổng 22,346 ảnh, 111,475 lượt, 65,550 lượt nước, 4,510 có xoay và 285 có alpha dưới 1. Số sai khác bằng 0. Đây là đối chiếu đầu vào GPU.
- CDP HeapProfiler lấy mẫu mỗi 16 KiB trong 7 giây đứng yên trên mỗi map, kể cả đối tượng đã thu gom. Chia số byte ước lượng cho số lần Phaser vẽ xong. Đây là tốc độ cấp phát ước lượng, không phải RAM hay VRAM thường trú. [Ban đầu](before.json), [ghi đỉnh trực tiếp](direct.json), [tối ưu độ sâu và bộ nhớ đệm](after.json), [bản cuối](final/after.json).

| Map | Byte/khung trước | Ghi trực tiếp | Đợt đầu | Sau cùng | Giảm |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chân Núi | 222682 | 122115 | 91746 | 73486 | 67.0% |
| Vịnh Đắm Tàu | 253516 | 129285 | 92513 | 73508 | 71.0% |
| Rừng Sâu | 293206 | 173796 | 126975 | 101869 | 65.3% |
| Làng Mộng | 299215 | 152899 | 109188 | 91072 | 69.6% |

### Khi đội di chuyển

Đo bổ sung ở 16 map ban đầu trong Edge trên RTX 3050. Đội đi qua lại 7 giây tại điểm đầu tiên ngoài chế độ toàn cảnh của từng map. So [trước](walk-before.json) với [sau](walk-final.json) ở cùng vị trí và hướng ban đầu, mỗi lần đều kiểm tra đội thực sự đổi hướng. Lần trước lấy các tệp cảnh từ `80f43f3a` trong thư mục tạm. Lần sau dùng bản cuối. [Số liệu trung gian ở edc0f8f9](walk-after.json). Đây là phép đo cấp phát riêng, không thay cho các lần chấm FPS.

Mức giảm ước tính từ 40.6% đến 78.6%, trung vị 58.6%.

| Map | Byte/khung trước | Sau | Giảm | Số lượt quay về trước / sau |
| --- | ---: | ---: | ---: | ---: |
| Bãi Vỏ Sò | 195798 | 74133 | 62.1% | 17 / 17 |
| Vịnh Đắm Tàu | 246388 | 79403 | 67.8% | 17 / 17 |
| Rạn San Hô | 341651 | 97601 | 71.4% | 17 / 17 |
| Thác Rêu | 136310 | 63101 | 53.7% | 17 / 18 |
| Thung Nấm | 313486 | 66980 | 78.6% | 18 / 17 |
| Chân Núi | 206352 | 69446 | 66.3% | 17 / 17 |
| Đường Hầm Cổ | 111578 | 58591 | 47.5% | 17 / 17 |
| Hầm Mộ Rune | 105385 | 53908 | 48.8% | 17 / 17 |
| Cổng Tàn Tích | 89096 | 52608 | 41.0% | 17 / 17 |
| Điện Phong Ấn | 75310 | 44728 | 40.6% | 17 / 17 |
| Xưởng Tượng | 141261 | 61974 | 56.1% | 17 / 17 |
| Bãi Khung Dệt | 140884 | 52127 | 63.0% | 17 / 18 |
| Làng Mộng | 289369 | 87354 | 69.8% | 17 / 18 |
| Quảng Trường Đài Cạn | 111124 | 43352 | 61.0% | 18 / 17 |
| Lõi Rừng | 82259 | 45457 | 44.7% | 17 / 17 |
| Đỉnh Dung Nham | 101246 | 53799 | 46.9% | 17 / 17 |

## Phép đo

Windows, nguồn điện Online, RTX 3050 với ANGLE Direct3D 11, `ANIM_GPU=high`, khung 1600 × 900. Mỗi môi trường chạy 5 tiến trình riêng, lần lượt đi qua 41 map trong thế giới thử ở bộ nhớ. Kiểm thời gian CPU trước khi chạy. Nếu vượt 3 giây thì dừng lượt. Cửa sổ Edge headless, Electron ẩn dùng thư mục tạm. Tắt giới hạn khung và VSync của trình duyệt như đợt trước. Chỉ đếm khung game vẽ xong, không ước lượng tốc độ màn hình vật lý.

Mỗi lượt có 1.347 điểm. Đặt đội tại ô hợp lệ gần điểm nhất, tránh đi vào cổng. Sau khi nạp mặt nạ và ổn định 2 khung, đo 12 khoảng khung đứng rồi 12 khoảng khi bắt đầu đi, gồm khung nhận lệnh. Mọi mẫu phải có độ dời. Ngưỡng từng tư thế ≥ 60 FPS và khung chậm nhất ≤ 25 ms. Nếu một tư thế vi phạm thì giữ cờ ở map đó. Trong JSON mỗi mẫu lần lượt ghi FPS đứng, ms đỉnh đứng, FPS đi, ms đỉnh đi và độ dời px. Không dùng trung bình giữa phiên để xóa cờ.

| Phiên | CPU (s) | FPS nhỏ nhất | Đỉnh (ms) | Mẫu > 25 ms | Mẫu < 60 FPS | Map đạt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Edge 1](final/frames-browser-high-1.json) | 0.806 | 84 | 64.8 | 1 | 0 | 40 |
| [Edge 2](final/frames-browser-high-2.json) | 0.944 | 22 | 348.2 | 2 | 2 | 39 |
| [Edge 3](final/frames-browser-high-3.json) | 0.982 | 107 | 25.5 | 2 | 0 | 39 |
| [Edge 4](final/frames-browser-high-4.json) | 1.065 | 45 | 186.9 | 4 | 1 | 38 |
| [Edge 5](final/frames-browser-high-5.json) | 0.984 | 60 | 125.9 | 3 | 0 | 38 |
| [Electron 1](final/frames-electron-high-1.json) | 0.8 | 59 | 56.1 | 4 | 1 | 36 |
| [Electron 2](final/frames-electron-high-2.json) | 0.966 | 59 | 107.2 | 10 | 1 | 32 |
| [Electron 3](final/frames-electron-high-3.json) | 0.999 | 69 | 91.2 | 1 | 0 | 40 |
| [Electron 4](final/frames-electron-high-4.json) | 0.97 | 77 | 77.4 | 1 | 0 | 40 |
| [Electron 5](final/frames-electron-high-5.json) | 0.953 | 61 | 54.5 | 3 | 0 | 38 |

## 41 map

Mỗi ô theo môi trường ghi FPS thấp nhất / thời gian khung chậm nhất (ms) trên mọi lượt. Nhãn so với đợt trước.

| Map | Điểm | N13 Edge | N14 Electron | Cờ trên RTX 3050 |
| --- | ---: | ---: | ---: | --- |
| [Bìa Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_edge) | 32 | 132 / 17.6 | 63 / 23 | Giữ đạt |
| [Rừng Sâu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_deep) | 34 | 100 / 45.9 | 62 / 24.1 | Mới ghi nhận |
| [Lõi Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_heart) | 32 | 146 / 10.3 | 62 / 22.2 | Hết cờ |
| [Chân Núi](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_foot) | 36 | 135 / 15.5 | 62 / 21.6 | Hết cờ |
| [Mỏ Quặng Bỏ Hoang](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_mine) | 35 | 126 / 22.2 | 62 / 23.9 | Giữ đạt |
| [Đỉnh Dung Nham](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_peak) | 31 | 134 / 14.5 | 59 / 107.2 | Vẫn có |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | 35 | 143 / 10.1 | 62 / 21.9 | Hết cờ |
| [Hành Lang Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_hall) | 37 | 140 / 11 | 62 / 22.5 | Giữ đạt |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | 28 | 45 / 186.9 | 62 / 27.4 | Vẫn có |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | 37 | 135 / 13.6 | 62 / 29.5 | Vẫn có |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | 35 | 43 / 203.6 | 62 / 47.4 | Vẫn có |
| [Đầm Sương](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_marsh) | 35 | 142 / 13.2 | 62 / 91.2 | Mới ghi nhận |
| [Đèo Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_pass) | 37 | 143 / 11.2 | 62 / 22.7 | Giữ đạt |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | 36 | 132 / 14.4 | 62 / 77.4 | Vẫn có |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | 36 | 22 / 348.2 | 63 / 49.5 | Vẫn có |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | 33 | 60 / 125.9 | 62 / 29.3 | Vẫn có |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | 33 | 143 / 11.6 | 62 / 22 | Hết cờ |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | 29 | 134 / 13 | 62 / 66.9 | Vẫn có |
| [Phố Đồng Hồ Tắt](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_clock) | 39 | 133 / 16.6 | 61 / 26.3 | Mới ghi nhận |
| [Quảng Trường Đài Cạn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_fountain) | 34 | 133 / 15 | 62 / 21.5 | Hết cờ |
| [Cổng Thành Lớn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_citadel) | 25 | 138 / 11.2 | 62 / 21.3 | Giữ đạt |
| [Thư Viện Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_library) | 35 | 107 / 25.1 | 62 / 23.6 | Mới ghi nhận |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | 28 | 85 / 57.9 | 62 / 29.3 | Mới ghi nhận |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | 29 | 146 / 11.8 | 62 / 35.1 | Mới ghi nhận |
| [Hang Xoáy Nước](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_whirl) | 30 | 128 / 18.1 | 62 / 24.3 | Giữ đạt |
| [Xưởng Tượng](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_workshop) | 30 | 142 / 14 | 63 / 21.6 | Hết cờ |
| [Cửa Thung Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_gate) | 36 | 137 / 16.6 | 63 / 28.2 | Mới ghi nhận |
| [Bãi Khung Dệt](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_loom) | 36 | 143 / 11.3 | 62 / 22.1 | Hết cờ |
| [Đồi Đồng Hồ Cát](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_hill) | 24 | 139 / 14.4 | 63 / 23.3 | Giữ đạt |
| [Làng Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_village) | 39 | 129 / 20 | 63 / 22.4 | Hết cờ |
| [Rừng Bóng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_shade) | 31 | 137 / 12.8 | 62 / 23.7 | Giữ đạt |
| [Bến Gió Lên](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_landing) | 36 | 139 / 16.7 | 61 / 22.5 | Giữ đạt |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | 36 | 80 / 65.4 | 62 / 23.2 | Mới ghi nhận |
| [Đài Chim Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_eyrie) | 24 | 121 / 22 | 61 / 22.9 | Giữ đạt |
| [Tổ Mây](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_nest) | 37 | 127 / 18.1 | 59 / 22.2 | Mới ghi nhận |
| [Cột Thu Lôi](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_rods) | 28 | 107 / 27.8 | 62 / 22 | Mới ghi nhận |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | 36 | 129 / 13.1 | 62 / 56.1 | Mới ghi nhận |
| [Sống Lưng Rùa](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_ridge) | 34 | 141 / 11.4 | 62 / 23.2 | Giữ đạt |
| [Ngọn Cây Mai](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_crown) | 26 | 136 / 14.7 | 63 / 22.2 | Giữ đạt |
| [Hốc Hóa Thạch](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_fossil) | 34 | 142 / 9.7 | 62 / 28.6 | Mới ghi nhận |
| [Vực Sạt Lở](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_slide) | 29 | 118 / 19.2 | 62 / 21.8 | Giữ đạt |

## Các mẫu chưa đạt

Ô tính từ 0 ở góc trái trên. Cột thao tác liệt kê từng tư thế không đạt, hai cột cuối tính chung cả hai tư thế.

| Map | Phiên | Điểm | Ô x, y | Thao tác | Đỉnh (ms) | FPS thấp nhất |
| --- | --- | --- | --- | --- | ---: | ---: |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | Edge 2 | Dịch chuyển · mở | 2, 19 | đứng 22 FPS, 348.2 ms | 348.2 | 22 |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | Edge 2 | exit_n2_east · đóng | 70, 28 | đứng 43 FPS, 203.6 ms | 203.6 | 43 |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | Edge 4 | Chỗ rậm 2 | 36, 10 | đi 45 FPS, 186.9 ms | 186.9 | 45 |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | Edge 5 | Chỗ rậm 3 | 41, 14 | đứng 60 FPS, 125.9 ms | 125.9 | 60 |
| [Đỉnh Dung Nham](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_peak) | Electron 2 | chest_m3_hidden · mở | 7, 1 | đứng 59 FPS, 107.2 ms | 107.2 | 59 |
| [Đầm Sương](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_marsh) | Electron 3 | cover_n3_a | 32, 13 | đứng 69 FPS, 91.2 ms | 91.2 | 69 |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | Electron 4 | exit_n5_east · đóng | 70, 25 | đứng 77 FPS, 77.4 ms | 77.4 | 77 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | Electron 2 | cover_c3_a | 5, 4 | đi 77 FPS, 66.9 ms | 66.9 | 77 |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | Edge 4 | Dịch chuyển · đóng | 36, 5 | đi 80 FPS, 65.4 ms | 65.4 | 80 |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | Edge 1 | gate_n2_boulder · đóng | 9, 28 | đứng 84 FPS, 64.8 ms | 64.8 | 84 |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | Edge 5 | Chỗ rậm 6 | 40, 11 | đứng 85 FPS, 57.9 ms | 57.9 | 85 |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | Electron 1 | Sau vật lớn | 60, 8 | đứng 65 FPS, 56.1 ms | 56.1 | 65 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | Electron 5 | chest_c3_shore · đóng | 47, 23 | đứng 66 FPS, 54.5 ms | 54.5 | 66 |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | Electron 5 | gate_n5_earth · mở | 55, 25 | đi 68 FPS, 52.2 ms | 52.2 | 67 |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | Electron 1 | exit_n6_north · đóng | 31, 1 | đứng 92 FPS, 49.5 ms | 49.5 | 92 |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | Electron 1 | Xuất phát | 2, 20 | đứng 100 FPS, 47.4 ms | 47.4 | 100 |
| [Rừng Sâu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_deep) | Edge 5 | chest_f2_boulder · mở | 8, 28 | đứng 100 FPS, 45.9 ms | 45.9 | 100 |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | Electron 5 | Chỗ rậm 5 | 66, 24 | đi 70 FPS, 35.1 ms | 35.1 | 67 |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | Electron 1 | Chỗ rậm 4 | 53, 6 | đứng 119 FPS, 29.5 ms | 29.5 | 119 |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | Electron 2 | chest_c1_dune · đóng | 34, 19 | đứng 62 FPS, 29.3 ms | 29.3 | 62 |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | Electron 2 | chest_l5_b · đóng | 33, 10 | đứng 94 FPS, 29.3 ms | 29.3 | 65 |
| [Hốc Hóa Thạch](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_fossil) | Electron 2 | cover_t4_a | 23, 29 | đi 64 FPS, 28.6 ms | 28.6 | 64 |
| [Cửa Thung Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_gate) | Electron 2 | chest_v1_a · mở | 6, 24 | đi 73 FPS, 28.2 ms | 28.2 | 63 |
| [Cột Thu Lôi](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_rods) | Edge 4 | Chỗ rậm 1 | 22, 13 | đứng 107 FPS, 27.8 ms | 27.8 | 107 |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | Electron 2 | chest_r3_boss · đóng | 34, 13 | đi 64 FPS, 27.4 ms | 27.4 | 64 |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | Electron 2 | exit_n5_north · mở | 37, 1 | đi 64 FPS, 26.9 ms | 26.9 | 64 |
| [Phố Đồng Hồ Tắt](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_clock) | Electron 2 | chest_l1_hidden · mở | 20, 31 | đi 69 FPS, 26.3 ms | 26.3 | 64 |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | Edge 3 | Dịch chuyển · đóng | 19, 6 | đứng 113 FPS, 25.5 ms | 25.5 | 113 |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | Edge 4 | Dịch chuyển · mở | 36, 5 | đứng 96 FPS, 25.4 ms | 25.4 | 96 |
| [Đỉnh Dung Nham](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_peak) | Electron 2 | Chỗ rậm 6 | 16, 5 | đứng 65 FPS, 25.2 ms | 25.2 | 64 |
| [Thư Viện Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_library) | Edge 3 | Chỗ rậm 1 | 67, 7 | đứng 107 FPS, 25.1 ms | 25.1 | 107 |
| [Tổ Mây](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_nest) | Electron 1 | cover_s4_b | 46, 10 | đứng 59 FPS, 20.9 ms | 21.8 | 59 |

## Trace đo riêng

Đã chạy lại 32 tổ hợp điểm và môi trường. Đứng 3 giây, đi qua lại 2 giây. Trace qua CDP với `M2D_TRACE=1`, đánh dấu khung Phaser vẽ xong và ghi sự kiện trùng thời gian với các khoảng trên 25 ms. Bật trace làm tăng tải. Xem [Edge](final/trace-browser.json) và [Electron](final/trace-electron.json). Không mặc định mọi khoảng trễ là lỗi bộ vẽ hay thu gom rác.

Đo lại có 28/32 tổ hợp đạt hai ngưỡng. Còn 4 tổ hợp chưa đạt gồm Phố Đồng Hồ Tắt (Electron, chest_l1_hidden · mở), Đỉnh Dung Nham (Electron, Chỗ rậm 6), Hầm Mộ Rune (Electron, exit_n6_north · đóng), Điện Phong Ấn (Electron, chest_r3_boss · đóng).

| Map | Môi trường | Điểm | Lượt cũ | FPS đứng | Đỉnh đứng (ms) | FPS đi | Đỉnh đi (ms) |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Bãi Vỏ Sò | Edge | Chỗ rậm 3 | 5 | 154 | 9.7 | 156 | 12.3 |
| Thư Viện Chìm | Edge | Chỗ rậm 1 | 3 | 155 | 9.6 | 155 | 10.1 |
| Tháp Hải Đăng | Edge | Dịch chuyển · đóng | 3 | 154 | 9.2 | 156 | 10.8 |
| Tháp Hải Đăng | Edge | Chỗ rậm 6 | 5 | 154 | 9.3 | 155 | 10.3 |
| Rừng Sâu | Edge | chest_f2_boulder · mở | 5 | 154 | 9 | 155 | 9.3 |
| Thác Rêu | Edge | gate_n2_boulder · đóng | 1 | 154 | 8.7 | 156 | 10.8 |
| Thác Rêu | Edge | exit_n2_east · đóng | 2 | 154 | 9.7 | 156 | 10 |
| Hầm Mộ Rune | Edge | Dịch chuyển · mở | 2 | 155 | 8.8 | 156 | 10.2 |
| Điện Phong Ấn | Edge | Chỗ rậm 2 | 4 | 155 | 8.6 | 156 | 8.4 |
| Quần Đảo Neo Xích | Edge | Dịch chuyển · đóng | 4 | 155 | 9.4 | 155 | 10.4 |
| Quần Đảo Neo Xích | Edge | Dịch chuyển · mở | 4 | 155 | 10.3 | 155 | 10.7 |
| Cột Thu Lôi | Edge | Chỗ rậm 1 | 4 | 154 | 10.3 | 155 | 10.7 |
| Bãi Vỏ Sò | Electron | chest_c1_dune · đóng | 2 | 65 | 16.9 | 77 | 21.5 |
| Vịnh Đắm Tàu | Electron | cover_c3_a | 2 | 65 | 20.7 | 77 | 19.4 |
| Vịnh Đắm Tàu | Electron | chest_c3_shore · đóng | 5 | 64 | 19.1 | 77 | 20 |
| Thành Chìm | Electron | Chỗ rậm 5 | 5 | 64 | 21.9 | 78 | 19.3 |
| Phố Đồng Hồ Tắt | Electron | chest_l1_hidden · mở | 2 | 64 | 17 | 78 | 65.1 |
| Tháp Hải Đăng | Electron | chest_l5_b · đóng | 2 | 64 | 17.4 | 78 | 21.3 |
| Thác Rêu | Electron | Xuất phát | 1 | 64 | 18.8 | 77 | 19.3 |
| Thung Nấm | Electron | Chỗ rậm 4 | 1 | 65 | 21.7 | 77 | 18.9 |
| Đầm Sương | Electron | cover_n3_a | 3 | 64 | 16.9 | 77 | 20.5 |
| Đỉnh Dung Nham | Electron | chest_m3_hidden · mở | 2 | 64 | 16.9 | 77 | 21.1 |
| Đỉnh Dung Nham | Electron | Chỗ rậm 6 | 2 | 64 | 47.7 | 78 | 19.6 |
| Đường Hầm Cổ | Electron | exit_n5_north · mở | 2 | 65 | 22.4 | 77 | 21.2 |
| Đường Hầm Cổ | Electron | exit_n5_east · đóng | 4 | 64 | 18.9 | 77 | 18.8 |
| Đường Hầm Cổ | Electron | gate_n5_earth · mở | 5 | 66 | 16.8 | 78 | 20.5 |
| Hầm Mộ Rune | Electron | exit_n6_north · đóng | 1 | 65 | 19 | 75 | 35.5 |
| Điện Phong Ấn | Electron | chest_r3_boss · đóng | 2 | 64 | 21.2 | 78 | 26.7 |
| Cửa Thung Mộng | Electron | chest_v1_a · mở | 2 | 65 | 18.1 | 77 | 19.7 |
| Tổ Mây | Electron | cover_s4_b | 1 | 65 | 21.7 | 78 | 21.7 |
| Hốc Hóa Thạch | Electron | cover_t4_a | 2 | 64 | 17.1 | 77 | 24.3 |
| Bờ Mai Nứt | Electron | Sau vật lớn | 1 | 65 | 16.4 | 77 | 20.3 |

Các khoảng trễ trùng MajorGC trên luồng chính được liệt kê bên dưới. Không cộng thời gian các sự kiện lồng nhau.

| Map | Môi trường | Điểm | Khung | Khung (ms) | MajorGC (ms) |
| --- | --- | --- | ---: | ---: | ---: |
| Phố Đồng Hồ Tắt | Electron | chest_l1_hidden · mở | 208 | 65.164 | 60.421 |
| Đỉnh Dung Nham | Electron | Chỗ rậm 6 | 181 | 47.734 | 40.891 |
| Hầm Mộ Rune | Electron | exit_n6_north · đóng | 260 | 35.505 | 26.755 |
| Điện Phong Ấn | Electron | chest_r3_boss · đóng | 323 | 26.694 | 20.483 |

Đã thử riêng cách nạp ảnh HTMLImageElement thay cho XHR trong phiên duyệt tạm. CDP sau khi lấy mẫu heap tại Chân Núi cho thấy dung lượng lưu bên ngoài heap JS vẫn xấp xỉ 159 MB và heap JS còn sống khoảng 41 MB ở cả hai cách. Giữ trình nạp hiện có. Xem [cách đang dùng](heap13.json) và [thử nạp trực tiếp](heap-element.json). Các tệp chỉ chứa số liệu tổng hợp.

Khung dài nhất ở phiên Edge 2 tại Hầm Mộ Rune, ô (2, 19), Dịch chuyển · mở. Phaser ghi nhận 348,2 ms giữa hai lần vẽ xong. Bộ đo nội bộ ghi nhận khoảng 340,2 ms trong phần cập nhật cảnh, không đọc thêm mặt nạ. Khi kiểm lại điểm đó trên Edge, đỉnh đứng là 8,8 ms và đỉnh đi là 10,2 ms. Chưa xác định được nguyên nhân của đỉnh ban đầu. Điểm Electron có MajorGC cũng ở Hầm Mộ Rune là lối ra phía bắc, vị trí khác.

## Số liệu từng phiên

| Map | Môi trường | FPS nhỏ nhất | Đỉnh (ms) | Mẫu chưa đạt |
| --- | --- | --- | --- | ---: |
| Bìa Rừng | Edge | 150 / 151 / 133 / 145 / 132 | 9.2 / 9 / 17.6 / 10 / 16.4 | 0 |
| Bìa Rừng | Electron | 147 / 63 / 140 / 144 / 150 | 7.9 / 23 / 11.7 / 10.2 / 9 | 0 |
| Rừng Sâu | Edge | 149 / 148 / 144 / 147 / 100 | 9.5 / 10.2 / 11.2 / 13.3 / 45.9 | 1 |
| Rừng Sâu | Electron | 147 / 62 / 137 / 144 / 148 | 9.9 / 24.1 / 13.3 / 11 / 14.4 | 0 |
| Lõi Rừng | Edge | 150 / 152 / 147 / 149 / 146 | 8.2 / 8.8 / 10.3 / 9.5 / 9.3 | 0 |
| Lõi Rừng | Electron | 147 / 62 / 138 / 143 / 64 | 8.1 / 22.2 / 11.5 / 11.7 / 20.3 | 0 |
| Chân Núi | Edge | 149 / 147 / 146 / 146 / 135 | 9 / 12.1 / 13.6 / 11.8 / 15.5 | 0 |
| Chân Núi | Electron | 147 / 62 / 145 / 146 / 63 | 9.1 / 20.7 / 10.2 / 11.8 / 21.6 | 0 |
| Mỏ Quặng Bỏ Hoang | Edge | 150 / 147 / 149 / 144 / 126 | 8.4 / 8.6 / 9 / 14.7 / 22.2 | 0 |
| Mỏ Quặng Bỏ Hoang | Electron | 143 / 62 / 147 / 139 / 63 | 13 / 23.9 / 10.2 / 10.6 / 21.1 | 0 |
| Đỉnh Dung Nham | Edge | 152 / 148 / 147 / 137 / 134 | 8.5 / 8.4 / 10.1 / 9.4 / 14.5 | 0 |
| Đỉnh Dung Nham | Electron | 149 / 59 / 136 / 143 / 62 | 8.2 / 107.2 / 16.9 / 10.4 / 22.4 | 2 |
| Cổng Tàn Tích | Edge | 150 / 145 / 147 / 144 / 143 | 8.6 / 10.1 / 9.2 / 9.9 / 10.1 | 0 |
| Cổng Tàn Tích | Electron | 149 / 62 / 146 / 136 / 62 | 9 / 21.9 / 10.1 / 9.9 / 21.4 | 0 |
| Hành Lang Rune | Edge | 149 / 150 / 147 / 140 / 148 | 9.2 / 8.5 / 11 / 10.6 / 9.5 | 0 |
| Hành Lang Rune | Electron | 149 / 62 / 116 / 144 / 64 | 8.3 / 21.7 / 16.7 / 11 / 22.5 | 0 |
| Điện Phong Ấn | Edge | 149 / 151 / 146 / 45 / 145 | 7.7 / 9.3 / 9.9 / 186.9 / 11.3 | 1 |
| Điện Phong Ấn | Electron | 147 / 62 / 144 / 144 / 63 | 7.9 / 27.4 / 9.2 / 9.6 / 21.7 | 1 |
| Thung Nấm | Edge | 149 / 149 / 138 / 135 / 142 | 8.2 / 12.2 / 13.6 / 13.2 / 9.9 | 0 |
| Thung Nấm | Electron | 119 / 62 / 142 / 145 / 62 | 29.5 / 22.1 / 9.4 / 9.9 / 21.6 | 1 |
| Thác Rêu | Edge | 84 / 43 / 138 / 130 / 112 | 64.8 / 203.6 / 14.2 / 17.6 / 18.3 | 2 |
| Thác Rêu | Electron | 100 / 62 / 145 / 148 / 63 | 47.4 / 22.3 / 9.3 / 10.3 / 20.2 | 1 |
| Đầm Sương | Edge | 148 / 148 / 143 / 142 / 144 | 8.7 / 11.5 / 11.2 / 13.2 / 10.3 | 0 |
| Đầm Sương | Electron | 147 / 62 / 69 / 146 / 62 | 8.2 / 23.1 / 91.2 / 10.4 / 21.9 | 1 |
| Đèo Gió | Edge | 150 / 148 / 147 / 143 / 145 | 9.3 / 9.2 / 10.6 / 10.9 / 11.2 | 0 |
| Đèo Gió | Electron | 149 / 62 / 144 / 145 / 62 | 9.2 / 22.7 / 9.3 / 9.5 / 21.6 | 0 |
| Đường Hầm Cổ | Edge | 149 / 132 / 143 / 142 / 147 | 8.5 / 14.4 / 13.5 / 9.8 / 9.6 | 0 |
| Đường Hầm Cổ | Electron | 146 / 62 / 146 / 77 / 63 | 8.7 / 26.9 / 10.9 / 77.4 / 52.2 | 3 |
| Hầm Mộ Rune | Edge | 149 / 22 / 147 / 142 / 147 | 9.8 / 348.2 / 10.7 / 17.3 / 9.7 | 1 |
| Hầm Mộ Rune | Electron | 92 / 63 / 145 / 145 / 63 | 49.5 / 22.7 / 9.9 / 10 / 21.9 | 1 |
| Bãi Vỏ Sò | Edge | 144 / 142 / 145 / 141 / 60 | 11.6 / 15.5 / 12.8 / 10.2 / 125.9 | 1 |
| Bãi Vỏ Sò | Electron | 148 / 62 / 148 / 124 / 62 | 8.3 / 29.3 / 10.6 / 15.1 / 22.3 | 1 |
| Rạn San Hô | Edge | 148 / 149 / 148 / 143 / 146 | 8.5 / 9.2 / 10.3 / 11.6 / 9.6 | 0 |
| Rạn San Hô | Electron | 145 / 62 / 143 / 140 / 63 | 9.8 / 22 / 14.9 / 11.9 / 21.3 | 0 |
| Vịnh Đắm Tàu | Edge | 151 / 149 / 145 / 148 / 134 | 7.8 / 9.4 / 9.7 / 11.6 / 13 | 0 |
| Vịnh Đắm Tàu | Electron | 148 / 62 / 147 / 139 / 63 | 8.1 / 66.9 / 9.5 / 14 / 54.5 | 2 |
| Phố Đồng Hồ Tắt | Edge | 150 / 146 / 133 / 142 / 146 | 7.7 / 11.2 / 16.6 / 11.1 / 10 | 0 |
| Phố Đồng Hồ Tắt | Electron | 147 / 62 / 145 / 144 / 61 | 8.1 / 26.3 / 8.9 / 10.1 / 21.9 | 1 |
| Quảng Trường Đài Cạn | Edge | 149 / 150 / 146 / 133 / 145 | 9 / 9.3 / 9.6 / 15 / 10.8 | 0 |
| Quảng Trường Đài Cạn | Electron | 138 / 62 / 147 / 144 / 64 | 11.8 / 21.2 / 9.8 / 10.2 / 21.5 | 0 |
| Cổng Thành Lớn | Edge | 149 / 151 / 141 / 138 / 147 | 8.2 / 8.6 / 9.4 / 11.2 / 9.3 | 0 |
| Cổng Thành Lớn | Electron | 146 / 62 / 147 / 146 / 63 | 8.3 / 21.3 / 8.9 / 10 / 20.5 | 0 |
| Thư Viện Chìm | Edge | 139 / 149 / 107 / 134 / 147 | 10.9 / 10.1 / 25.1 / 13.6 / 12.5 | 1 |
| Thư Viện Chìm | Electron | 148 / 62 / 145 / 145 / 62 | 9.2 / 23.6 / 10.9 / 11.1 / 22.5 | 0 |
| Tháp Hải Đăng | Edge | 147 / 148 / 113 / 138 / 85 | 9.2 / 9 / 25.5 / 12.7 / 57.9 | 2 |
| Tháp Hải Đăng | Electron | 147 / 62 / 143 / 126 / 63 | 9.9 / 29.3 / 9.7 / 16.3 / 21.5 | 1 |
| Thành Chìm | Edge | 151 / 149 / 146 / 147 / 148 | 9.6 / 9.8 / 11.5 / 11.8 / 9.9 | 0 |
| Thành Chìm | Electron | 147 / 62 / 143 / 143 / 63 | 9.1 / 22.4 / 11.5 / 9.8 / 35.1 | 1 |
| Hang Xoáy Nước | Edge | 150 / 146 / 135 / 141 / 128 | 8.5 / 10.6 / 17.8 / 12.7 / 18.1 | 0 |
| Hang Xoáy Nước | Electron | 149 / 62 / 146 / 139 / 63 | 8 / 24.3 / 9.7 / 21.1 / 23.7 | 0 |
| Xưởng Tượng | Edge | 151 / 143 / 144 / 142 / 145 | 7.8 / 14 / 10.2 / 11.3 / 11.2 | 0 |
| Xưởng Tượng | Electron | 150 / 63 / 140 / 144 / 63 | 8.4 / 21.6 / 11.1 / 11.5 / 21.3 | 0 |
| Cửa Thung Mộng | Edge | 146 / 149 / 147 / 137 / 138 | 11.4 / 8.7 / 10.7 / 15.7 / 16.6 | 0 |
| Cửa Thung Mộng | Electron | 148 / 63 / 142 / 121 / 63 | 8.9 / 28.2 / 9.7 / 23.6 / 21.4 | 1 |
| Bãi Khung Dệt | Edge | 150 / 148 / 146 / 145 / 143 | 7.9 / 8.3 / 9.2 / 11.3 / 10.8 | 0 |
| Bãi Khung Dệt | Electron | 148 / 62 / 144 / 132 / 62 | 8 / 22.1 / 9.4 / 13.6 / 21.6 | 0 |
| Đồi Đồng Hồ Cát | Edge | 139 / 149 / 144 / 148 / 144 | 14.4 / 9.7 / 9.2 / 10.2 / 9.6 | 0 |
| Đồi Đồng Hồ Cát | Electron | 149 / 63 / 147 / 131 / 63 | 8.4 / 23.3 / 9.5 / 15.4 / 21.3 | 0 |
| Làng Mộng | Edge | 149 / 147 / 129 / 147 / 146 | 8.8 / 11.4 / 20 / 10.3 / 9.8 | 0 |
| Làng Mộng | Electron | 63 / 63 / 145 / 127 / 63 | 20.7 / 21.1 / 10 / 16.6 / 22.4 | 0 |
| Rừng Bóng | Edge | 149 / 143 / 137 / 142 / 145 | 8.6 / 10.9 / 12.8 / 10.8 / 11.1 | 0 |
| Rừng Bóng | Electron | 62 / 63 / 132 / 122 / 62 | 22 / 23.7 / 18 / 14.5 / 22.9 | 0 |
| Bến Gió Lên | Edge | 139 / 140 / 146 / 147 / 146 | 16.2 / 16.7 / 10.6 / 11.9 / 9.5 | 0 |
| Bến Gió Lên | Electron | 61 / 62 / 146 / 141 / 62 | 22.5 / 22.4 / 10.6 / 13.7 / 22.1 | 0 |
| Quần Đảo Neo Xích | Edge | 149 / 142 / 148 / 80 / 147 | 9.7 / 13.3 / 9.6 / 65.4 / 10.1 | 2 |
| Quần Đảo Neo Xích | Electron | 63 / 62 / 147 / 144 / 63 | 22.4 / 23.2 / 9.7 / 10.5 / 21.6 | 0 |
| Đài Chim Gió | Edge | 150 / 147 / 149 / 131 / 121 | 7.9 / 9.9 / 8.6 / 12 / 22 | 0 |
| Đài Chim Gió | Electron | 61 / 62 / 147 / 141 / 64 | 22.9 / 22.5 / 9.5 / 10.5 / 19.9 | 0 |
| Tổ Mây | Edge | 149 / 144 / 147 / 127 / 146 | 8.2 / 9.2 / 9.6 / 18.1 / 10.8 | 0 |
| Tổ Mây | Electron | 59 / 63 / 128 / 145 / 62 | 22.2 / 22.1 / 16.3 / 10.5 / 22 | 1 |
| Cột Thu Lôi | Edge | 126 / 144 / 146 / 107 / 133 | 17.1 / 11.5 / 10.1 / 27.8 / 17.2 | 1 |
| Cột Thu Lôi | Electron | 63 / 62 / 147 / 142 / 63 | 22 / 21.6 / 9.7 / 10.3 / 20.9 | 0 |
| Bờ Mai Nứt | Edge | 148 / 148 / 144 / 129 / 145 | 9 / 9.5 / 11 / 13.1 / 9.7 | 0 |
| Bờ Mai Nứt | Electron | 62 / 62 / 146 / 137 / 62 | 56.1 / 21.4 / 9.4 / 15.1 / 21.4 | 1 |
| Sống Lưng Rùa | Edge | 148 / 149 / 149 / 141 / 145 | 8.4 / 9.1 / 9.1 / 11.4 / 11 | 0 |
| Sống Lưng Rùa | Electron | 62 / 63 / 135 / 144 / 62 | 21.1 / 20.5 / 18.1 / 10.3 / 23.2 | 0 |
| Ngọn Cây Mai | Edge | 149 / 149 / 146 / 146 / 136 | 8.7 / 11.2 / 8.9 / 9.9 / 14.7 | 0 |
| Ngọn Cây Mai | Electron | 64 / 63 / 142 / 146 / 64 | 18.6 / 22.2 / 11.3 / 9.2 / 21.2 | 0 |
| Hốc Hóa Thạch | Edge | 149 / 148 / 146 / 145 / 142 | 7.8 / 8.7 / 9.4 / 9.7 / 9.7 | 0 |
| Hốc Hóa Thạch | Electron | 64 / 63 / 145 / 123 / 62 | 20.7 / 28.6 / 9.9 / 19.6 / 22.1 | 1 |
| Vực Sạt Lở | Edge | 150 / 144 / 148 / 118 / 148 | 8.3 / 11 / 9.5 / 19.2 / 9.1 | 0 |
| Vực Sạt Lở | Electron | 64 / 64 / 143 / 146 / 62 | 19 / 21.8 / 9.2 / 12.5 / 20.2 | 0 |

## Kiểm thử mã

Tại mốc `f6ee3b03`, `npm run check` trên bản sao riêng các file thuộc mốc đã qua kiểm kiểu, lint, kiến trúc, tài sản và 2.916 kiểm thử. Thử thêm Adventure UI, tài sản phát hành và E2E Adventure trên thư mục làm việc. Chưa thay đổi giới hạn khung, cờ dev hay dữ liệu chơi.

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
$env:M2D_FINAL='1'
node "$k/tool/label13.mjs"
node "$k/tool/cycles13.mjs"
node "$k/tool/parity.mjs"
node "$k/tool/memory13.mjs" final/after
node "$k/tool/walk13.mjs" final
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
