# U7 v1 review (độc lập; bằng mắt + log; không numpy)
Điểm: 1 Hợp đồng 2,0 | 2 Lối đi 1,5 | 3 Sống 1,5 (cap: ảnh tĩnh + strip) | 4 Chất liệu 2,0 | 5 Hiệu năng 1,5 => 8,5 / 10 => ĐẠT (> 7,5; không TC < 1; TC2 = 1,5).
Nếu chấm TC5 khắt khe nhất (1,0) tổng vẫn 8,0 => vẫn ĐẠT.
TC1 2,0: top_before_after: trái (U6 v3) tóc cắt, phải (U7) tóc nguyên, đội trưởng đứng ngay dưới mép; full_run.log U6a_top_most PASS (leaderTop 0, 0 px ra ngoài cho cả 4 thân). Mọi mục U6a/U6b khác giữ như v3 (thác chảy, thùy tây, ngoài mặt nạ).
TC2 1,5: p3_front, p4_in_cover, edge_top_left: đội và quái nổi khỏi nền. Trừ: edge_top_left, đội trưởng bị 3 heo che gần hết thân (heo đi trước khi tới sát mép trên), chỉ thấy đầu và lưng; nhãn cổng đè heo (như v3) chưa xem lại. Dense_1..8 chỉ xem p3/p4, không xem hết (xem mục không kiểm được).
TC4 2,0: p3_front, p4_in_cover màu, ánh sáng đồng nhất; sprite hợp cảnh.
HUD (m2d_p1_with_hud): đủ thẻ vàng, 3 thẻ heo, Ra Sảnh/Vật phẩm/Menu, khung Rừng Thì Thầm, hàng nút, gợi ý phím; không thiếu mảnh, không vỡ (chưa đặt cạnh ảnh v3 để so điểm ảnh).
TC5 1,5: §7 yêu cầu khung chậm nhất <= 25 ms ở mọi điểm, RTX 2060 Đẹp, và §8: 2 điểm khi đạt §7 cả hai máy; 1 khi thiếu <= 10 % ở 1 điểm; 0 khi dưới ngân sách rõ.
- C7 riêng lẻ, bản sửa HUD bật: plain_1..7 = 7/7 PASS, khung chậm nhất P1_to_P3_walk 13,6 / 13,9 / 20,8 / 20,7 / 20,9 / 20,5 / 20,9 ms (<= 25).
- Tắt sửa HUD: hudfix_off_1..3 = 3/3 FAIL 27,3 / 34,8 / 27,8 ms => sửa HUD là nguyên nhân khung chậm đầu tiên của v3, đã khử.
- Lượt đủ bộ full_run.log: C7 FAIL, một khung 48,5 ms ở P10 (+94 %), 12/13 điểm còn lại <= 7,9 ms; không trace, kiểu GC giữa phiên dài đã gặp từ U5i. Không bỏ qua: đây là một điểm vượt rõ ở lượt dài, nên không cho 2,0.
- C8 Electron (run.log 22:42): PASS, 13 điểm, khung chậm nhất 13,8 ms (P13), thấp nhất 143,4 fps, không điểm nào > 25 ms.
- Chưa đo máy GPU tích hợp (Nhẹ) nên không thể 2,0 theo chữ "cả hai máy". Không chớp, không che đội.
Lỗi còn lại, nặng -> nhẹ:
1. C7 lượt đủ bộ vẫn FAIL: khung 48,5 ms ở P10 (GC giữa phiên dài). Cấp phát mỗi khung của Phaser (batchSprite) hoặc ép dọn bộ nhớ khi vào P10; chưa có trace.
2. edge_top_left: đội trưởng gần như bị 3 heo che (khi đi lên mép trên heo ở phía trước người). Vẽ đội trưởng trên heo khi sát mép trên, hoặc xếp heo sau.
3. Nhãn cổng đè đầu heo ở edge_right / edge_wide_right (từ v3, chưa xem lại ở U7).
Không kiểm được: ảnh động thật (TC3), dense_1..8, edge_under_crowns và 6 trong 8 ảnh edge, so điểm ảnh HUD với v3, máy GPU tích hợp, trace của khung 48,5 ms.
