# 098 · Adventure · Chuẩn vân và kiểm tra trận

Ngày 19/12/2026. Bổ sung 2 của chủ dự án cập nhật [097](097-adventure-khung-va-nen.md).

## Tranh và lưới

Lấy Rừng Sâu làm chuẩn trên ảnh gốc. Độ sáng là trung bình RGB. Trừ Gauss σ 3 px. Chọn đất có R > G + 15, độ sáng > 110, độ lớn gradient Sobel của độ sáng làm mượt σ 6 px < 6. Co mặt nạ tám bước bốn hướng. Tensor Sobel trên phần dư phải có độ nhất hướng ≤ 0,538 và RMS ≤ 16,32. So thêm ở 960 và 1920, kiểm chéo phổ góc FFT. Không áp trần cam đất đá lên cát biển.

U9-3 Chân Núi qua phần tranh. Lưới thử còn lát hẹp ở mép tây và nam khi giữ atlas cùng giới hạn 50% đất đi được mỗi ô. Giữ B4 và địa hình game. Không mở Bãi hoặc Vịnh.

## Trận

Hiệu chỉnh kích thước từ rối cũ, giữ một tỉ lệ cho cả hai pha. Chừa khoảng cho bảng máu theo tư thế nghỉ cao nhất. Nguồn hiệu ứng theo tọa độ của khung hiện ra sau lật, xoay và co giãn. Giữ hiệu ứng đích ở chỗ trúng. Trong lúc chờ texture, giữ khung đã nạp. Nghiệm thu trên trận dev với dữ liệu tạm ở ba thời điểm nghỉ, tung chiêu và nhận đòn.

Bộ ảnh thực thi vẫn là PNG. Thí nghiệm dung lượng riêng ở đợt 06. Chờ chủ chọn định dạng. Không push hoặc viết lại lịch sử.
