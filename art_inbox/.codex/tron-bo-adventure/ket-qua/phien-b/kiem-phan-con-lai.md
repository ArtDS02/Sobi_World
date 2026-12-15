# Kiểm phần còn lại của Adventure · phiên B · 16/12/2026

Đối chiếu PROMPT.md, DANH-SACH.md, C-quai/quai.csv, QUAI.md, CHUAN-CHUYEN-DONG.md, D-khu-moi/KHU-MOI.md, từng gói quái, nhật ký và file thực tế. Số liệu bộ trận chốt tại thời điểm nhập Thầy Tế Bóng Tối, trước khi nhập Hộ Pháp Cổ Đại.

## Bộ trận giai đoạn 4–7

Có 72/81 hồ sơ, 66 bộ đủ động tác, 3.192 khung đánh số và 141 dáng ngoài trận. Chỉ tính bốn ô trong từng hành động đạt vì có hồ sơ cũ ghi thêm prowl và sleep. Kiểm thực tế có đủ file PNG ở cat/ cho các ô báo đạt. Tám loài thiếu nguồn, một loài đang xử lý, sáu loài còn thiếu bảy động tác đã hết lượt.

| Gói | Hồ sơ | Đủ bộ | Khung đánh số | Ngoài trận |
|---|---:|---:|---:|---:|
| 00 | 2 | 2 | 124 | 3 |
| 01 | 8 | 8 | 352 | 16 |
| 02 | 8 | 8 | 388 | 15 |
| 03 | 8 | 7 | 384 | 15 |
| 04 | 6 | 5 | 260 | 12 |
| 05 | 6 | 5 | 260 | 12 |
| 06 | 6 | 6 | 264 | 12 |
| 07 | 6 | 5 | 256 | 12 |
| 08 | 6 | 6 | 264 | 12 |
| 09 | 10 | 8 | 392 | 20 |
| 10 | 2 | 2 | 88 | 4 |
| 11 | 4 | 4 | 160 | 8 |

- Phiên A xử lý Hộ Pháp Cổ Đại. Nếu nhập đủ cả hai pha, số liệu dự kiến thành 73 hồ sơ, 67 bộ đủ động tác, 3.272 khung và 142 dáng ngoài trận.
- Đã dùng đủ ba lượt cho từng động tác thiếu ở Sứa Trôi (cast), Hồn Ma Thủy Triều (attack), Hồn Đá Chồng (attack), Nhện Dệt Mộng (guard và ultimate), Hàm Tàu Đắm (ko), Quái Thú Giông (ultimate). Không tạo thêm 28 ô còn thiếu.
- Bốn trùm gói 05–08 thiếu ảnh nhận diện D03_cu_thach_moc_re.png, D04_chim_bao_mu.png, D05_buom_mat_ngu.png, D06_ke_nuot_den.png. Gói 10 thiếu D07_can_ve_giap_rong.png, D08_can_ve_dan_mot_giong.png, D09_can_ve_guong_meo.png, D02_vo_chua.png. Không thấy các ảnh này trong art_inbox/.codex/story/sobi_world_story/00_thiet_ke/ hoặc ở vị trí khác trong dự án. Có ảnh nhận diện mới bắt đầu được từng bộ tương ứng.
- Cả tám nền trận gói E và hai nền gói F cần ảnh bố cục art_inbox/.codex/monsters/trial/anh/co-thu-pha1-tran.png theo PROMPT-NEN-TRAN §2. Ảnh chưa có trong dự án. Hai MASTER mẫu cùng tên ở sobi-monsters/chuan/. Ba khu chưa có tranh khóa đạt còn phải khớp tông theo trình tự KHU-MOI §4.

## Tranh khóa, nền và cảnh quan

- Sáu khóa 1920 × 1104 hiện có cho Thành Chìm, Hang Xoáy Nước, Xưởng Tượng, Thành Đèn Tắt, Khoảng Lặng, The Hollow. Ba khóa Đảo Mai Rùa, Đỉnh Giông Trôi và Thung Lũng Không Ngủ đều hết ba lượt. Mỗi khóa chưa đạt giữ lại năm map, một bộ cảnh quan và tám dáng map tương ứng.
- Trong 23 map nháp, Tháp Hải Đăng đạt lượt 2. Thành Chìm, Hang Xoáy Nước, Xưởng Tượng, Phố Đồng Hồ Tắt, Quảng Trường Đài Cạn, Cổng Thành Lớn và Thư Viện Chìm hết ba lượt. 15 map còn lại chờ ba khóa. Trong 18 map cũ chỉ dùng Rừng Sâu làm chuẩn. Bìa Rừng, Đầm Sương và Cổng Tàn Tích có chon/ cũ nhưng bị hạ sau kiểm N3 và hết lượt U7.
- Đếm tệp có dấu phân cách __ để bỏ ảnh kiểm. Thành Đèn Tắt có 53, Thành Chìm 20, Xưởng Tượng 21, Hang Xoáy Nước 16. Vòm đổ B, giàn giáo A, nhũ rủ A/B, bia Hang Xoáy Nước, đá ướt A và gờ đá B đều đã thử ba lần. Rương dùng chung theo lựa chọn cho phép trong KHU-MOI §2. Không tạo dáng C để lách giới hạn ba lượt.

## Dáng map

Có chín ảnh mẫu và 15 ảnh khớp đủ hồ sơ quai/ho-so-quai.json. Trong 57 dáng còn thiếu, đếm mỗi loài một lần theo điều kiện đầu tiên cản trở.

| Điều kiện còn thiếu | Dáng |
|---|---:|
| Nền đúng map cũ ở Rừng, Núi, Biển, Tàn Tích theo C-quai/quai.csv | 27 |
| Khóa đạt của ba khu trên, bao gồm ba trùm cũng thiếu D03–D05 | 24 |
| MASTER Kẻ Nuốt Đèn, ba cận vệ, trùm cuối do thiếu D06–D09 và D02 | 5 |
| Bầy Hợp Thể hết ba lượt do tông và lề | 1 |

Không phát hiện hạng mục tạo ảnh độc lập khác còn đủ điều kiện. Giữ nguyên ảnh đạt và mọi lượt đã dùng.

## Dải kiểm và điểm phát bổ sung

Dùng lại nguyên ảnh cắt của sáu loài ngoài 01–02, dựng 12 dải kiểm từ 292 khung riêng biệt. Đối chiếu byte RGBA không trùng hình trong từng bộ. Hai cỡ cùng thứ tự idle, attack, guard, cast, hurt, stun, dodge, ultimate, ko, sacrifice, victory, bỏ động tác không thuộc hạng. Cổ Thụ có intro trước pha 1, transform trước pha 2. Ảnh mốc lần lượt là attack, cast, ultimate, sacrifice nếu có, mỗi hàng bốn ô.

CHUAN-CHUYEN-DONG §1 và §4 ghi điểm phát cho khung phát chiêu. Cả sáu loài có sẵn mốc bung ở ô 3 của cast và ultimate mỗi pha. Đã đồng bộ thêm cả bốn ô của các hành động phát chiêu như các bộ mới. Thêm 72 mốc và điều chỉnh bốn mốc, giữ 20 mốc cũ. Tổng 96 mốc, alpha thấp nhất 237. Các tọa độ đều chọn thủ công trên từng ảnh. Kiểm bản sao JSON giữ nguyên thứ tự và mọi trường ngoài diem_phat. Không thay đổi ảnh cắt, hồ sơ chung hoặc game.

| Loài | Khung | Dải | Thêm | Chỉnh | Alpha thấp nhất | Lề nhỏ nhất | Vị trí mốc |
|---|---:|---|---:|---:|---:|---:|---|
| [Sói Đêm](kiem-bo-cu/00/forest_wolf/ho-so-khung.json) | 44 | [512](kiem-bo-cu/00/forest_wolf/kiem/forest_wolf_day-khung.png) · [245](kiem-bo-cu/00/forest_wolf/kiem/forest_wolf_day-khung-245.png) · [mốc](kiem-bo-cu/00/forest_wolf/kiem/moc-phat.png) | 14 | 1 | 237 | 19 px | Chân trước xa khi vồ, mõm khi dùng phép, vầng trán khi trao lực |
| [Cổ Thụ Giận Dữ](kiem-bo-cu/00/old_treant/ho-so-khung.json) | 80 | [1024](kiem-bo-cu/00/old_treant/kiem/old_treant_day-khung.png) · [245](kiem-bo-cu/00/old_treant/kiem/old_treant_day-khung-245.png) · [mốc](kiem-bo-cu/00/old_treant/kiem/moc-phat.png) | 20 | 0 | 248 | 33 px | Vuốt lớn bên phải, riêng cast pha 2 theo vuốt dưới |
| [Cá Chuông Chìm](kiem-bo-cu/03/bell_angler/ho-so-khung.json) | 44 | [512](kiem-bo-cu/03/bell_angler/kiem/bell_angler_day-khung.png) · [245](kiem-bo-cu/03/bell_angler/kiem/bell_angler_day-khung-245.png) · [mốc](kiem-bo-cu/03/bell_angler/kiem/moc-phat.png) | 14 | 2 | 249 | 20 px | Hàm khi cắn và dùng phép, chuông khi trao lực |
| [Lư Xích](kiem-bo-cu/04/chain_censer/ho-so-khung.json) | 44 | [512](kiem-bo-cu/04/chain_censer/kiem/chain_censer_day-khung.png) · [245](kiem-bo-cu/04/chain_censer/kiem/chain_censer_day-khung-245.png) · [mốc](kiem-bo-cu/04/chain_censer/kiem/moc-phat.png) | 14 | 1 | 255 | 13 px | Quả lư phía trước và lõi ngực khi trao lực |
| [Nanh Gai](kiem-bo-cu/09/chimera_thornfang/ho-so-khung.json) | 40 | [1024](kiem-bo-cu/09/chimera_thornfang/kiem/chimera_thornfang_day-khung.png) · [245](kiem-bo-cu/09/chimera_thornfang/kiem/chimera_thornfang_day-khung-245.png) · [mốc](kiem-bo-cu/09/chimera_thornfang/kiem/moc-phat.png) | 0 | 0 | 255 | 19 px | Giữ nguyên 12 mốc trên cánh tay gỗ |
| [Rương Giả Rừng](kiem-bo-cu/11/mimic_forest/ho-so-khung.json) | 40 | [512](kiem-bo-cu/11/mimic_forest/kiem/mimic_forest_day-khung.png) · [245](kiem-bo-cu/11/mimic_forest/kiem/mimic_forest_day-khung-245.png) · [mốc](kiem-bo-cu/11/mimic_forest/kiem/moc-phat.png) | 10 | 0 | 255 | 8 px | Đầu lưỡi |

| Khung | Điểm cũ | Alpha cũ | Điểm mới | Alpha mới | Lý do |
|---|---|---:|---|---:|---|
| bell_angler cast 3 | [488, 305] | 0 | [404, 300] | 255 | Trước mõm, chuyển vào hàm đang mở |
| bell_angler ultimate 3 | [481, 302] | 0 | [403, 295] | 255 | Trước mõm, chuyển vào hàm đang mở |
| chain_censer cast 3 | [477, 393] | 0 | [468, 321] | 255 | Thấp hơn quả lư trước, chuyển lên mặt đồng |
| forest_wolf ultimate 3 | [411, 273] | 59 | [399, 280] | 255 | Ở viền bán trong suốt sát mép miệng, chuyển vào trong hàm |

Nanh Gai đã có ảnh moc-phat.png cũ trong bộ chung. Dùng bản kiểm ở đây độc lập, giữ nguyên file cũ.
