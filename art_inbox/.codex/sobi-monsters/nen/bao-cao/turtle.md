# Gói E · Đảo Mai Rùa · nền trận

Chủ dự án cho dùng ảnh tran-trum.png trong nen/bao-cao/trong-game để xác định vị trí heo, trùm và giao diện. Ảnh Rừng giữ góc máy, hai nền Rừng đã duyệt giữ chất vẽ, hai MASTER giữ độ tương phản, khóa khu giữ vật liệu và màu. Ghép các nguồn thành năm tệp đúng thứ tự mà không giảm độ phân giải. Tệp ảnh xuất không chứa lớp giao diện, nhân vật hay chữ. Chưa kiểm trong game.

| Nền | Chọn / đã dùng | Tự chấm | Kích thước gốc | Ảnh kiểm |
|---|---:|---:|---|---|
| [nen_turtle_thuong](../chon/nen_turtle_thuong.png) | 1/1 | 8.5/10 | 1672×941 | [1600×900](nen_turtle_thuong-ghep.png) · [640×360](nen_turtle_thuong-ghep-640.png) · [Đo](nen_turtle_thuong-do.json) |
| [nen_turtle_trum](../chon/nen_turtle_trum.png) | 1/1 | 8.6/10 | 1672×941 | [1600×900](nen_turtle_trum-ghep.png) · [640×360](nen_turtle_trum-ghep-640.png) · [Đo](nen_turtle_trum-do.json) |

Cắt 1600×900 nguyên pixel từ (36,41) sân thường và (36,16) sân trùm. Mép sau lần lượt khoảng y=404 và 398. Đá vảy lớn, rễ đen và biển ngọc. Mạch tím xâm thực nặng hơn ở sân trùm. Sân thoáng, sương mờ, nhân vật nổi ở hai cỡ, nét mềm và ảnh xuất sạch. Qua sáu tiêu chí tĩnh. Chủ mới duyệt phong cách tham chiếu Đảo Mai Rùa.

Đo trên đúng vùng alpha trên 128 của nhân vật lúc đặt lên nền. Tương phản dùng độ lệch chuẩn mức xám, bão hòa dùng S trung bình của HSV thang 255. Khung giao diện mờ để thử khoảng trống. Hai quái chỉ quay về phía đội trong ảnh kiểm. Chưa xác nhận chuyển động hay vị trí trong game.

## nen_turtle_thuong

[Lượt 1](../goc/nen_turtle_thuong-1.png) [prompt](../goc/nen_turtle_thuong-1.json)

Vịnh hẹp có mỏm mai đá và rễ đen, viền sương sau trùm mỏng bên phải.

| So với nền phía sau | Tương phản nhân vật / nền | Bão hòa nhân vật / nền |
|---|---:|---:|
| Heo Hiệp Sĩ | 54.59 / 8.29 | 80.17 / 52.40 |
| Cổ Thụ | 36.45 / 13.25 | 121.31 / 46.04 |
| Sói Đêm | 24.02 / 8.10 | 87.89 / 51.68 |

## nen_turtle_trum

[Lượt 1](../goc/nen_turtle_trum-1.png) [prompt](../goc/nen_turtle_trum-1.json)

Mai nứt rất lớn tại rìa phải. Chú ý cành đen ở góc và vệt sáng sát ngoài thanh lượt.

| So với nền phía sau | Tương phản nhân vật / nền | Bão hòa nhân vật / nền |
|---|---:|---:|
| Heo Hiệp Sĩ | 54.59 / 6.87 | 80.17 / 48.01 |
| Cổ Thụ | 36.45 / 13.15 | 121.31 / 48.57 |
| Sói Đêm | 24.02 / 6.23 | 87.89 / 50.42 |
