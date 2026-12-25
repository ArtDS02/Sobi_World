# Đối chiếu điểm phát · phiên A · gói 01 và 02

Bản đề xuất lưu riêng cạnh từng thư mục `kiem/`. [Kiểm ban đầu](../kiem-bo-cu.md) đo các mốc của hồ sơ cũ. Giữ nguyên tệp nguồn.

- Kiểm từng ô của attack, cast, ultimate và sacrifice. Rồng Dung Nham có hai pha, mỗi pha ba động tác phát chiêu, không có sacrifice.
- Đã chọn thủ công theo chi đang phát ở từng tư thế. Kiểm lại ô 3 bằng chấm đánh dấu và đo alpha ở cả 264 tọa độ trên ảnh RGBA nguồn. Alpha nhỏ nhất 230/255. Đơn vị px, gốc trên trái của từng ảnh cắt, trục y đi xuống.
- Thêm 229 điểm. Trong 35 điểm cũ, giữ 16 và chuyển 19. Trong đó 16 điểm trong suốt, hai điểm ở rìa bán trong suốt, một điểm Chim Sẻ Sấm bám lông trán thay vì mỏ.
- Đối chiếu lại 744 dòng gồm 740 khung trận và bốn dòng ngoài trận, thứ tự và mọi dữ liệu ngoài `diem_phat` không đổi. Các dòng không ghi điều chỉnh vẫn được bổ sung điểm còn thiếu.

| Gói | Hồ sơ | Thêm | α nhỏ nhất | Bộ phận phát | Ô 3 thay đổi, cũ → mới |
|---|---|---:|---:|---|---|
| 01 | [Heo Rừng Gai](01/bramble_boar/ho-so-khung.json) | 14 | 255 | Ngà cong khi lao, mõm khi gầm và trao lực. | cast (419,350) → (380,356) |
| 01 | [Ếch Sương](01/dew_frog/ho-so-khung.json) | 14 | 234 | Mép miệng khép và giữa khoang miệng mở. | — |
| 01 | [Cáo Lửa](01/ember_fox/ho-so-khung.json) | 14 | 255 | Hàm phát chiêu, đưa điểm tuyệt kỹ về miệng đang há. | ultimate (435,327) → (386,332) |
| 01 | [Chim Sẻ Sấm](01/gale_sparrow/ho-so-khung.json) | 14 | 255 | Chân mỏ và mỏ trên, tránh cánh phía sau mỏ. | cast (382,208) → (380,236) |
| 01 | [Rêu Con](01/mossling/ho-so-khung.json) | 14 | 255 | Hàm dưới tán rêu, đặt vào khoảng tối trong miệng. | cast (397,350) → (358,350)<br>ultimate (420,329) → (370,330) |
| 01 | [Nấm Rình Mồi](01/mushroom_lurker/ho-so-khung.json) | 14 | 255 | Rễ vươn ra khi tấn công, miệng dưới mũ nấm khi thi triển và trao lực. | cast (462,386) → (326,328)<br>ultimate (476,386) → (342,334) |
| 01 | [Mầm Gai](01/thorn_sprout/ho-so-khung.json) | 14 | 249 | Gai cuộn vươn ra ở ba đòn, lõi vàng khi hy sinh. | — |
| 01 | [Sói Đầu Đàn](01/wolf_alpha/ho-so-khung.json) | 14 | 255 | Móng chân trước khi lao, hàm khi gầm, lõi ngực khi trao lực. | cast (457,295) → (444,300)<br>ultimate (405,245) → (390,252) |
| 02 | [Kền Kền Tro](02/cinder_vulture/ho-so-khung.json) | 14 | 255 | Gốc mỏ khoằm, lõi ngực lúc trao lực. | ultimate (452,313) → (444,300) |
| 02 | [Ưng Vách Đá](02/cliff_hawk/ho-so-khung.json) | 14 | 255 | Vuốt vàng vươn trước khi lao, đầu mỏ ở các động tác còn lại. | — |
| 02 | [Kỳ Nhông Dung Nham](02/lava_newt/ho-so-khung.json) | 14 | 255 | Điểm hàm sáng khi cắn hoặc gầm, giữ mốc cũ ô 3 tuyệt kỹ. | cast (441,382) → (408,386) |
| 02 | [Rồng Dung Nham](02/magma_drake/ho-so-khung.json) | 20 | 232 | Neo mép miệng cả hai pha, tránh khoảng hở giữa hai hàm. | p1_cast (895,505) → (856,520)<br>p1_ultimate (719,304) → (688,300)<br>p2_cast (899,519) → (884,512)<br>p2_ultimate (729,283) → (704,284) |
| 02 | [Người Đá Quặng](02/ore_golem/ho-so-khung.json) | 14 | 255 | Nắm đấm đá đen có rãnh hồng, theo đúng khớp tay khi giương lên. | — |
| 02 | [Bọ Giáp Thép](02/rock_beetle/ho-so-khung.json) | 14 | 230 | Mấu trên của sừng chẻ đôi, tránh khe trong suốt. | cast (451,262) → (442,286) |
| 02 | [Dê Tuyết](02/snow_goat/ho-so-khung.json) | 14 | 250 | Chóp sừng băng ở đòn húc, hàm khi gầm và khi trao lực. | cast (428,319) → (412,320)<br>ultimate (434,231) → (400,260) |
| 02 | [Cừu Sừng Sấm](02/thunder_ram/ho-so-khung.json) | 13 | 234 | Sừng vàng khi lao, hàm khi thi triển, móng trước đưa ra khi trao lực. | ultimate (406,237) → (396,236) |
