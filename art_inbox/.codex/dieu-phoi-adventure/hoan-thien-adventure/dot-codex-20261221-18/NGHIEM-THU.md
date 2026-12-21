# Adventure · Đợt 18 · Khung hình trong phiên dài

Bản đo `ce4adc86`. Mốc [3e1a89d2](../dot-codex-20261221-17/NGHIEM-THU.md), nhánh `ui-popup-standard`. [Số đo](summary.json) · [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps).

## Kết quả RTX 3050

- 37/41 map đạt cả N13 và N14, trước đó 38. Edge đạt 40/41 và Electron 38/41, trước đó lần lượt 40 và 39.
- Trong 3 map cũ, 3 hết cờ (Cổng Tàn Tích, Hầm Mộ Rune, Tổ Mây), 0 còn cờ. Phát sinh 4 cờ (Đỉnh Dung Nham, Đầm Sương, Rạn San Hô, Quần Đảo Neo Xích).
- 4/13.470 mẫu trượt, trước đó 4. Có 4 mẫu vượt 25 ms và 0 dưới 60 FPS, tính theo từng mẫu. Đỉnh 62.3 ms, trước đó 60,4 ms.
- Nạp và dựng tối đa 468 ms. [Ra và vào lại](cycles.json) đủ 246/246 lần, còn 0 texture map khi rời. Dựng lại tối đa 240 ms.
- Trung vị FPS của cửa sổ 12 khung trong từng phiên Edge là 154.0 / 147.0 / 154.0 / 150.0 / 150.0, Electron là 101.0 / 97.0 / 135.0 / 148.0 / 150.0. Chưa đo trên RTX 2060 hoặc GPU tích hợp.

| Map ưu tiên | Mẫu đạt | FPS thấp nhất | Đỉnh cũ (ms) | Đỉnh mới (ms) |
| --- | ---: | ---: | ---: | ---: |
| Cổng Tàn Tích | 350/350 | 78 | 25.2 | 22.2 |
| Hầm Mộ Rune | 360/360 | 70 | 60.4 | 22 |
| Tổ Mây | 370/370 | 71 | 45.1 | 22.6 |

## Hầm Mộ Rune và thu gom bộ nhớ

Ở đợt trước, Electron ghi hai khung 60,4 và 55,6 ms khi đi ở hai vị trí khác nhau quanh giây 111. Bộ nhớ JS giảm cùng thời điểm. Đợt này mỗi lượt trace V8 đi liền 41 map, không ép thu gom và không dừng ghi giữa các map. Mỗi lượt có 35.022 dấu khung vẽ xong, không mất sự kiện. Tính cả hai khung ổn định khi đặt đội trong cột cuối, bỏ khoảng chuyển map. Cột bộ nhớ là giá trị lớn nhất trong 41 lần đọc sau mỗi map, không đại diện tổng RAM hoặc VRAM.

| Electron | Số lần nén heap lớn | Dài nhất (ms) | Heap JS (MB) | Bộ nhớ đệm ngoài heap (MB) | Khoảng >25 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Trước](continuous-electron-before.json) | 9 | 11.866 | 112.7 | 77.5 | 0 |
| [Sau](continuous-electron-after.json) | 12 | 13.507 | 112.3 | 84.9 | 0 |

Thời gian tính từ lúc bắt đầu vào map đầu tiên, tốc độ chạy từng lượt khác nhau. Chỉ lấy sự kiện V8 trên luồng chính kéo dài ít nhất 0,5 ms, không cộng các tác vụ lồng nhau. Các lượt này tách riêng khỏi chấm N13 và N14.

| Lượt | Map | Thời gian chơi (s) | Số lần nén lớn | Tác vụ GC dài nhất (ms) | Đỉnh đứng hoặc đi (ms) |
| --- | --- | ---: | ---: | ---: | ---: |
| Trước | Đỉnh Dung Nham | 42.25–49.72 | 0 | 1.297 | 19.1 |
| Trước | Cổng Tàn Tích | 50.07–58.74 | 0 | 1.015 | 21.2 |
| Trước | Đầm Sương | 95.58–104.02 | 0 | 1.405 | 21.7 |
| Trước | Hầm Mộ Rune | 123.27–131.36 | 0 | 1.711 | 21.6 |
| Trước | Rạn San Hô | 139.45–146.66 | 0 | 1.361 | 22.1 |
| Trước | Quần Đảo Neo Xích | 267.56–276.46 | 0 | 2.459 | 21.6 |
| Trước | Tổ Mây | 282.91–292.07 | 1 | 8.479 | 19.6 |
| Sau | Đỉnh Dung Nham | 31.42–36.82 | 1 | 7.237 | 20.7 |
| Sau | Cổng Tàn Tích | 37.14–43.18 | 0 | 1.057 | 21.6 |
| Sau | Đầm Sương | 68.40–74.45 | 0 | 1.133 | 21.2 |
| Sau | Hầm Mộ Rune | 88.09–94.35 | 1 | 5.503 | 20.7 |
| Sau | Rạn San Hô | 100.77–106.50 | 0 | 1.122 | 20.8 |
| Sau | Quần Đảo Neo Xích | 195.14–201.38 | 0 | 1.125 | 21.1 |
| Sau | Tổ Mây | 206.13–212.53 | 0 | 1.031 | 21.4 |

Hai lượt Electron riêng đi qua lại tại hai vị trí từng chậm ở Hầm Mộ Rune. Khoảng giây tính từ khi tải trang. Giữ nguyên bộ hẹn khung và quái trong game. Ghi V8 liên tục, không trộn với 10 lượt chấm.

| Vị trí | Khung | Thời gian (s) | Đỉnh giây 107–116 (ms) | Đỉnh cả lượt (ms) | Khung >25 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Cổng đã mở (16, 33)](hold-electron-gate.json) | 17505 | 7.3–125.0 | 21.3 | 22.1 | 0 |
| [Chỗ rậm 7 (36, 18)](hold-electron-bush.json) | 37304 | 7.2–275.0 | 36.1 | 37.7 | 2 |

**Hầm Mộ Rune còn giật trong phép thử kéo dài.** Tại ô (36, 18), cả hai khung quá ngưỡng trùng với V8 nén heap trên luồng chính. Cột cuối là một phần của chu kỳ thu gom, không cộng dồn. Lượt đối chứng [không lưu dấu từng khung](lean-electron-bush.json) đo bằng đồng hồ postrender và chỉ dùng mốc đầu lượt để đồng bộ thời gian với trace V8. Lượt này ghi 39170 khung, đỉnh 37.8 ms, có 2 khung trên 25 ms. Cả hai khoảng chậm của lượt đối chứng chứa sự kiện `V8.GCFinalizeMCReduceMemory` dài 30,111 và 25,425 ms. Mỗi cặp khung chậm cách nhau khoảng 106 giây. Việc bỏ dấu từng khung không loại được độ trễ. Chưa đủ dữ liệu để xem đây là chu kỳ cố định. Giữ nguyên cơ chế thu gom của V8, không thay cờ khởi động chung của Electron để tránh thay đổi mức dùng bộ nhớ ngoài Adventure.

| Lượt | Bắt đầu (s) | Khoảng khung (ms) | V8 nén heap (ms) | Kết thúc truy vết đối tượng phía trình duyệt (ms) |
| --- | ---: | ---: | ---: | ---: |
| [hold-electron-bush](hold-electron-bush.json) | 111.212 | 36.089 | 33.291 | 15.328 |
| [hold-electron-bush](hold-electron-bush.json) | 217.219 | 37.644 | 30.924 | 13.539 |
| [lean-electron-bush](lean-electron-bush.json) | 151.707 | 37.8 | 30.099 | 12.611 |
| [lean-electron-bush](lean-electron-bush.json) | 257.690 | 28.1 | 25.416 | 12.079 |

Trong phép chấm N13–N14 ở hai phiên Electron khác nhau, khung chậm xuất hiện cách nhau 0,5 ms theo thời gian từ khi tải trang, gần mốc 111 giây từng gặp ở Hầm Mộ Rune. Hai điểm lần này thuộc Đầm Sương và Rạn San Hô. Cả bốn mẫu trượt đều ghi nhận heap JS giảm giữa hai lần đọc quanh khung chậm. Thời gian cập nhật logic map chỉ chiếm 0–0,2 ms. Đây là dấu hiệu cần theo dõi theo thời gian phiên, chưa đủ để kết luận V8 hay GPU gây ra từng khung chậm. Không bỏ cờ khi đo riêng đạt.

| Map | Phiên | Thời điểm cập nhật (s) | Heap JS (MB) | Logic map (ms) |
| --- | --- | ---: | ---: | ---: |
| Đỉnh Dung Nham | Edge 1 | 46.3901 | 150.9 → 108.6 | 0.2 |
| Đầm Sương | Electron 2 | 111.3465 | 173.5 → 149.2 | 0.2 |
| Quần Đảo Neo Xích | Electron 3 | 265.3273 | 182.5 → 148 | 0.0 |
| Rạn San Hô | Electron 5 | 111.3470 | 203.7 → 149.6 | 0.2 |

## Bộ nhớ và hình ảnh

Trong bản duyệt, bộ vẽ đọc trực tiếp các giá trị camera và độ trong suốt đã có của Phaser, dự phòng bằng thuộc tính công khai. Gói ảnh dùng một chỉ mục chung, chỉ tải riêng từng URL thiếu. Khi rời map, trình duyệt hỗ trợ chuyển quyền sở hữu bộ đệm sẽ trả vùng nhớ mặt nạ alpha ngay. Phần tương tác dùng lại danh sách vật, bỏ qua phép chiếu khi nhãn chưa đến hạn gửi nhưng vẫn cập nhật ngay khi đổi mục tiêu. Kiểm khoảng cách loại sớm quái nằm ngoài hình chữ nhật bao elip, giữ phép tính giao chạm tại biên. Không đổi luật, nội dung hoặc cờ dev.

Đo HeapProfiler ở điểm xuất hiện trong 7 giây mỗi map, lấy mẫu mỗi 16 KiB, tính cả đối tượng đã thu gom. Ước tính tổng byte chia số khung giảm từ [32106](before.json) xuống [29793](after.json), tương ứng 7.2%. Đây là phép lấy mẫu độc lập với lượt chấm. Lượng cấp phát ước tính giảm nhưng lần nén heap dài nhất và đỉnh bộ nhớ ngoài heap trong lượt ghi V8 đều tăng. Không suy ra nguyên nhân từng khung trễ chỉ từ thay đổi bộ nhớ.

| Map | Khung trước | Byte/khung trước | Khung sau | Byte/khung sau |
| --- | ---: | ---: | ---: | ---: |
| Cổng Tàn Tích | 1001 | 34855 | 1027 | 32807 |
| Hầm Mộ Rune | 935 | 35893 | 1018 | 32734 |
| Tổ Mây | 1036 | 29375 | 1027 | 28741 |
| Bờ Mai Nứt | 1041 | 28780 | 1016 | 24864 |

[So hình](control.json) ở 164 góc nhìn với Phaser, chênh tối đa 1 mức màu bằng đối chứng. Đối chiếu mặt nạ alpha và [bản đồ nhỏ](hud-parity.json) trên 41 map.

## Phép đo

Windows, nguồn điện Online, RTX 3050 với ANGLE Direct3D 11, `ANIM_GPU=high`, khung 1600 × 900. Mỗi môi trường chạy 5 tiến trình riêng, lần lượt đi qua 41 map trong thế giới thử ở bộ nhớ. Kiểm thời gian CPU trước khi chạy. Nếu vượt 3 giây thì dừng lượt. Cửa sổ Edge headless, Electron ẩn dùng thư mục tạm. Tắt giới hạn khung và VSync của trình duyệt như đợt trước. Chỉ đếm khung game vẽ xong, không ước lượng tốc độ màn hình vật lý.

Mỗi lượt có 1.347 điểm. Đặt đội tại ô hợp lệ gần điểm nhất, tránh đi vào cổng. Sau khi nạp mặt nạ và ổn định 2 khung, đo 12 khoảng khung đứng rồi 12 khoảng khi bắt đầu đi, gồm khung nhận lệnh. Mọi mẫu phải có độ dời. Ngưỡng từng tư thế ≥ 60 FPS và khung chậm nhất ≤ 25 ms. Nếu một tư thế vi phạm thì giữ cờ ở map đó. Trong JSON mỗi mẫu lần lượt ghi FPS đứng, ms đỉnh đứng, FPS đi, ms đỉnh đi và độ dời px. Không dùng trung bình giữa phiên để xóa cờ.

| Phiên | CPU (s) | FPS nhỏ nhất | Đỉnh (ms) | Mẫu > 25 ms | Mẫu < 60 FPS | Map đạt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Edge 1](frames-browser-high-1.json) | 0.952 | 105 | 50 | 1 | 0 | 40 |
| [Edge 2](frames-browser-high-2.json) | 0.893 | 119 | 22.1 | 0 | 0 | 41 |
| [Edge 3](frames-browser-high-3.json) | 0.819 | 117 | 22.7 | 0 | 0 | 41 |
| [Edge 4](frames-browser-high-4.json) | 0.828 | 120 | 22.5 | 0 | 0 | 41 |
| [Edge 5](frames-browser-high-5.json) | 0.84 | 114 | 22.7 | 0 | 0 | 41 |
| [Electron 1](frames-electron-high-1.json) | 0.959 | 78 | 22.2 | 0 | 0 | 41 |
| [Electron 2](frames-electron-high-2.json) | 0.922 | 70 | 62.3 | 1 | 0 | 40 |
| [Electron 3](frames-electron-high-3.json) | 0.83 | 65 | 36.3 | 1 | 0 | 40 |
| [Electron 4](frames-electron-high-4.json) | 0.879 | 113 | 22.6 | 0 | 0 | 41 |
| [Electron 5](frames-electron-high-5.json) | 1.434 | 99 | 59.2 | 1 | 0 | 40 |

## 41 map

Mỗi ô theo môi trường ghi FPS thấp nhất / thời gian khung chậm nhất (ms) trên mọi lượt. Nhãn so với đợt trước.

| Map | Điểm | N13 Edge | N14 Electron | Cờ trên RTX 3050 |
| --- | ---: | ---: | ---: | --- |
| [Bìa Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_edge) | 32 | 128 / 21.6 | 78 / 22.4 | Giữ đạt |
| [Rừng Sâu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_deep) | 34 | 117 / 21.7 | 95 / 21.1 | Giữ đạt |
| [Lõi Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_heart) | 32 | 116 / 21.4 | 71 / 21.4 | Giữ đạt |
| [Chân Núi](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_foot) | 36 | 124 / 22 | 77 / 21.7 | Giữ đạt |
| [Mỏ Quặng Bỏ Hoang](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_mine) | 35 | 118 / 21.6 | 77 / 21.6 | Giữ đạt |
| [Đỉnh Dung Nham](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_peak) | 31 | 105 / 50 | 65 / 21.5 | Mới ghi nhận |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | 35 | 124 / 21.6 | 78 / 22.2 | Hết cờ |
| [Hành Lang Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_hall) | 37 | 122 / 21.4 | 73 / 21.8 | Giữ đạt |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | 28 | 124 / 22.1 | 74 / 21.3 | Giữ đạt |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | 37 | 124 / 21.8 | 70 / 22.9 | Giữ đạt |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | 35 | 124 / 21.7 | 78 / 21.5 | Giữ đạt |
| [Đầm Sương](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_marsh) | 35 | 117 / 21.6 | 77 / 62.3 | Mới ghi nhận |
| [Đèo Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_pass) | 37 | 120 / 22.6 | 77 / 22.2 | Giữ đạt |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | 36 | 125 / 21.7 | 76 / 21.9 | Giữ đạt |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | 36 | 122 / 22 | 70 / 22 | Hết cờ |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | 33 | 117 / 22.5 | 77 / 21 | Giữ đạt |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | 33 | 125 / 21.7 | 78 / 59.2 | Mới ghi nhận |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | 29 | 124 / 21.3 | 86 / 22.1 | Giữ đạt |
| [Phố Đồng Hồ Tắt](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_clock) | 39 | 123 / 21.3 | 78 / 21.7 | Giữ đạt |
| [Quảng Trường Đài Cạn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_fountain) | 34 | 120 / 22 | 78 / 21.3 | Giữ đạt |
| [Cổng Thành Lớn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_citadel) | 25 | 121 / 20.9 | 76 / 22.3 | Giữ đạt |
| [Thư Viện Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_library) | 35 | 118 / 22 | 77 / 22.1 | Giữ đạt |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | 28 | 123 / 21.9 | 70 / 21.3 | Giữ đạt |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | 29 | 120 / 21.7 | 86 / 21.8 | Giữ đạt |
| [Hang Xoáy Nước](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_whirl) | 30 | 127 / 21.5 | 86 / 21.5 | Giữ đạt |
| [Xưởng Tượng](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_workshop) | 30 | 123 / 22.7 | 86 / 21.5 | Giữ đạt |
| [Cửa Thung Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_gate) | 36 | 126 / 21.9 | 85 / 21.4 | Giữ đạt |
| [Bãi Khung Dệt](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_loom) | 36 | 122 / 21 | 77 / 21.6 | Giữ đạt |
| [Đồi Đồng Hồ Cát](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_hill) | 24 | 122 / 22.1 | 77 / 21.4 | Giữ đạt |
| [Làng Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_village) | 39 | 121 / 22.1 | 70 / 21.9 | Giữ đạt |
| [Rừng Bóng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_shade) | 31 | 125 / 22.2 | 78 / 22.2 | Giữ đạt |
| [Bến Gió Lên](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_landing) | 36 | 126 / 21.4 | 77 / 21.7 | Giữ đạt |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | 36 | 119 / 22.7 | 76 / 36.3 | Mới ghi nhận |
| [Đài Chim Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_eyrie) | 24 | 122 / 21.4 | 73 / 20.9 | Giữ đạt |
| [Tổ Mây](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_nest) | 37 | 123 / 21.5 | 71 / 22.6 | Hết cờ |
| [Cột Thu Lôi](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_rods) | 28 | 126 / 22.2 | 76 / 20.5 | Giữ đạt |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | 36 | 114 / 21.8 | 77 / 22 | Giữ đạt |
| [Sống Lưng Rùa](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_ridge) | 34 | 108 / 21.6 | 77 / 22.2 | Giữ đạt |
| [Ngọn Cây Mai](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_crown) | 26 | 108 / 21.7 | 71 / 21.7 | Giữ đạt |
| [Hốc Hóa Thạch](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_fossil) | 34 | 122 / 21.6 | 70 / 22 | Giữ đạt |
| [Vực Sạt Lở](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_slide) | 29 | 125 / 21.4 | 70 / 21.4 | Giữ đạt |

## Các mẫu chưa đạt

Ô tính từ 0 ở góc trái trên. Cột thao tác liệt kê từng tư thế không đạt, hai cột cuối tính chung cả hai tư thế.

| Map | Phiên | Điểm | Ô x, y | Thao tác | Đỉnh (ms) | FPS thấp nhất |
| --- | --- | --- | --- | --- | ---: | ---: |
| [Đầm Sương](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_marsh) | Electron 2 | Dịch chuyển · mở | 3, 28 | đi 103 FPS, 62.3 ms | 62.3 | 92 |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | Electron 5 | Sau vật lớn | 45, 11 | đi 99 FPS, 59.2 ms | 59.2 | 99 |
| [Đỉnh Dung Nham](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_peak) | Edge 1 | chest_m3_boss · mở | 42, 13 | đi 105 FPS, 50 ms | 50 | 105 |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | Electron 3 | Cầu chính | 22, 4 | đi 122 FPS, 36.3 ms | 36.3 | 122 |

## Trace đo riêng

Đã chạy lại 4 tổ hợp điểm và môi trường. Đứng 3 giây, đi qua lại 2 giây. Trace qua CDP với `M2D_TRACE=1`, đánh dấu khung Phaser vẽ xong và ghi sự kiện trùng thời gian với các khoảng trên 25 ms. Bật trace làm tăng tải. Xem [Edge](trace-browser.json) và [Electron](trace-electron.json). Không mặc định mọi khoảng trễ là lỗi bộ vẽ hay thu gom rác.

Đo lại có 4/4 tổ hợp đạt hai ngưỡng. Còn 0 tổ hợp chưa đạt gồm không.

| Map | Môi trường | Điểm | Lượt cũ | FPS đứng | Đỉnh đứng (ms) | FPS đi | Đỉnh đi (ms) |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Đỉnh Dung Nham | Edge | chest_m3_boss · mở | 1 | 157 | 21.4 | 157 | 20.4 |
| Rạn San Hô | Electron | Sau vật lớn | 5 | 157 | 20.3 | 159 | 19.2 |
| Đầm Sương | Electron | Dịch chuyển · mở | 2 | 157 | 21.3 | 160 | 22.4 |
| Quần Đảo Neo Xích | Electron | Cầu chính | 3 | 157 | 20.2 | 159 | 19.6 |

Không ghi nhận khoảng trễ trùng MajorGC trên luồng chính trong lần đo riêng này.


## Số liệu từng phiên

| Map | Môi trường | FPS nhỏ nhất | Đỉnh (ms) | Mẫu chưa đạt |
| --- | --- | --- | --- | ---: |
| Bìa Rừng | Edge | 128 / 128 / 128 / 129 / 129 | 20.4 / 21.6 / 21 / 21.2 / 21.2 | 0 |
| Bìa Rừng | Electron | 105 / 95 / 78 / 128 / 114 | 21 / 18.4 / 20.1 / 21.3 / 22.4 | 0 |
| Rừng Sâu | Edge | 127 / 127 / 117 / 130 / 129 | 21.1 / 21.2 / 21.7 / 21.6 / 21.4 | 0 |
| Rừng Sâu | Electron | 115 / 96 / 95 / 130 / 121 | 20.9 / 19.7 / 17.6 / 21.1 / 21 | 0 |
| Lõi Rừng | Edge | 116 / 130 / 123 / 130 / 127 | 21.4 / 20.5 / 20.9 / 21.4 / 21.4 | 0 |
| Lõi Rừng | Electron | 104 / 94 / 71 / 128 / 125 | 21.4 / 17.6 / 20.9 / 21.2 / 20.6 | 0 |
| Chân Núi | Edge | 130 / 124 / 128 / 131 / 126 | 21.5 / 21.5 / 20.8 / 22 / 21.7 | 0 |
| Chân Núi | Electron | 108 / 95 / 77 / 123 / 128 | 21.6 / 18.9 / 16.4 / 21.3 / 21.7 | 0 |
| Mỏ Quặng Bỏ Hoang | Edge | 118 / 125 / 130 / 132 / 128 | 21.5 / 20.4 / 20.7 / 21.5 / 21.6 | 0 |
| Mỏ Quặng Bỏ Hoang | Electron | 107 / 95 / 77 / 127 / 128 | 21 / 18.3 / 20 / 21.2 / 21.6 | 0 |
| Đỉnh Dung Nham | Edge | 105 / 126 / 130 / 131 / 131 | 50 / 20.9 / 20.9 / 21.5 / 21.5 | 1 |
| Đỉnh Dung Nham | Electron | 103 / 95 / 65 / 118 / 124 | 21.4 / 17.9 / 21.5 / 20.9 / 21 | 0 |
| Cổng Tàn Tích | Edge | 128 / 128 / 125 / 132 / 124 | 21.6 / 21.5 / 21.5 / 21.2 / 20.9 | 0 |
| Cổng Tàn Tích | Electron | 102 / 93 / 78 / 126 / 122 | 21.8 / 18.7 / 22.2 / 22 / 21.3 | 0 |
| Hành Lang Rune | Edge | 122 / 123 / 129 / 128 / 128 | 20.8 / 21.4 / 20.3 / 21 / 21.1 | 0 |
| Hành Lang Rune | Electron | 101 / 95 / 73 / 129 / 128 | 20.9 / 16.5 / 17.6 / 21.8 / 21.1 | 0 |
| Điện Phong Ấn | Edge | 124 / 130 / 130 / 125 / 128 | 21 / 22.1 / 20.8 / 21.6 / 21.3 | 0 |
| Điện Phong Ấn | Electron | 78 / 95 / 74 / 127 / 126 | 19.3 / 20.5 / 16.3 / 21.3 / 20.3 | 0 |
| Thung Nấm | Edge | 129 / 124 / 125 / 125 / 125 | 21.7 / 21.3 / 21.1 / 21.3 / 21.8 | 0 |
| Thung Nấm | Electron | 95 / 95 / 70 / 125 / 128 | 19.5 / 18.5 / 16.7 / 21.9 / 22.9 | 0 |
| Thác Rêu | Edge | 129 / 126 / 131 / 131 / 124 | 20.6 / 21.5 / 21.1 / 21.2 / 21.7 | 0 |
| Thác Rêu | Electron | 86 / 94 / 78 / 123 / 128 | 20.8 / 17.3 / 16.3 / 21.4 / 21.5 | 0 |
| Đầm Sương | Edge | 123 / 124 / 117 / 129 / 121 | 20.6 / 21.6 / 20.6 / 21.2 / 21 | 0 |
| Đầm Sương | Electron | 93 / 92 / 77 / 126 / 117 | 22 / 62.3 / 20.1 / 21.9 / 21.5 | 1 |
| Đèo Gió | Edge | 125 / 120 / 126 / 129 / 127 | 21.8 / 21.6 / 22.6 / 21.4 / 20.8 | 0 |
| Đèo Gió | Electron | 93 / 90 / 77 / 120 / 127 | 21.2 / 22.2 / 17.7 / 21.5 / 21.6 | 0 |
| Đường Hầm Cổ | Edge | 125 / 128 / 131 / 125 / 128 | 20.8 / 21.5 / 21.4 / 20.9 / 21.7 | 0 |
| Đường Hầm Cổ | Electron | 95 / 95 / 76 / 126 / 124 | 18 / 17.8 / 21.9 / 21.2 / 20.5 | 0 |
| Hầm Mộ Rune | Edge | 126 / 128 / 131 / 127 / 122 | 21.2 / 20.8 / 22 / 21 / 21.5 | 0 |
| Hầm Mộ Rune | Electron | 95 / 94 / 70 / 126 / 120 | 20.9 / 17.1 / 16.5 / 20.7 / 22 | 0 |
| Bãi Vỏ Sò | Edge | 128 / 119 / 117 / 124 / 119 | 21.3 / 21.4 / 21.5 / 22.5 / 21.3 | 0 |
| Bãi Vỏ Sò | Electron | 95 / 94 / 77 / 130 / 127 | 17.4 / 17.5 / 17.4 / 21 / 21 | 0 |
| Rạn San Hô | Edge | 128 / 127 / 130 / 127 / 125 | 20.7 / 21.5 / 21.3 / 21.7 / 21.3 | 0 |
| Rạn San Hô | Electron | 89 / 95 / 78 / 123 / 99 | 18.7 / 20.9 / 20.9 / 21.2 / 59.2 | 1 |
| Vịnh Đắm Tàu | Edge | 124 / 128 / 132 / 125 / 127 | 20.2 / 20.6 / 21.3 / 20.4 / 21.3 | 0 |
| Vịnh Đắm Tàu | Electron | 88 / 95 / 86 / 127 / 129 | 22 / 17.7 / 20.2 / 22.1 / 21.2 | 0 |
| Phố Đồng Hồ Tắt | Edge | 137 / 123 / 125 / 123 / 129 | 21 / 21.3 / 21.2 / 20.9 / 20.9 | 0 |
| Phố Đồng Hồ Tắt | Electron | 78 / 85 / 124 / 129 / 122 | 21.7 / 16.9 / 21 / 21 / 21.4 | 0 |
| Quảng Trường Đài Cạn | Edge | 135 / 124 / 133 / 120 / 127 | 20.3 / 20 / 21.5 / 22 / 21.2 | 0 |
| Quảng Trường Đài Cạn | Electron | 94 / 78 / 112 / 125 / 114 | 17.7 / 17.6 / 21.2 / 21.3 / 20.5 | 0 |
| Cổng Thành Lớn | Edge | 133 / 121 / 127 / 130 / 124 | 20.2 / 20.4 / 20.4 / 20.9 / 20.3 | 0 |
| Cổng Thành Lớn | Electron | 95 / 76 / 129 / 120 / 128 | 20.7 / 17.7 / 22.3 / 21.2 / 20.4 | 0 |
| Thư Viện Chìm | Edge | 128 / 124 / 121 / 123 / 118 | 21.1 / 21.4 / 21.3 / 22 / 20.1 | 0 |
| Thư Viện Chìm | Electron | 95 / 77 / 128 / 127 / 128 | 18.6 / 16.5 / 22.1 / 21.2 / 20.3 | 0 |
| Tháp Hải Đăng | Edge | 142 / 125 / 129 / 123 / 128 | 19.9 / 21.9 / 21.6 / 20.6 / 21.9 | 0 |
| Tháp Hải Đăng | Electron | 95 / 70 / 129 / 121 / 116 | 17 / 18.1 / 20.5 / 21.3 / 21 | 0 |
| Thành Chìm | Edge | 127 / 120 / 121 / 121 / 130 | 21 / 21.2 / 21.7 / 20.6 / 20.9 | 0 |
| Thành Chìm | Electron | 86 / 90 / 126 / 127 / 128 | 21.4 / 21.8 / 21.8 / 20.7 / 21.5 | 0 |
| Hang Xoáy Nước | Edge | 131 / 129 / 127 / 129 / 133 | 21.3 / 21.5 / 20.6 / 20.7 / 20.1 | 0 |
| Hang Xoáy Nước | Electron | 86 / 94 / 117 / 128 / 127 | 21.2 / 21.1 / 21.1 / 21.5 / 21.3 | 0 |
| Xưởng Tượng | Edge | 133 / 123 / 135 / 128 / 127 | 21.3 / 21.5 / 22.7 / 21.9 / 21.7 | 0 |
| Xưởng Tượng | Electron | 86 / 95 / 131 / 113 / 130 | 21 / 20.1 / 21.1 / 21.5 / 20.3 | 0 |
| Cửa Thung Mộng | Edge | 135 / 126 / 126 / 126 / 131 | 20.8 / 20.5 / 21.1 / 21.9 / 21 | 0 |
| Cửa Thung Mộng | Electron | 88 / 85 / 121 / 129 / 129 | 17.1 / 17.6 / 21.3 / 21 / 21.4 | 0 |
| Bãi Khung Dệt | Edge | 141 / 126 / 129 / 129 / 122 | 19.9 / 20.3 / 20.3 / 21 / 20.8 | 0 |
| Bãi Khung Dệt | Electron | 85 / 77 / 127 / 127 / 121 | 16.8 / 16.7 / 21.6 / 21.3 / 21.5 | 0 |
| Đồi Đồng Hồ Cát | Edge | 133 / 129 / 122 / 126 / 131 | 20 / 20.3 / 21.1 / 20.8 / 22.1 | 0 |
| Đồi Đồng Hồ Cát | Electron | 86 / 77 / 120 / 123 / 121 | 20.5 / 16.4 / 21.1 / 20.5 / 21.4 | 0 |
| Làng Mộng | Edge | 133 / 121 / 130 / 127 / 129 | 21.2 / 21.6 / 22.1 / 21.4 / 21.1 | 0 |
| Làng Mộng | Electron | 88 / 70 / 125 / 129 / 128 | 17.3 / 21.8 / 21.5 / 21.9 / 21.2 | 0 |
| Rừng Bóng | Edge | 137 / 127 / 132 / 125 / 129 | 19.9 / 21.3 / 20.9 / 21 / 22.2 | 0 |
| Rừng Bóng | Electron | 95 / 78 / 127 / 130 / 121 | 22.2 / 19.9 / 20.9 / 20.9 / 20.2 | 0 |
| Bến Gió Lên | Edge | 134 / 126 / 128 / 129 / 131 | 20.4 / 20.2 / 20.9 / 21.4 / 21.1 | 0 |
| Bến Gió Lên | Electron | 95 / 77 / 127 / 126 / 130 | 17.1 / 19 / 21 / 20.6 / 21.7 | 0 |
| Quần Đảo Neo Xích | Edge | 138 / 126 / 128 / 123 / 119 | 20.8 / 21.2 / 21.1 / 22.3 / 22.7 | 0 |
| Quần Đảo Neo Xích | Electron | 95 / 76 / 122 / 128 / 130 | 16.8 / 20.2 / 36.3 / 20.3 / 21 | 1 |
| Đài Chim Gió | Edge | 131 / 128 / 129 / 129 / 122 | 20.2 / 21.4 / 20.3 / 20.7 / 20.7 | 0 |
| Đài Chim Gió | Electron | 95 / 73 / 126 / 131 / 124 | 19.3 / 16.5 / 20.9 / 20.3 / 20.6 | 0 |
| Tổ Mây | Edge | 136 / 123 / 131 / 129 / 123 | 21.3 / 20.5 / 20.9 / 21.5 / 20.4 | 0 |
| Tổ Mây | Electron | 94 / 71 / 126 / 122 / 129 | 17.1 / 19.8 / 21.1 / 22.6 / 21.5 | 0 |
| Cột Thu Lôi | Edge | 140 / 127 / 130 / 126 / 131 | 20 / 20.5 / 20.8 / 22.2 / 21.4 | 0 |
| Cột Thu Lôi | Electron | 95 / 76 / 126 / 125 / 127 | 18.1 / 16.3 / 20.3 / 20.5 / 20 | 0 |
| Bờ Mai Nứt | Edge | 127 / 129 / 130 / 124 / 114 | 21.1 / 21.4 / 20.9 / 20.9 / 21.8 | 0 |
| Bờ Mai Nứt | Electron | 87 / 77 / 112 / 124 / 120 | 18.4 / 16.4 / 21.2 / 20.2 / 22 | 0 |
| Sống Lưng Rùa | Edge | 108 / 128 / 130 / 123 / 128 | 21.1 / 21.6 / 21 / 21.5 / 21.2 | 0 |
| Sống Lưng Rùa | Electron | 86 / 77 / 121 / 122 / 128 | 18.2 / 22.2 / 20.8 / 21.3 / 21.3 | 0 |
| Ngọn Cây Mai | Edge | 108 / 120 / 134 / 125 / 123 | 21.5 / 20.4 / 21.7 / 21.1 / 20.3 | 0 |
| Ngọn Cây Mai | Electron | 95 / 71 / 118 / 128 / 126 | 17 / 20.3 / 21.6 / 21.7 / 20.3 | 0 |
| Hốc Hóa Thạch | Edge | 134 / 128 / 130 / 127 / 122 | 20.3 / 21.5 / 21.1 / 20.9 / 21.6 | 0 |
| Hốc Hóa Thạch | Electron | 92 / 70 / 115 / 129 / 119 | 20.4 / 20.5 / 21.2 / 22 / 21.3 | 0 |
| Vực Sạt Lở | Edge | 128 / 125 / 132 / 129 / 126 | 20.1 / 20.1 / 20.8 / 21.4 / 21 | 0 |
| Vực Sạt Lở | Electron | 95 / 70 / 123 / 129 / 120 | 20.8 / 18.3 / 21.1 / 21.4 / 20.7 | 0 |

## Xác minh

Trên bản đo, `npm run check` đạt 2.923 kiểm thử. Chạy riêng 213 kiểm thử Adventure, nhãn và gói ảnh đều đạt. `npm run assets:release` đạt. Cả hai kịch bản Playwright của `tests/e2e/adventure.spec.ts` đều đạt. Môi trường kiểm thử tách riêng, dùng dữ liệu tạm.

Từ cửa sổ PowerShell tại gốc repo, chạy máy chủ riêng với thế giới thử trong bộ nhớ.

    $h = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure'
    node --import tsx "$h/dot-codex-20261220-11/tool/qa11.mjs" (Get-Location).Path

Cửa sổ thứ hai dùng cùng biến $h. Để giữ số liệu gốc, sao chép thư mục tool sang thư mục mới cùng cấp với đợt 18. Thay đường dẫn $p tương ứng. Đo before trên 3e1a89d2, khởi động lại máy chủ khi đổi bản. sweep.py dùng lại lượt đã đủ số điểm, chạy tiếp lượt còn thiếu. report18.py ghi phần chấm và ghi chú hiệu năng vào danh mục admin.

    $p = "$h/dot-codex-20261221-18"
    node "$p/tool/memory18.mjs" before
    node "$p/tool/continuous.mjs" electron before
    # Sau khi đổi bản
    node "$p/tool/memory18.mjs" after
    node "$p/tool/control.mjs"
    node "$p/tool/checkHud.mjs"
    python -B "$p/tool/sweep.py"
    node "$p/tool/hold.mjs" electron gate 125000
    node "$p/tool/hold.mjs" electron bush 275000
    node "$p/tool/hold.mjs" electron bush 275000 lean
    python -B "$p/tool/report18.py"
