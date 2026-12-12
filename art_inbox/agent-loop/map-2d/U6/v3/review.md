# U6 v3 review (độc lập; bằng mắt + log; không numpy)
Điểm: 1 Hợp đồng 1,5 | 2 Lối đi 1,5 | 3 Sống 1,5 (cap, ảnh tĩnh + strip) | 4 Chất liệu 2,0 | 5 Hiệu năng 1,0 => 7,5 / 10 => CHƯA ĐẠT (cần > 7,5).
TC1 1,5: U6a #3 "đội luôn trong khung" thiếu ở một ca: m2d_edge_top_most, tóc đội trưởng cắt ở mép trên (hàng đi được cao nhất); coder tự báo FAIL 5 px. Thiếu 1 mục PHẢI THẤY => 1. Tôi cho 1,5 vì chỉ ở một hàng ô hẹp (136/100903 điểm), 8 ảnh edge và 2 ảnh wide còn lại đội nguyên trong khung. Thác, thùy tây, ngoài mặt nạ 0 px: đạt.
TC2 1,5: nhãn cổng nguyên chữ, không bị chuông che (edge_top_right, edge_wide_right, edge_right). Nhưng ở edge_right và edge_wide_right nhãn đè lên đầu heo (che mũ heo thứ nhất, đội vẫn đọc được). Chấp nhận được, không lên 2.
TC3 1,5 (cap).
TC4 2,0: thác trắng-xanh dọc, bọt chân thác, nối suối (u6_fall_on, edge_top_most); dense_3 đội nổi trên nền rừng; tán che đội mờ vừa phải. shore_off: bờ, đá, cỏ giữ nguyên qua 0/500/1000 ms, chỉ nước đổi. lobe_diff: chuyển động tập trung trong nước, nền bờ đen (không đổi).
TC5 1,0. Số dùng (§7: khung chậm nhất <= 25 ms ở mọi điểm, Đẹp, RTX; §8 dòng 5: 1 = thiếu <= 10 % ngân sách ở 1 điểm, 0 = dưới ngân sách rõ hoặc chớp/che đội):
- C7 trình duyệt: full_run.log báo PASS (lượt chụp ảnh), nhưng 5/5 lượt riêng trên mã cuối FAIL: khung chậm nhất 27,6-27,8 ms (4 lượt, +10..11 % trên 25 ms) và 34,8 ms (1 lượt, +39 %), chỉ ở MỘT điểm (P1_to_P3_walk), lần đi thứ hai 7,3-7,7 ms. Cùng số trên U5i và bản classic (27,8) => không do U6. Ở lượt đủ bộ có khung 34,6/48,6 ms ở P11 (GC), vượt rõ.
- C8 Electron (môi trường thật): run.log 21:32 PASS C8 + C3, vòng CPU 1,41 s, 144 fps, khung chậm nhất ~8 ms ở 13 điểm. (Tôi chỉ đọc đầu và cuối log, không đọc hết 13 điểm.)
Lý do 1,0 chứ không 1,5/2: vượt ngân sách ở 1 điểm và thường chỉ ~11 % (hơi quá ngưỡng 10 % của mức 1), có lượt +39 % và khung P11 +94 % nên không thể 1,5. Lý do không 0: không chớp, không che đội, không phải "dưới ngân sách rõ" ở toàn bộ điểm, một lần mỗi trình duyệt, Electron đạt. Đây là điểm sát nhất ngưỡng; nếu người chấm coi 34-48 ms là "rõ" thì 0,5 (tổng 7,0).
Lỗi còn lại, nặng -> nhẹ:
1. m2d_edge_top_most: tóc đội trưởng cắt ở hàng cao nhất (walker.ts hạ hình khi chạm mép, hoặc đổi địa hình hàng 2 trong maps.json; camera không sửa được). Đây là mục phải sửa để lên 8,0.
2. C7 trình duyệt FAIL 5/5 lượt riêng (27,6-34,8 ms ở P1_to_P3_walk, raster HUD DOM lúc bắt đầu đi): làm nóng/đổi cách dựng HUD adventureUi.ts:145 hoặc đo C7 sau khởi động; P11 GC 34-49 ms ở lượt đủ bộ.
3. Nhãn cổng đè lên đầu heo ở edge_right / edge_wide_right: kéo nhãn lên trên đầu đội hoặc vẽ dưới đội.
Không kiểm được: ảnh động thật (TC3), p3_front, p4_in_cover, dense_1,2,4..8 và under_crowns (chỉ xem dense_3), 5 trong 8 ảnh edge của v3 (chỉ xem right, top_right, top_most), lobe_frames4, số đo bằng máy, 13 điểm Electron chi tiết.
