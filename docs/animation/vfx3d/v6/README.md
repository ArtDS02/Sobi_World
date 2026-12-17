# Xưởng hiệu ứng V6

Bộ 256 thiết kế gồm 123 chiêu giữ nguyên, 122 chiêu mới và 11 phương án thay thế. Cả 134 chiêu đã có trong game vẫn phát kịch bản hiện hành. Chủ dự án duyệt riêng từng phương án trước khi tích hợp vào nội dung chơi.

## Xem thử

Mở `npm run admin` → Xưởng animation trận → **VFX V6**. Chọn bên thi triển, số ô và nhánh. Chọn lại **Dùng kỹ năng đã chọn** để trở về trình sửa kịch bản hiện hành. Đối với chiêu theo hệ người dùng, bộ lọc hệ của bên ra chiêu cung cấp màu mẫu. Khi chưa lọc, Xưởng dùng Nước.

Trên máy dựng có bản độc lập `art_inbox/.codex/v6-review/Sobi-V6-R3.html`. Chọn một trong bốn nút pha dưới thanh thời gian để dừng ở khung đại diện. Nút **So với R2** đặt hai ảnh từ Xưởng cạnh nhau theo thứ tự khung. Hai bản có thời lượng khác nhau. Có thể mở thẳng bằng đuôi `#v6_043_plus`. Bản này dùng các hàm hiệu ứng Three.js từ source với hai đội hình minh họa đứng yên, hỗ trợ tua, đảo bên và đổi chất lượng. Bản xem độc lập nằm ngoài Git. Ảnh minh chứng cho các mẫu đã tự chấm nằm trong [thư mục R2](r2/).

| Dải số | Phạm vi | Số mẫu |
|---|---|---:|
| 001–024 | Kỹ năng chung | 24 |
| 025–036 | Nghề | 12 |
| 037–042 | Tuyệt kỹ | 6 |
| 043–050 | Phối hợp | 8 |
| 051–074 | Quái vật | 24 |
| 075–122 | Quái vật tha hóa | 48 |
| 123–133 | Phương án thay thế | 11 |

## Nhịp R3

Chủ dự án đánh giá R2 khoảng 5/10 vì mây trượt ngang và các pha quá gấp. R3 đang chờ xem chuyển động. Mây giông tụ tại chỗ trên đầu đích, mây diện rộng neo giữa hàng và cao theo đích ở xa nhất.

- Tụ lực bắt đầu ở 0 ms. Với lượt chính, hình chủ đạo có 470–900 ms để hình thành.
- Thi triển từ `release` đến `impact`. Pha này giữ lại tốc độ của đoạn cuối để đòn đánh có lực.
- Bùng nổ từ `impact` đến `settle`. Lượt hỗ trợ đạt cao trào khi hiệu ứng bảo hộ hay hồi phục mở ra. Lượt báo dừng ở tín hiệu cảnh báo.
- Giảm dần từ `settle` đến `end`. Vệt dư và hạt lắng dần trước khi dọn đối tượng.

Bão Điện Đại Dương có bốn pha 0–900, 900–1810, 1810–2320 và 2320–3470 ms. Ba đích nhận sét tại 1810, 1930 và 2050 ms. Vòng điện báo tiêu Ướt chỉ có ở ô đầu khi xem nhánh tương ứng.

## Dùng trong kịch bản

`content/schemas/adventure/v6.ts` khai báo thời lượng, nhịp, hệ và đích. Lấy thời gian phát và âm thanh từ `V6_TRACKS`, gồm `hits` cho các nhịp liên tiếp. Mốc trong `V6_CARDS` là mốc dựng hình ban đầu. Hàm `poseTime` đổi từ thời gian phát sang thời gian dựng hình. `src/areas/adventure/scene/battle/vfx3d/v6/` chứa các hàm vẽ. Mỗi khóa chỉ tạo một act cho cả nhóm. Đặt `at: 0`, `dur` bằng `end` của nhánh, `who` là `foeside` hoặc `allyside` để nhận danh sách đích cùng phe theo đúng thứ tự. Tránh phát lại toàn bộ act cho mỗi đích. Mẫu sau là nhánh xả của Đại Hồng Chung Rạn Vỡ.

```json
{"do":"vfx3d","fx":"v6_120","who":"foeside","at":0,"dur":2940,"color":"$color"}
```

- 133 khóa cơ bản `v6_NNN` gồm cả lượt xả của 12 chiêu có báo trước.
- 12 khóa `_tell` diễn lượt báo. Lượt báo và lượt xả có đồng hồ riêng. Hiệu ứng dừng và chờ một act xả độc lập.
- 72 khóa `_plus` minh họa một kết quả khác. Với đòn hai lượt, đó thường là trường hợp người chơi đã đối phó. Chiêu 050 chuyển từ công sang cứu.
- 42 khóa `_proc` diễn lần phát tác muộn. Chỉ gọi khi sự kiện tương ứng đã xảy ra. Với phản đòn, đích lúc phát tác là nguồn đòn đánh vừa nhận.

Hai nhánh có thêm ở R2 là `v6_043_plus` (tiêu Ướt ở ô đầu) và `v6_049_plus` (hết rễ hoặc hết hạn). Mẫu `v6_049_proc` chỉ diễn một lần đỡ. Các nhánh này được chọn thủ công trong Xưởng.

## Giới hạn bản thử

Chưa gắn 122 kỹ năng mới vào combat hoặc đổi 11 skill cũ. Kết quả, người phối hợp, số lần tích, ô phụ và đối phó là tình huống mẫu. Nhiều chiêu mới chỉ có hai trường hợp biên. Ví dụ, 120 cho xem hai chốt và hết chốt. Trạng thái trung gian một chốt cùng vị trí chốt còn lại cần dữ liệu từ combat. Huy hiệu tồn tại qua nhiều lượt, con số, thanh HP/MP, âm thanh đặc thù và việc kết thúc hiệu ứng khi một mục tiêu gục chưa được xác nhận bằng trận thật. Không có chỉnh sửa chuyển động cơ thể.

## Kiểm tra

```sh
npx vitest run tests/unit/v6Animation.test.ts
npx tsx scripts/animation/v6Shots.ts 1 133 --branches
npx tsx scripts/animation/shots.ts v6_043 --gpu --out art_inbox/.codex/v6-check
npx tsx scripts/animation/fps.ts v6_043,v6_075,v6_120
```

R3 có 259 bảng, mỗi bảng gồm 8 khung 1600 × 900 từ Xưởng. Bảng ảnh đặt ở `art_inbox/.codex/v6-review/r3/<fx>_sheet.jpg`. Kiểm tra tự động bao gồm thứ tự bốn pha, vị trí mây khi đổi bên, thời điểm từng đòn, hình học hữu hạn, tua lại, tốc độ nhanh, chất lượng giảm và dọn đối tượng. So sánh cả 72 cặp nhánh ở 5 mốc với cùng đội hình và chất lượng. Các hồ sơ vẫn là `draft`. [Điểm tự chấm R2](../SCORES.md) chỉ áp dụng cho bản cũ.

Đo trong Xưởng trên RTX 3050 tại 1600 × 900, sau một lượt làm nóng và ba lượt đo mỗi chiêu. Bão Điện Đại Dương có tiêu Ướt, Gọi Sấm và Biển Treo Ngược đạt trung bình 60,1 FPS. Kim Chỉ Bão đạt 60,2 FPS. Khung lâu nhất trong bốn mẫu là 16,9 ms. Chưa đo từng chiêu còn lại.

## Tra cứu

| Mẫu | Hệ | Nhịp chính (ms) | Bản cũ |
|---|---|---|---|
| [001 · Phân Thân Bóng Đêm](v6_001.md) | Bóng tối | 870 | — |
| [002 · Dạ Yến](v6_002.md) | Bóng tối | 870 | — |
| [003 · Ấn Tam Lôi](v6_003.md) | Sấm | 910 | — |
| [004 · Tích Điện](v6_004.md) | Sấm | 950 | — |
| [005 · Thảm Lửa Cuộn](v6_005.md) | Lửa | 1170 | — |
| [006 · Quá Tải](v6_006.md) | Kim | 910 | — |
| [007 · Giáp Gai](v6_007.md) | Kim | 870 | — |
| [008 · Quang Hợp](v6_008.md) | Thiên nhiên | 1070 | — |
| [009 · Luống Gai Ngầm](v6_009.md) | Thiên nhiên | 1010 | — |
| [010 · Hạt Lửa Ngủ](v6_010.md) | Lửa | 1020 | — |
| [011 · Ấn Chắn Đôi](v6_011.md) | Kim | 870 | — |
| [012 · Vớt Kho Báu](v6_012.md) | Nước | 920 | — |
| [013 · Vũ Điệu Lụa Lửa](v6_013.md) | Lửa | 870 / 1080 / 1290 | — |
| [014 · Cầu Gai Độc](v6_014.md) | Thiên nhiên | 870 | — |
| [015 · Vách Sóng](v6_015.md) | Nước | 880 | — |
| [016 · Vành Rạn Giữ Chân](v6_016.md) | Đất | 1040 | — |
| [017 · Miệng Lò Tí Hon](v6_017.md) | Lửa | 920 | — |
| [018 · Vỗ Sóng Đôi](v6_018.md) | Nước | 880 / 1100 | — |
| [019 · Nhặt Gai Độc](v6_019.md) | Thiên nhiên | 1030 | — |
| [020 · Vòm Đá Xếp Bậc](v6_020.md) | Đất | 1050 | — |
| [021 · Chuyền Chớp](v6_021.md) | Sấm | 870 | — |
| [022 · Khóa Neo](v6_022.md) | Kim | 1020 | — |
| [023 · Bản In Mực](v6_023.md) | Bóng tối | 980 | — |
| [024 · Chuông Báo Bình Minh](v6_024.md) | Ánh sáng | 970 | — |
| [025 · Đế Khiên Tích Nộ](v6_025.md) | Hỗ trợ | 900 | — |
| [026 · Lời Hẹn Phản Đòn](v6_026.md) | Hệ người dùng | 870 | — |
| [027 · Phá Vòng Vây](v6_027.md) | Hệ người dùng | 1060 | — |
| [028 · Điểm Hẹn](v6_028.md) | Hệ người dùng | 870 | — |
| [029 · Đổi Đà](v6_029.md) | Hệ người dùng | 870 | — |
| [030 · Lách Qua Kẽ Hở](v6_030.md) | Hệ người dùng | 870 | — |
| [031 · Hạt Phép Hẹn Giờ](v6_031.md) | Hệ người dùng | 970 | — |
| [032 · Gương Đổi Sắc](v6_032.md) | Hệ đồng đội | 940 | — |
| [033 · Rút Chỉ Phép](v6_033.md) | Hệ người dùng | 880 | — |
| [034 · Gọi Bạn Trở Về](v6_034.md) | Hỗ trợ | 1380 | — |
| [035 · Chia Bữa](v6_035.md) | Hỗ trợ | 1060 | — |
| [036 · Đèn Trông Đêm](v6_036.md) | Hỗ trợ | 1090 | — |
| [037 · Đảo Đón Bình Minh](v6_037.md) | Đất | 1750 | — |
| [038 · Chòm Sao Lạc Nhịp](v6_038.md) | Hư Không | 1720 | — |
| [039 · Cầu Vồng Qua Mưa](v6_039.md) | Ánh sáng | 1680 | — |
| [040 · Ấn Mực Đêm](v6_040.md) | Bóng tối | 1660 / 1870 / 2080 / 2290 | — |
| [041 · Lụa Lửa Khai Hoa](v6_041.md) | Lửa | 1740 | — |
| [042 · Rạp Xiếc Thủy Triều](v6_042.md) | Nước | 1740 | — |
| [043 · Bão Điện Đại Dương](v6_043.md) | Nước + Sấm | 1810 | — |
| [044 · Rừng Hoa Rực Cháy](v6_044.md) | Lửa + Thiên nhiên | 1640 | — |
| [045 · Thành Đồng Bất Diệt](v6_045.md) | Đất + Kim | 1640 | — |
| [046 · Nhật Nguyệt Giao Hòa](v6_046.md) | Ánh sáng + Bóng tối | 1650 | — |
| [047 · Suối Nguồn Sự Sống](v6_047.md) | Nước + Thiên nhiên | 1640 | — |
| [048 · Thiên Lôi Hỏa Vũ](v6_048.md) | Lửa + Sấm | 1640 / 1850 / 2060 | — |
| [049 · Đại Thụ Hộ Mệnh](v6_049.md) | Đất + Thiên nhiên | 1640 | — |
| [050 · Ngân Hà Thức Giấc](v6_050.md) | Ánh sáng + Hư Không | 1650 | — |
| [051 · Sóng Hồi Âm](v6_051.md) | Nước | 870 / 1080 | — |
| [052 · Tàn Tro Mở Lối](v6_052.md) | Lửa | 870 | — |
| [053 · Hạt Dẻ Chia Đôi](v6_053.md) | Thiên nhiên | 910 | — |
| [054 · Dây Sấm Chùng](v6_054.md) | Sấm | 870 | — |
| [055 · Đá Lót Đường](v6_055.md) | Đất | 940 | — |
| [056 · Kẹp Đồng Lệch Nhịp](v6_056.md) | Kim | 870 | — |
| [057 · Đèn Soi Khe Hở](v6_057.md) | Ánh sáng | 880 | — |
| [058 · Mực Che Tàn Lửa](v6_058.md) | Bóng tối | 930 | — |
| [059 · Khoảng Trống Nhỏ](v6_059.md) | Hư Không | 930 | — |
| [060 · Bong Bóng Giữ Mưa](v6_060.md) | Nước | 970 | — |
| [061 · Bấc Lửa Hai Đầu](v6_061.md) | Lửa | 970 | — |
| [062 · Rễ Chia Ngọt](v6_062.md) | Thiên nhiên | 1060 | — |
| [063 · Cột Thu Lôi](v6_063.md) | Sấm | 910 | — |
| [064 · Địa Tầng Mỏng](v6_064.md) | Đất | 990 | — |
| [065 · Chuông Đồng Rỗng](v6_065.md) | Kim | 920 | — |
| [066 · Kính Hứng Ban Mai](v6_066.md) | Ánh sáng | 870 | — |
| [067 · Đèn Mực Tắt Dần](v6_067.md) | Bóng tối | 990 | — |
| [068 · Vòng Khuyết Năng Lượng](v6_068.md) | Hư Không | 940 | — |
| [069 · Đập Nước Ba Cửa](v6_069.md) | Nước | 1260 | — |
| [070 · Lò Sao Rạn Vỏ](v6_070.md) | Lửa | 1340 | — |
| [071 · Vườn Chuông Trái Mùa](v6_071.md) | Thiên nhiên | 1110 | — |
| [072 · Bàn Cân Sét](v6_072.md) | Sấm | 970 / 1180 | — |
| [073 · Nhật Thực Lệch Pha](v6_073.md) | Bóng tối | 1440 | — |
| [074 · Khe Nứt Ghép Đôi](v6_074.md) | Hư Không | 1180 | — |
| [075 · Mưa Ngược Đáy Giếng](v6_075.md) | Nước | 1050 | — |
| [076 · Muối Trong Vết Nứt](v6_076.md) | Nước | 870 | — |
| [077 · Vũng Nước Mượn Mặt](v6_077.md) | Nước | 1070 | — |
| [078 · Triều Chôn Tiếng](v6_078.md) | Nước | 1110 | — |
| [079 · Than Đói](v6_079.md) | Lửa | 880 | — |
| [080 · Tro Bít Lò](v6_080.md) | Lửa | 1060 | — |
| [081 · Nợ Lửa](v6_081.md) | Lửa | 920 | — |
| [082 · Lồng Đèn Tàn Bấc](v6_082.md) | Lửa | 910 | — |
| [083 · Hoa Nở Dưới Đất](v6_083.md) | Thiên nhiên | 870 | — |
| [084 · Gai Mọc Trong Khiên](v6_084.md) | Thiên nhiên | 900 | — |
| [085 · Rừng Nấm Tắt Màu](v6_085.md) | Thiên nhiên | 1080 | — |
| [086 · Kén Rỗng](v6_086.md) | Thiên nhiên | 1120 | — |
| [087 · Sấm Mất Tiếng](v6_087.md) | Sấm | 950 / 1160 | — |
| [088 · Kim Chỉ Bão](v6_088.md) | Sấm | 900 | — |
| [089 · Lưới Điện Rò](v6_089.md) | Sấm | 930 | — |
| [090 · Đánh Cắp Tiếng Sấm](v6_090.md) | Sấm | 950 | — |
| [091 · Hố Sụt Không Đáy](v6_091.md) | Đất | 990 | — |
| [092 · Bụi Hóa Thạch](v6_092.md) | Đất | 1050 | — |
| [093 · Nấm Mồ Của Đá](v6_093.md) | Đất | 1060 | — |
| [094 · Bậc Đá Lùi](v6_094.md) | Đất | 1050 | — |
| [095 · Đinh Rỉ Nở Hoa](v6_095.md) | Kim | 870 | — |
| [096 · Lưỡi Cưa Mất Răng](v6_096.md) | Kim | 920 / 1130 | — |
| [097 · Giáp Khâu Chỉ Gỉ](v6_097.md) | Kim | 1020 | — |
| [098 · Xích Giữ Lời Thề](v6_098.md) | Kim | 1040 | — |
| [099 · Tia Nắng Rỗng Lõi](v6_099.md) | Ánh sáng | 870 | — |
| [100 · Bình Minh Sai Hẹn](v6_100.md) | Ánh sáng | 1030 | — |
| [101 · Hào Quang Sứt Mép](v6_101.md) | Ánh sáng | 900 | — |
| [102 · Thánh Đường Không Bóng](v6_102.md) | Ánh sáng | 1140 | — |
| [103 · Bóng Đổ Muộn](v6_103.md) | Bóng tối | 870 | — |
| [104 · Mộng Đen Mượn Chỗ](v6_104.md) | Bóng tối | 980 | — |
| [105 · Màn Đêm Ăn Đèn](v6_105.md) | Bóng tối | 1110 | — |
| [106 · Tấm Màn Không Chủ](v6_106.md) | Bóng tối | 960 | — |
| [107 · Nút Thắt Không Gian](v6_107.md) | Hư Không | 950 | — |
| [108 · Tiếng Vọng Bỏ Quên](v6_108.md) | Hư Không | 880 | — |
| [109 · Chỗ Trống Giữa Hai Nhịp](v6_109.md) | Hư Không | 930 | — |
| [110 · Đáy Bình Không Đầy](v6_110.md) | Hư Không | 910 | — |
| [111 · Rạn Muối Trổ Gai](v6_111.md) | Nước + Thiên nhiên | 1110 | — |
| [112 · Mưa Sắt Hóa Than](v6_112.md) | Kim + Lửa | 1080 | — |
| [113 · Đèn Sét Trong Sương](v6_113.md) | Sấm + Bóng tối | 970 / 1190 | — |
| [114 · Bùn Nuốt Ánh Ngọc](v6_114.md) | Đất + Ánh sáng | 1000 | — |
| [115 · Dây Leo Cắm Vào Hư Vô](v6_115.md) | Thiên nhiên + Hư Không | 970 | — |
| [116 · Gương Sắt Mặt Trăng](v6_116.md) | Kim + Bóng tối | 980 | — |
| [117 · Biển Treo Ngược](v6_117.md) | Nước | 1380 | — |
| [118 · Đêm Cháy Lạnh](v6_118.md) | Lửa + Bóng tối | 1470 | — |
| [119 · Rừng Rễ Ngược](v6_119.md) | Thiên nhiên | 1400 | — |
| [120 · Đại Hồng Chung Rạn Vỡ](v6_120.md) | Kim + Sấm | 1320 | — |
| [121 · Nhà Nguyện Của Bóng Rỗng](v6_121.md) | Ánh sáng + Bóng tối | 1230 | — |
| [122 · Khe Trời Nuốt Tên](v6_122.md) | Hư Không | 1310 | — |
| [123 · Nện Vỡ Giáp](v6_123.md) | Hệ linh hoạt | 910 | `skill_cl_armor_crush` |
| [124 · Màn Dung Nham](v6_124.md) | Lửa | 1180 | `skill_hg_lava` |
| [125 · Gọi Sấm](v6_125.md) | Sấm | 1230 | `skill_ld_call_thunder` |
| [126 · Chém Thép](v6_126.md) | Kim | 870 | `skill_tg_steel_slash` |
| [127 · Húc Khiên](v6_127.md) | Kim | 890 | `skill_e_shield_bash` |
| [128 · Mưa Chông Thép](v6_128.md) | Kim | 1060 / 1270 / 1480 / 1690 | `skill_tg_spike_barrage` |
| [129 · Sóng Vỗ Về](v6_129.md) | Không hệ | 920 | `skill_nh_soothe` |
| [130 · Mây Bụi](v6_130.md) | Đất | 1050 | `skill_qs_dust_cloud` |
| [131 · Lửa Tượng Thần](v6_131.md) | Lửa | 1040 | `skill_e_idol_flame` |
| [132 · Xung Khe Nứt](v6_132.md) | Hư Không | 1050 | `skill_e_rift_pulse` |
| [133 · Lăn Tảng](v6_133.md) | Đất | 1030 / 1250 | `skill_qs_boulder_roll` |
