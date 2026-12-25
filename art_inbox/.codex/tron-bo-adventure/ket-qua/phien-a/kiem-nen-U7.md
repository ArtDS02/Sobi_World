# Nền Adventure · phiên A · 15/12/2026

## Phạm vi và kết quả

Đối chiếu 41 địa hình, 40 brief, 25 báo cáo map có lượt U7, nhật ký và ảnh gốc tại máy. Rừng Sâu đã chốt, Tháp Hải Đăng tự chấm đạt lượt 2. Không tạo lại hai ảnh này. Còn 24 map hết lượt và 15 map chờ ba tranh khóa hết lượt. Không thay đổi trạng thái ảnh hoặc dữ liệu trò chơi.

## Tháp Hải Đăng · kiểm ảnh tĩnh

Bản chọn gốc khớp từng pixel RGB với U7-2, 1683 × 935 px đúng tỷ lệ 72:40. Bản xuất 4608 × 2560 px. Tại y = 1 px, tâm cột 22–26 là lối qua mái, 38–70 thuộc biển. So màu đường trong vùng cửa 20–29 để tránh mái bắt nắng giả đường. Cột 21, 27, 37, 71 là mái hoặc kè.

Phố Đồng Hồ Tắt ở (492, 40), Tháp Hải Đăng ở (480, 76). Mép chung 60 ô. Đường cột 10–14 phía nam Phố nối 22–26 phía bắc Tháp, nước 26–58 nối 38–70. Xem [ảnh kiểm 12 ô mỗi bên](kiem/pho-thap-so-do.png), phần trên là sơ đồ U7 của Phố, phần dưới là tranh Tháp. Đây là kiểm vị trí. Phải ghép lại bằng tranh thật khi Phố đạt. Đã cắt sẵn [dải 6 ô từ tranh Tháp](kiem/thap-bac-6-o.png) theo đúng độ rộng chung, từ cột 12 đến 71.

Tính lại từ tọa độ [lát cắt U7-2](../map/map_darklamp_lighthouse/kiem/U7-2/do-lat-cat.json). Các đoạn qua sân dùng cả nền phẳng. Kiểm tra chéo trên ảnh gốc ở mép bắc và bậc.

| Đoạn | Lát | Nhỏ nhất (ô) | Ngưỡng |
|---|---:|---:|---:|
| cửa bắc | 38 | 5.062 | 4.5 |
| đường xuống | 27 | 15.000 | 4.5 |
| cua | 21 | 6.031 | 4.5 |
| sân tây | 37 | 6.969 | 4.5 |
| vòng ngoài | 45 | 10.250 | 4.5 |
| đường vòng | 33 | 4.844 | 4.5 |
| sân giữa | 33 | 7.125 | 4.5 |
| nền tháp | 17 | 6.281 | 4.5 |
| dốc | 21 | 4.781 | 4.5 |
| ngách tây bắc | 10 | 4.312 | 4 |
| ngách trái tháp | 9 | 6.688 | 4 |
| ngách phải tháp | 9 | 7.469 | 4 |
| bậc | 7 | 4.5348 | 4.5 |

Bậc tại y = 450 px cần xem cận cảnh. Dải sáng x = 1316–1421 tính cả hai đầu rộng 106 px ≈ 4,535 ô. Kênh đỏ chuyển 138 → 210 ở biên trái, 145 → 92 ở biên phải. Nếu hụt 1 px chỉ còn 4,492 ô. Không làm tròn lên để kết luận. [Ảnh soi bậc ×4](kiem/bac-x4.png). Giữ kết quả tự chấm và chuyển chủ dự án xem. Nghiệm thu khi chạy game nằm ngoài đợt này.

## Trạng thái 40 brief

Lý do chặn ở bảng trích từ lượt cuối, không thay cho số đo từng lượt. Với Bìa Rừng, Đầm Sương và Cổng Tàn Tích, hai lượt cùng sơ đồ đã có trước U7, sau đó thêm lượt 3. Các ảnh cũ trong chon/ của ba map này chỉ để đối chiếu.

| Map | Lượt | Kết quả và chỗ cần chú ý |
|---|---:|---|
| [Bãi Vỏ Sò](../map/map_coast_beach/bao-cao.md) | 3 | BỊ CHẶN · Cả ba cửa đủ rộng, ghép Đầm Sương đúng vị trí. Biên bắc nhánh đông bị đẩy lên quá xa tại x=54 (y=7,06 thay vì 10,03, lệch 2,97 ô). |
| [Vịnh Đắm Tàu](../map/map_coast_cove/bao-cao.md) | 3 | BỊ CHẶN · Cả cửa bắc sang Bãi Vỏ Sò (y=0,5–1) và lối vào hầm (y=31) chỉ 4,35 ô. Mép đông khớp nhưng phía tây bắc vẫn có gờ nhô sang trái. |
| [Rạn San Hô](../map/map_coast_reef/bao-cao.md) | 3 | BỊ CHẶN · Hai cua rộng nhưng đảo bắc biến dạng nhiều ô, mất bãi đất đầu cầu thứ hai tại x=34–38 hàng 12–16 và thêm đường giả mép đông hàng 7–9. U7-2 gần nhất, chưa đạt. |
| [Thành Chìm](../map/map_coast_sunken/bao-cao.md) | 3 | BỊ CHẶN · Tây 13 lát ≥6,16, ngang 245 ≥4,69, dọc 83 ≥4,78, cổ nối sân 7–9 lát/nhánh ≥4,625. Nam đúng 0–2 và 5–20. Tây cát 13–18, nước 19–39 khi tính bọt. Có thêm một dải nước nông sát vách chạm tây hàng 12 (y≈280–300 px, bọt trắng hai bờ, xem kiem/U7-3/tay.png), sơ đồ yêu cầu kín, không thể nối Rạn San Hô. Cát giữa đường hơi dày vệt. Giữ lần 3 đối chiếu, hết lượt. |
| [Hang Xoáy Nước](../map/map_coast_whirl/bao-cao.md) | 3 | BỊ CHẶN · Đường vào đúng hàng 18–22, 85 lát ≥4,81, hốc đông 33 ≥5,56. Vòng hồ tây/đông 75 mỗi bên ≥5,625/5,72, bắc/nam 157 mỗi bên ≥5,625/5,56. Nền phẳng và đội rõ. Mép trên hốc tây bắc ở x241 px chạm y104–105, khoảng 4,45–4,49 ô, thay vì 177/32 = 5,53. Lệch khoảng 1,04–1,08 ô >1 (kiểm ảnh gốc, kiem/U7-3/hoc.png). Giữ lần 3, không nới ngưỡng. |
| [Cổng Thành Lớn](../map/map_darklamp_citadel/bao-cao.md) | 3 | BỊ CHẶN · Lần 3 giữ sơ đồ phóng đều 4/3. Cửa tây 8–12, hào 24–27. Trục hai bên 89/42 lát ≥5,22/4,94, ba hốc phụ 19 mỗi hốc ≥4,06/4,125/4,19. Giữa mái nhỏ, bờ hồ và góc mái x5 y19, hai lối xuống sân x5–9 chỉ khoảng 2,39 và 2,31 ô chéo (xem loi.png, do-lat-cat.json). Dải chặn cột 28–29 giống nền đá lát đi được dọc hào (ke.png). Giữ lần 3, hết lượt. |
| [Phố Đồng Hồ Tắt](../map/map_darklamp_clock/bao-cao.md) | 3 | BỊ CHẶN · Hai trục 247/248 lát ≥4,50/4,91, bắc/nam ≥5,00/5,22, ngõ LIGHT y8,75 vẫn khoảng 3,56. Nghiêm trọng nhất là sân tây nam x2–9 y30–33 bị vẽ thành mái. Giữ lần 2 đối chiếu, hết lượt. |
| [Quảng Trường Đài Cạn](../map/map_darklamp_fountain/bao-cao.md) | 3 | BỊ CHẶN · Tây/đông/nam 125/132/80 lát ≥5,28/4,75/5,28. Lối xuống cổng 29 lát ≥4,50. Sai công năng dải mái giữa bờ kênh và đường tây, thành sân hồng đi được, ví dụ x18 y12. Giữ lần 2, hết lượt. |
| [Thư Viện Chìm](../map/map_darklamp_library/bao-cao.md) | 3 | BỊ CHẶN · Khe nước cột 69 đúng. Tây 18–20 nước (18 tối dưới bóng), 21 là kè, 22–26 đường. Ngõ 15 lát mỗi nhánh ≥4,59, sân 121 lát mỗi sân ≥4,81 và 5,625, đảo giữa ≥5,16. Đại lộ 153 lát còn 4,469 ở x19,25. So gốc x450 px từ chân mái trên y520 đến trước hàng gạch viền của mái dưới khoảng y620, chỉ 100 px = 4,28 ô, tính cả 4 px chuyển màu vẫn 4,45. co.png, gach.png. Giữ lần 3, hết lượt. |
| [Tháp Hải Đăng](../map/map_darklamp_lighthouse/bao-cao.md) | 2 | ĐẠT · Bắc đường 22–26, nước 38–70. Cửa 38 lát ≥5,062. Đường xuống qua sân 27 ≥15, cua 21 ≥6,031, sân tây 37 ≥6,969, vòng ngoài 45 ≥10,25, lối trên 33 ≥4,844, dốc 21 ≥4,781, bậc 7 ≥4,535 (mép trên x1315–1421 y450, đo tay ±1–2 px, sát ngưỡng), sân giữa 33 ≥7,125, chân tháp 17 ≥6,281. Ba ngách phụ 10/9/9 ≥4,312/6,688/7,469. Xem kiem/U7-2/do-lat-cat.json. |
| [Bìa Rừng](../map/map_forest_edge/bao-cao.md) | 2 + 1 | BỊ CHẶN · Nới được khu ẩn nhưng thêm cả bãi đất ở x≈52–61, y=28–32 thay vì cỏ kín, thêm gờ và lối trên cao ở x≈10–20, y=1–7. Hẹp tây bắc 3,69 ô. Không thay chon/ cũ. |
| [Thác Rêu](../map/map_forest_falls/bao-cao.md) | 3 | BỊ CHẶN · Giữ lượt 3 đối chiếu. Suối 38,12–40,98, cửa tây 5,09, đông 5,22, nam 5,26. Cổ khu ẩn x=57 chỉ khoảng 3,25 ô, dốc tây y=16 khoảng 4,45. Không chọn dù đúng mép suối. Đủ 3 lượt. |
| [Lõi Rừng](../map/map_forest_heart/bao-cao.md) | 3 | BỊ CHẶN · Tây 5,40, đông 5,16, bắc 5,23. Hết suối thừa nhưng nhánh tây bắc chuyển từ x=16 về x≈12 ở y=6–7, lệch trên 1 ô và tạo bãi đất giả. Giữ lần 3 để đối chiếu, không chọn. |
| [Thung Nấm](../map/map_forest_hollow/bao-cao.md) | 3 | BỊ CHẶN · Đông 5,23, nam 5,19, nước 19,27–24,15. Túi bờ đông y=2,5 còn 3,81 và cao nguyên x=11,5 còn 4,27 ô. Hết lượt, giữ bản hai để so. |
| [Đầm Sương](../map/map_forest_marsh/bao-cao.md) | 2 + 1 | BỊ CHẶN · Đảo rộng hơn, nhưng đường chính phía nam hồ ở x=42 còn 4,37 ô (38,85–43,22) dưới ngưỡng 4,5. Nước đông y=36,11–40,05. Không thay chon/ cũ. |
| [Chân Núi](../map/map_mountain_foot/bao-cao.md) | 3 | BỊ CHẶN · Tây 4,88, đông 5,04, nam 5,12. Lối trên x=27 chỉ 4,39 và ngang nam x=42 chỉ 3,96. Mép bắc từ cột 14 đổi đột ngột từ thảm lá sang đá tím. Giữ lần hai để đối chiếu. Chưa dùng làm chuẩn tông. |
| [Mỏ Quặng Bỏ Hoang](../map/map_mountain_mine/bao-cao.md) | 3 | BỊ CHẶN · Cua lên cầu bắc quanh (28,5 / 12) còn 3,50 ô. Hõm cửa tây xuất hiện tại khoảng (4 / 8) thay vì sát mép x=0 hàng 10–11, cửa nam thiếu hõm. Màu phản chiếu nóng trên bờ cầu gây vài mẫu 0, không dùng các mẫu này để kết luận. |
| [Đèo Gió](../map/map_mountain_pass/bao-cao.md) | 3 | BỊ CHẶN · Tây 5,13, đông 10,40, bắc 5,00, nam 5,22. Cổng x=58 chỉ 3,94 và đất bên phải cầu trên y=11 chỉ 3,42. Giữ lần hai để đối chiếu, không chọn. |
| [Đỉnh Dung Nham](../map/map_mountain_peak/bao-cao.md) | 3 | BỊ CHẶN · Nhánh phụ đủ rộng nhưng tạo lối ra giả ở mép bắc, x≈0,49–5,31 thay vì đá kín. Thêm hốc đất phía bắc x≈22–26. |
| [Đường Hầm Cổ](../map/map_mountain_tunnels/bao-cao.md) | 3 | BỊ CHẶN · Hõm đông vẫn lệch gần hai hàng, tâm y≈26,9 thay vì 25, ăn vào đường tại x=71 chỉ còn 3,68 ô. Cửa tây và bắc sát vị trí yêu cầu. Xem do-chitiet.png. |
| [Hầm Mộ Rune](../map/map_ruins_crypt/bao-cao.md) | 3 | BỊ CHẶN · Ba cửa khớp, sơ đồ sát. Lối tây bắc y=17 còn 3,97 ô. Cua tây nam quanh (12,5 / 28,5) còn 3,88 ô và cua nam (39,5 / 29,5) còn 4,30. Không đạt bước đo ảnh. |
| [Cổng Tàn Tích](../map/map_ruins_gate/bao-cao.md) | 2 + 1 | BỊ CHẶN · Lối tây y=24,5 rộng 3,54 ô, trái x=9,15 lệch 1,66 ô so với sơ đồ. Cửa bắc và đông đúng hướng. Không thay chon/ cũ. |
| [Hành Lang Rune](../map/map_ruins_hall/bao-cao.md) | 3 | BỊ CHẶN · Hầm đúng x≈27, mép tây nối đúng. Kiểm cận cảnh và tách đá sáng khỏi đường (kênh G ≥105, R–B ≥30) thấy mỏm đá cắt đường ngang tại x=23, y=16,38–20,69 còn 4,31 ô. Nhánh ngang trên tại x=21 còn 4,42. Xem do-chitiet.png. |
| [Điện Phong Ấn](../map/map_ruins_sanctum/bao-cao.md) | 3 | BỊ CHẶN · Qua cổng đủ rộng nhưng góc rẽ đông nam gần (41 / 22) chỉ còn 2,85 ô khi đo chéo. Vách đông tại x=46 từ y≈9,07 đến 11,6 cao 2,53 ô, quá mức 1,5. Hốc trên x=12 còn 3,93 ô. |
| [Xưởng Tượng](../map/map_ruins_workshop/bao-cao.md) | 3 | BỊ CHẶN · Bắc 1 ≥6,03/36 lát, bắc 2 ≥4,56/17, dốc nam ≥4,625/81, 4 đầu cầu ≥4,75/19–29, kênh đúng 20–21. Sân phẳng. Bắc 2 bắt đầu x1299–1300 px = cột 55,57–55,61. Tâm cột 55 ở 1297 px còn trên đá, chỉ 56–59 đi được theo tâm, lệch mép ghép. Xem kiem/U7-3/bac.png. Góc đá 0–2 chỉ bắt nắng. Giữ lần 3, hết lượt. |
| [Cửa Thung Mộng](../../A-map/map_sleepless_gate.md) | 0 | Chờ khóa Thung Lũng Không Ngủ, bờ tây x = 11 chỉ 4,48 ô. |
| [Đồi Đồng Hồ Cát](../../A-map/map_sleepless_hill.md) | 0 | Chờ khóa Thung Lũng Không Ngủ, bờ tây x = 11 chỉ 4,48 ô. |
| [Bãi Khung Dệt](../../A-map/map_sleepless_loom.md) | 0 | Chờ khóa Thung Lũng Không Ngủ, bờ tây x = 11 chỉ 4,48 ô. |
| [Rừng Bóng](../../A-map/map_sleepless_shade.md) | 0 | Chờ khóa Thung Lũng Không Ngủ, bờ tây x = 11 chỉ 4,48 ô. |
| [Làng Mộng](../../A-map/map_sleepless_village.md) | 0 | Chờ khóa Thung Lũng Không Ngủ, bờ tây x = 11 chỉ 4,48 ô. |
| [Đài Chim Gió](../../A-map/map_storm_eyrie.md) | 0 | Chờ khóa Đỉnh Giông Trôi, cua giữa 3,97 ô. |
| [Quần Đảo Neo Xích](../../A-map/map_storm_isles.md) | 0 | Chờ khóa Đỉnh Giông Trôi, cua giữa 3,97 ô. |
| [Bến Gió Lên](../../A-map/map_storm_landing.md) | 0 | Chờ khóa Đỉnh Giông Trôi, cua giữa 3,97 ô. |
| [Tổ Mây](../../A-map/map_storm_nest.md) | 0 | Chờ khóa Đỉnh Giông Trôi, cua giữa 3,97 ô. |
| [Cột Thu Lôi](../../A-map/map_storm_rods.md) | 0 | Chờ khóa Đỉnh Giông Trôi, cua giữa 3,97 ô. |
| [Ngọn Cây Mai](../../A-map/map_turtle_crown.md) | 0 | Chờ khóa Đảo Mai Rùa, bờ bắc lấn gần 2 ô. |
| [Hốc Hóa Thạch](../../A-map/map_turtle_fossil.md) | 0 | Chờ khóa Đảo Mai Rùa, bờ bắc lấn gần 2 ô. |
| [Sống Lưng Rùa](../../A-map/map_turtle_ridge.md) | 0 | Chờ khóa Đảo Mai Rùa, bờ bắc lấn gần 2 ô. |
| [Bờ Mai Nứt](../../A-map/map_turtle_shore.md) | 0 | Chờ khóa Đảo Mai Rùa, bờ bắc lấn gần 2 ô. |
| [Vực Sạt Lở](../../A-map/map_turtle_slide.md) | 0 | Chờ khóa Đảo Mai Rùa, bờ bắc lấn gần 2 ô. |

## Khớp lưới U7

So từng ô của 54 đoạn giáp nhau trên tầng mặt đất bằng world_atlas.json, maps_draft.json, maps_new.json và Rừng Sâu. Cửa và nước hai phía khớp nhau. Riêng nước bắc Rừng Sâu lấy cột 38–40 của tranh chuẩn. Tọa độ dưới đây là cột toàn cục ở mép nam (S), hàng toàn cục ở mép đông (E), tính cả hai đầu. Phạm vi đường khác phạm vi kích hoạt. Rừng Sâu giáp Tổ Mây ở 107–110 có nền trước miệng hầm nhưng không có lối đi trực tiếp.

| Map | Mép | Hàng xóm | Đoạn chung | Nền đi | Nước | Kích hoạt |
|---|---|---|---|---|---|---|
| Thung Nấm | E | Thác Rêu | 9–44 | 22–26 | — | 22–25 |
| Thung Nấm | S | Bìa Rừng | 0–63 | 37–41 | 19–23 | 37–40 |
| Thác Rêu | E | Đầm Sương | 5–44 | 29–33 | — | 29–32 |
| Thác Rêu | S | Rừng Sâu | 64–127 | — | 102–104 | — |
| Thác Rêu | S | Lõi Rừng | 128–135 | 130–134 | — | 130–133 |
| Đầm Sương | E | Bãi Vỏ Sò | 0–39 | 15–19 | 36–39 | 15–18 |
| Đầm Sương | S | Lõi Rừng | 136–175 | — | — | — |
| Đầm Sương | S | Chân Núi | 176–215 | — | — | — |
| Bãi Vỏ Sò | E | Rạn San Hô | 0–39 | 13–17 | 0–12, 18–19, 22–39 | 13–16 |
| Bãi Vỏ Sò | S | Vịnh Đắm Tàu | 252–287 | 268–272 | 252–267, 273–287 | 268–271 |
| Rạn San Hô | S | Vịnh Đắm Tàu | 288–315 | 305–309 | 288–304, 310–315 | 305–308 |
| Rạn San Hô | E | Thành Chìm | 0–39 | 13–18 | 19–39 | 13–16 |
| Rạn San Hô | S | Bờ Mai Nứt | 316–359 | — | 316–322, 326–359 | — |
| Vịnh Đắm Tàu | E | Bờ Mai Nứt | 40–75 | 55–59 | 40–43, 73 | 55–58 |
| Bìa Rừng | E | Rừng Sâu | 45–80 | 64–68 | — | 65–67 |
| Bìa Rừng | S | Tổ Mây | 40–63 | — | — | — |
| Rừng Sâu | E | Lõi Rừng | 45–71 | 50–54 | — | 51–53 |
| Rừng Sâu | S | Bến Gió Lên | 112–127 | — | — | — |
| Rừng Sâu | S | Tổ Mây | 64–111 | 107–110 | 83–85 | — |
| Lõi Rừng | E | Chân Núi | 45–71 | 65–69 | — | 65–68 |
| Chân Núi | S | Đèo Gió | 176–239 | 220–224 | 196–197, 210–213 | 220–223 |
| Đèo Gió | E | Đỉnh Dung Nham | 94–120 | 106–115 | — | 111–114 |
| Đèo Gió | S | Cổng Tàn Tích | 232–247 | 241–245 | — | 241–244 |
| Đỉnh Dung Nham | S | Cổng Tàn Tích | 248–295 | 288–292 | — | 288–291 |
| Cổng Tàn Tích | E | Hành Lang Rune | 121–156 | 133–142 | — | 133–136 |
| Hành Lang Rune | E | Điện Phong Ấn | 125–151 | 137–141 | — | 137–140 |
| Hành Lang Rune | S | Xưởng Tượng | 296–359 | 327–332, 351–355 | — | 327–330 |
| Điện Phong Ấn | E | Cửa Thung Mộng | 125–151 | 137–141 | — | 137–140 |
| Phố Đồng Hồ Tắt | E | Thư Viện Chìm | 40–75 | 62–66 | 58–60 | 62–65 |
| Phố Đồng Hồ Tắt | S | Tháp Hải Đăng | 492–551 | 502–506 | 518–550 | 502–505 |
| Quảng Trường Đài Cạn | S | Phố Đồng Hồ Tắt | 492–555 | 530–534 | — | 530–533 |
| Quảng Trường Đài Cạn | E | Cổng Thành Lớn | 8–34 | 16–20 | — | 16–19 |
| Thành Chìm | S | Bờ Mai Nứt | 360–379 | — | 360–362, 365–379 | — |
| Thành Chìm | S | Sống Lưng Rùa | 380–431 | — | 380 | — |
| Cửa Thung Mộng | S | Bãi Khung Dệt | 408–471 | 436–440 | 445–450 | 436–439 |
| Cửa Thung Mộng | E | Làng Mộng | 121–156 | 127–131 | — | 127–130 |
| Bãi Khung Dệt | E | Đồi Đồng Hồ Cát | 166–192 | 180–185 | 189–192 | 181–184 |
| Bãi Khung Dệt | E | Làng Mộng | 157–160 | — | — | — |
| Bãi Khung Dệt | S | Rừng Bóng | 408–471 | 422–426 | 471 | 422–425 |
| Bến Gió Lên | E | Đèo Gió | 81–116 | 99–103 | — | 99–102 |
| Bến Gió Lên | S | Quần Đảo Neo Xích | 112–175 | 144–148 | 112–143, 149–174 | 144–147 |
| Quần Đảo Neo Xích | E | Đèo Gió | 117–120 | — | — | — |
| Quần Đảo Neo Xích | S | Cột Thu Lôi | 112–175 | 160–164 | 112–159, 165–175 | 160–163 |
| Đài Chim Gió | E | Quần Đảo Neo Xích | 121–147 | 137–141 | 121–136, 142–147 | 137–140 |
| Tổ Mây | E | Bến Gió Lên | 81–116 | 87–91 | 82–86, 92–93, 95–116 | 87–90 |
| Tổ Mây | E | Quần Đảo Neo Xích | 117–120 | — | 117–120 | — |
| Tổ Mây | S | Đài Chim Gió | 64–111 | — | 89–111 | — |
| Bờ Mai Nứt | E | Sống Lưng Rùa | 40–75 | 48–52 | 40–44 | 48–51 |
| Bờ Mai Nứt | S | Hốc Hóa Thạch | 316–379 | 328–332 | 321, 333–336, 359–362 | 328–331 |
| Sống Lưng Rùa | E | Ngọn Cây Mai | 44–70 | 58–62 | 44–52, 63–70 | 58–61 |
| Sống Lưng Rùa | S | Hốc Hóa Thạch | 380–387 | — | — | — |
| Sống Lưng Rùa | S | Vực Sạt Lở | 388–443 | 418–422 | — | 418–421 |
| Ngọn Cây Mai | E | Phố Đồng Hồ Tắt | 44–70 | 50–54 | 44–49, 58–60, 62–70 | 50–53 |
| Hốc Hóa Thạch | E | Vực Sạt Lở | 76–115 | — | — | — |

Tầng dưới đất kiểm theo miệng hầm riêng. Mỗi dải rộng 5 ô. N là bắc, E đông, W tây, S nam.

| Map | N | E | W | S |
|---|---|---|---|---|
| map_coast_whirl | — | — | 18–22 | — |
| map_mountain_mine | — | 19–23 | 9–13 | 33–37 |
| map_mountain_tunnels | 35–39 | 23–27 | 19–23 | — |
| map_ruins_crypt | 29–33 | 29–33 | 19–23 | — |
