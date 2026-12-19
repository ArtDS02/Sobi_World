# QĐ6 · Dung lượng ảnh trận

**Đề xuất C nếu ưu tiên dung lượng phát hành.** Giữ PNG gốc cho sản xuất. WebP 90 giảm 77,70% số byte, có mất chi tiết nhỏ và tăng thời gian nạp. Nếu yêu cầu khớp từng pixel thì A giữ nguyên RGBA. Chưa áp dụng phương án nào. Tối ưu tệp phát hành không làm nhỏ các commit cũ. Không push hay sửa lịch sử.

## Tổng đã mã hóa và đo trên 3.720 tệp tại 953696d6

|Phương án|Byte|MB|MiB|Giảm|Nạp trận (ms)|SSIM thấp nhất|ΔE00 TB lớn nhất|
|---|---:|---:|---:|---:|---:|---:|---:|
|Gốc|990,161,814|990.16|944.29|0.00%|46.9|1.00000|0.000|
|A · PNG tối ưu|962,733,970|962.73|918.13|2.77%|47.2|1.00000|0.000|
|B · PNG cỡ hộp × 2|876,251,945|876.25|835.66|11.50%|46.1|0.99664|0.655|
|C · WebP 90|220,838,974|220.84|210.61|77.70%|55.0|0.97328|1.750|

Phần QĐ4 thêm 128 PNG (31.84 MiB) được tách ngoài bảng. Tổng 3.848 PNG hiện là 976.13 MiB. Đơn vị MB = 10⁶ byte, MiB = 2²⁰ byte. Dung lượng là số byte của tệp, không phải kích thước gói cài, VRAM hay Git.

- A dùng Pillow optimize, mức 9, giữ gốc nếu tệp mới lớn hơn. Kiểm từng byte RGBA sau giải mã trên cả 3.720 ảnh. C dùng WebP chất lượng 90, method 4, alpha trùng trên cả lô. Phaser nạp được đủ 168 texture WebP của ba loài qua Electron.
- B lấy trần 2 × max(u.width, u.height) tại 1920 × 1080, giới hạn bằng cỡ gốc, lọc Lanczos, PNG mức 6. 1.536 ảnh có hộp đo thật, 848 ảnh giảm cỡ. Giữ nguyên 2.184 ảnh của 46 loài chưa có trận ở mốc gốc. Không ngoại suy cỡ từ loài khác. Đây là hộp thiết kế, chuyển động và hệ số riêng của trùm có thể làm hình lớn hơn. Hệ số điểm phát và chân được nhân theo cỡ mới trong máy chủ thử.
- Rêu Con 190,390625 px → 381/512. Sói Đêm 570,71875 px → giữ 512/512. Cổ Thụ 382,390625 px → 765/1024. Hai pha trùm dùng cùng hộp.

## So trong trận dev 1920 × 1080

![Gốc, A, B, C từ trái sang phải](game6/so.png)

|Ảnh gốc cỡ màn hình|Khung|MiB|Trung vị ms|Khoảng ms|Pixel thân|SSIM|ΔE00 TB|P95|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|[Rêu Con · O](game6/mossling-o.png)|44|9.20|46.3|34.8–47.5|7304|1.00000|0.000|0.000|
|[Sói Đêm · O](game6/forest_wolf-o.png)|44|6.87|39.6|36.9–67.4|69592|1.00000|0.000|0.000|
|[Cổ Thụ Giận Dữ · O](game6/old_treant-o.png)|80|54.44|78.0|73.4–97.1|46013|1.00000|0.000|0.000|
|[Rêu Con · A](game6/mossling-a.png)|44|9.02|45.9|36.1–232.6|7304|1.00000|0.000|0.000|
|[Sói Đêm · A](game6/forest_wolf-a.png)|44|6.72|40.4|38.0–42.9|69592|1.00000|0.000|0.000|
|[Cổ Thụ Giận Dữ · A](game6/old_treant-a.png)|80|53.16|82.6|71.2–94.0|46013|1.00000|0.000|0.000|
|[Rêu Con · B](game6/mossling-b.png)|44|5.42|35.9|35.0–47.2|7304|0.99664|0.655|1.679|
|[Sói Đêm · B](game6/forest_wolf-b.png)|44|6.87|42.0|37.3–47.0|69592|1.00000|0.000|0.000|
|[Cổ Thụ Giận Dữ · B](game6/old_treant-b.png)|80|33.90|55.4|52.8–64.7|46013|0.99702|0.609|1.452|
|[Rêu Con · C](game6/mossling-c.png)|44|2.08|51.5|45.6–103.3|7304|0.97328|1.750|4.037|
|[Sói Đêm · C](game6/forest_wolf-c.png)|44|1.54|48.8|39.0–54.3|69592|0.97860|1.020|2.137|
|[Cổ Thụ Giận Dữ · C](game6/old_treant-c.png)|80|13.90|100.6|95.4–105.7|46013|0.98719|1.716|3.603|

Mỗi lần bắt đầu một trận 1 địch, đợi hình hiện, hàng tải rỗng và hai nhịp trình duyệt. Game nạp bốn ảnh nghỉ khi vào trận. Đo trong phiên Electron đã mở, cache HTTP tắt cho tệp thử, giải phóng texture giữa các lần, cổng cục bộ. Chụp ở lượt khởi động, sau đó đảo thứ tự bốn vòng, 12 lần mỗi phương án. Không tính thời gian mở ứng dụng. Dao động nhỏ chưa đủ kết luận phương án nào nhanh hơn.

So trên ảnh màn hình cùng ô nghỉ 1, khóa tư thế để giữ tỉ lệ và vị trí. Chiếu alpha gốc theo chiều lật của Phaser, lấy alpha > 240 và co ba pixel, SSIM RGB cửa sổ 7×7 và CIEDE2000 trong vùng đó. A trùng. B hơi mềm trên rêu. C đổi nhẹ tông ở lá và vỏ cây. Không đánh giá mọi tư thế, viền mờ hoặc máy yếu qua ba ảnh này.

[Số byte 168 ảnh](mau.json) · [3.552 ảnh còn lại](khac.json) · [thời gian và URL thử](game6/timing.json) · [chênh ảnh](game6/ssim.json) · [mã hóa](../cong-cu/nen6.py) · [thử dev](../cong-cu/thu6.mjs)
