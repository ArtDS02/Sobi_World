# Gói E · Thành Đèn Tắt · nền trận

Chủ dự án cho dùng ảnh tran-trum.png trong nen/bao-cao/trong-game để xác định vị trí heo, trùm và giao diện. Ảnh Rừng giữ góc máy, hai nền Rừng đã duyệt giữ chất vẽ, hai MASTER giữ độ tương phản, khóa khu giữ vật liệu và màu. Ghép các nguồn thành năm tệp đúng thứ tự mà không giảm độ phân giải. Tệp ảnh xuất không chứa lớp giao diện, nhân vật hay chữ. Chưa kiểm trong game.

| Nền | Chọn / đã dùng | Tự chấm | Kích thước gốc | Ảnh kiểm |
|---|---:|---:|---|---|
| [nen_darklamp_thuong](../chon/nen_darklamp_thuong.png) | 1/1 | 8.5/10 | 1672×941 | [1600×900](nen_darklamp_thuong-ghep.png) · [640×360](nen_darklamp_thuong-ghep-640.png) · [Đo](nen_darklamp_thuong-do.json) |
| [nen_darklamp_trum](../chon/nen_darklamp_trum.png) | 2/2 | 8.6/10 | 1672×941 | [1600×900](nen_darklamp_trum-ghep.png) · [640×360](nen_darklamp_trum-ghep-640.png) · [Đo](nen_darklamp_trum-do.json) |

Hai nền xuất 1600×900 bằng cắt nguyên pixel. Bản thường cắt từ (36,41), kè bắt đầu khoảng y409. Bản trùm cắt từ (36,33), chân trời y400–415. Nhà mái tím, kênh và đèn nghiêng giữ nhận diện phố cũ. Trời xoáy, đá đen và mạch tím dồn ra rìa. Sân trùm có tháp đèn nứt ở xa phía phải. Đã kiểm khung 1600×900 và 640×360, ba mẫu nổi rõ, sân phẳng, trời và tiền cảnh chừa giao diện. Cả hai qua 6 tiêu chí tự chấm.

Đo trên đúng vùng alpha trên 128 của nhân vật lúc đặt lên nền. Tương phản dùng độ lệch chuẩn mức xám, bão hòa dùng S trung bình của HSV thang 255. Khung giao diện mờ để thử khoảng trống. Hai quái chỉ quay về phía đội trong ảnh kiểm. Chưa xác nhận chuyển động hay vị trí trong game.

## nen_darklamp_thuong

[Lượt 1](../goc/nen_darklamp_thuong-1.png) [prompt](../goc/nen_darklamp_thuong-1.json)

Đèn ở trái nghiêng và sáng yếu. Kiểm độ nổi heo hồng khi thay trang phục.

| So với nền phía sau | Tương phản nhân vật / nền | Bão hòa nhân vật / nền |
|---|---:|---:|
| Heo Hiệp Sĩ | 54.59 / 7.42 | 80.17 / 78.13 |
| Cổ Thụ | 36.45 / 22.51 | 121.31 / 71.35 |
| Sói Đêm | 24.02 / 8.50 | 87.89 / 76.80 |

## nen_darklamp_trum

[Lượt 1](../goc/nen_darklamp_trum-1.png) [prompt](../goc/nen_darklamp_trum-1.json) · [Lượt 2](../goc/nen_darklamp_trum-2.png) [prompt](../goc/nen_darklamp_trum-2.json)

Lượt 1 có độ bão hòa gạch dưới heo 98,2. Lượt 2 giảm còn 31,71. Mốc đèn lệch phải, sương trống sau trùm.

| So với nền phía sau | Tương phản nhân vật / nền | Bão hòa nhân vật / nền |
|---|---:|---:|
| Heo Hiệp Sĩ | 54.59 / 9.18 | 80.17 / 31.71 |
| Cổ Thụ | 36.45 / 18.54 | 121.31 / 49.08 |
| Sói Đêm | 24.02 / 12.87 | 87.89 / 51.39 |
