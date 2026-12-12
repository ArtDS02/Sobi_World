# Chặng 1 · Góc thử Rừng Sâu

Ba phương án cùng dùng sơ đồ 48 × 27 ô. Tranh chuẩn giữ cảnh trống, khu ẩn phủ kín và kho có phong ấn đóng với một rương đóng bên trong. Các bản ghép thêm đúng bộ sprite có sẵn để kiểm tỷ lệ và che khuất.

![A, B, C và Rừng Sâu hiện tại](so-sanh-A-B-C-va-rung-sau.png)

![Ba phương án có ghép đội, Sói Đêm và Cổ Thụ](so-sanh-ghep-ty-le.png)

## Tệp bàn giao

| Phương án | Sắc độ và mật độ | Tranh chuẩn | Ghép 1920 × 1080 | Kiểm 960 × 540 | Lượt và cỡ gốc |
|---|---|---|---|---|---|
| A | Sáng nhất, xanh xám và ít bụi tầng thấp, nhất là dưới đường | [A](chon/tranh-chuan-A.png) | [1920](ghep/ty-le-A-1920.png) | [960](ghep/ty-le-A-960.png) | Dùng lượt 3/3 · 1672 × 941 |
| B | Tông đất hồng xám và tím xám dịu, mật độ trung gian | [B](chon/tranh-chuan-B.png) | [1920](ghep/ty-le-B-1920.png) | [960](ghep/ty-le-B-960.png) | Dùng lượt 3/3 · 1672 × 941 |
| C | Tối nhất, tán và dương xỉ dày ở rìa | [C](chon/tranh-chuan-C.png) | [1920](ghep/ty-le-C-1920.png) | [960](ghep/ty-le-C-960.png) | Dùng lượt 3/3 · 1672 × 941 |

ImageGen tích hợp trả 1672 × 941 ở cả 9 lượt. Tranh chuẩn xén mép rất nhẹ còn 1664 × 936 để đúng 16:9, giữ nguyên mật độ điểm ảnh nguồn. Bản ghép mới đổi cỡ nền sang 1920 × 1080 theo khung kiểm 40 px/ô. [Tất cả ảnh gốc và prompt](goc/) · [Prompt A](goc/tranh-chuan-A-lan-3-prompt.txt) · [Prompt B](goc/tranh-chuan-B-lan-3-prompt.txt) · [Prompt C](goc/tranh-chuan-C-lan-3-prompt.txt)

## Tự chấm

| Tiêu chí | A | B | C | Ghi chú |
|---|---|---|---|---|
| 1. Bảy thành phần và vị trí, sai lệch khoảng 2 ô | CHƯA ĐẠT | CHƯA ĐẠT | CHƯA ĐẠT | Đủ bảy khu vực và mốc lớn. Đường chính khoảng 3 ô tại nút nối cầu thay vì 4. Lòng cầu A/B hẹp hơn một chút, C gần bằng đường. Tim phần sông lộ ra ở mép trên C lệch phải khoảng 2,5–3 ô. |
| 2. Góc nhìn 3/4 thống nhất | ĐẠT | ĐẠT | ĐẠT | Thấy mặt trước và mặt trên ở vòm, chân cột, vách kho và cầu. |
| 3. Đội và quái đọc rõ ở 960 × 540 | ĐẠT | ĐẠT | ĐẠT | So, ba heo, Sói Đêm và Cổ Thụ đều còn nhận ra. A tách đội rõ nhất, C giảm chi tiết quanh gốc cây ở bản thu nhỏ. |
| 4. Đường đi và chỗ bị chặn | ĐẠT | ĐẠT | ĐẠT | Đường chính qua cầu, nhánh đi lên qua vòm, bờ đất và bụi dày chặn đường tắt vào sân. |
| 5. Thấy rương trong kho qua phong ấn | ĐẠT | ĐẠT | ĐẠT | Phong ấn đóng kiểu nan thưa, rương vẫn nổi trên mặt kho. Khu ẩn chỉ có khe lá gợi lối. |
| 6. Cổ Thụ nguyên hình và chừa lối | ĐẠT | ĐẠT | ĐẠT | Khung nhìn thấy 344 × 261 px, tương đương 7,49 ô theo căn bậc hai của rộng × cao. Cổ Thụ nằm trong sân và chừa khoảng bên trái về cổng. |
| 7. Cảnh sạch và thiết kế gốc | ĐẠT | ĐẠT | ĐẠT | Tranh chuẩn không có chữ, giao diện, sinh vật, rương mở hay dấu tha hóa vẽ chết. Cây, cổng vòm đá và phong ấn dùng hình khối phổ thông, chưa thấy dấu hiệu trùng thiết kế bên thứ ba khi kiểm bằng mắt. |

[Đo bề rộng tại đoạn nối cầu](ghep/kiem-be-rong-duong-va-cau.png) · [So đoạn sông sát mép trên](ghep/kiem-song-mep-tren.png)

Ba heo Ninja, Samurai và Hiệp sĩ cao đúng 62 px. Sprite nhân vật tạm dùng So cao 98 px, Sói Đêm cao 88 px và bị tán/thân cây che một phần. Sói và Cổ Thụ quay trái về phía đội. Cả hai cỡ ảnh ghép giữ cùng vị trí và tỷ lệ.

**Đề xuất B để chọn hướng hình ảnh.** B gần bảng màu Rừng mốc nhất, khoảng sáng giữa đường và tán đủ để đọc đội ở 960 × 540, đồng thời giữ sắc thái bị đe dọa. Sau ba lượt mỗi phương án, quy cách đường–cầu 4 ô vẫn bị chặn ở cấp tranh chuẩn. Giữ bản tốt nhất của mỗi phương án để chủ dự án chọn hướng.
