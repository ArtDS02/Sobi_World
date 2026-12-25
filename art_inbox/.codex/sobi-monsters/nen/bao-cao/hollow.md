# Gói F · The Hollow · nền trận

Chủ dự án cho dùng ảnh tran-trum.png trong nen/bao-cao/trong-game để xác định vị trí heo, trùm và giao diện. Ảnh Rừng giữ góc máy, hai nền Rừng đã duyệt giữ chất vẽ, hai MASTER giữ độ tương phản, khóa khu giữ vật liệu và màu. Ghép các nguồn thành năm tệp đúng thứ tự mà không giảm độ phân giải. Tệp ảnh xuất không chứa lớp giao diện, nhân vật hay chữ. Chưa kiểm trong game.

| Nền | Chọn / đã dùng | Tự chấm | Kích thước gốc | Ảnh kiểm |
|---|---:|---:|---|---|
| [nen_hollow_trumcuoi](../chon/nen_hollow_trumcuoi.png) | 2/2 | 8.6/10 | 1672×941 | [1600×900](nen_hollow_trumcuoi-ghep.png) · [640×360](nen_hollow_trumcuoi-ghep-640.png) · [Đo](nen_hollow_trumcuoi-do.json) |
| [nen_hollow_canve](../chon/nen_hollow_canve.png) | 3/3 | 8.4/10 | 1672×941 | [1600×900](nen_hollow_canve-ghep.png) · [640×360](nen_hollow_canve-ghep-640.png) · [Đo](nen_hollow_canve-do.json) |

Hai nền xuất 1600×900 bằng cắt nguyên pixel. Cận vệ cắt từ (36,41), mép sân y=391/409/419 theo phân vị 10/50/90. Trùm cuối cắt từ (36,5), mép sân y=403. Mạch tím và đá gai ở rìa, đất trôi trong sương. Heo, sói và Cổ Thụ rõ ở cả hai cỡ, sương sau trùm sáng, nét vẽ mềm. Cả hai đạt sáu tiêu chí kiểm tĩnh. Không chữ hay sinh vật trên bản xuất.

Đo trên đúng vùng alpha trên 128 của nhân vật lúc đặt lên nền. Tương phản dùng độ lệch chuẩn mức xám, bão hòa dùng S trung bình của HSV thang 255. Khung giao diện mờ để thử khoảng trống. Hai quái chỉ quay về phía đội trong ảnh kiểm. Chưa xác nhận chuyển động hay vị trí trong game.

## nen_hollow_trumcuoi

[Lượt 1](../goc/nen_hollow_trumcuoi-1.png) [prompt](../goc/nen_hollow_trumcuoi-1.json) · [Lượt 2](../goc/nen_hollow_trumcuoi-2.png) [prompt](../goc/nen_hollow_trumcuoi-2.json)

Lượt 1 mép sân quá thấp, kể cả bỏ hết 41 px trên vẫn khoảng y=442. Lượt 2 đạt y=403, khe khổng lồ bên phải, 4 + 4 vệt mờ, vệt xanh trái nằm dưới thanh giao diện khi ghép. Kiểm độ che trong game.

| So với nền phía sau | Tương phản nhân vật / nền | Bão hòa nhân vật / nền |
|---|---:|---:|
| Heo Hiệp Sĩ | 54.59 / 8.45 | 80.17 / 60.62 |
| Cổ Thụ | 36.45 / 16.83 | 121.31 / 55.17 |
| Sói Đêm | 24.02 / 8.32 | 87.89 / 56.96 |

## nen_hollow_canve

[Lượt 1](../goc/nen_hollow_canve-1.png) [prompt](../goc/nen_hollow_canve-1.json) · [Lượt 2](../goc/nen_hollow_canve-2.png) [prompt](../goc/nen_hollow_canve-2.json) · [Lượt 3](../goc/nen_hollow_canve-3.png) [prompt](../goc/nen_hollow_canve-3.json)

Lượt 1 thiếu đảo ngược, lượt 2 gạch sáng dưới giao diện, lượt 3 trời tối thoáng và đảo treo tách viền. Cành có thể trông như rễ khi thu nhỏ.

| So với nền phía sau | Tương phản nhân vật / nền | Bão hòa nhân vật / nền |
|---|---:|---:|
| Heo Hiệp Sĩ | 54.59 / 6.24 | 80.17 / 59.24 |
| Cổ Thụ | 36.45 / 27.23 | 121.31 / 48.97 |
| Sói Đêm | 24.02 / 9.85 | 87.89 / 56.83 |
