# Adventure · Điều chỉnh cân bằng sau cờ dev

So với [c9e47269](../dot-codex-20261220-15/CAN-BANG.md). Tất cả tỷ lệ trong báo cáo dùng AI chiến đấu, không đại diện cho tỷ lệ thắng của người chơi. Mỗi trường hợp dùng cùng 80 hạt giống ở hai phiên bản. Mũi tên chỉ thay đổi từ mốc cũ sang mốc mới.

## Kết luận

- Tàn Tích Cổ từ 4 lên 35 chuyến thắng ở cấp 17 với đồ rare. Cấp 22 từ 16 lên 53. Đội mặc định Chơi thử ở cấp 17 vẫn khó hạ trùm, 2/80 trận riêng. Đội có kỹ năng và đồ rare trong phép đo chính thắng 58/80 trận riêng.
- Thành Đèn Tắt từ 0 lên 47 chuyến thắng ở cấp 29. Gặp riêng Kẻ Nuốt Đèn, số trận hết 40 vòng với đồng đội còn sống giảm từ 80 xuống 2. Tỷ lệ đi cả tuyến ở cấp 28 cao hơn 29 và 30 với đội chuẩn. Quyết định tự động chọn chiêu, đội hình và thứ tự hành động có thể làm đường cong không đơn điệu. Chưa xác định nguyên nhân riêng cho chênh lệch này.
- Giảm từ 14 xuống 0 phương án gặp quái có tỷ lệ thắng dưới 50% khi đánh riêng ở cấp giữa. 50% là mốc sàng lọc của đợt trước. Một số trận riêng lên 80/80, cần thử tay để xem độ thử thách khi còn đủ tài nguyên. Các đội thiếu hồi phục vẫn rất khó quét sạch ba map liên tục.
- Chưa đề xuất mở cho người chơi. Cần thử tay Điện Phong Ấn bằng đội thật và so lại độ khó hai khu cuối. Giữ Khe Nứt là thử thách cuối game theo [quyết định 039](../../../../../docs/decisions/039-adventure-engagement.md). Tầng 30 vốn hướng tới chơi tay, chuẩn bị vật phẩm và cộng hưởng.

## Điều chỉnh

1. Giới hạn dải cấp Thành Đèn Tắt và Thung Lũng Không Ngủ ở 28–30 trong thế giới thử. Khu có cấp cuối bằng trần cho phép kiểm tra thắng nhanh ngay ở cấp trần. Vẫn bắt buộc đủ chênh lệch sức mạnh, nhóm thường, không biến thể, không áp dụng cho trùm. Giới hạn chiến binh vẫn là 30.
2. Tàn Tích giảm máu và sức tấn công của bốn loại địch, nhóm thường tối đa hai thành viên, bỏ cặp hồi máu trùng loài và giảm địch trùng trước trùm. Đổi hộ tống của Hộ Pháp sang tượng lửa. Giữ nguyên vị trí, số nhóm, con đầu đàn và trọng số bốc thăm. Cái giá của việc giảm số địch là giảm thưởng Đi nhanh ở Tàn Tích, đã đo trong bảng kinh tế.
3. Kẻ Nuốt Đèn, hiệp sĩ và Chimera vùng đèn dùng Vỏ Sắt thay cho chiêu hồi 30% máu kèm giải hiệu ứng. Bướm hộ tống vẫn có thể hồi máu. Thay thành viên thứ hai ở các cặp trùng gây khó bằng quái địa phương. Năm trùm phụ dùng mức tha hóa 3 thay cho 4. Cơ chế chuyển pha của trùm vẫn giữ nguyên.
4. [Cấu hình bản thử](../../../../../src/areas/adventure/logic/config/reviewBalance.ts) chỉ chạy khi đã chọn thế giới thử. Không đổi tệp quái và bản đồ đóng gói, phiên bản save, chỉ số người chơi hay hệ số thưởng. Màn chơi thường vẫn có 18 map, 4 khu và 33 loài.

## Đường chính

Đội chuẩn là Thiết Giáp đỡ đòn, Hỏa Giải tấn công, Nam Hải hỗ trợ, COMMON, 0 tim. Cây kỹ năng tự phân điểm theo cấp và số trùm tiên quyết. Cột đầu, giữa và cuối đo đánh hết nhóm chính trên ba map, mang theo máu, MP và nộ, dùng tối đa một suối mỗi map. Hai cột sau là số lần đến trùm trên 80 chuyến và số vòng trung bình mỗi trận ở cấp giữa sau chỉnh.

| Khu | Đồ | Ba cấp | Đầu | Giữa | Cuối | Tới trùm | Vòng |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| Rừng Thì Thầm | common | 1 / 6 / 10 | 0% → 0% | 82,5% → 82,5% | 100% → 100% | 67 | 4.2 |
| Núi Đá Vọng | uncommon | 7 / 12 / 16 | 0% → 0% | 28,8% → 28,8% | 83,8% → 83,8% | 27 | 5.8 |
| Tàn Tích Cổ | rare | 12 / 17 / 22 | 0% → 3,8% | 5% → 43,8% | 20% → 66,3% | 64 | 7.2 |
| Bờ Biển Muối | rare | 14 / 19 / 24 | 7,5% → 7,5% | 72,5% → 72,5% | 93,8% → 93,8% | 61 | 7 |
| Thành Đèn Tắt | epic | 28 / 29 / 30 | 0% → 72,5% | 0% → 58,8% | 0% → 62,5% | 48 | 7.9 |
| Thung Lũng Không Ngủ | epic | 28 / 29 / 30 | 85% → 85% | 87,5% → 87,5% | 85% → 85% | 80 | 7.2 |
| Đỉnh Giông Trôi | epic | 20 / 25 / 30 | 3,8% → 3,8% | 46,3% → 46,3% | 98,8% → 98,8% | 58 | 7.3 |
| Đảo Mai Rùa | epic | 20 / 25 / 30 | 8,8% → 8,8% | 57,5% → 57,5% | 68,8% → 68,8% | 64 | 6.8 |

## Đội hình ở cấp giữa sau chỉnh

A là đội chuẩn, B là đội khởi đầu của công cụ, C ba pháp sư, D nước và sấm, E ba hư không, F tối và sáng, G ba tấn công, H độc thiên nhiên. Hai cột cuối thay trang bị của A. Không dùng thuốc, phước lành hay khẩu phần. Chưa mô phỏng mua bán, lách quái, mở cổng giữa chuyến và lựa chọn chiêu thủ công.

| Khu | A | B | C | D | E | F | G | H | Không đồ | Đồ khác |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Rừng Thì Thầm | 82,5% | 98,8% | 0% | 0% | 20% | 83,8% | 0% | 98,8% | 60% | epic 100% |
| Núi Đá Vọng | 28,8% | 58,8% | 0% | 0% | 2,5% | 3,8% | 0% | 63,8% | 0% | epic 93,8% |
| Tàn Tích Cổ | 43,8% | 81,3% | 0% | 0% | 0% | 37,5% | 0% | 50% | 0% | epic 47,5% |
| Bờ Biển Muối | 72,5% | 88,8% | 0% | 0% | 7,5% | 82,5% | 0% | 87,5% | 1,3% | epic 87,5% |
| Thành Đèn Tắt | 58,8% | 98,8% | 0% | 0% | 45% | 0% | 0% | 98,8% | 2,5% | rare 38,8% |
| Thung Lũng Không Ngủ | 87,5% | 57,5% | 0% | 0% | 17,5% | 2,5% | 0% | 96,3% | 13,8% | rare 80% |
| Đỉnh Giông Trôi | 46,3% | 91,3% | 0% | 0% | 12,5% | 75% | 0% | 100% | 0% | rare 30% |
| Đảo Mai Rùa | 57,5% | 100% | 0% | 0% | 5% | 43,8% | 0% | 100% | 0% | rare 58,8% |

## Đội mặc định của Chơi thử

Thử trùm riêng bằng đội lấy từ trialWorld trong trình duyệt. Giữ nguyên đội và đồ uncommon để so sánh công bằng. Trong [thử trang bị ở Tàn Tích](trialTiers.json), ngay cả với đồ epic và phân 38 điểm kỹ năng, đội này thắng 21/80. [Thử năm loại hộ tống](escorts.json) không cho thấy phương án khác cải thiện kết quả của đội này. Không tăng cấp hoặc cho sẵn trang bị tốt hơn để nâng điểm so sánh.

| Map | Cấp | Thắng /80 | Hết vòng /80 | Vòng sau |
| --- | ---: | ---: | ---: | ---: |
| Lõi Rừng | 6 | 80 → 80 | 0 → 0 | 6.5 |
| Đỉnh Dung Nham | 12 | 80 → 80 | 0 → 0 | 14.9 |
| Điện Phong Ấn | 17 | 0 → 2 | 0 → 0 | 15.3 |
| Vịnh Đắm Tàu | 19 | 79 → 79 | 0 → 0 | 10.7 |
| Cổng Thành Lớn | 29 | 9 → 67 | 54 → 1 | 24.1 |
| Đồi Đồng Hồ Cát | 29 | 53 → 53 | 1 → 1 | 25.9 |
| Đài Chim Gió | 25 | 54 → 54 | 1 → 1 | 21.9 |
| Ngọn Cây Mai | 25 | 71 → 71 | 0 → 0 | 21.3 |

## Đánh riêng trùm và 14 phương án khó

Mỗi lần bắt đầu đầy máu và MP. Hết vòng tính khi thua ở vòng 40 mà vẫn còn đồng đội sống.

| Map | Nhóm | Thắng /80 | Hết vòng /80 | Vòng trung bình |
| --- | --- | ---: | ---: | ---: |
| Lõi Rừng | g_f3_boss | 80 → 80 | 0 → 0 | 9.7 → 9.7 |
| Đầm Sương | g_n3_g | 22 → 80 | 0 → 0 | 17.8 → 12 |
| Đầm Sương | g_n3_m | 16 → 80 | 0 → 0 | 18.7 → 13.5 |
| Đầm Sương | g_n3_o | 23 → 80 | 1 → 0 | 20.2 → 11.5 |
| Đỉnh Dung Nham | g_m3_boss | 80 → 80 | 0 → 0 | 15.1 → 15.1 |
| Điện Phong Ấn | g_r3_boss | 26 → 58 | 0 → 0 | 17.5 → 17.1 |
| Vịnh Đắm Tàu | g_c3_boss | 80 → 80 | 0 → 0 | 19.7 → 19.7 |
| Hang Xoáy Nước | g_c5_boss | 38 → 77 | 30 → 3 | 35.1 → 26.7 |
| Cổng Thành Lớn | g_l3_boss | 0 → 78 | 80 → 2 | 40 → 29.2 |
| Thư Viện Chìm | g_l4_night | 0 → 80 | 80 → 0 | 40 → 25.9 |
| Tháp Hải Đăng | g_l5_boss | 0 → 80 | 80 → 0 | 40 → 32.3 |
| Tháp Hải Đăng | g_l5_night | 0 → 80 | 80 → 0 | 40 → 26.2 |
| Đồi Đồng Hồ Cát | g_v3_boss | 74 → 74 | 0 → 0 | 29.5 → 29.5 |
| Làng Mộng | g_v4_boss | 4 → 77 | 68 → 3 | 38.9 → 33.5 |
| Rừng Bóng | g_v5_boss | 3 → 80 | 66 → 0 | 38.8 → 32.8 |
| Đài Chim Gió | g_s3_boss | 74 → 74 | 0 → 0 | 23.6 → 23.6 |
| Tổ Mây | g_s4_boss | 1 → 44 | 0 → 0 | 14.6 → 27.1 |
| Ngọn Cây Mai | g_t3_boss | 64 → 64 | 16 → 16 | 28.4 → 28.4 |
| Hốc Hóa Thạch | g_t4_boss | 2 → 63 | 1 → 14 | 19.4 → 30.5 |
| Vực Sạt Lở | g_t5_boss | 2 → 59 | 1 → 17 | 19.4 → 31.9 |

### Điều chỉnh lần hai

Sau lần đầu, bốn nhóm phụ còn nhiều trận hết vòng. Bảng dưới so từ sau lần đầu tới sau lần hai. Thay đổi chỉ liên quan bốn nhóm tùy chọn, không tham gia đường chính, Đi nhanh hay Khe Nứt. Đã tính lại cả 80 hạt giống mỗi nhóm và toàn bộ ma trận đối chiếu.

| Map | Nhóm | Thắng /80 | Hết vòng /80 | Vòng trung bình |
| --- | --- | ---: | ---: | ---: |
| Tháp Hải Đăng | g_l5_boss | 51 → 80 | 29 → 0 | 37.6 → 32.3 |
| Hốc Hóa Thạch | g_t4_boss | 38 → 63 | 37 → 14 | 35.8 → 30.5 |
| Làng Mộng | g_v4_boss | 62 → 77 | 17 → 3 | 37 → 33.5 |
| Rừng Bóng | g_v5_boss | 57 → 80 | 23 → 0 | 37.6 → 32.8 |

## Kinh tế

XP tuyến là phần thưởng chiến đấu thô mỗi chuyến ở cấp giữa, kể cả đường đi dở dang. Bỏ qua quà lần đầu và rương. Đi nhanh sau khi đã qua khu trả 70% theo luật sẵn có, đồ là số đơn vị rơi kỳ vọng. Cột cuối thử thắng nhanh với nhóm thường đầu tiên, đội chuẩn cấp 30 đồ epic, không biến thể. Kết quả không bảo đảm cho mọi nhóm.

| Khu | XP tuyến | XP đi nhanh | Xu đi nhanh | Đồ đi nhanh | Thắng nhanh |
| --- | ---: | ---: | ---: | ---: | --- |
| Rừng Thì Thầm | 81.6 → 81.6 | 29.4 → 29.4 | 43.9 → 43.9 | 4.2 → 4.2 | Có |
| Núi Đá Vọng | 231.1 → 231.1 | 124 → 124 | 87.2 → 87.2 | 3.9 → 3.9 | Có |
| Tàn Tích Cổ | 443 → 572.6 | 260.4 → 231 | 157 → 138.4 | 0.3 → 0.3 | Có |
| Bờ Biển Muối | 488.2 → 488.2 | 213 → 213 | 132.9 → 132.9 | 2.8 → 2.8 | Có |
| Thành Đèn Tắt | 643.6 → 845 | 414.3 → 414.3 | 257.9 → 257.9 | 0.3 → 0.3 | Không |
| Thung Lũng Không Ngủ | 1078.6 → 1078.6 | 416.7 → 416.7 | 257 → 257 | 0.3 → 0.3 | Không |
| Đỉnh Giông Trôi | 682 → 682 | 328.8 → 328.8 | 194.9 → 194.9 | 4.9 → 4.9 | Có |
| Đảo Mai Rùa | 676.9 → 676.9 | 323.8 → 323.8 | 192.1 → 192.1 | 4.8 → 4.8 | Có |

## Khe Nứt

80 ngày với cùng luật theo ngày, cấp 20 đồ rare, cấp 25 và 30 đồ epic. Không sửa công thức tầng hay phần thưởng, các quái Tàn Tích dùng chỉ số mới trong thế giới thử. Tầng 30 chưa có lượt tự động thắng.

| Cấp | Tầng thắng trung bình | Cao nhất | Qua 10 | Qua 20 | Qua 30 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 20 | 8.7 → 8.8 | 13 → 16 | 22 → 21 | 0 → 0 | 0 → 0 |
| 25 | 13.2 → 13.3 | 21 → 21 | 71 → 66 | 2 → 1 | 0 → 0 |
| 30 | 16.6 → 16.4 | 24 → 26 | 74 → 75 | 16 → 12 | 0 → 0 |

## Phương án khó nhất ở từng map

| Map | Số phương án | Nhóm | Đối thủ | Thắng | Vòng |
| --- | ---: | --- | --- | ---: | ---: |
| Bìa Rừng | 23 | g_f1_g | Sói Đêm, Sói Đêm | 100% | 5.9 |
| Rừng Sâu | 24 | g_f2_h | Heo Rừng Gai, Heo Rừng Gai | 100% | 10.7 |
| Lõi Rừng | 20 | g_f3_g | Heo Rừng Gai, Heo Rừng Gai | 100% | 11.4 |
| Thung Nấm | 29 | g_n1_boss | Sói Đầu Đàn | 100% | 12.7 |
| Thác Rêu | 30 | g_n2_boss | Cổ Thụ Giận Dữ | 97,5% | 18.1 |
| Đầm Sương | 33 | g_n3_boss | Hồn Ma Thủy Triều | 56,3% | 26.9 |
| Chân Núi | 43 | g_m1_elite | Người Đá Quặng, Bọ Giáp Thép | 100% | 7.7 |
| Mỏ Quặng Bỏ Hoang | 24 | g_m2_k | Người Đá Quặng, Người Đá Quặng | 100% | 10.9 |
| Đỉnh Dung Nham | 16 | g_m3_e | Người Đá Quặng, Người Đá Quặng | 97,5% | 11.3 |
| Đèo Gió | 29 | g_n4_k | Người Đá Quặng, Người Đá Quặng | 98,8% | 11.6 |
| Đường Hầm Cổ | 27 | g_n5_special | Hồn Rune | 90% | 16 |
| Cổng Tàn Tích | 22 | g_r1_elite | Lính Gác Đá, Lính Gác Đá, Hồn Rune | 100% | 13.7 |
| Hành Lang Rune | 23 | g_r2_i | Thầy Tế Bóng Tối, Thầy Tế Bóng Tối | 80% | 10.7 |
| Điện Phong Ấn | 16 | g_r3_boss | Hộ Pháp Cổ Đại, Tượng Lửa | 72,5% | 17.1 |
| Hầm Mộ Rune | 31 | g_n6_l | Thầy Tế Bóng Tối, Thầy Tế Bóng Tối | 81,3% | 10.8 |
| Xưởng Tượng | 34 | g_r5_boss | Lính Gác Đá, Lính Gác Đá | 96,3% | 25.9 |
| Bãi Vỏ Sò | 23 | g_c1_f | Cua Rạn, Cua Rạn | 100% | 13.7 |
| Rạn San Hô | 27 | g_c2_boss | Cua Rạn | 100% | 19.1 |
| Vịnh Đắm Tàu | 19 | g_c3_boss | Bạch Tuộc Vực Thẳm | 100% | 19.7 |
| Thành Chìm | 34 | g_c4_boss | Hiệp Sĩ Vỏ Ốc, Hiệp Sĩ Vỏ Ốc | 61,3% | 33.2 |
| Hang Xoáy Nước | 38 | g_c5_boss | Hiệp Sĩ Vỏ Ốc, Sứa Trôi | 96,3% | 26.7 |
| Phố Đồng Hồ Tắt | 34 | g_l1_elite | Kỵ Sĩ Đèn Tắt, Mèo Muội | 100% | 12.2 |
| Quảng Trường Đài Cạn | 37 | g_l2_elite | Kỵ Sĩ Đèn Tắt, Ngài Kính | 100% | 13.6 |
| Cổng Thành Lớn | 22 | g_l3_boss | Kẻ Nuốt Đèn, Mèo Muội, Ngài Kính | 97,5% | 29.2 |
| Thư Viện Chìm | 36 | g_l4_boss | Rùa Chuông, Rùa Chuông | 100% | 31.5 |
| Tháp Hải Đăng | 36 | g_l5_boss | Kỵ Sĩ Đèn Tắt, Mèo Muội | 100% | 32.3 |
| Cửa Thung Mộng | 35 | g_v1_elite | Hươu Ác Mộng, Dơi Thức Đêm | 100% | 12.9 |
| Bãi Khung Dệt | 38 | g_v2_elite | Hươu Ác Mộng, Nhện Dệt Mộng | 100% | 12.8 |
| Đồi Đồng Hồ Cát | 22 | g_v3_boss | Bướm Đêm Mất Ngủ, Dơi Thức Đêm, Nhện Dệt Mộng | 92,5% | 29.5 |
| Làng Mộng | 35 | g_v4_boss | Hươu Ác Mộng, Nhện Dệt Mộng | 96,3% | 33.5 |
| Rừng Bóng | 34 | g_v5_boss | Hươu Ác Mộng, Nhện Dệt Mộng | 100% | 32.8 |
| Bến Gió Lên | 38 | g_s1_elite | Bò Rừng Giông, Sóc Tĩnh Điện | 100% | 10.1 |
| Quần Đảo Neo Xích | 35 | g_s2_d | Bọ Ngựa Đá Bay, Bọ Ngựa Đá Bay | 100% | 10.9 |
| Đài Chim Gió | 22 | g_s3_boss | Chim Bão Mù, Sóc Tĩnh Điện, Đuối Diều | 92,5% | 23.6 |
| Tổ Mây | 36 | g_s4_boss | Bò Rừng Giông, Sóc Tĩnh Điện | 55% | 27.1 |
| Cột Thu Lôi | 36 | g_s5_night | Quái Thú Giông | 91,3% | 26.1 |
| Bờ Mai Nứt | 37 | g_t1_elite | Tê Giác Vách Đá, Chuột Chũi Sỏi | 100% | 10.2 |
| Sống Lưng Rùa | 39 | g_t2_elite | Tê Giác Vách Đá, Ốc Hóa Thạch | 100% | 9.7 |
| Ngọn Cây Mai | 24 | g_t3_boss | Cự Thạch Mọc Rễ, Chuột Chũi Sỏi, Rễ Bò | 80% | 28.4 |
| Hốc Hóa Thạch | 38 | g_t4_boss | Tê Giác Vách Đá, Chuột Chũi Sỏi | 78,8% | 30.5 |
| Vực Sạt Lở | 38 | g_t5_boss | Tê Giác Vách Đá, Thằn Lằn Phiến | 73,8% | 31.9 |

## Kiểm tra lại

Tập kết quả cuối gồm 333.436 trận, gồm 323.196 trận trên đường đi, nhóm riêng và Khe Nứt, 9.600 trận đổi cấu hình và 640 trận từ đội thật của Chơi thử. Không cộng lần sàng lọc, số liệu bị thay thế hoặc các thử nghiệm trang bị riêng. [Lượt đi](balance-80.json), [đối chiếu](challenge.json), [đội Chơi thử](trialBoss.json). Dữ liệu trung gian [lần đầu](pass1-balance-80.json) và [đối chiếu đầu](pass1-challenge.json). Chạy lại toàn bộ trên bản cuối gồm các lệnh sau, ở gốc repo với $p trỏ tới thư mục đợt 16 và máy chủ QA 5193 đang chạy.

    node --import tsx "$p/tool/balance.mts" 80
    node --import tsx "$p/tool/challenge.mts" 80
    node "$p/tool/trialBoss.mjs"
    python -B "$p/tool/balanceReport.py"
