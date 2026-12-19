# 097 · Adventure, khung trận và cổng tranh nền

Ngày 19/12/2026. Phạm vi Adventure, theo chỉ thị hoàn thiện và Bổ sung 1.

## Bộ trận

Giữ nhịp động tác của trận. Mỗi hành động có bốn khung, dùng đường chân của hồ sơ và điểm phát theo khung đã biến đổi. Chỉ lấy ảnh qua ID trong manifest. Bộ thiếu cổng tiếp tục dùng hình cũ. Không thêm địch vào gameplay để thử tranh.

Đặt ảnh tại `props/combat/adventure/` để game chỉ nạp theo bước đánh và giải phóng khi rời trận. Thử đặt ngoài thư mục trận làm cả hai kịch bản E2E quá hạn mở Sảnh. Sau khi chuyển, cả hai qua với cùng ngưỡng 30 giây. Không đổi logic lưu.

## Tranh nền

Giữ [chuẩn 2D](../maps/MAP_2D_STANDARD.md) và áp dụng [bài học §6](../maps/MAP_2D_LESSONS.md). Dùng sơ đồ vật liệu có mép lượn và dư 0,4 ô. Xét tranh trước, đo bề rộng trên lưới cuối. Lối chính vẫn phải đạt 4,5 ô. Chỉ ghi terrain ở G7 từng map sau khi qua cổng.

Chân Núi hết 3 lượt U9 vẫn còn vân xiên lặp. B4 dừng nhánh map, chưa mở Bãi và Vịnh. Không thay hình học U8.2.
