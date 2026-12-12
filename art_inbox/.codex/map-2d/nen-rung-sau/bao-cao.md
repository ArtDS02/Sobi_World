# Nền địa hình Rừng Sâu 64 × 36 ô

**Tự chấm chung: CHƯA ĐẠT.** Bản 3 là bản đề xuất để chủ dự án xem. Đường bắc hẹp hơn 4 ô ở nhiều lát và nhánh nam còn 3,9 ô sát mép dưới theo phép đo trên ảnh. Khu ẩn có cổ lối liền nhưng hơi chìm ở ảnh đen trắng.

## Bản chọn

- Tạo 3 lần. Bản 1 lệch rõ ở gò cổ, dốc và nhánh nam. Bản 2 khớp bố cục hơn nhưng vân giữa đường và sân dày, mảng mùn phía tây lan lên vùng cỏ. Bản 3 giảm cả hai vấn đề, giữ đủ ba tuyến đường, gò, ba túi địa hình và dòng nước liền.
- Cả ba ảnh nhận được ở **1672 × 941 px**. Giữ nguyên ảnh nhận được và prompt tương ứng trong `goc/`.
- `chon/nen-goc.png` là bản 3 cắt giữa về **1664 × 936 px**, đúng 16:9. Cắt 4 px mỗi bên trái phải, 2 px trên và 3 px dưới.
- `chon/nen-4096.png` là ảnh phóng **2,4615×** từ bản đã cắt, lên **4096 × 2304 px**, dùng Lanczos và Unsharp Mask bán kính 1,2 px, cường độ 40%, ngưỡng 0.
- Ảnh màn chơi lấy từ vùng 26⅔ × 15 ô quanh vị trí cầu lớn. Dùng So và ba sprite heo có sẵn, chiều cao phần hiện hình lần lượt 147 px và 93 px trên màn 1600 × 900. Hai sprite heo nhỏ có viền răng cưa thấy rõ do cỡ gốc 37 px.

## Đối chiếu sơ đồ

Nét đứt xanh là đường biên giữa các vùng trong sơ đồ. Mỗi ô trên ảnh kiểm rộng 30 px.

![Lưới 64 × 36 và đường biên sơ đồ](kiem/luoi-so-do.png)

- Bờ tây của ao quanh cột 27–29, hàng 13–15 có chỗ lấn khoảng 0,5–1 ô vào dải cỏ. Dải cỏ sát bờ đông suối phía nam quanh cột 24, hàng 28–32 mỏng và khó đọc.
- Mép đường chính ở khúc cong quanh cột 49–52, hàng 15–18 lệch cục bộ khoảng 1 ô. Đầu bắc của sân đông, quanh cột 58–62, mềm hơn biên sơ đồ, đất nện lùi vào cỏ dưới khoảng 1 ô.
- Dốc gò giữ đúng hướng xuống nút giao, mép đất và mùn ở đỉnh dốc hòa vào nhau. Ba cổ túi đều thông. Cổ khu ẩn quanh cột 55–57, hàng 24 khó đọc nhất.
- Hai điểm vượt giữ dòng nước mở. Mép đất ở cầu bắc phía tây thu vào ở góc dưới, khiến hai đầu nhìn kém ngay hàng hơn ở cầu lớn.

### Đo bề rộng đất nện

Mỗi lát đi ngang đường hoặc gần vuông góc với hướng đường. Tọa độ là tâm lát theo cột và hàng từ góc trên trái. Đo trên ảnh 1920 × 1080, lấy mẫu mỗi 0,1 ô sau khi làm mượt nhẹ để giảm nhiễu vân. Tính phần đất nện liền qua tâm lát bằng ngưỡng độ sáng xám ≥ 105/255 và chênh kênh đỏ–lục ≥ 25. Đây là độ rộng nhìn thấy theo ngưỡng màu, có thể đổi nhẹ ở viền loang. Các lát nằm trên đất, tránh phần nước ở hai chỗ đặt cầu.

| Đường chính | Rộng (ô) | Đường bắc | Rộng (ô) | Nhánh nam | Rộng (ô) |
|---|---:|---|---:|---|---:|
| (4 / 21) | 4,7 | (17,4 / 16,5) | 4,2 | (42 / 24,2) | 4,5 |
| (10 / 21) | 4,9 | (20,3 / 12,4) | **3,9** | (43,6 / 25,6) | 5,1 |
| (20 / 21) | 4,6 | (24,4 / 9,8) | **3,6** | (43,9 / 27,1) | 4,2 |
| (29 / 21) | 4,5 | (28,5 / 9,1) | **3,4** | (44,1 / 28,7) | 4,3 |
| (35 / 21) | 4,8 | (35 / 8,9) | **3,5** | (44,5 / 31) | 4,1 |
| (49 / 17,3) | 4,5 | (42 / 8,6) | **3,8** | (44,9 / 32,9) | 4,0 |
| | | (48 / 9,3) | 4,4 | (45 / 35,4) | **3,9** |

## Tự chấm

| Mục | Kết quả | Nhận xét |
|---|---|---|
| 1. Một tranh liền | ĐẠT | Không thấy đường nối, mảng đa giác hay cụm hoa văn lặp nguyên hình. |
| 2. Vật thể trong danh sách cấm | ĐẠT | Chỉ thấy chất liệu mặt đất và nước, không thấy vật thể đứng, bóng đổ rời, chữ hay watermark. |
| 3. Khớp sơ đồ và đủ rộng | CHƯA ĐẠT | Sáu lát đã đo của đường chính đạt 4,5 ô trở lên. Đường bắc có năm lát dưới 4 ô và nhánh nam có một lát sát mép dưới dưới 4 ô. Sai lệch cục bộ ghi ở phần đối chiếu. |
| 4. Độ đọc vùng đi và bốn cổ lối | CHƯA ĐẠT | Đọc được dốc gò và hai cổ túi phía bắc, tây nam. Cổ khu ẩn còn chìm vào mùn ở bản xám, dải cỏ chặn sát bờ đông suối phía nam dễ lẫn vào bãi. |
| 5. Dòng nước và đầu cầu | ĐẠT | Suối nối ao, liền từ mép trên xuống mép dưới. Bốn đầu đều tiếp nước và không bị vật cản. Đầu tây cầu bắc thu hẹp nhẹ. |
| 6. Góc nhìn, hướng sáng và gờ đất | ĐẠT | Mặt gờ quay xuống màn hình, sáng dịu từ trên trái. Mặt đứng nhìn chung thấp, có đoạn sát dốc xấp xỉ 1 ô theo ảnh lưới. |
| 7. Đội nổi rõ và đường đọc trên bản xám | ĐẠT | So và ba heo rõ ở cỡ màn chơi. Ba tuyến đường vẫn nổi trên bản xám. |
| 8. Chất vẽ và chất liệu | ĐẠT | Giữa đường và sân êm hơn mẫu. Mùn tách rõ khỏi đất nện nhờ lá mục và rêu. Mép ao ít lớp sắc độ hơn mẫu, một vài bãi mùn còn hạt dày và đồng đều. |
| 9. Độ nét màn chơi | ĐẠT | Chấp nhận được ở 1600 × 900. Lá li ti ở ranh mùn–cỏ và vệt nước nhỏ bị mềm sau phóng, thấy rõ ở ảnh cắt 100%. |

## Ảnh kiểm

![Cỡ màn chơi quanh vị trí cầu lớn](kiem/man-choi.png)

![Bản đen trắng toàn map 960 × 540](kiem/den-trang-960.png)

![Cùng tỷ lệ 20 pixel mỗi ô với nền góc thử](kiem/so-sanh.png)

![Bốn vùng cắt ở 100% của bản 4096 × 2304](kiem/can-canh.png)

## Thay đổi prompt

**Lần 2 thêm đoạn sau**

> Ưu tiên tuyệt đối việc bám đường biên của ảnh 1 ở đúng tọa độ ảnh. Hãy coi ảnh 1 là bản vẽ đăng ký cố định cần tô lại chất liệu tại chỗ, giống hệt nếu đặt chồng lên. Đặc biệt, gò góc Tây Bắc bắt đầu ở 13% bề ngang chứ không chạm mép trái. Dốc có trục x25% ảnh. Nhánh nam kết thúc x70% ảnh, giữ đúng hình và cạnh như sơ đồ. Giữ nguyên vị trí, tỷ lệ và hướng của từng đường biên còn lại trước khi vẽ chi tiết.

**Lần 3 thêm đoạn sau, giữ nguyên phần đã thêm ở lần 2**

> Giảm mạnh độ nổi, độ tương phản và mật độ vân hạt trên mặt đất nện, nhất là giữa đường và sân đông: cảm giác màu rửa mịn với biến đổi chậm, chỉ lưa thưa hạt cực nhỏ, không có nét vân móc lặp hay cảm giác dập nổi.

Đã dừng sau lần tạo thứ ba, chờ chủ dự án duyệt.

