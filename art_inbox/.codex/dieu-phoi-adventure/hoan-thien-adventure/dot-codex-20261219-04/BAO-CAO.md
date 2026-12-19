# Adventure · đợt 04 · 19/12/2026 · chưa đủ §0

✅ **Đã làm**

Kiểm mốc 2539947e, 33 SHA, 167 SHA cũ, 81 hồ sơ và 356 tệp cách ly. Kiểm phiếu, thử khô G3 và dùng 2 lượt được cấp riêng. Commit ngay sau mốc trên mang tên “art(adventure): thử nhận bộ trận và kiểm lại Chân Núi, Vịnh”. Không push.

|Nhóm|Tổng|Tích hợp trước → sau|Khóa trước → sau|Dừng trước → sau|Chờ duyệt trước → sau|
|---|---:|---:|---:|---:|---:|
|A|41|0 → 0|6 → 6|1 → 1|13 → 13|
|B|41|0 → 0|4 → 4|4 → 4|5 → 5|
|C|9|0 → 0|0 → 0|0 → 0|1 → 1|
|D|415|0 → 0|0 → 0|0 → 0|0 → 0|
|E|113|0 → 0|1 → 1|2 → 2|0 → 0|
|F|89|0 → 0|0 → 0|0 → 0|81 → 81|
|G|81|0 → 0|0 → 0|0 → 0|0 → 0|
|H|81|0 → 0|0 → 0|0 → 0|0 → 0|
|I|10|0 → 0|0 → 0|0 → 0|0 → 0|
|J|30|0 → 0|0 → 0|0 → 0|0 → 0|
|K|2|0 → 0|0 → 0|0 → 0|0 → 0|
|L|16|0 → 0|0 → 0|0 → 0|0 → 0|
|M|10|0 → 0|0 → 0|0 → 0|0 → 0|
|N|3|0 → 0|0 → 0|0 → 0|0 → 0|
|Tổng|941|0 → 0|11 → 11|7 → 7|100 → 100|

Các số trước và sau giữ nguyên. 772 chưa làm, 51 đã duyệt theo phạm vi cũ, 923 chưa ở trạng thái cuối.

📁 **File thay đổi chính**

[Trạng thái](../TRANG-THAI.md) · [Sổ ID](../so-trang-thai.json) · [Sổ lượt](../so-luot.json) · [Cổng](kiem/cong-kiem.json) · [M5](map/m5.json) · [G3](tran/thu-nhan.json) · [Bài học](../../../../../docs/maps/MAP_2D_LESSONS.md).

|Ca|Lượt mới|Còn|Bản gốc và nội dung thay duy nhất|
|---|---:|---:|---|
|Chân Núi|1, tổng 3/3|0|[PNG](map/map_mountain_foot/goc/U82-3.png) · [bờ đá](map/map_mountain_foot/BRIEF.md) · [prompt](map/map_mountain_foot/prompt.json)|
|Vịnh Đắm Tàu|1, tổng 3/3 + 1/1 riêng|0|[PNG](map/map_coast_cove/goc/U82-4.png) · [túi tây](map/map_coast_cove/BRIEF.md) · [prompt](map/map_coast_cove/prompt.json)|
|Bãi Vỏ Sò|0, tổng 3/3|0 thường|Chỉ cấp thêm 1 khi có phiếu CP3 loại vì vân xiên. Nếu đạt giữ nguyên.|

Cả hai dùng imagegen tích hợp. Mỗi ảnh thực tế 1672×941, prompt yêu cầu 2048×1152. Đo theo kích thước thật, giữ nguyên PNG. Các ID khác không dùng lượt, Mèo Muội idle hết lượt. 13 ngoại lệ cũ vẫn khóa.

🧪 **Đã kiểm tra**

- M1–M3 ghi sổ trước từng lượt, giải mã sai 0 px, 438 và 267 lát khớp tia độc lập, dư nhỏ nhất 0,3125 ô. C20–24 sơ đồ giữ nguyên. Từng tranh đo thêm 72 lát cửa. Lab kiểm chéo được 433/510 và 251/339 lát có đủ hai biên trong phạm vi dò, gồm tất cả các lát có cờ màu. N1–16 ghi riêng phần chưa kiểm trong game.
- [Mèo Muội](tran/thu-meo.json) thử trước. 4 khung thay trong 44 khung có cùng dữ liệu hồ sơ. Sau đó kiểm phương án nhận 3.848 khung, 962 hành động của 81 loài. Đối chiếu SHA của 10 ảnh sleep/prowl trong 5 hồ sơ ngoài bộ trận. Không thay đổi nguồn. npm run check qua 235 tệp, 2.899 bài. Chưa chạy e2e, assets:release, ảnh game hoặc rà IP cuối.
- Kiểm 16 đường dẫn và phiên bản trang CP3 bổ sung, thử phiếu rỗng, từ chối sai phiên bản và sai ID. Không tự điền kết quả.

⚠️ **Vấn đề / quyết định đã tự đưa ra**

1. Chưa nhận tệp JSON trong duyet. Chưa có dòng chủ duyệt T9 và cách ly để nhận một loài. 74 loài chỉ chờ T9 trong nhóm T1–T9, 7 loài còn cờ T3/T4. Phiếu cũ không áp cho tranh mới.
2. Vịnh trượt ở (1,25 / 10,5) ô, cận dưới [màu](map/map_coast_cove/sau-luot.json) 3,48594 và [Lab](map/map_coast_cove/kiem-lab-lat.json) 3,45469 dưới 4. [Nước lấn đá đông bắc](map/map_coast_cove/hoc-sang.png) ở (1302,179) px. Hõm vẫn ở vách dưới bãi. Không áp trần cam cho cát.
3. Chân Núi trượt §5.6 do khối đất bo x18–163 y333–477 và vân xiên. [Phép đo màu](map/map_mountain_foot/sau-luot.json) có 44 lát cảnh báo. [Lab](map/map_mountain_foot/kiem-lab-lat.json) không xác nhận thiếu rộng ở các lát này. Hai rạch nham liền, cam 1.602/905.093, mép bắc 20,67. Không tự bỏ cờ.
4. M5 tối đa 1/3. Dừng nhánh map. Không đề xuất lặp nguyên prompt. Nếu mở lại, đề xuất 1 lượt Chân Núi tập trung phá khối bo và 1 lượt Vịnh sau khi xử lý được dự phòng đầu túi và vùng đá. Hai lượt này chưa được cấp. Bãi theo điều kiện chủ đã giao.

👉 **Chủ dự án cần kiểm tra**

Ưu tiên gửi trực tiếp JSON [T9](../duyet/DUYET-T9.html) và [cách ly](../duyet/DUYET-CACH-LY.html), rồi [CP3 cũ](../duyet/DUYET-CP3.html) và [CP4](../duyet/DUYET-CP4.html). Nếu đã xuất thì không cần duyệt lại. [CP3 mới](../duyet/DUYET-CP3-04.html) 2–4 phút để phản hồi 2 tranh mới. Đặt duyet-*.json vào [duyet](../duyet/) hoặc đính kèm trực tiếp rồi gửi “tiếp tục”.

➡️ **Bước tiếp theo**

Kiểm mốc rồi nhập trên bản sao cổng đợt mới. Dùng validate và apply trong [nhap.py](cong-cu/nhap.py) cho cả cp3-04. Không chạy lại hàm ghi ở đợt cũ. Ưu tiên một loài đủ điều kiện G3. Không mở lô map.
