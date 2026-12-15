# Kiểm dải trận Rừng và Núi · phiên A

Đã kiểm 740 PNG RGBA đánh số, mỗi hàng bốn hình riêng, không trùng pixel trong cùng bộ. Có 15 bộ 44 khung cỡ 512² và một bộ 80 khung cỡ 1024². Đã ghép từ bản cắt có sẵn thành **30 dải kiểm** gồm 16 dải nguyên cỡ và 14 dải 245 px. Hai bộ đã có bản 245 đúng cỡ giữ nguyên. Dải lớn cũ của hai bộ này dùng ô 350 px, bản ghép mới có hậu tố riêng. Không sửa ảnh, hồ sơ hay kết quả tự chấm cũ.

Thứ tự dải mới là idle → attack → guard → cast → hurt → stun → dodge → ultimate → ko → sacrifice → victory. Rồng thêm intro đầu pha 1, bỏ sacrifice. Pha 2 bắt đầu bằng transform, tiếp idle đến ko và bỏ dodge. Riêng hai dải 245 cũ theo thứ tự ghi trong hồ sơ, khác thứ tự bản lớn. Đã xem cả 16 bộ ở 96–102 px mỗi ô, thấy đủ hình, không thấy cắt cụt. Lề alpha nhỏ nhất của nguồn là 8 px ở bộ 512, 19 px ở bộ 1024.

## Điểm phát

Theo CHUAN-CHUYEN-DONG §1, §3, §4, kiểm mốc bung chiêu ô 3 của cast và ultimate theo từng pha. Đủ 34/34 tọa độ. Cừu Sừng Sấm còn ghi một điểm sacrifice ô 3. Không suy ra mọi ô đều phải có điểm phát. Có 16 điểm alpha bằng 0, hai điểm bán trong suốt dưới 230 và 17 điểm từ 230 trở lên. Chênh lớn nhất ở Nấm Rình Mồi ultimate, 41,6 px nguồn tương đương 19,9 px trên ô 245.

Cột cuối liệt kê điểm cần soi khi gắn hiệu ứng theo dạng **động tác (x,y), alpha, cách vùng thân gần nhất bao nhiêu px nguồn**. Dùng alpha ≥ 230 để đo khoảng cách đến vùng gần đặc. Đây là thông tin đối chiếu vì tâm miệng mở hoặc vị trí ngay trước chi phát có thể trong suốt. Không tự thay mốc hay loại ảnh.

| Gói | Loài | Cỡ ô | Quan sát | Điểm cần đối chiếu |
|---|---|---|---|---|
| 01 | Heo Rừng Gai | [512](kiem-bo-cu/01/bramble_boar/kiem/bramble_boar_day-khung.png) · [245](kiem-bo-cu/01/bramble_boar/kiem/bramble_boar_day-khung-245.png) | Tì nanh, giương mõm, nằm ép xuống | cast (419,350), α0, 15 px |
| 01 | Ếch Sương | [512](kiem-bo-cu/01/dew_frog/kiem/dew_frog_day-khung.png) · [245](kiem-bo-cu/01/dew_frog/kiem/dew_frog_day-khung-245.png) | Phồng yết hầu, há miệng, hạ cằm | — |
| 01 | Cáo Lửa | [512](kiem-bo-cu/01/ember_fox/kiem/ember_fox_day-khung.png) · [245](kiem-bo-cu/01/ember_fox/kiem/ember_fox_day-khung-245.png) | Đuôi là mốc rõ, lao dài và bật lên | ultimate (435,327), α0, 22.2 px |
| 01 | Chim Sẻ Sấm | [512](kiem-bo-cu/01/gale_sparrow/kiem/gale_sparrow_day-khung.png) · [245](kiem-bo-cu/01/gale_sparrow/kiem/gale_sparrow_day-khung-245.png) | Cánh khép che thân, khó nhận nhịp mắt ở 96 px | — |
| 01 | Rêu Con | [512](kiem-bo-cu/01/mossling/kiem/mossling_day-khung.png) · [245](kiem-bo-cu/01/mossling/kiem/mossling_day-khung-245.png) | Nhịp chớp rõ, ngả và xẹp thành ụ rêu | cast (397,350), α0, 13.4 px<br>ultimate (420,329), α0, 21 px |
| 01 | Nấm Rình Mồi | [512](kiem-bo-cu/01/mushroom_lurker/kiem/mushroom_lurker_day-khung.png) · [245](kiem-bo-cu/01/mushroom_lurker/kiem/mushroom_lurker_day-khung-245.png) | Mũ nấm che trước thân, rễ co lại khi gục | cast (462,386), α0, 3 px<br>ultimate (476,386), α0, 41.6 px |
| 01 | Mầm Gai | [512](kiem-bo-cu/01/thorn_sprout/kiem/thorn_sprout_day-khung.png) · [245](kiem-bo-cu/01/thorn_sprout/kiem/thorn_sprout_day-khung-245.png) | Lá cuộn vào và vươn miệng ra | — |
| 01 | Sói Đầu Đàn | [512](kiem-bo-cu/01/wolf_alpha/kiem/wolf_alpha_day-khung.png) · [245](kiem-bo-cu/01/wolf_alpha/kiem/wolf_alpha_day-khung-245.png) | Chồm dài, hất mõm và gập chân khi gục | cast (457,295), α0, 4.5 px<br>ultimate (405,245), α210, 1 px |
| 02 | Kền Kền Tro | [512](kiem-bo-cu/02/cinder_vulture/kiem/cinder_vulture_day-khung.png) · [245](kiem-bo-cu/02/cinder_vulture/kiem/cinder_vulture_day-khung-245.png) | Xòe cánh, rụt mỏ, gục sát đất | ultimate (452,313), α6, 2.2 px |
| 02 | Ưng Vách Đá | [512](kiem-bo-cu/02/cliff_hawk/kiem/cliff_hawk_day-khung.png) · [245](kiem-bo-cu/02/cliff_hawk/kiem/cliff_hawk_day-khung-245.png) | Chụm hai cánh rồi đáp sấp | — |
| 02 | Kỳ Nhông Dung Nham | [512](kiem-bo-cu/02/lava_newt/kiem/lava_newt_day-khung.png) · [245](kiem-bo-cu/02/lava_newt/kiem/lava_newt_day-khung-245.png) | Đuôi giữ dấu móc, lao dài và gục thấp | cast (441,382), α0, 6.7 px |
| 02 | Rồng Dung Nham | [1024](kiem-bo-cu/02/magma_drake/kiem/magma_drake_day-khung-1024.png) · [245 cũ](../../../sobi-monsters/ket-qua/02/magma_drake/kiem/magma_drake_day-khung-245.png) | Pha 2 sáng lõi và tăng gai, chuỗi gục dẹt rõ | p1_cast (895,505), α0, 5 px<br>p1_ultimate (719,304), α0, 17.1 px<br>p2_cast (899,519), α0, 6.7 px<br>p2_ultimate (729,283), α0, 7.8 px |
| 02 | Người Đá Quặng | [512](kiem-bo-cu/02/ore_golem/kiem/ore_golem_day-khung.png) · [245](kiem-bo-cu/02/ore_golem/kiem/ore_golem_day-khung-245.png) | Nâng tay quá đầu, chống một gối rồi sập | — |
| 02 | Bọ Giáp Thép | [512](kiem-bo-cu/02/rock_beetle/kiem/rock_beetle_day-khung.png) · [245](kiem-bo-cu/02/rock_beetle/kiem/rock_beetle_day-khung-245.png) | Khép giáp, ngẩng càng, nằm áp đất | cast (451,262), α0, 5 px |
| 02 | Dê Tuyết | [512](kiem-bo-cu/02/snow_goat/kiem/snow_goat_day-khung.png) · [245](kiem-bo-cu/02/snow_goat/kiem/snow_goat_day-khung-245.png) | Hạ sừng và lao, lông phủ chân khi gục | cast (428,319), α0, 4.1 px<br>ultimate (434,231), α0, 13 px |
| 02 | Cừu Sừng Sấm | [512](kiem-bo-cu/02/thunder_ram/kiem/thunder_ram_day-khung-512.png) · [245 cũ](../../../sobi-monsters/ket-qua/02/thunder_ram/kiem/thunder_ram_day-khung-245.png) | Cuộn sừng, né nhấc chân và bật ăn mừng | ultimate (406,237), α0, 2 px |
