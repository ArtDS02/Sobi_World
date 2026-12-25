# U6 review (độc lập, bằng mắt; numpy không có nên không đo số)
Tổng: 7,5 / 10 -> CHƯA ĐẠT (cần > 7,5). Tiêu chí 3 bị cap 1,5 (chỉ ảnh tĩnh + strip).
Điểm: 1 Hợp đồng 1,5 | 2 Lối đi 1,5 | 3 Sống 1,5 | 4 Chất liệu 1,5 | 5 Hiệu năng 1,5 (C7/C12/P4 vẫn FAIL ở lượt đầy đủ; chưa chạy máy yên/Electron).
U6a #1 THẤY: 8 ảnh 1600x900 (edge_top, bottom_right, top_left...) toàn tranh, không vệt kéo dãn. #2 THẤY: edge_wide_left: dải tối chuyển mềm ở mép tranh, không đường cứng (không đo số). #3 THẤY: đội trong khung. #4 chỉ tin báo cáo.
U6b #1 KHÔNG XÁC NHẬN bằng mắt: contact sheet 16 khung gần như giống nhau; chỉ ảnh phơi sáng dài (fall_direction) thấy vệt dọc đi xuống. Thác trong khung rất hẹp, tối, che bởi cầu/đội. #2 tin báo cáo. #3 pond_on: thùy tây ao mặt nước có sóng, không thấy ranh cứng. #4 tin báo cáo.
Lỗi (nặng -> nhẹ):
1. Thác khó thấy là đang chảy ở ảnh thường (m2d_u6_fall_on, contact sheet): dải nước hẹp ~100px, tối, vệt chỉ lộ khi phơi sáng -> tăng tương phản/độ sáng vệt thác, thêm bọt chân thác.
2. Hiệu năng: C7 69,5 ms, C12 1518>1500, P4 strip 10<12 khung (GC); chưa chạy máy yên và Electron --m2d -> chạy lại, xử lý GC.
3. edge_top_left: đội đứng dưới tán cây dày, khó thấy (đội tối, che một phần) -> nâng viền/tăng sáng đội khi trong cover ở mép; HUD thẻ heo đè góc dưới trái (chấp nhận được).
4. Ngoài mặt nạ/mặt nạ nở 20px: không thấy bờ trượt ở ảnh xem, nhưng không đo -> reviewer sau nên đo bằng numpy.
