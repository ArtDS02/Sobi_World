# Tư thế tha hóa khu Rừng · Lượt 2

Đã xuất đủ **32 PNG RGBA 512 × 512** theo MASTER đã duyệt. Mỗi con có `idle`, `attack`, `cast`, `hurt`, `ko`, `victory`, `prowl`, `sleep`. Tên file theo mẫu `<key>_corr_<tư thế>.png`.

| Quái | Khung | PNG đã cắt | Lượt tạo |
|---|---:|---|---:|
| Cáo Lửa · `ember_fox` | 8/8 | [cat/](../ket-qua/01/ember_fox/cat/) | 2 |
| Ếch Sương · `dew_frog` | 8/8 | [cat/](../ket-qua/01/dew_frog/cat/) | 2 |
| Heo Rừng Gai · `bramble_boar` | 8/8 | [cat/](../ket-qua/01/bramble_boar/cat/) | 2 |
| Rương Giả Rừng · `mimic_forest` | 8/8 | [cat/](../ket-qua/11/mimic_forest/cat/) | 2 |

Cả 8 sheet gốc đều có kích thước **1254 × 1254**, lưu trong `goc/` của từng con. Tham chiếu gồm MASTER đã duyệt của Cáo Lửa và Ếch Sương ở gói 01, Heo Rừng Gai ở gói 00, Rương Giả Rừng ở gói 11.

## Cắt khung và kiểm tra

- Căn từng bộ theo mốc thân hoặc phần gỗ cố định của rương, rồi chọn tỷ lệ chung theo dáng rộng hoặc cao nhất. Toàn bộ 32 khung có mốc đường chân ở biên dưới y = 492 như lượt trước.
- Mở rộng vùng lấy ảnh gốc cho `attack` của Heo Rừng Gai và Rương Giả Rừng để lấy đủ phần chân vượt nhẹ qua giữa sheet. Giữ mảnh đá vỡ của Ếch Sương và Rương Giả Rừng trong `ko`.
- Đã kiểm tra tên, kích thước, vùng trong suốt và lề từng PNG. Đã soi các khe chân, bụng, gai và rễ trên nền tối, gồm cả vùng chân phóng 200%.
- [Bảng 32 tư thế và đường chân](01-11-rung-corr-l2-tu-the.png). Cột MASTER thu riêng để đối chiếu thiết kế.
- [Ảnh ghép trên nền Rừng ở khung 96 px](01-11-rung-corr-l2-thu-nho.png).
- Ảnh nền tối theo từng con · [Cáo Lửa](.kiem-tra-01-11-rung-corr-l2/ember_fox-nen-toi.png) · [Ếch Sương](.kiem-tra-01-11-rung-corr-l2/dew_frog-nen-toi.png) · [Heo Rừng Gai](.kiem-tra-01-11-rung-corr-l2/bramble_boar-nen-toi.png) · [Rương Giả Rừng](.kiem-tra-01-11-rung-corr-l2/mimic_forest-nen-toi.png).

## Prompt và mốc duyệt

Dùng hai prompt sheet theo brief từng con, bổ sung đối chiếu đặc điểm MASTER và cử chỉ phân biệt từng tư thế. Nguyên văn phần dùng để tạo ảnh đã lưu cùng danh sách tham chiếu trong [Cáo Lửa](../ket-qua/01/ember_fox/prompt-da-dung.txt), [Ếch Sương](../ket-qua/01/dew_frog/prompt-da-dung.txt), [Heo Rừng Gai](../ket-qua/01/bramble_boar/prompt-da-dung.txt) và [Rương Giả Rừng](../ket-qua/11/mimic_forest/prompt-da-dung.txt).

Chưa vẽ thêm tư thế thanh tẩy. Dừng chờ duyệt 32 khung tha hóa của lượt này.
