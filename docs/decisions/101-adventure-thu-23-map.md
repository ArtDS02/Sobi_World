# 101 · Duyệt 23 bản đồ Adventure trong game

Ngày 20/12/2026. Chủ dự án giao tích hợp sau cờ dev, chờ duyệt trước khi phát hành.

**Cập nhật 25/12/2026:** đã mở trong game thật bằng decision 107. `reviewScope.json` và `reviewBalance.ts` đã bỏ; cờ `adventureReview=<map>` nay chỉ
còn dùng để vào thẳng một bản đồ khi thử.

## Phạm vi

Mốc đối chiếu là `a1cfe15a`. Bờ Biển có thêm hai nhánh, Tàn Tích có thêm một nhánh.
Bốn khu mới có ba bản đồ chính và hai nhánh mỗi khu. Giữ nguyên các ID đã phát hành.
Bản thử có 41 bản đồ, 8 khu và 69 loài. 12 loài còn lại chỉ xem hình.

Chạy `npm run admin`, mở [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review), chọn bản đồ rồi bấm **Chơi thử**.
Có thể dùng `npm run dev` và đường dẫn `/index.html?dev&m2d&adventureReview=map_storm_landing`.
Thêm `&lang=en` để kiểm tiếng Anh. Thay mã cuối bằng một mã bản đồ trong danh mục.

## Giới hạn mở khóa và lưu

Chỉ máy chủ phát triển với cả ba tham số mới chọn dữ liệu thử trước khi nạp nội dung.
Cờ `?dev&m2d` riêng vẫn dùng 18 bản đồ. Mỗi thẻ thử khởi tạo đội ba thú ở cấp giữa khoảng
của khu, mở các khu tiên quyết và cổng đích rồi gọi `startRun`. Lưu và thiết lập chỉ ở bộ nhớ của thẻ.
Tải lại tạo chuyến mới. Không di trú save hay thay đổi phiên bản save.

`reviewScope.json` liệt kê phần bổ sung và các ô cần khôi phục, kể cả lối nối ở năm bản đồ cũ.
Khi chưa chọn thử, bộ nạp loại khu, nhánh, sự kiện, hệ số Khe Nứt, quái, cửa và điểm đến mới,
đồng thời khôi phục địa hình gốc. Dữ liệu thô và ảnh vẫn có trong gói cài đặt. Chỉ thị mở chính thức
cần được duyệt riêng cùng việc kiểm cân bằng và tương thích save.

## Các phương án tạm để chủ duyệt

| Khu | Cấp thế giới | Sau khu | Cấp đội | Trùm | Hệ |
| --- | ---: | --- | --- | --- | --- |
| Thành Đèn Tắt | 20 | Tàn Tích | 28–38 | Kẻ Nuốt Đèn | Ánh sáng |
| Thung Lũng Không Ngủ | 20 | Tàn Tích | 28–38 | Bướm Đêm Mất Ngủ | Bóng tối |
| Đỉnh Giông Trôi | 16 | Núi | 20–30 | Chim Bão Mù | Sấm |
| Đảo Mai Rùa | 16 | Bờ Biển | 20–30 | Cự Thạch Mọc Rễ | Đất |

- Dùng quái cùng hạng ở Bờ Biển làm mẫu. Hệ số máu lần lượt là 1 ở Bờ Biển, 0,95 ở Tàn Tích,
  1,25 cho hai khu cấp 16 và 1,60 cho hai khu cấp 20. Chimera nhân thêm 1,24 và mang nhãn tinh anh.
  Công, thủ dùng lũy thừa 0,68 của hệ số, tốc độ dùng 0,25. Kinh nghiệm và tiền theo hệ số máu.
- Trùm chuyển pha ở 50% máu, thêm một chiêu và tăng công ba lượt. Dùng chiêu, hiệu ứng, vật phẩm
  và bảng rơi hiện hữu. Vòng phép theo hệ của chiêu, cùng quy tắc với các loài đã phát hành.
  Lời NPC, bia và tên dùng dữ liệu tiếng Việt và bảng dịch tiếng Anh qua bộ nạp i18n.
- Dùng lớp **So khớp lưới** để xem các ô đã chỉnh và các ô cần đối chiếu tranh. Chỉ cắt khi bảo toàn
  kết nối của từng trạng thái cổng. Các gói có lưới thử dùng `scene-review.json` và `map-review.json`.
  Dùng lại ảnh cửa đã qua xử lý của cùng vùng. Các ảnh chụp tĩnh trước khi nối cửa vẫn là mốc tham khảo.
- Chỉ số và kinh tế trên đây phục vụ duyệt, chưa được kiểm cân bằng qua toàn bộ đường chơi.
  Kết quả chi tiết nằm trong `dot-codex-20261220-10/NGHIEM-THU.md` thuộc thư mục điều phối Adventure.
