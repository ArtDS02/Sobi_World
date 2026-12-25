# 103 — Map 2D sống động: quái canh chặn đường thật, bóng và sáng theo khu, hiệu ứng, nhịp nhún

2026-12-24. Chủ dự án duyệt toàn bộ phương án sửa 6 điểm cho 41 map và cho dùng vòng lặp agent đến khi tất cả đều đạt.
Bổ sung decision 091 (chỉ quái canh mới chặn), 092 (bậc rương), 093 (sơ đồ canh giữ).

1. **Quái canh chặn đường thật** (`groups[].guard` trong `maps.json`): giữ kín một lối cho tới khi bị hạ. Quái không canh vẫn đi
   ngang qua được (091). Luật nằm ở mặt đất của cảnh chơi như cổng khóa, save không ghi gì thêm. Áp dụng cho mọi bộ vẽ.
2. Rương Vàng, Bạc: luôn có quái canh kín lối. Rương ẩn: chỉ thêm quái canh khi không có cổng phép hay khu che. Rương Gỗ: để tự do.
3. Lối khóa theo kẻ canh có kẻ canh đứng ngay trước. Đường chính không bắt hạ Trùm Phụ hay Kỳ Dị. Quái chỉ hiện ban đêm hay khi mưa, quái
   ngủ, Rương Giả: không giao canh.
4. **Số quái trên map: nhiều hơn "vừa đủ" một chút, ít hơn "nhiều".** Đích = 6 + số ô đi được × 0,0095, trong khoảng 10–22 nhóm thấy
   cùng lúc (không tính quái chỉ hiện ban đêm và Rương Giả), lệch tối đa 2. Không bỏ id nhóm nào: map quá đông thì đổi vài nhóm Thường sang chỉ hiện ban đêm.
5. Quái và rương có hướng (`face`): quay vào giữa map; quái canh quay về phía người chơi tới.
6. Bóng ôm trọn chân, nhuộm theo nền; mỗi khu một bảng ánh sáng; hiệu ứng môi trường; nhịp nhún 2–3 giây.
