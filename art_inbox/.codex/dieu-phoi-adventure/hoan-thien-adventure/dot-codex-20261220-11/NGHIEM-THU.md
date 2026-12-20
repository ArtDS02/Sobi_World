# Adventure · Kiểm lưới và hiệu năng 41 map

Từ `5c035987` trên `ui-popup-standard`. Mốc lưới `125aef3f`. Giữ cờ dev. Chạy `npm run admin`, mở [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps), chọn **So khớp lưới** và **Chơi thử**. Bản thường giữ 18 map. Bản thử có 41 map. [Quyết định 101](../../../../../docs/decisions/101-adventure-thu-23-map.md) và [danh sách quái](../dot-codex-20261220-10/NGHIEM-THU.md#36-loài-mới-chờ-duyệt) không đổi.

## 1.139 ô đã đối chiếu

- 37 map có cờ, 4 map không có cờ. 312 ô đã chặn thêm. 254 ô cần đi qua để giữ liên thông, vị trí cố định hoặc mép atlas. Đã bổ sung 147 cụm đá lát hoặc ván từ kho ảnh hiện có trên lớp mặt đất, chỉnh tông theo map. Không vẽ lại tranh nền. Độ phủ trên từng ô bổ sung thấp nhất 65.25%. [Đối chiếu độ phủ](proof.json).
- Giữ 519 ô nhìn ra nền đi được, 23 ô đã có cầu hoặc mặt lát, 31 ô đã bị vật thể chặn. [Đủ tọa độ và kết luận](cells.json). Trên trang duyệt, xanh ngọc là chặn thêm, vàng là nối mặt đi, xanh lam là giữ nền hoặc cầu, tím là vật đã chặn. Ảnh chụp tĩnh của đợt trước có trước lần chỉnh này. Xem bản đang chạy để duyệt thẩm mỹ.
- 33 gói thay đổi. 78 tổ hợp cổng, 993 điểm đi chi tiết trên gói đổi. Không mất kết nối đến vật tương tác hoặc nhóm quái. Đã khởi động trận trên từng map. [Tổng hợp](summary.json) và [đối chiếu](cross.json).
- 4.122 vị trí giả lập mỗi chế độ. Bản thường không dời vị trí nào. Bản thử dời 747 vị trí về ô trống đi tới được. Bộ thử chủ động lấy nhiều vị trí ở ô đổi, tỷ lệ này không phải ước tính ảnh hưởng tới người chơi.

## N13–N15

- Tải gói WebP một yêu cầu cho từng map dev, dùng chung dữ liệu nén và cắt theo chỉ mục. Khi gói thiếu hoặc hỏng, tải từng tệp. Đọc mặt nạ alpha bằng canvas dùng lại, tiếp tục từ vị trí trước, giảm cập nhật độ mờ và tính lại vị trí nhóm. Đóng bitmap khi bỏ lần tải, khi trùng hoặc rời map.
- Máy cắm điện, i5-12400F, RTX 3050, Direct3D 11, 1600 × 900. Năm lần khởi động độc lập mỗi môi trường, mỗi lần đi hết 41 map. Chạy nối tiếp. CPU đo riêng trước từng phiên. Mọi lượt đều Online và ≤ 3 giây. Edge headless và cửa sổ Electron ẩn, tắt giới hạn khung và VSync để tránh hạ tần số cửa sổ nền. FPS đo bằng requestAnimationFrame, không phải tần số màn hình.
- Mỗi lượt có 1.347 điểm. Đặt đội ở ô đi được gần nhất phía trong bản đồ, tránh ô chuyển cảnh. Sau khi nạp mặt nạ, đo 12 khoảng khung đứng và 12 khoảng khi bắt đầu đi tại từng điểm. Tất cả mẫu dùng để tính có độ dời sau khi kiểm lại các lượt nêu bên dưới. Mỗi dòng số liệu gốc gồm FPS đứng, ms chậm nhất lúc đứng, FPS đi, ms chậm nhất lúc đi và độ dời pixel. Đây là mẫu ngắn, không thay thế kiểm đi liên tục. Đếm mẫu theo điểm và lượt, một mẫu có thể lỗi ở cả hai tư thế.
- Edge có 57/6.735 mẫu trên 25 ms ở 21 map. Electron có 32/6.735 mẫu ở 16 map. 13/41 map giữ cả hai ngưỡng trên máy này trong cả mười phiên. **Chưa chốt N13 và N14** vì còn khung chậm và thiếu RTX 2060 cùng GPU tích hợp. Không lấy trung bình để bỏ qua khung chậm.
- Đo lại riêng 6 map trên Edge với `M2D_TRACE=1`, có 15 khoảng trễ trên 25 ms trong các cửa sổ đo. Khoảng dài nhất 101.2 ms tại Toàn cảnh (đứng). Số busyMs trong trace cộng cả các sự kiện lồng nhau nên không dùng để quy thời gian cho riêng bộ vẽ. Xem [trace rút gọn](trace.json). Các khoảng ngoài cửa sổ đứng và đi được ghi riêng, gồm cả lúc đặt đội sang tọa độ khác. Thu trace làm tăng tải, tách riêng khỏi năm lượt chính. Không áp ngoại lệ Rừng Sâu cho khung chậm khác.
- N15 dùng loadMs + buildMs, gồm lượt đầu của mỗi phiên và [lượt kiểm bộ nhớ](cycles.json). 41/41 map đạt ngưỡng GPU rời 1.500 ms. Chậm nhất 649 ms. Lần thăm dò đầu trộn kiểm mép và rời map, gặp chuyển cảnh hoặc quá thời gian, dừng sau 9 map. [Dữ liệu thăm dò](cycles-with-exits.json) không dùng để kết luận. Đo lại tại điểm xuất phát và đối chiếu mã map sau mỗi lần dựng. Gọi suspend → leave và dựng lại 6 lần mỗi map, 246/246 lần còn 0 texture của map sau leave. Vào lại tối đa 424 ms. Chưa đo ngưỡng 4 giây trên GPU tích hợp.
- Trước khi chuyển sang dùng chung dữ liệu nén, lượt thử [Edge](early-browser.json) và [Electron](early-electron.json) ghi nhận Rừng Sâu 1.500 và 1.004 ms. Tách hai lượt này khỏi năm lượt sau cùng.

| Lượt | CPU (s) | FPS thấp nhất | Khung chậm nhất (ms) | Mẫu > 25 ms | Mẫu < 60 FPS | Dựng tối đa (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Edge 1](points-browser-high-1.json) | 1.003 | 76 | 141.5 | 16 | 0 | 464 |
| [Edge 2](points-browser-high-2.json) | 1.071 | 55 | 192.4 | 11 | 2 | 492 |
| [Edge 3](points-browser-high-3.json) | 1.091 | 71 | 109 | 13 | 0 | 532 |
| [Edge 4](points-browser-high-4.json) | 0.993 | 80 | 123.8 | 11 | 0 | 416 |
| [Edge 5](points-browser-high-5.json) | 1.152 | 113 | 54.6 | 6 | 0 | 568 |
| [Electron 1](points-electron-high-1.json) | 1.048 | 85 | 86.6 | 7 | 0 | 375 |
| [Electron 2](points-electron-high-2.json) | 1.169 | 77 | 93.4 | 3 | 0 | 413 |
| [Electron 3](points-electron-high-3.json) | 1.099 | 125 | 59.7 | 6 | 0 | 344 |
| [Electron 4](points-electron-high-4.json) | 1.128 | 89 | 90.5 | 6 | 0 | 349 |
| [Electron 5](points-electron-high-5.json) | 1.114 | 81 | 93.9 | 10 | 0 | 319 |

### Đo lại sáu map Rừng

Trace trước khi sửa ở Lõi Rừng cho thấy `puffyNormals` của diorama 3D chiếm 45,9 ms mẫu CPU trong một khoảng trễ 101,2 ms. Khi dùng cờ 2D, hiển thị classic trong lúc chờ gói để tránh tạo diorama thừa. Không đổi đường chạy khi tắt cờ. Chỉ 6 map Rừng có diorama. Trước khi bỏ dựng 3D, đỉnh dựng của cả 41 map là 1.331 ms ở Rừng Sâu trong 10 phiên đầy đủ. Đã chạy lại cả 5 phiên trên hai nền tảng cho 6 map này và [36 lần rời map](cycles-forest.json). Đã xác nhận không khởi tạo diorama ở cả 60 lần đo. Bảng tổng hợp dùng số mới của 6 map Rừng và số đã đo của 35 map không dùng diorama. Mỗi tệp gốc 41 map vẫn chứa đủ số trước thay đổi.

| Phiên Rừng | CPU (s) | Mẫu > 25 ms trước | Đỉnh trước (ms) | Mẫu > 25 ms sau | Đỉnh sau (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Edge 1](points-browser-high-forest-1.json) | 0.99 | 4 | 124.1 | 1 | 37.4 |
| [Edge 2](points-browser-high-forest-2.json) | 1.132 | 4 | 230.8 | 0 | 21.7 |
| [Edge 3](points-browser-high-forest-3.json) | 0.999 | 4 | 115.1 | 1 | 109 |
| [Edge 4](points-browser-high-forest-4.json) | 1.095 | 4 | 111.9 | 1 | 107.7 |
| [Edge 5](points-browser-high-forest-5.json) | 0.982 | 2 | 127.6 | 1 | 37.4 |
| [Electron 1](points-electron-high-forest-1.json) | 1.036 | 3 | 91.7 | 1 | 40.7 |
| [Electron 2](points-electron-high-forest-2.json) | 1.151 | 4 | 159.6 | 1 | 54.6 |
| [Electron 3](points-electron-high-forest-3.json) | 1.006 | 3 | 96.4 | 1 | 59.7 |
| [Electron 4](points-electron-high-forest-4.json) | 1.138 | 2 | 124 | 2 | 57.6 |
| [Electron 5](points-electron-high-forest-5.json) | 0.953 | 4 | 248.8 | 1 | 49.2 |

### Kiểm lại bước đi

Giữ nguyên tệp gốc của từng lượt ở bảng trên. Khi có mẫu không di chuyển hoặc dịch chuyển quá 120 px trong 12 khoảng khung, đo lại cả map trong tiến trình riêng, chọn bước đầu tránh hướng đi vào ô cửa. Các bảng thống kê dùng lượt bổ sung cho map bị ảnh hưởng. Không loại mẫu theo thời gian hay FPS.

- Electron 3 · Tổ Mây · lượt gốc có 15 mẫu đứng yên khi ra lệnh đi, độ dời lớn nhất 2137.241 px, khung chậm nhất 71.2 ms, FPS thấp nhất 136, 2 mẫu trên 25 ms, dựng 196 ms. [Đo lại đủ map](points-electron-high-retry-3.json) · CPU 1.269 s · Online.

### Kiểm thêm tại điểm hay chậm

Trước khi sửa diorama, sau khi dừng trace, chờ 1,2 giây, đứng 3 giây rồi đi qua lại trong 2 giây ở cùng điểm. Bảng ghi riêng giá trị lớn nhất theo từng tư thế trên Edge.

| Map | Điểm | Đứng (ms) | Đi (ms) | Độ dời tối đa (px) |
| --- | --- | ---: | ---: | ---: |
| Rừng Sâu | Toàn cảnh | 42.5 | 13.5 | 35.1 |
| Thung Nấm | Toàn cảnh | 15.3 | 19.4 | 35 |
| Lõi Rừng | Toàn cảnh | 6.5 | 13.5 | 35 |
| Quần Đảo Neo Xích | chest_s2_hidden · đóng | 54.5 | 46.3 | 35 |
| Vịnh Đắm Tàu | Chỗ rậm 4 | 37.8 | 37.6 | 35.6 |
| Làng Mộng | Chỗ rậm 2 | 71.2 | 21.6 | 35.3 |

## Điểm cần xem trước

28 map có mẫu vượt 25 ms hoặc dưới 60 FPS. Xếp theo số mẫu không đạt trong cả hai môi trường. Mỗi dòng chỉ ra điểm có khung chậm nhất của map đó. Tọa độ là ô đứng đã đo, đếm từ 0 ở góc trái trên. Một lần đặt đội để đo có thể đưa đội tới gần lối ra hoặc vật tương tác. Cần thử lại bằng cách đi tới đó trong game.

| Map | Mẫu không đạt | Điểm | Ô x, y | Phiên và thao tác | Khung (ms) |
| --- | ---: | --- | --- | --- | ---: |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | 15 | chest_s2_a · mở | 14, 4 | Edge 4 · đi | 123.2 |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | 8 | Dịch chuyển · đóng | 3, 21 | Electron 5 · đứng | 93.9 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | 7 | Chỗ rậm 4 | 41, 26 | Edge 3 · đứng | 106 |
| [Đầm Sương](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_marsh) | 7 | gate_n3_water · đóng | 41, 36 | Edge 4 · đi | 107.7 |
| [Làng Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_village) | 4 | Chỗ rậm 2 | 4, 22 | Edge 2 · đi | 192.4 |
| [Ngọn Cây Mai](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_crown) | 4 | Cây cổ trên mai | 25, 8 | Edge 2 · đi | 174.3 |
| [Hang Xoáy Nước](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_whirl) | 4 | Xuất phát | 3, 20 | Electron 4 · đứng | 90.5 |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | 3 | chest_c1_dune · đóng | 34, 19 | Electron 3 · đi | 55.3 |
| [Thư Viện Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_library) | 3 | puzzle_l4_b · mở | 48, 35 | Edge 1 · đi | 36 |
| [Đài Chim Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_eyrie) | 3 | Trước vật lớn | 21, 20 | Edge 3 · đứng | 87.6 |
| [Chân Núi](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_foot) | 3 | chest_m1_camp · mở | 14, 31 | Edge 3 · đứng | 53.2 |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | 3 | Toàn cảnh | 36, 20 | Electron 5 · đứng | 92.7 |
| [Mỏ Quặng Bỏ Hoang](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_mine) | 3 | gate_m2_water · đóng | 11, 21 | Electron 4 · đi | 38.5 |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | 3 | Dịch chuyển · đóng | 1, 14 | Electron 5 · đi | 86.8 |
| [Bãi Khung Dệt](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_loom) | 2 | chest_v2_a · đóng | 8, 18 | Edge 1 · đi | 52.8 |
| [Đèo Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_pass) | 2 | Chỗ rậm 3 | 53, 22 | Edge 2 · đi | 46.1 |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | 2 | Bức tường cổ | 33, 22 | Electron 1 · đi | 61.9 |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | 2 | chest_r1_crypt · đóng | 38, 2 | Edge 3 · đi | 54.2 |
| [Tổ Mây](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_nest) | 2 | Trước vật lớn | 6, 34 | Electron 5 · đứng | 30.2 |
| [Rừng Sâu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_deep) | 1 | Toàn cảnh | 33, 17 | Edge 1 · đứng | 37.4 |
| [Sống Lưng Rùa](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_ridge) | 1 | chest_t2_b · đóng | 36, 28 | Edge 1 · đứng | 28.8 |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | 1 | Dịch chuyển · mở | 7, 18 | Edge 2 · đứng | 68.8 |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | 1 | exit_n2_south · đóng | 25, 38 | Edge 3 · đứng | 109 |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | 1 | chest_t1_b · đóng | 25, 22 | Edge 4 · đi | 52.8 |
| [Xưởng Tượng](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_workshop) | 1 | chest_r5_b · đóng | 64, 4 | Electron 1 · đi | 26.8 |
| [Cửa Thung Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_gate) | 1 | exit_v1_e · đóng | 62, 7 | Electron 3 · đứng | 36.3 |
| [Rừng Bóng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_shade) | 1 | Chỗ rậm 8 | 17, 35 | Electron 3 · đi | 31.2 |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | 1 | Toàn cảnh | 31, 17 | Electron 4 · đứng | 57.6 |

## Kiểm tra kỹ thuật

- Mốc lưới `125aef3f`, mốc hiệu năng `8f922afc`. Lần kiểm trước mốc hiệu năng có 239 tệp, 2.914 kiểm thử đạt. `npm run check` chạy trên bản sao từ danh sách Git và tệp dự kiến commit. Kiểm trực tiếp ở thư mục làm việc gặp bốn lỗi lint trong hook Modernize ngoài Git. Giữ nguyên hook và luật lint.
- `npm run assets:release` và hai bài E2E Adventure đạt. Dữ liệu giả lập lưu tại thư mục tạm riêng. Không chạm save thật hay chỉnh phiếu duyệt.

## 41 map trong game

Cột đạt kế thừa N1–N12 và N16 của [đợt trước](../dot-codex-20261220-10/NGHIEM-THU.md) với các kiểm tra bổ sung trên lưới mới. Tính N15 theo GPU rời hiện có như đợt trước. Không map nào đủ 16/16. Các cột thời gian dùng ms, lấy giá trị lớn nhất. Tổng ô gồm cả các ô giữ nguyên.

| Map | Mở | Đạt | Tổng ô | Chặn | Nối | Edge | Electron | Dựng | Vào lại |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Bìa Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_edge) | Thường + dev | 14/16 | 29 | 11 | 7 | 21.7 | 14.7 | 211 | 244 |
| [Rừng Sâu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_deep) | Thường + dev | 14/16 | 0 | 0 | 0 | 37.4 | 15.8 | 492 | 346 |
| [Lõi Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_heart) | Thường + dev | 14/16 | 9 | 0 | 5 | 11 | 13.7 | 131 | 73 |
| [Chân Núi](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_foot) | Thường + dev | 14/16 | 26 | 3 | 11 | 53.2 | 23 | 283 | 234 |
| [Mỏ Quặng Bỏ Hoang](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_mine) | Thường + dev | 14/16 | 3 | 0 | 0 | 14.6 | 38.5 | 371 | 144 |
| [Đỉnh Dung Nham](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_peak) | Thường + dev | 14/16 | 16 | 2 | 12 | 12.7 | 20 | 192 | 114 |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | Thường + dev | 14/16 | 17 | 2 | 4 | 54.2 | 53.6 | 568 | 187 |
| [Hành Lang Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_hall) | Thường + dev | 14/16 | 2 | 2 | 0 | 11.8 | 19.6 | 278 | 154 |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | Thường + dev | 14/16 | 37 | 0 | 0 | 11.3 | 86.8 | 197 | 83 |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | Thường + dev | 14/16 | 118 | 63 | 51 | 17.1 | 57.6 | 315 | 152 |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | Thường + dev | 14/16 | 30 | 10 | 11 | 109 | 16.6 | 532 | 424 |
| [Đầm Sương](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_marsh) | Thường + dev | 14/16 | 6 | 2 | 1 | 107.7 | 59.7 | 359 | 183 |
| [Đèo Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_pass) | Thường + dev | 14/16 | 144 | 33 | 20 | 46.1 | 38.3 | 268 | 257 |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | Thường + dev | 14/16 | 0 | 0 | 0 | 55 | 93.9 | 649 | 201 |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | Thường + dev | 14/16 | 103 | 78 | 25 | 59.4 | 61.9 | 222 | 208 |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | Thường + dev | 14/16 | 17 | 4 | 7 | 55.2 | 55.3 | 304 | 290 |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | Thường + dev | 14/16 | 13 | 1 | 4 | 36.1 | 92.7 | 262 | 262 |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | Thường + dev | 14/16 | 9 | 2 | 6 | 106 | 81.2 | 337 | 225 |
| [Phố Đồng Hồ Tắt](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_clock) | Dev | 14/16 | 35 | 4 | 5 | 17.5 | 17 | 305 | 182 |
| [Quảng Trường Đài Cạn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_fountain) | Dev | 14/16 | 21 | 1 | 5 | 19.6 | 18.5 | 243 | 229 |
| [Cổng Thành Lớn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_citadel) | Dev | 14/16 | 8 | 0 | 3 | 11.9 | 23.1 | 260 | 91 |
| [Thư Viện Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_library) | Dev | 14/16 | 7 | 5 | 2 | 36 | 24.2 | 284 | 213 |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | Dev | 14/16 | 4 | 0 | 1 | 20.9 | 20.2 | 271 | 227 |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | Dev | 14/16 | 197 | 54 | 48 | 68.8 | 18.6 | 324 | 307 |
| [Hang Xoáy Nước](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_whirl) | Dev | 14/16 | 1 | 0 | 0 | 37.5 | 90.5 | 433 | 185 |
| [Xưởng Tượng](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_workshop) | Dev | 14/16 | 20 | 7 | 0 | 21.4 | 26.8 | 294 | 210 |
| [Cửa Thung Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_gate) | Dev | 14/16 | 13 | 8 | 0 | 17 | 36.3 | 297 | 208 |
| [Bãi Khung Dệt](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_loom) | Dev | 14/16 | 3 | 0 | 0 | 52.8 | 21.3 | 237 | 271 |
| [Đồi Đồng Hồ Cát](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_hill) | Dev | 14/16 | 6 | 1 | 2 | 13 | 13 | 171 | 125 |
| [Làng Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_village) | Dev | 14/16 | 1 | 1 | 0 | 192.4 | 19.4 | 299 | 231 |
| [Rừng Bóng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_shade) | Dev | 14/16 | 0 | 0 | 0 | 21 | 31.2 | 349 | 276 |
| [Bến Gió Lên](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_landing) | Dev | 14/16 | 7 | 6 | 0 | 17.2 | 20.3 | 229 | 216 |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | Dev | 14/16 | 5 | 2 | 2 | 123.2 | 22 | 234 | 222 |
| [Đài Chim Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_eyrie) | Dev | 14/16 | 67 | 4 | 3 | 87.6 | 10.7 | 193 | 168 |
| [Tổ Mây](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_nest) | Dev | 14/16 | 3 | 0 | 3 | 22 | 30.2 | 317 | 252 |
| [Cột Thu Lôi](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_rods) | Dev | 14/16 | 30 | 3 | 4 | 20 | 23.2 | 290 | 246 |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | Dev | 14/16 | 40 | 1 | 3 | 52.8 | 16.4 | 286 | 210 |
| [Sống Lưng Rùa](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_ridge) | Dev | 14/16 | 2 | 0 | 1 | 28.8 | 18.2 | 249 | 214 |
| [Ngọn Cây Mai](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_crown) | Dev | 14/16 | 73 | 2 | 6 | 174.3 | 17.9 | 163 | 365 |
| [Hốc Hóa Thạch](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_fossil) | Dev | 14/16 | 17 | 0 | 2 | 19.4 | 18.9 | 415 | 188 |
| [Vực Sạt Lở](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_slide) | Dev | 14/16 | 0 | 0 | 0 | 18.7 | 19.1 | 279 | 288 |

## Kết quả từng lượt

| Map | Nền tảng | Khung chậm nhất (ms) | FPS thấp nhất | Dựng (ms) |
| --- | --- | --- | --- | --- |
| Bìa Rừng | Edge | 10 / 21.7 / 9.8 / 10.6 / 12 | 502 / 280 / 550 / 273 / 352 | 181 / 152 / 149 / 141 / 155 |
| Bìa Rừng | Electron | 10.1 / 14.7 / 8.8 / 13.5 / 9.6 | 462 / 387 / 365 / 418 / 463 | 156 / 211 / 181 / 165 / 157 |
| Rừng Sâu | Edge | 37.4 / 20.5 / 8.5 / 10.8 / 8 | 167 / 235 / 476 / 430 / 533 | 449 / 492 / 435 / 416 / 390 |
| Rừng Sâu | Electron | 15.8 / 11.7 / 11.9 / 8.3 / 12.5 | 345 / 249 / 377 / 375 / 494 | 375 / 413 / 344 / 349 / 319 |
| Lõi Rừng | Edge | 9.2 / 2.7 / 11 / 3.2 / 2.6 | 719 / 811 / 710 / 876 / 889 | 131 / 119 / 97 / 107 / 109 |
| Lõi Rừng | Electron | 13.7 / 10.9 / 6.8 / 8.6 / 6.1 | 642 / 732 / 714 / 652 / 876 | 93 / 114 / 99 / 104 / 95 |
| Chân Núi | Edge | 18.8 / 26.9 / 53.2 / 23.2 / 18.2 | 222 / 147 / 126 / 120 / 221 | 260 / 240 / 155 / 266 / 226 |
| Chân Núi | Electron | 23 / 20.4 / 20.4 / 15.9 / 18.9 | 282 / 212 / 200 / 381 / 323 | 219 / 162 / 179 / 150 / 196 |
| Mỏ Quặng Bỏ Hoang | Edge | 11.7 / 14.6 / 12 / 10.7 / 14.5 | 400 / 494 / 309 / 513 / 446 | 371 / 217 / 169 / 192 / 291 |
| Mỏ Quặng Bỏ Hoang | Electron | 34.2 / 11.8 / 3.9 / 38.5 / 38.2 | 135 / 469 / 706 / 153 / 115 | 185 / 139 / 170 / 152 / 221 |
| Đỉnh Dung Nham | Edge | 12.3 / 12.7 / 8.5 / 8.9 / 9.7 | 494 / 405 / 774 / 553 / 727 | 128 / 134 / 134 / 151 / 135 |
| Đỉnh Dung Nham | Electron | 6.6 / 8.2 / 20 / 6.1 / 15.7 | 429 / 612 / 280 / 594 / 255 | 135 / 95 / 98 / 115 / 192 |
| Cổng Tàn Tích | Edge | 14.6 / 7.6 / 54.2 / 16.6 / 12.8 | 354 / 455 / 179 / 312 / 351 | 362 / 305 / 252 / 382 / 568 |
| Cổng Tàn Tích | Electron | 10.9 / 8.6 / 53.6 / 7.8 / 16 | 656 / 342 / 152 / 458 / 331 | 199 / 152 / 157 / 170 / 202 |
| Hành Lang Rune | Edge | 11.8 / 9.8 / 11 / 10.8 / 10.2 | 420 / 506 / 399 / 443 / 262 | 207 / 225 / 169 / 250 / 191 |
| Hành Lang Rune | Electron | 13.3 / 19.6 / 8.7 / 12.9 / 14.7 | 574 / 237 / 714 / 443 / 338 | 185 / 278 / 166 / 196 / 167 |
| Điện Phong Ấn | Edge | 11.3 / 10.8 / 8.5 / 11.1 / 8.1 | 314 / 418 / 531 / 690 / 571 | 197 / 150 / 139 / 141 / 134 |
| Điện Phong Ấn | Electron | 86.6 / 10.4 / 9.9 / 70.5 / 86.8 | 97 / 410 / 745 / 124 / 103 | 106 / 101 / 106 / 104 / 144 |
| Thung Nấm | Edge | 17.1 / 8.7 / 11.9 / 8.5 / 7.6 | 420 / 645 / 418 / 236 / 322 | 182 / 315 / 171 / 163 / 153 |
| Thung Nấm | Electron | 11 / 10.5 / 17.3 / 57.6 / 6.8 | 480 / 453 / 385 / 105 / 474 | 236 / 248 / 233 / 176 / 217 |
| Thác Rêu | Edge | 4.5 / 12.7 / 109 / 8.5 / 9.7 | 686 / 515 / 71 / 759 / 784 | 464 / 385 / 532 / 357 / 162 |
| Thác Rêu | Electron | 16.6 / 13.4 / 9.8 / 12.1 / 8.7 | 488 / 515 / 519 / 326 / 702 | 168 / 197 / 163 / 228 / 150 |
| Đầm Sương | Edge | 9.2 / 11.1 / 9.4 / 107.7 / 37.4 | 350 / 345 / 545 / 87 / 183 | 265 / 359 / 296 / 283 / 243 |
| Đầm Sương | Electron | 40.7 / 54.6 / 59.7 / 50.2 / 49.2 | 169 / 144 / 136 / 160 / 163 | 226 / 234 / 226 / 201 / 218 |
| Đèo Gió | Edge | 11.4 / 46.1 / 11 / 13.1 / 11 | 421 / 146 / 566 / 388 / 494 | 217 / 221 / 176 / 268 / 184 |
| Đèo Gió | Electron | 38.3 / 18 / 12.7 / 12.8 / 22.2 | 191 / 376 / 494 / 407 / 206 | 199 / 234 / 165 / 245 / 258 |
| Đường Hầm Cổ | Edge | 53.7 / 11.5 / 12.2 / 55 / 54.6 | 99 / 467 / 456 / 113 / 142 | 209 / 267 / 219 / 268 / 212 |
| Đường Hầm Cổ | Electron | 12.1 / 93.4 / 54.5 / 37.6 / 93.9 | 363 / 77 / 144 / 154 / 84 | 218 / 299 / 195 / 176 / 252 |
| Hầm Mộ Rune | Edge | 7.4 / 59.4 / 11.6 / 11.4 / 10.1 | 500 / 113 / 373 / 460 / 574 | 180 / 184 / 180 / 187 / 188 |
| Hầm Mộ Rune | Electron | 61.9 / 13.8 / 18.7 / 10.7 / 18 | 85 / 380 / 377 / 471 / 316 | 222 / 171 / 150 / 172 / 217 |
| Bãi Vỏ Sò | Edge | 53.7 / 9.5 / 6.9 / 55.2 / 10.9 | 136 / 492 / 517 / 122 / 443 | 236 / 281 / 236 / 267 / 239 |
| Bãi Vỏ Sò | Electron | 14.9 / 11.3 / 55.3 / 9.2 / 18.8 | 343 / 531 / 125 / 526 / 275 | 264 / 244 / 219 / 202 / 265 |
| Rạn San Hô | Edge | 11.7 / 36.1 / 18.6 / 12.4 / 13.8 | 302 / 119 / 261 / 203 / 299 | 231 / 228 / 207 / 245 / 238 |
| Rạn San Hô | Electron | 11.4 / 14.7 / 20.8 / 13.1 / 92.7 | 436 / 205 / 235 / 214 / 81 | 256 / 227 / 262 / 208 / 233 |
| Vịnh Đắm Tàu | Edge | 5.9 / 54.3 / 106 / 62.9 / 52.6 | 346 / 149 / 97 / 112 / 113 | 255 / 194 / 147 / 337 / 262 |
| Vịnh Đắm Tàu | Electron | 81.2 / 15.6 / 14.6 / 12.4 / 16.1 | 97 / 352 / 390 / 458 / 253 | 184 / 196 / 209 / 166 / 235 |
| Phố Đồng Hồ Tắt | Edge | 12.3 / 14.8 / 12.8 / 12.1 / 17.5 | 429 / 303 / 594 / 304 / 386 | 305 / 218 / 200 / 254 / 244 |
| Phố Đồng Hồ Tắt | Electron | 12.1 / 9.4 / 17 / 11.1 / 11.9 | 577 / 465 / 345 / 403 / 361 | 201 / 200 / 238 / 217 / 209 |
| Quảng Trường Đài Cạn | Edge | 7.2 / 14.9 / 10 / 19.6 / 11 | 482 / 252 / 323 / 239 / 405 | 219 / 190 / 202 / 237 / 243 |
| Quảng Trường Đài Cạn | Electron | 12.3 / 16.9 / 14.3 / 18.5 / 11.7 | 545 / 269 / 517 / 164 / 566 | 183 / 182 / 183 / 199 / 189 |
| Cổng Thành Lớn | Edge | 11.9 / 10.1 / 3.6 / 10.8 / 10.8 | 341 / 642 / 556 / 295 / 550 | 126 / 136 / 124 / 260 / 142 |
| Cổng Thành Lớn | Electron | 11 / 8.5 / 12.1 / 16.1 / 23.1 | 727 / 558 / 438 / 340 / 201 | 116 / 116 / 114 / 160 / 110 |
| Thư Viện Chìm | Edge | 36 / 13 / 18.7 / 13.7 / 20.6 | 205 / 399 / 369 / 286 / 317 | 234 / 224 / 284 / 270 / 247 |
| Thư Viện Chìm | Electron | 19.2 / 11.1 / 24.2 / 15.2 / 19.2 | 192 / 480 / 169 / 332 / 223 | 194 / 204 / 215 / 263 / 234 |
| Tháp Hải Đăng | Edge | 13.1 / 20.9 / 16.7 / 18.5 / 13.3 | 301 / 197 / 206 / 162 / 356 | 226 / 237 / 222 / 265 / 263 |
| Tháp Hải Đăng | Electron | 17.9 / 16.3 / 13.9 / 20.2 / 10.9 | 204 / 229 / 221 / 200 / 381 | 193 / 209 / 226 / 221 / 271 |
| Thành Chìm | Edge | 18.1 / 68.8 / 11 / 16.6 / 11.7 | 147 / 125 / 308 / 275 / 375 | 222 / 225 / 238 / 261 / 229 |
| Thành Chìm | Electron | 11.4 / 18.6 / 15.8 / 11.6 / 14.3 | 496 / 353 / 155 / 352 / 327 | 249 / 226 / 239 / 213 / 228 |
| Hang Xoáy Nước | Edge | 13.1 / 15.6 / 13.1 / 25 / 37.5 | 360 / 173 / 335 / 196 / 181 | 242 / 238 / 199 / 254 / 218 |
| Hang Xoáy Nước | Electron | 14.8 / 62.3 / 10.7 / 90.5 / 60 | 363 / 132 / 515 / 89 / 114 | 180 / 219 / 200 / 225 / 189 |
| Xưởng Tượng | Edge | 21.4 / 16.5 / 8.9 / 10.7 / 17 | 189 / 323 / 478 / 292 / 284 | 227 / 249 / 192 / 239 / 294 |
| Xưởng Tượng | Electron | 26.8 / 10.2 / 21.9 / 5.1 / 17.2 | 223 / 455 / 134 / 550 / 407 | 191 / 204 / 202 / 225 / 189 |
| Cửa Thung Mộng | Edge | 17 / 14.6 / 16.8 / 11.2 / 15.2 | 396 / 463 / 386 / 201 / 391 | 218 / 197 / 228 / 258 / 266 |
| Cửa Thung Mộng | Electron | 9.9 / 5 / 36.3 / 19.5 / 17.2 | 462 / 412 / 172 / 200 / 216 | 297 / 177 / 250 / 290 / 186 |
| Bãi Khung Dệt | Edge | 52.8 / 12.1 / 11.7 / 36.5 / 24.8 | 174 / 453 / 476 / 195 / 178 | 204 / 194 / 217 / 177 / 196 |
| Bãi Khung Dệt | Electron | 12.7 / 3.6 / 21.3 / 18.7 / 11 | 506 / 745 / 172 / 221 / 438 | 168 / 168 / 178 / 237 / 218 |
| Đồi Đồng Hồ Cát | Edge | 10.7 / 11.6 / 12.4 / 13 / 6 | 574 / 463 / 377 / 500 / 399 | 122 / 107 / 108 / 99 / 144 |
| Đồi Đồng Hồ Cát | Electron | 11.8 / 9.3 / 13 / 5.4 / 6.5 | 667 / 727 / 342 / 674 / 526 | 112 / 115 / 141 / 111 / 119 |
| Làng Mộng | Edge | 141.5 / 192.4 / 89.9 / 15.1 / 15.1 | 76 / 55 / 101 / 249 / 329 | 224 / 191 / 227 / 197 / 220 |
| Làng Mộng | Electron | 19.4 / 18.7 / 14.6 / 17.8 / 14 | 145 / 183 / 203 / 200 / 365 | 299 / 203 / 231 / 218 / 207 |
| Rừng Bóng | Edge | 17.5 / 13.7 / 10.3 / 9.9 / 21 | 199 / 414 / 531 / 488 / 275 | 266 / 235 / 238 / 223 / 250 |
| Rừng Bóng | Electron | 9.9 / 10.8 / 31.2 / 16.7 / 18.8 | 444 / 545 / 156 / 323 / 240 | 202 / 216 / 230 / 250 / 234 |
| Bến Gió Lên | Edge | 15.9 / 9.5 / 11 / 9.4 / 17.2 | 294 / 502 / 536 / 443 / 255 | 203 / 213 / 186 / 185 / 226 |
| Bến Gió Lên | Electron | 20.3 / 12.7 / 20 / 11.7 / 15.5 | 415 / 374 / 326 / 392 / 321 | 172 / 167 / 193 / 192 / 183 |
| Quần Đảo Neo Xích | Edge | 55.2 / 72 / 105.3 / 123.2 / 37.1 | 141 / 107 / 90 / 83 / 204 | 195 / 191 / 177 / 164 / 224 |
| Quần Đảo Neo Xích | Electron | 22 / 17.7 / 13.8 / 10.6 / 15.8 | 164 / 231 / 380 / 446 / 273 | 175 / 174 / 173 / 200 / 182 |
| Đài Chim Gió | Edge | 70.4 / 10.4 / 87.6 / 14.4 / 14.6 | 131 / 421 / 105 / 408 / 332 | 137 / 144 / 166 / 193 / 145 |
| Đài Chim Gió | Electron | 10.7 / 3.7 / 3.3 / 6.2 / 10.4 | 524 / 632 / 694 / 541 / 625 | 101 / 105 / 121 / 165 / 107 |
| Tổ Mây | Edge | 11.6 / 11 / 19.4 / 10.7 / 22 | 331 / 379 / 325 / 336 / 241 | 205 / 229 / 214 / 212 / 229 |
| Tổ Mây | Electron | 12.7 / 9 / 18.1 / 14.5 / 30.2 | 417 / 412 / 273 / 399 / 118 | 207 / 193 / 210 / 208 / 196 |
| Cột Thu Lôi | Edge | 13.9 / 18.8 / 20 / 10.3 / 17.2 | 235 / 172 / 185 / 253 / 238 | 239 / 217 / 203 / 190 / 290 |
| Cột Thu Lôi | Electron | 19.9 / 20.2 / 14.2 / 23.2 / 17.6 | 335 / 343 / 349 / 153 / 258 | 212 / 192 / 190 / 218 / 211 |
| Bờ Mai Nứt | Edge | 12.3 / 13.2 / 12.7 / 52.8 / 15.7 | 366 / 318 / 556 / 179 / 317 | 232 / 225 / 202 / 185 / 226 |
| Bờ Mai Nứt | Electron | 16.4 / 16.1 / 13.8 / 14 / 16 | 256 / 217 / 433 / 328 / 357 | 194 / 196 / 181 / 286 / 239 |
| Sống Lưng Rùa | Edge | 28.8 / 12.1 / 12.8 / 10.7 / 18.2 | 129 / 463 / 490 / 635 / 265 | 230 / 203 / 192 / 198 / 249 |
| Sống Lưng Rùa | Electron | 11.4 / 12 / 9.7 / 11.9 / 18.2 | 566 / 606 / 543 / 533 / 175 | 216 / 182 / 180 / 187 / 232 |
| Ngọn Cây Mai | Edge | 13.3 / 174.3 / 72.8 / 123.8 / 16.3 | 270 / 59 / 123 / 80 / 373 | 163 / 145 / 120 / 113 / 147 |
| Ngọn Cây Mai | Electron | 7.4 / 12.4 / 17.9 / 12.4 / 14.8 | 569 / 538 / 217 / 443 / 311 | 118 / 105 / 116 / 109 / 157 |
| Hốc Hóa Thạch | Edge | 10.7 / 18.2 / 13.5 / 19.4 / 14 | 365 / 266 / 272 / 255 / 366 | 258 / 352 / 369 / 415 / 294 |
| Hốc Hóa Thạch | Electron | 15.2 / 8.1 / 14 / 18.9 / 17.9 | 480 / 492 / 463 / 214 / 334 | 213 / 201 / 194 / 239 / 269 |
| Vực Sạt Lở | Edge | 18.7 / 10.5 / 12.4 / 17 / 17.5 | 226 / 299 / 508 / 279 / 224 | 225 / 258 / 211 / 205 / 265 |
| Vực Sạt Lở | Electron | 17.2 / 19.1 / 12.5 / 11.3 / 18.5 | 207 / 170 / 441 / 502 / 277 | 189 / 189 / 175 / 188 / 279 |

## Chạy lại

Dùng PowerShell từ gốc repo. Các lệnh bên dưới ghi lại số đo trên phiên bản hiện tại. Các lượt trước sửa diorama lưu trong Git chỉ có giá trị lịch sử, không tái tạo được trên mã mới. Bộ đo dùng máy chủ tạm cổng 5193 chỉ nghe địa chỉ loopback. Tài khoản thử trong bộ nhớ và thư mục Electron tạm. Đóng máy chủ sau khi đo. Bộ đo xác nhận đúng tên GPU của máy chạy lần này, dùng ANIM_EXPECT_GPU để chỉ định tên GPU khi dùng cấu hình khác. Bản tổng hợp này chỉ áp dụng cho RTX 3050.

```powershell
$j = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261220-11'
node --experimental-strip-types "$j/tool/qa11.mjs" (Get-Location).Path
```

Ở cửa sổ thứ hai đặt cùng biến $j.

```powershell
$env:ANIM_GPU = 'high'
foreach ($i in 1..5) {
  foreach ($mode in 'browser','electron') {
    node "$j/tool/fps11.mjs" $mode $i
  }
}
node "$j/tool/cycles11.mjs"
$env:M2D_TRACE = '1'
node --experimental-strip-types "$j/tool/trace11.mjs"
$ids = @('map_forest_edge','map_forest_deep','map_forest_heart','map_forest_hollow','map_forest_falls','map_forest_marsh')
foreach ($i in 1..5) {
  foreach ($mode in 'browser','electron') {
    node "$j/tool/fps11.mjs" $mode "forest-$i" @ids
  }
}
$env:RECHECK_WALKS = '0'
node "$j/tool/cycles11.mjs" @ids
python -B "$j/tool/report11.py"
```
