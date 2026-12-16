# Gói E · Đỉnh Giông Trôi · nền trận

Chủ dự án cho dùng ảnh tran-trum.png trong nen/bao-cao/trong-game để xác định vị trí heo, trùm và giao diện. Ảnh Rừng giữ góc máy, hai nền Rừng đã duyệt giữ chất vẽ, hai MASTER giữ độ tương phản, khóa khu giữ vật liệu và màu. Ghép các nguồn thành năm tệp đúng thứ tự mà không giảm độ phân giải. Tệp ảnh xuất không chứa lớp giao diện, nhân vật hay chữ. Chưa kiểm trong game.

| Nền | Chọn / đã dùng | Tự chấm | Kích thước gốc | Ảnh kiểm |
|---|---:|---:|---|---|
| [nen_storm_thuong](../chon/nen_storm_thuong.png) | 1/1 | 8.5/10 | 1672×941 | [1600×900](nen_storm_thuong-ghep.png) · [640×360](nen_storm_thuong-ghep-640.png) · [Đo](nen_storm_thuong-do.json) |
| [nen_storm_trum](../chon/nen_storm_trum.png) | 1/1 | 8.7/10 | 1672×941 | [1600×900](nen_storm_trum-ghep.png) · [640×360](nen_storm_trum-ghep-640.png) · [Đo](nen_storm_trum-do.json) |

Cắt 1600×900 nguyên pixel từ (36,41) cả hai sân. Mép sân thường y=389–406 theo 19 dải, sân trùm khoảng 410. Núi đá trôi trên biển mây, chớp mảnh, mạch tím tha hóa đậm hơn ở sân trùm. Sân trống, nền sáng sau đầu trùm. Cả hai cùng chất vẽ mềm, tách nhân vật ở cả hai cỡ, ảnh xuất sạch. Qua sáu tiêu chí kiểm tĩnh.

Đo trên đúng vùng alpha trên 128 của nhân vật lúc đặt lên nền. Tương phản dùng độ lệch chuẩn mức xám, bão hòa dùng S trung bình của HSV thang 255. Khung giao diện mờ để thử khoảng trống. Hai quái chỉ quay về phía đội trong ảnh kiểm. Chưa xác nhận chuyển động hay vị trí trong game.

## nen_storm_thuong

[Lượt 1](../goc/nen_storm_thuong-1.png) [prompt](../goc/nen_storm_thuong-1.json)

Cầu đứt bên trái, chớp mảnh sát khung nhỏ góc trên trái. Xem lại độ đọc chữ khi tích hợp.

| So với nền phía sau | Tương phản nhân vật / nền | Bão hòa nhân vật / nền |
|---|---:|---:|
| Heo Hiệp Sĩ | 54.59 / 9.84 | 80.17 / 28.96 |
| Cổ Thụ | 36.45 / 20.09 | 121.31 / 24.27 |
| Sói Đêm | 24.02 / 11.21 | 87.89 / 29.76 |

## nen_storm_trum

[Lượt 1](../goc/nen_storm_trum-1.png) [prompt](../goc/nen_storm_trum-1.json)

Xoáy đá nứt ở góc phải, sét xa trái. Mạch dưới nhạt hơn mạch tha hóa trên quái.

| So với nền phía sau | Tương phản nhân vật / nền | Bão hòa nhân vật / nền |
|---|---:|---:|
| Heo Hiệp Sĩ | 54.59 / 9.86 | 80.17 / 20.24 |
| Cổ Thụ | 36.45 / 17.64 | 121.31 / 23.85 |
| Sói Đêm | 24.02 / 12.48 | 87.89 / 24.37 |
