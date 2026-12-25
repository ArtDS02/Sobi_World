# Gói 01 · Tư thế tha hóa khu Rừng

**Trạng thái** · Đã xuất đủ 32 khung và dừng chờ chủ dự án duyệt.

Mỗi thư mục `cat/` dưới đây có 8 PNG RGBA 512 × 512, theo mẫu `<key>_corr_<tư thế>.png`. Thứ tự duyệt là `idle`, `attack`, `cast`, `hurt`, `ko`, `victory`, `prowl`, `sleep`.

| Quái | Khung | Lần tạo ảnh | PNG đã cắt |
|---|---:|---:|---|
| Rêu Con · `mossling` | 8/8 | 3 | [cat/](../ket-qua/01/mossling/cat/) |
| Mầm Gai · `thorn_sprout` | 8/8 | 2 | [cat/](../ket-qua/01/thorn_sprout/cat/) |
| Chim Sẻ Sấm · `gale_sparrow` | 8/8 | 2 | [cat/](../ket-qua/01/gale_sparrow/cat/) |
| Sói Đầu Đàn · `wolf_alpha` | 8/8 | 2 | [cat/](../ket-qua/01/wolf_alpha/cat/) |

Cả 9 ảnh gốc có kích thước 1254 × 1254 và được giữ trong `goc/` của từng con. Rêu Con dùng ảnh lẻ cho `sleep` để tách rõ dáng cuộn ngủ với dáng nằm gục. Bản `sleep` đầu vẫn ở ô cuối sheet B. MASTER tham chiếu của Rêu Con và Mầm Gai lấy từ gói 00. MASTER của Chim Sẻ Sấm và Sói Đầu Đàn lấy từ gói 01 đã duyệt.

## Cắt khung và kiểm tra

- Căn theo phần thân ít đổi giữa các dáng rồi áp một tỷ lệ chung cho cả bộ của từng con. Khung rộng và cao nhất quyết định tỷ lệ để cả bộ vừa trong 512 × 512.
- Đường chân tại y = 492 tính theo biên dưới của hình. Tâm thân Chim Sẻ Sấm ở y = 285 cho cả sáu dáng bay. Hai dáng `ko` và `sleep` đặt ở đường chân.
- Đã soi nền tối và phóng to các vùng khe chân, rễ, bụng và lông cánh. Đã kiểm tra đủ tên, kích thước, kênh alpha và lề của 32 khung.
- [Bảng đối chiếu MASTER và đường chân](01-rung-corr-tu-the.png) · đường xanh đánh dấu đường chân, đường hồng đánh dấu tâm thân khi bay. Cột MASTER được thu riêng để đối chiếu thiết kế.
- [Ảnh ghép Rừng ở khung 96 px](01-rung-corr-thu-nho.png) · dùng cùng cỡ khung để so các dáng. Kích thước từng loài trong trận do game đặt.
- Kiểm tra nền tối ở kích thước khung gốc · [Rêu Con](.kiem-tra-01-rung/mossling-nen-toi.png) · [Mầm Gai](.kiem-tra-01-rung/thorn_sprout-nen-toi.png) · [Chim Sẻ Sấm](.kiem-tra-01-rung/gale_sparrow-nen-toi.png) · [Sói Đầu Đàn](.kiem-tra-01-rung/wolf_alpha-nen-toi.png).

## Prompt và mốc duyệt

Prompt sheet theo brief gói 01, bổ sung chỉ dẫn khóa MASTER, hướng phải và khoảng trống quanh từng ô. Prompt ảnh lẻ `sleep` của Rêu Con nhấn vào mắt nhắm, miệng khép và rễ thu sát thân. Nguyên văn đã lưu cùng đường dẫn ảnh tham chiếu trong [Rêu Con](../ket-qua/01/mossling/prompt-da-dung.txt), [Mầm Gai](../ket-qua/01/thorn_sprout/prompt-da-dung.txt), [Chim Sẻ Sấm](../ket-qua/01/gale_sparrow/prompt-da-dung.txt) và [Sói Đầu Đàn](../ket-qua/01/wolf_alpha/prompt-da-dung.txt).

Chưa vẽ thêm tư thế thanh tẩy. Giữ nguyên toàn bộ MASTER và mẫu đã duyệt. Chờ duyệt 32 khung tha hóa của lượt này.
