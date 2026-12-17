# 092 — Mười chiến binh dưới nước của Adventure

Ngày 2026-12-11. Chủ dự án duyệt 10 mẫu và vòng chuyển động, sau đó yêu cầu tích hợp.

Chiến binh mới dùng đường có sẵn của Sobi World. Câu ở Aquarium, thả vào bể, nuôi trưởng thành và chọn mục đích Phiêu lưu khi Adventure đã mở. Độ hiếm Hiếm và Sử thi dựa trên nhóm art. Cá Trán Đe giữ mức Hiếm và Hải Quỳ Miện Đá giữ mức Sử thi của bản đối chiếu. Các loài còn lại dùng phân loại khởi điểm theo tạo hình. Trọng số câu, giá và thời gian nuôi theo khoảng đang dùng ở Aquarium. Class và dòng Thủ hộ dùng kỹ năng đã có.

Vòng chờ dùng PNG trong suốt từ gói art được duyệt. Atlas chia trang tối đa 2.048 px, 20 ms mỗi khung, lấy mẫu theo đồng hồ sân trận. Khi đang ra đòn, phản ứng, đóng băng hoặc giảm chuyển động, sân dùng pose hiện hành hoặc ảnh nghỉ 512 px. Điểm neo riêng của atlas và ảnh nghỉ cùng đặt thân lên vị trí chân trên sân. Vòng chờ đã có nhịp nhún và nghiêng nên dùng tỉ lệ đồng nhất và bỏ nhịp thở mặc định cho bộ này.

Xem dữ liệu ở `content/aquarium/fish.json`, `content/adventure/lineages.json` và `content/adventure/battle_fx.json`. Xem thử trong Admin tại `#/battle-lab`.
