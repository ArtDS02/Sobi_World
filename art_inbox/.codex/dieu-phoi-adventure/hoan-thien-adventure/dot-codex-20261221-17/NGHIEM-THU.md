# Adventure · Hiệu năng map và đội Chơi thử

Từ [e38e78ea](../dot-codex-20261220-16/NGHIEM-THU.md) · nhánh `ui-popup-standard` · [Số đo từng map](summary.json) · [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps).

## Kết quả trên RTX 3050

- 38/41 map đạt cả N13 và N14, trước đó 31. Edge đạt 40/41 và Electron 39/41, trước đó mỗi môi trường 35.
- Trong 10 map có cờ ban đầu, 9 hết cờ gồm Chân Núi, Mỏ Quặng Bỏ Hoang, Điện Phong Ấn, Thung Nấm, Đường Hầm Cổ, Cổng Thành Lớn, Xưởng Tượng, Bến Gió Lên, Bờ Mai Nứt. Còn 1 map cũ gồm Cổng Tàn Tích. Ghi nhận 2 map mới gồm Hầm Mộ Rune, Tổ Mây.
- 4/13.470 mẫu trượt, trước đó 15. Trong đó 4 mẫu vượt 25 ms và 0 dưới 60 FPS, có thể trùng. Đỉnh 60.4 ms, trước đó 372,8 ms.
- Nạp và dựng tối đa 336 ms. [Ra và vào lại](cycles.json) đủ 246/246 lần, còn 0 texture map khi rời. Dựng lại tối đa 167 ms.
- Trung vị FPS của cửa sổ 12 khung trong từng phiên Edge là 156.0 / 143.0 / 146.0 / 143.0 / 139.0, Electron là 128.0 / 96.0 / 133.0 / 132.0 / 130.0. Chưa đo trên RTX 2060 hoặc GPU tích hợp.

[Phiên Edge bị ngắt khi ứng dụng cập nhật](interrupted-edge-4.json) có 833 mẫu trên 25 map, một mẫu đứng 29 ms ở Đầm Sương, Chỗ rậm 4, ô (22, 40). [Đo lại tại chỗ](trace-interrupted.json) có đỉnh đứng / đi 21.3 / 20.4 ms. Giữ ghi chú này trong admin. Số liệu chấm ở trên dùng năm phiên đầy đủ mỗi môi trường, gồm cả lượt Edge 4 chạy lại từ đầu.

## Đo GPU và luồng chính trong phiên dài

Mốc before là e38e78ea, after là 145d94a9, final là bản bù trễ 5ac5a635 dùng để chấm N13–N15. Đợt đo bản trung gian bị ngắt, đã lưu [sáu phiên và một phần phiên thứ bảy](145d94a9/). Không gộp kết quả giữa các phiên bản.

Chạy riêng trước và sau sửa, mỗi lần đi liên tục 41 map với 1.347 điểm mỗi môi trường, cờ dev, RTX 3050. Ghi 35.022 mốc postrender mỗi phiên, gồm cả hai khung ổn định ở mỗi điểm. Chia trace Edge mỗi bốn map, Electron từng map, giữ nguyên tiến trình và thế giới thử. Lần thử gom bốn map Electron bị đầy bộ đệm nên đã chạy lại. Các phiên dưới đây có đủ khung và không báo mất sự kiện. [Kết quả tổng hợp](diagnostics.json).

| Phiên | Tải GPU trung vị | P95 | Đỉnh | Bộ nhớ GPU toàn máy tối đa (MiB) | Khoảng ≥19 ms | Khoảng >25 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| browser-before | 19.0% | 43.0% | 75% | 1345 | 1 | 1 |
| electron-before | 22% | 59.1% | 100% | 1667 | 612 | 6 |
| browser-after | 19.0% | 45.0% | 78% | 1380 | 157 | 0 |
| electron-after | 24% | 56.9% | 100% | 1835 | 771 | 1 |
| browser-final | 19% | 43.0% | 78% | 1782 | 670 | 4 |
| electron-final | 25% | 56.9% | 100% | 1948 | 665 | 3 |

Lấy mẫu nvidia-smi toàn máy cách khoảng 500 ms, chỉ tính mẫu trong khoảng chơi. Trace CDP lưu tác vụ từ 0,5 ms trên CrRendererMain và CrGpuMain, lọc theo thời điểm bấm mốc trong phiên. Khoảng trễ lấy từ hai lần vẽ xong liên tiếp trong cùng map, kể cả khi đặt lại vị trí. Độ dài tác vụ là phần trùng dài nhất trong 24 sự kiện được giữ tại mỗi khoảng. Không cộng các sự kiện lồng nhau. Tải GPU lấy mẫu thưa và thời gian luồng GPU của Chromium không cho biết chính xác thời gian thực thi từng lệnh trên GPU.

- Trước sửa, 7 khoảng vượt 25 ms. Tại Điện Phong Ấn trên Electron, khoảng 199,4 ms chỉ trùng tối đa 1,09 ms tác vụ chính và 0,56 ms luồng GPU. Tại Mỏ Quặng Bỏ Hoang, khoảng 25,9 ms trùng 20,7 ms MajorGC. Chưa đủ bằng chứng để quy mọi lần chậm cho cùng một nguyên nhân.
- Chơi thử ưu tiên tác vụ tương tác với scheduler.postTask nếu có. Đặt chu kỳ 1.000/165 ms và dùng thời gian thực của Phaser. Giữ setTimeout làm dự phòng, kiểm tác vụ cũ khi ngủ và thức. Các phiên sau sửa đều xác nhận bộ hẹn mới hoạt động.
- Ở bản trung gian còn một khoảng 26,326 ms tại Đỉnh Dung Nham, trùng 5,75 ms tác vụ chính. Khoảng này nằm ngoài các cửa sổ chấm đứng và đi, vốn có đỉnh 22,7 ms Electron và 22,8 ms Edge trong hai phiên trace. Số khoảng từ 19 ms tăng ở cả hai môi trường so với trước sửa. Hai thay đổi được đo cùng nhau, chưa tách riêng tác động của bộ hẹn. Các lượt chấm N13 và N14 bên dưới chạy độc lập, tắt trace.
- [Edge trước](profile-browser-high-before.json) · [Edge sau](profile-browser-high-after.json) · [Electron trước](profile-electron-high-before.json) · [Electron sau](profile-electron-high-after.json). [Edge cuối](profile-browser-high-final.json) · [Electron cuối](profile-electron-high-final.json). Tải phần cứng nằm trong sáu tệp gpu-*.csv cùng thư mục.

- Ở bản cuối, nếu tác vụ bị muộn thì lần hẹn kế tiếp trừ phần đã trễ, chờ tối thiểu 1 ms. Không chạy bù nhiều khung. Có 7 khoảng vượt ngưỡng trong hai phiên trace cuối.

| Môi trường | Map | Khoảng (ms) | Tác vụ chính trùng dài nhất (ms) | Tác vụ GPU trùng dài nhất (ms) | Mẫu tải GPU gần nhất |
| --- | --- | ---: | ---: | ---: | ---: |
| Edge | Rừng Sâu | 25.757 | 8.739 | 1.373 | 10% |
| Edge | Quảng Trường Đài Cạn | 25.218 | 5.945 | 0.723 | 28% |
| Edge | Cửa Thung Mộng | 25.733 | 5.48 | 0.738 | 16% |
| Edge | Hốc Hóa Thạch | 26.618 | 6.411 | 0.778 | 19% |
| Electron | Thành Chìm | 25.97 | 8.258 | 0.577 | 29% |
| Electron | Thành Chìm | 26.285 | 9.239 | 0.054 | 0% |
| Electron | Hốc Hóa Thạch | 25.547 | 5.838 | 0.0 | 16% |

Trong cửa sổ chấm đứng và đi của hai lượt có trace cuối, đỉnh là 22,6 ms trên Edge và 22,9 ms trên Electron. Bảy khoảng chậm ở bảng trên xuất hiện khi tính cả hai khung ổn định lại sau khi đặt đội. Thống kê N13 và N14 dùng các lượt không bật trace.

Ở lượt Electron 3 và 4 không bật trace, Hầm Mộ Rune chậm ở hai vị trí khác nhau quanh giây 111. Hai mẫu có thời gian khung lớn nhất trong từng khoảng cho thấy bộ nhớ JS giảm từ 214,4 xuống 149,4 MB và từ 213,6 xuống 149,5 MB. Tổ Mây trên Edge giảm từ 154,4 xuống 109,8 MB. Chênh lệch là dấu hiệu cần kiểm tra thu gom bộ nhớ. Không thể xác định trực tiếp nguyên nhân từ các khung không bật trace.

[Đo V8 liên tục trên Electron](continuous-electron.json) qua 41 map, 35.022 mốc khung, không mất sự kiện và không ép thu gom. Trong 9 lần V8.GC_MARK_COMPACTOR, lần dài nhất là 10.631 ms. Ở Hầm Mộ Rune, lần thu gom dài nhất trong lúc chơi là 1.009 ms. Số khoảng trên 25 ms khi chơi trong phiên này là 0. Chưa xác định được nguyên nhân của hai lần trễ ở giây 111.

## Nước và bộ nhớ

- 13.110 ô nước trên 36 map dùng một đối tượng Phaser mỗi lớp. Vẫn dùng shader gốc và cắt theo camera. [So hình](control.json) ở 164 góc nhìn với ảnh Phaser theo từng ô và đối chiếu alpha, chênh tối đa 1 mức màu, bằng đối chứng. [Kiểm bản đồ nhỏ](hud-parity.json) trên 41 map.
- Đo HeapProfiler ở điểm xuất hiện trong 7 giây mỗi map, lấy mẫu mỗi 16 KiB gồm cả đối tượng đã thu gom. Tổng byte ước tính chia số khung ở bản trung gian giảm từ [36036](before.json) xuống [31752](after.json), tương ứng 11.9%. Bảng này so hai lần trước và sau khi gom nước. [Đo lại sau khi bù thời gian](final.json) ghi 30216 byte/khung. Tổng ước tính ở lần cuối giảm 16.2% so với trước. Bãi Vỏ Sò tăng nhẹ ở lần cuối. Bản thử gọi batchQuad trước khi ghi thẳng vào bộ đệm tăng lên 47.520 byte/khung nên đã bỏ. Lượt thử đó chạy đồng thời với kiểm tra mã, chỉ dùng để phát hiện vị trí cấp phát.

| Map | Khung trước | Byte/khung trước | Khung sau | Byte/khung sau |
| --- | ---: | ---: | ---: | ---: |
| Bãi Vỏ Sò | 1093 | 33635 | 819 | 38053 |
| Đài Chim Gió | 1090 | 36903 | 724 | 29543 |
| Bãi Khung Dệt | 1089 | 38206 | 772 | 31035 |
| Bờ Mai Nứt | 1091 | 35410 | 860 | 28254 |

## Đội Chơi thử Tàn Tích Cổ

Đổi Heo Hiệp Sĩ sang Heo Valkyrie, giữ Hướng Dương và Nhím, cấp 17, thuộc tính COMMON và trang bị như cũ. Chỉ áp dụng khi bắt đầu Chơi thử trong Tàn Tích Cổ. Không đổi quái, tiến trình hoặc đội của bản phát hành. Trong [16 đội thử](rosters.json) thay tối đa một thành viên cùng vai trò tấn công, hỗ trợ hoặc chống chịu, ưu tiên đội có cơ hội vượt trùm cao để duyệt. Với 80 hạt giống ban đầu và 160 hạt bổ sung, đội cũ thắng 2/80 và 4/160. Đội mới thắng 73/80 và 154/160.

Dùng trực tiếp [đội từ trialWorld](trialBoss.json) đấu tự động riêng với trùm ở tám khu, mỗi khu 80 trận và thêm một lượt dùng hạt giống mặc định. Điện Phong Ấn thắng 73/80, hạt mặc định thắng vòng 12. Bảy khu khác trùng kết quả đợt 16. Phép thử giả định đội đầy máu, trùm là cuộc chạm trán thứ nhất. Kết quả không đại diện cho tỷ lệ vượt toàn tuyến sau hao tổn.

## Phép đo

Windows, nguồn điện Online, RTX 3050 với ANGLE Direct3D 11, `ANIM_GPU=high`, khung 1600 × 900. Mỗi môi trường chạy 5 tiến trình riêng, lần lượt đi qua 41 map trong thế giới thử ở bộ nhớ. Kiểm thời gian CPU trước khi chạy. Nếu vượt 3 giây thì dừng lượt. Cửa sổ Edge headless, Electron ẩn dùng thư mục tạm. Tắt giới hạn khung và VSync của trình duyệt như đợt trước. Chỉ đếm khung game vẽ xong, không ước lượng tốc độ màn hình vật lý.

Mỗi lượt có 1.347 điểm. Đặt đội tại ô hợp lệ gần điểm nhất, tránh đi vào cổng. Sau khi nạp mặt nạ và ổn định 2 khung, đo 12 khoảng khung đứng rồi 12 khoảng khi bắt đầu đi, gồm khung nhận lệnh. Mọi mẫu phải có độ dời. Ngưỡng từng tư thế ≥ 60 FPS và khung chậm nhất ≤ 25 ms. Nếu một tư thế vi phạm thì giữ cờ ở map đó. Trong JSON mỗi mẫu lần lượt ghi FPS đứng, ms đỉnh đứng, FPS đi, ms đỉnh đi và độ dời px. Không dùng trung bình giữa phiên để xóa cờ.

| Phiên | CPU (s) | FPS nhỏ nhất | Đỉnh (ms) | Mẫu > 25 ms | Mẫu < 60 FPS | Map đạt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Edge 1](frames-browser-high-1.json) | 0.84 | 114 | 22.2 | 0 | 0 | 41 |
| [Edge 2](frames-browser-high-2.json) | 0.818 | 101 | 45.1 | 1 | 0 | 40 |
| [Edge 3](frames-browser-high-3.json) | 0.799 | 100 | 22.1 | 0 | 0 | 41 |
| [Edge 4](frames-browser-high-4.json) | 0.824 | 69 | 22.4 | 0 | 0 | 41 |
| [Edge 5](frames-browser-high-5.json) | 0.846 | 100 | 22.9 | 0 | 0 | 41 |
| [Electron 1](frames-electron-high-1.json) | 0.815 | 64 | 25.2 | 1 | 0 | 40 |
| [Electron 2](frames-electron-high-2.json) | 0.825 | 64 | 22.3 | 0 | 0 | 41 |
| [Electron 3](frames-electron-high-3.json) | 0.803 | 96 | 60.4 | 1 | 0 | 40 |
| [Electron 4](frames-electron-high-4.json) | 0.797 | 96 | 55.6 | 1 | 0 | 40 |
| [Electron 5](frames-electron-high-5.json) | 0.938 | 64 | 23 | 0 | 0 | 41 |

## 41 map

Mỗi ô theo môi trường ghi FPS thấp nhất / thời gian khung chậm nhất (ms) trên mọi lượt. Nhãn so với đợt trước.

| Map | Điểm | N13 Edge | N14 Electron | Cờ trên RTX 3050 |
| --- | ---: | ---: | ---: | --- |
| [Bìa Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_edge) | 32 | 105 / 21.8 | 81 / 21.6 | Giữ đạt |
| [Rừng Sâu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_deep) | 34 | 102 / 21.9 | 95 / 22.8 | Giữ đạt |
| [Lõi Rừng](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_heart) | 32 | 103 / 21.9 | 71 / 22.2 | Giữ đạt |
| [Chân Núi](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_foot) | 36 | 100 / 21.4 | 77 / 22 | Hết cờ |
| [Mỏ Quặng Bỏ Hoang](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_mine) | 35 | 103 / 21.6 | 68 / 21.8 | Hết cờ |
| [Đỉnh Dung Nham](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_peak) | 31 | 101 / 21.6 | 65 / 22.3 | Giữ đạt |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | 35 | 106 / 21.9 | 64 / 25.2 | Vẫn có |
| [Hành Lang Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_hall) | 37 | 106 / 21.5 | 66 / 22.5 | Giữ đạt |
| [Điện Phong Ấn](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_sanctum) | 28 | 104 / 21.8 | 70 / 21.8 | Hết cờ |
| [Thung Nấm](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_hollow) | 37 | 109 / 21.3 | 70 / 22.2 | Hết cờ |
| [Thác Rêu](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_falls) | 35 | 105 / 21.5 | 70 / 21.8 | Giữ đạt |
| [Đầm Sương](http://localhost:5175/admin.html#/adventure-review/maps/map_forest_marsh) | 35 | 105 / 21.5 | 70 / 22.3 | Giữ đạt |
| [Đèo Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_pass) | 37 | 106 / 21.8 | 76 / 22.6 | Giữ đạt |
| [Đường Hầm Cổ](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_tunnels) | 36 | 106 / 22.2 | 64 / 22.2 | Hết cờ |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | 36 | 105 / 22 | 70 / 60.4 | Mới ghi nhận |
| [Bãi Vỏ Sò](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_beach) | 33 | 103 / 22.5 | 70 / 22.4 | Giữ đạt |
| [Rạn San Hô](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_reef) | 33 | 105 / 21.7 | 64 / 22.2 | Giữ đạt |
| [Vịnh Đắm Tàu](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_cove) | 29 | 105 / 21.7 | 70 / 21.5 | Giữ đạt |
| [Phố Đồng Hồ Tắt](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_clock) | 39 | 104 / 22 | 71 / 22 | Giữ đạt |
| [Quảng Trường Đài Cạn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_fountain) | 34 | 105 / 21.7 | 64 / 22 | Giữ đạt |
| [Cổng Thành Lớn](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_citadel) | 25 | 104 / 21.6 | 70 / 21.8 | Hết cờ |
| [Thư Viện Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_library) | 35 | 108 / 23.2 | 77 / 21.7 | Giữ đạt |
| [Tháp Hải Đăng](http://localhost:5175/admin.html#/adventure-review/maps/map_darklamp_lighthouse) | 28 | 102 / 21.8 | 69 / 22.1 | Giữ đạt |
| [Thành Chìm](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_sunken) | 29 | 106 / 22.2 | 65 / 22.1 | Giữ đạt |
| [Hang Xoáy Nước](http://localhost:5175/admin.html#/adventure-review/maps/map_coast_whirl) | 30 | 106 / 22 | 77 / 22.3 | Giữ đạt |
| [Xưởng Tượng](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_workshop) | 30 | 104 / 22.2 | 69 / 21.5 | Hết cờ |
| [Cửa Thung Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_gate) | 36 | 103 / 22.2 | 69 / 24.6 | Giữ đạt |
| [Bãi Khung Dệt](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_loom) | 36 | 101 / 21.9 | 69 / 22.3 | Giữ đạt |
| [Đồi Đồng Hồ Cát](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_hill) | 24 | 108 / 21.9 | 68 / 22.3 | Giữ đạt |
| [Làng Mộng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_village) | 39 | 103 / 22.4 | 70 / 22.1 | Giữ đạt |
| [Rừng Bóng](http://localhost:5175/admin.html#/adventure-review/maps/map_sleepless_shade) | 31 | 100 / 22.9 | 76 / 21.9 | Giữ đạt |
| [Bến Gió Lên](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_landing) | 36 | 107 / 21.7 | 69 / 21.9 | Hết cờ |
| [Quần Đảo Neo Xích](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_isles) | 36 | 102 / 22.2 | 70 / 21.9 | Giữ đạt |
| [Đài Chim Gió](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_eyrie) | 24 | 105 / 21.1 | 70 / 22.3 | Giữ đạt |
| [Tổ Mây](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_nest) | 37 | 104 / 45.1 | 71 / 21.8 | Mới ghi nhận |
| [Cột Thu Lôi](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_rods) | 28 | 104 / 21.4 | 83 / 21.9 | Giữ đạt |
| [Bờ Mai Nứt](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_shore) | 36 | 102 / 22.3 | 103 / 22.3 | Hết cờ |
| [Sống Lưng Rùa](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_ridge) | 34 | 104 / 21.9 | 101 / 22 | Giữ đạt |
| [Ngọn Cây Mai](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_crown) | 26 | 109 / 21.8 | 103 / 22.1 | Giữ đạt |
| [Hốc Hóa Thạch](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_fossil) | 34 | 69 / 21.9 | 100 / 22.1 | Giữ đạt |
| [Vực Sạt Lở](http://localhost:5175/admin.html#/adventure-review/maps/map_turtle_slide) | 29 | 101 / 21.5 | 96 / 22.2 | Giữ đạt |

## Các mẫu chưa đạt

Ô tính từ 0 ở góc trái trên. Cột thao tác liệt kê từng tư thế không đạt, hai cột cuối tính chung cả hai tư thế.

| Map | Phiên | Điểm | Ô x, y | Thao tác | Đỉnh (ms) | FPS thấp nhất |
| --- | --- | --- | --- | --- | ---: | ---: |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | Electron 3 | gate_n6_light · mở | 16, 33 | đi 96 FPS, 60.4 ms | 60.4 | 96 |
| [Hầm Mộ Rune](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_crypt) | Electron 4 | Chỗ rậm 7 | 36, 18 | đi 99 FPS, 55.6 ms | 55.6 | 99 |
| [Tổ Mây](http://localhost:5175/admin.html#/adventure-review/maps/map_storm_nest) | Edge 2 | chest_s4_vault · đóng | 36, 23 | đứng 109 FPS, 45.1 ms | 45.1 | 109 |
| [Cổng Tàn Tích](http://localhost:5175/admin.html#/adventure-review/maps/map_ruins_gate) | Electron 1 | Chỗ rậm 2 | 34, 5 | đi 93 FPS, 25.2 ms | 25.2 | 78 |

## Trace đo riêng

Đã chạy lại 4 tổ hợp điểm và môi trường. Đứng 3 giây, đi qua lại 2 giây. Trace qua CDP với `M2D_TRACE=1`, đánh dấu khung Phaser vẽ xong và ghi sự kiện trùng thời gian với các khoảng trên 25 ms. Bật trace làm tăng tải. Xem [Edge](trace-browser.json) và [Electron](trace-electron.json). Không mặc định mọi khoảng trễ là lỗi bộ vẽ hay thu gom rác.

Đo lại có 4/4 tổ hợp đạt hai ngưỡng. Còn 0 tổ hợp chưa đạt gồm không.

| Map | Môi trường | Điểm | Lượt cũ | FPS đứng | Đỉnh đứng (ms) | FPS đi | Đỉnh đi (ms) |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Tổ Mây | Edge | chest_s4_vault · đóng | 2 | 150 | 20.8 | 158 | 20.4 |
| Hầm Mộ Rune | Electron | gate_n6_light · mở | 3 | 140 | 21.6 | 144 | 21.6 |
| Hầm Mộ Rune | Electron | Chỗ rậm 7 | 4 | 151 | 21.1 | 156 | 20.8 |
| Cổng Tàn Tích | Electron | Chỗ rậm 2 | 1 | 156 | 21.2 | 155 | 21.8 |

Không ghi nhận khoảng trễ trùng MajorGC trên luồng chính trong lần đo riêng này.


## Số liệu từng phiên

| Map | Môi trường | FPS nhỏ nhất | Đỉnh (ms) | Mẫu chưa đạt |
| --- | --- | --- | --- | ---: |
| Bìa Rừng | Edge | 126 / 110 / 110 / 105 / 106 | 20.2 / 21.8 / 21.1 / 21.2 / 21.7 | 0 |
| Bìa Rừng | Electron | 119 / 81 / 106 / 106 / 106 | 21.4 / 21.5 / 21.6 / 21.5 / 21.6 | 0 |
| Rừng Sâu | Edge | 125 / 109 / 108 / 102 / 105 | 21.9 / 21.8 / 21.7 / 21.4 / 21.3 | 0 |
| Rừng Sâu | Electron | 121 / 95 / 105 / 108 / 104 | 21.3 / 20.8 / 21.8 / 22.8 / 22.1 | 0 |
| Lõi Rừng | Edge | 129 / 109 / 107 / 103 / 107 | 20.2 / 21.2 / 20.7 / 21.9 / 21 | 0 |
| Lõi Rừng | Electron | 116 / 71 / 101 / 108 / 105 | 21.4 / 21.3 / 21.8 / 22.2 / 21.2 | 0 |
| Chân Núi | Edge | 123 / 108 / 126 / 107 / 100 | 21.1 / 21.4 / 20.6 / 21.1 / 21.2 | 0 |
| Chân Núi | Electron | 112 / 77 / 103 / 105 / 106 | 22 / 20.7 / 21.6 / 21.3 / 20.7 | 0 |
| Mỏ Quặng Bỏ Hoang | Edge | 123 / 107 / 122 / 104 / 103 | 20.2 / 21 / 21.1 / 21.6 / 21 | 0 |
| Mỏ Quặng Bỏ Hoang | Electron | 121 / 68 / 102 / 101 / 106 | 21.1 / 21.8 / 21.6 / 21.7 / 21.3 | 0 |
| Đỉnh Dung Nham | Edge | 125 / 106 / 115 / 107 / 101 | 21.2 / 20.6 / 20.8 / 21.6 / 21.5 | 0 |
| Đỉnh Dung Nham | Electron | 109 / 65 / 101 / 107 / 103 | 22.3 / 22.3 / 21.1 / 21.8 / 21.9 | 0 |
| Cổng Tàn Tích | Edge | 127 / 109 / 119 / 112 / 106 | 21.6 / 21.9 / 21.2 / 21.7 / 21.7 | 0 |
| Cổng Tàn Tích | Electron | 64 / 72 / 107 / 118 / 106 | 25.2 / 21.6 / 21.4 / 21.8 / 23 | 1 |
| Hành Lang Rune | Edge | 134 / 111 / 107 / 106 / 109 | 21.4 / 21 / 21.1 / 21.5 / 20.9 | 0 |
| Hành Lang Rune | Electron | 72 / 66 / 105 / 108 / 102 | 19.1 / 20.2 / 21.4 / 22.5 / 22 | 0 |
| Điện Phong Ấn | Edge | 131 / 115 / 105 / 104 / 109 | 21.4 / 21.1 / 20.7 / 21.4 / 21.8 | 0 |
| Điện Phong Ấn | Electron | 70 / 75 / 126 / 105 / 102 | 20.6 / 21.1 / 21.8 / 21.2 / 21.7 | 0 |
| Thung Nấm | Edge | 115 / 109 / 109 / 111 / 112 | 21.2 / 21.3 / 21.3 / 21.3 / 21.2 | 0 |
| Thung Nấm | Electron | 85 / 70 / 105 / 107 / 103 | 21.6 / 20.7 / 22.2 / 21.7 / 21.9 | 0 |
| Thác Rêu | Edge | 122 / 111 / 127 / 106 / 105 | 21.2 / 21.1 / 20.6 / 21.4 / 21.5 | 0 |
| Thác Rêu | Electron | 105 / 70 / 105 / 100 / 105 | 21.3 / 21.3 / 21.1 / 21.8 / 21.4 | 0 |
| Đầm Sương | Edge | 122 / 115 / 126 / 105 / 113 | 21.4 / 21.5 / 20.5 / 21.3 / 21.3 | 0 |
| Đầm Sương | Electron | 105 / 70 / 106 / 107 / 127 | 20.4 / 22.3 / 21.3 / 20.9 / 21.6 | 0 |
| Đèo Gió | Edge | 130 / 111 / 125 / 106 / 106 | 21.8 / 21.6 / 21.5 / 21.1 / 21.7 | 0 |
| Đèo Gió | Electron | 97 / 76 / 100 / 102 / 106 | 21.1 / 21.6 / 22.1 / 22.1 / 22.6 | 0 |
| Đường Hầm Cổ | Edge | 129 / 108 / 129 / 106 / 108 | 20.9 / 22.2 / 21.3 / 22.2 / 21.9 | 0 |
| Đường Hầm Cổ | Electron | 105 / 64 / 105 / 103 / 100 | 21.5 / 21.1 / 21.6 / 22.2 / 21.6 | 0 |
| Hầm Mộ Rune | Edge | 115 / 106 / 126 / 109 / 105 | 20.5 / 21.3 / 21.1 / 22 / 21.5 | 0 |
| Hầm Mộ Rune | Electron | 104 / 70 / 96 / 99 / 101 | 21.8 / 20 / 60.4 / 55.6 / 21.1 | 2 |
| Bãi Vỏ Sò | Edge | 129 / 105 / 124 / 106 / 103 | 21.9 / 21.5 / 20.8 / 20.4 / 22.5 | 0 |
| Bãi Vỏ Sò | Electron | 107 / 70 / 100 / 108 / 105 | 21 / 20.1 / 22.4 / 22 / 22 | 0 |
| Rạn San Hô | Edge | 128 / 109 / 127 / 108 / 105 | 20.2 / 21.7 / 20.6 / 21.3 / 21.4 | 0 |
| Rạn San Hô | Electron | 104 / 69 / 100 / 107 / 64 | 22 / 18.9 / 22.2 / 21.1 / 20.9 | 0 |
| Vịnh Đắm Tàu | Edge | 131 / 108 / 122 / 105 / 107 | 20.9 / 21 / 21.5 / 20.8 / 21.7 | 0 |
| Vịnh Đắm Tàu | Electron | 106 / 70 / 107 / 96 / 106 | 21.3 / 20.7 / 20.7 / 21.5 / 21.5 | 0 |
| Phố Đồng Hồ Tắt | Edge | 131 / 104 / 126 / 110 / 108 | 21 / 21.5 / 21.7 / 22 / 21.5 | 0 |
| Phố Đồng Hồ Tắt | Electron | 82 / 71 / 96 / 102 / 105 | 21.6 / 21.4 / 21.9 / 21.6 / 22 | 0 |
| Quảng Trường Đài Cạn | Edge | 128 / 105 / 124 / 124 / 106 | 21.7 / 21.3 / 20.8 / 21.1 / 21 | 0 |
| Quảng Trường Đài Cạn | Electron | 67 / 64 / 121 / 96 / 109 | 21.9 / 20.8 / 21.6 / 21.9 / 22 | 0 |
| Cổng Thành Lớn | Edge | 132 / 104 / 131 / 106 / 111 | 20.8 / 21.6 / 21 / 21.4 / 21.1 | 0 |
| Cổng Thành Lớn | Electron | 82 / 70 / 126 / 104 / 106 | 21.5 / 21.6 / 21.1 / 20.5 / 21.8 | 0 |
| Thư Viện Chìm | Edge | 126 / 108 / 124 / 108 / 114 | 21.2 / 23.2 / 20.8 / 21.5 / 20.8 | 0 |
| Thư Viện Chìm | Electron | 80 / 77 / 125 / 105 / 107 | 19.5 / 19.1 / 20.8 / 21.7 / 21.2 | 0 |
| Tháp Hải Đăng | Edge | 132 / 108 / 115 / 105 / 102 | 20.8 / 21.4 / 21.1 / 21.5 / 21.8 | 0 |
| Tháp Hải Đăng | Electron | 86 / 69 / 128 / 100 / 103 | 20 / 20.6 / 21.7 / 22.1 / 21.8 | 0 |
| Thành Chìm | Edge | 134 / 107 / 106 / 120 / 108 | 22.2 / 20.8 / 22.1 / 21 / 21.2 | 0 |
| Thành Chìm | Electron | 108 / 65 / 96 / 96 / 105 | 20.9 / 20.5 / 22.1 / 20.9 / 21.9 | 0 |
| Hang Xoáy Nước | Edge | 114 / 109 / 107 / 111 / 106 | 20.9 / 20.5 / 21 / 22 / 21.4 | 0 |
| Hang Xoáy Nước | Electron | 104 / 77 / 105 / 108 / 106 | 20.7 / 20.2 / 22.1 / 20.9 / 22.3 | 0 |
| Xưởng Tượng | Edge | 129 / 107 / 104 / 111 / 104 | 21.1 / 21.8 / 21.7 / 22.2 / 20.7 | 0 |
| Xưởng Tượng | Electron | 103 / 69 / 105 / 107 / 104 | 21.2 / 18.9 / 20.8 / 21 / 21.5 | 0 |
| Cửa Thung Mộng | Edge | 134 / 106 / 103 / 117 / 104 | 21.6 / 21.3 / 20.9 / 22.2 / 21.3 | 0 |
| Cửa Thung Mộng | Electron | 69 / 71 / 98 / 100 / 103 | 22.1 / 19 / 24.6 / 20.8 / 21.6 | 0 |
| Bãi Khung Dệt | Edge | 117 / 101 / 104 / 115 / 106 | 21.2 / 20.8 / 21.9 / 21.5 / 21.7 | 0 |
| Bãi Khung Dệt | Electron | 109 / 69 / 103 / 104 / 104 | 21.4 / 18.4 / 21.4 / 22.3 / 22.3 | 0 |
| Đồi Đồng Hồ Cát | Edge | 125 / 117 / 113 / 109 / 108 | 20.4 / 21.4 / 21.1 / 21.9 / 21.4 | 0 |
| Đồi Đồng Hồ Cát | Electron | 102 / 68 / 107 / 107 / 102 | 20.2 / 20.1 / 22.3 / 21.5 / 21 | 0 |
| Làng Mộng | Edge | 115 / 107 / 103 / 104 / 107 | 21.6 / 22.2 / 21.6 / 22.4 / 21.3 | 0 |
| Làng Mộng | Electron | 106 / 70 / 104 / 101 / 102 | 22 / 21.5 / 21.9 / 21.8 / 22.1 | 0 |
| Rừng Bóng | Edge | 129 / 108 / 100 / 112 / 109 | 21 / 21.6 / 21.4 / 21.6 / 22.9 | 0 |
| Rừng Bóng | Electron | 104 / 76 / 108 / 105 / 107 | 21.8 / 19.4 / 21.9 / 21.5 / 21.1 | 0 |
| Bến Gió Lên | Edge | 128 / 111 / 107 / 118 / 107 | 21.1 / 21 / 21 / 21.4 / 21.7 | 0 |
| Bến Gió Lên | Electron | 107 / 69 / 109 / 101 / 101 | 21.6 / 20.2 / 21.3 / 21.3 / 21.9 | 0 |
| Quần Đảo Neo Xích | Edge | 130 / 112 / 102 / 115 / 111 | 21.5 / 22.2 / 21.1 / 21.6 / 21.5 | 0 |
| Quần Đảo Neo Xích | Electron | 106 / 70 / 104 / 104 / 102 | 21.9 / 21.1 / 21.9 / 21.5 / 21.8 | 0 |
| Đài Chim Gió | Edge | 129 / 108 / 110 / 112 / 105 | 20 / 21.1 / 20.8 / 20.8 / 21.1 | 0 |
| Đài Chim Gió | Electron | 107 / 70 / 101 / 106 / 105 | 21.1 / 20.4 / 22.3 / 21.4 / 21.1 | 0 |
| Tổ Mây | Edge | 127 / 109 / 104 / 109 / 116 | 21.1 / 45.1 / 21.4 / 22.3 / 20.6 | 1 |
| Tổ Mây | Electron | 105 / 71 / 107 / 106 / 101 | 21.8 / 20.7 / 21.8 / 21.6 / 21.2 | 0 |
| Cột Thu Lôi | Edge | 130 / 111 / 108 / 113 / 104 | 20.9 / 20.3 / 21 / 21.4 / 20.5 | 0 |
| Cột Thu Lôi | Electron | 107 / 83 / 101 / 104 / 105 | 21.5 / 21.7 / 21.9 / 21 / 21.5 | 0 |
| Bờ Mai Nứt | Edge | 130 / 133 / 106 / 102 / 109 | 21.3 / 20.4 / 21.4 / 21.6 / 22.3 | 0 |
| Bờ Mai Nứt | Electron | 107 / 110 / 105 / 103 / 110 | 21.7 / 21.9 / 22 / 22.3 / 20.9 | 0 |
| Sống Lưng Rùa | Edge | 129 / 133 / 108 / 105 / 104 | 20.7 / 20.3 / 21.1 / 21.9 / 21.7 | 0 |
| Sống Lưng Rùa | Electron | 101 / 108 / 129 / 101 / 106 | 21.1 / 22 / 20.4 / 22 / 21.5 | 0 |
| Ngọn Cây Mai | Edge | 127 / 137 / 109 / 109 / 110 | 21.8 / 20.7 / 21.6 / 20.9 / 21.3 | 0 |
| Ngọn Cây Mai | Electron | 106 / 117 / 126 / 103 / 109 | 20.3 / 21.9 / 21.2 / 22.1 / 21.8 | 0 |
| Hốc Hóa Thạch | Edge | 120 / 128 / 105 / 69 / 108 | 21.6 / 20.6 / 21.5 / 21.9 / 21.7 | 0 |
| Hốc Hóa Thạch | Electron | 103 / 100 / 120 / 101 / 100 | 22.1 / 21 / 22 / 21.8 / 22 | 0 |
| Vực Sạt Lở | Edge | 133 / 136 / 103 / 118 / 101 | 21.2 / 21 / 21.5 / 20.8 / 21.2 | 0 |
| Vực Sạt Lở | Electron | 96 / 111 / 110 / 106 / 106 | 21.5 / 22.1 / 22.2 / 21.7 / 21.7 | 0 |

## Xác minh

Đã chạy npm run check theo danh sách tệp ở bản sao riêng, 2.921 bài kiểm thử đạt. Chạy lại 190 bài Adventure, kiểm tra tài sản phát hành và hai E2E Adventure đều qua. Chạy lại từ gốc repo, cửa sổ PowerShell thứ nhất khởi động máy chủ QA cục bộ chỉ dùng thế giới thử.

    $h = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure'
    node --import tsx "$h/dot-codex-20261220-11/tool/qa11.mjs" (Get-Location).Path

Cửa sổ thứ hai cùng biến $h. Lệnh ghi vào thư mục đo, lưu bản sao trước khi chạy lại.

    $p = "$h/dot-codex-20261221-17"
    $env:ANIM_GPU = 'high'
    $env:GC14 = '0'
    node --import tsx "$p/tool/rosters.mts"
    node "$p/tool/trialBoss.mjs"
    node "$p/tool/checkHud.mjs"
    node "$p/tool/control.mjs"
    # Dùng before trên e38e78ea, after trên 145d94a9 và final trên 5ac5a635.
    # Dữ liệu của phiên gián đoạn được lưu riêng, giữ nguyên khi chạy lại.
    node "$p/tool/memory17.mjs" after
    python "$p/tool/profile.py" after electron browser
    python "$p/tool/profile.py" final electron browser
    node "$p/tool/memory17.mjs" final
    python "$p/tool/diagnose.py"
    foreach ($i in 1..5) {
      foreach ($mode in 'browser','electron') {
        node "$p/tool/fps17.mjs" $mode $i
        if ($LASTEXITCODE) { throw "Lượt đo không hoàn tất" }
      }
    }
    $env:M2D_TRACE = '1'
    foreach ($mode in 'browser','electron') {
      node "$p/tool/trace17.mjs" $mode
    }
    node "$p/tool/trace17.mjs" browser interrupted
    node "$p/tool/continuous.mjs" electron
    node "$p/tool/cycles17.mjs"
    python -B "$p/tool/report17.py"
