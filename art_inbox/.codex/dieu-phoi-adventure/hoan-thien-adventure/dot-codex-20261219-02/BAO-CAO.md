# Phiên 19/12 · Chờ chủ · chưa đủ §0

✅ **Đã làm**
Kiểm G0, phân xử G1, thử G2, G4 và G5, chuẩn bị sáu tranh cũ của G6. Mốc đầu 98a687a7. Commit db6cc55a gồm mốc và phân xử. Commit kế tiếp trên ui-popup-standard có tiêu đề “art(adventure): lập gói duyệt bộ trận và kiểm ba ca bản đồ”. Tra hash bằng git log, không push. Không thay dữ liệu game.

|Nhóm|Tổng|Tích hợp trước → sau|Khóa trước → sau|Dừng trước → sau|Chờ duyệt hiện tại|
|---|---:|---:|---:|---:|---:|
|A|41|0 → 0|6 → 6|0 → 1|13|
|B|41|0 → 0|4 → 4|0 → 4|5|
|C|9|0 → 0|0 → 0|0 → 0|1|
|D|415|0 → 0|0 → 0|0 → 0|0|
|E|113|0 → 0|1 → 1|2 → 2|0|
|F|89|0 → 0|0 → 0|0 → 0|81|
|G|81|0 → 0|0 → 0|0 → 0|0|
|H|81|0 → 0|0 → 0|0 → 0|0|
|I|10|0 → 0|0 → 0|0 → 0|0|
|J|30|0 → 0|0 → 0|0 → 0|0|
|K|2|0 → 0|0 → 0|0 → 0|0|
|L|16|0 → 0|0 → 0|0 → 0|0|
|M|10|0 → 0|0 → 0|0 → 0|0|
|N|3|0 → 0|0 → 0|0 → 0|0|
|Tổng|941|0 → 0|11 → 11|2 → 7|100|

Trước là sổ G0 quy đổi sang trạng thái mới, sau là cuối phiên. 51 dòng đã duyệt từ sổ cũ giữ phạm vi cũ, gồm nhận diện. 772 dòng chưa làm theo bộ cổng mới vẫn lưu kết quả cũ. 923 dòng chưa cuối. Không tính sản phẩm mẫu cũ là tích hợp theo §0 nếu thiếu chứng cứ.

📁 **File thay đổi chính**
[Sổ](../so-trang-thai.json) · [Lượt](../so-luot.json) · [Trạng thái](../TRANG-THAI.md) · [Cổng](kiem/cong-kiem.json) · [Phân xử](tran/phan-loai.tsv) · [Xem sửa](XEM-SUA.html) · [Hình học](map/phan-loai.tsv). Trường dot_nguon làm gốc cho bằng chứng kế thừa, trường soi mới tính từ thư mục phiên. Lịch sử SHA và các ca lỗi cũ giữ riêng.

|ID|Lượt trong phiên|Lũy kế|Còn|Ảnh gốc · prompt tích hợp imagegen|
|---|---:|---:|---:|---|
|B/map_coast_cove |1|3/3|0|[PNG](map/map_coast_cove/goc/U82-3.png) · [prompt](map/map_coast_cove/prompt.json)|
|B/map_mountain_foot |1|2/3|1|[PNG](map/map_mountain_foot/goc/U82-2.png) · [prompt](map/map_mountain_foot/prompt.json)|
|B/map_coast_beach |1|3/3|0|[PNG](map/map_coast_beach/goc/U82-3.png) · [prompt](map/map_coast_beach/prompt.json)|
|F/soot_cat idle|1|3/3|0|[PNG](tran/soot_cat/goc/soot_cat_corr_idle_sheet-3.png) · [prompt](tran/soot_cat/prompt.txt)|

Bốn lượt bằng imagegen tích hợp. Chỉ Mèo Muội còn cần T9 cho bản mới, 0 lượt idle còn lại. Sơ đồ vật liệu giải mã về từng lớp sai 0 pixel. Thay câu tô đè theo xác nhận chủ trong phiên. Chân Núi còn 1, M4 buộc giữ khi trượt. Bãi và Vịnh đều 0. Lô còn đóng, không dùng lại 13 lượt ngoại lệ. Lượt khác theo từng sheet trong sổ, không cộng dồn lượt nhóm với lượt từng ảnh.

🧪 **Đã kiểm tra**
- 941 ID, 81 hồ sơ, 3.848 khung, 1.312 điểm phát, 356 tệp cách ly và 167 SHA đợt trước. [P1](kiem/p1.json) tái hiện 26/26 bằng pixel RGBA và biên trái, không đổi 1.587 đối chứng. Không chạy xuất đè.
- A 0, A2 0, B 143, C 4, D 0, chưa phân xử 13 trên 160. Ngoài bảng là D cho chain_censer cast ô 3, chân đặc y448 và alpha mờ y491. Không miễn T4. Từng hàng ghi tọa độ, nền đỏ và sáng, chồng idle cùng pha và hai ô kề. Biên chân và tỷ lệ không cùng khớp ở các ca lệch. Không thấy đủ bốn ô sai cùng tỷ lệ hai chiều để xuất lại. Không có bản sửa A/A2 phải tái kiểm.
- [Mèo Muội](BRIEF.md) cờ T6 cả bốn ô do ô 4. [Bản mới](tran/soot_cat/soi.png) T1–8 không còn cờ, T7 miễn do không điểm phát, tỷ số bước 4→1 khoảng 0,564. Chủ kết luận T9 bên phải. Bản cũ giữ nguyên.
- [Kiểm trang](kiem/trang.json) phát đầu, cuối, cặp Mèo Muội và xuất JSON rỗng. Không đánh dấu thay chủ.
- G4 quét 41 map. 13 bản sao đủ C20–24, thin5 chính, atlasCheck và kiểm tia độc lập. [Nước và cầu](kiem/u6.json) giữ nguyên lưới. 0 ô terrain đổi. Không sửa U8.2. Bãi dùng bản phụ đã có. Giữ các map khóa và coi sáu map có cửa tới Bìa Rừng, Đầm Sương, Cổng Tàn Tích hoặc Đỉnh Dung Nham là phụ thuộc khi chưa có xác nhận khác. Bãi là ca thử chỉ định rõ. Giữ nhóm Đỉnh Giông Trôi.
- npm run check xanh, 235 tệp, 2.899 bài. Chưa làm assets:release, e2e, ảnh game, nghiệm thu runtime hoặc rà IP toàn game. Cổng N đánh dấu chua_kiem cho phần chưa chứng minh trong game. Ảnh xám có biên là đối chiếu sơ đồ, chưa phải ảnh va chạm trong game.

⚠️ **Vấn đề / quyết định đã tự đưa ra**
1. M5 0/3. [Chân Núi](map/map_mountain_foot/sau-luot.json) tại (56,875 / 32,875) tức (1485,86 / 859,32) px, cận màu 4,07969 ô và [Lab](map/map_mountain_foot/kiem-lab-lat.json) 4,45469 ô cùng dưới 4,5. Cửa nam riêng có cận màu 4,32969 và [Lab](map/map_mountain_foot/kiem-lab.json) 4,78469, hai phép đo khác kết luận. Cả hai rạch thông, chênh bắc 20,67. [Vịnh](map/map_coast_cove/sau-luot.json) túi phụ 3,40782 ô và [Lab](map/map_coast_cove/kiem-lab-lat.json) 3,43386 ô cùng dưới 4. Hõm x310–361 y867–900 nằm trên vách dưới điểm kích hoạt, chờ xác nhận. [Bãi](map/map_coast_beach/sau-luot.json) 421 lát chuẩn, 104 lát ao và 72 lát cửa qua bề rộng, vân xiên lặp. Áp nguyên văn ngưỡng cam §5 cho cả hai nền biển bắt cả cát ấm, Bãi 98,86%, Vịnh 85,90%. Không bỏ cổng hoặc tự duyệt. Khoảng lệch màu thô có thể bắt nhầm đốm sáng. Không coi các cực trị đó là sai va chạm đã xác minh.
2. Giữ lại bản a Thành Chìm để đối chứng lỗi C21, bản b đổi bờ đã qua. Loại bản Quảng Trường Đài Cạn vì mặt cầu 4 ô thiếu 0,3, còn chạm vùng tâm 2×2 tại (1167,368). Không đổi cầu. Thác Rêu 3/3 từ sổ cũ, giữ chờ chủ.
3. T9 còn chờ, 13 khung chưa phân xử và T4 riêng vẫn chặn việc nhận dù đã xem. Không chép vào bộ chính khi thiếu cổng.

👉 **Chủ dự án cần kiểm tra**
- [T9](../duyet/DUYET-T9.html) mục 1–139 khoảng 16–22 phút, cả bộ 110–145 phút. Mục 138 là Mèo Muội. Đợi ba vòng mỗi tốc độ rồi chọn 1/2/3. [Cách ly](../duyet/DUYET-CACH-LY.html) 3–5 phút, Đạt là xác nhận giữ 356 tệp ngoài game.
- [CP3](../duyet/DUYET-CP3.html) 12–18 phút, [CP4](../duyet/DUYET-CP4.html) 6–10 phút. Không có ảnh game trước tích hợp. Mục hình học và tranh xét riêng.
- Bấm Xuất kết quả trên mỗi trang, đặt duyet-*.json vào thư mục duyet, gửi “tiếp tục”. Có thể gửi từng phần.

➡️ **Bước tiếp theo**
Kiểm mốc và SHA, chạy khô rồi nhập từng phiếu bằng [nhap_t9.py](cong-cu/nhap_t9.py) từ gốc dự án với đường dẫn phiếu và --nhap. T9 chỉ nhập dòng chủ đã bấm đúng phiên bản, Mèo Muội chỉ ghi bản mới. Duyệt thiếu giữ chờ. Chọn một loài đủ điều kiện trước G3. Giữ G6–G7 đến khi đủ M5 và CP3.

Phép đo kiểm chéo Lab lấy cực đại gradient cách mỗi biên sơ đồ tối đa 0,75 ô, làm mịn 1 / 1,5 / 2,5 px. Trừ hai pixel từ trị nhỏ nhất. Với cửa nam lấy 24 hàng, với lát chuẩn có cờ màu lấy mẫu dọc pháp tuyến mỗi 1/96 ô. Giữ kết quả thô trong kiem-lab*.json từng ca.
