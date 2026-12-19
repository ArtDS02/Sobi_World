# Adventure · 19/12/2026 · đợt 03 · chưa đủ §0

✅ **Đã làm**

Đối chiếu mốc 7ceb6128, tính giới hạn M5 sau quyết định về cát, dừng nhánh map. Chạy thử bước xuất bộ trận G3 trên bản sao trong bộ nhớ. Commit kế tiếp mốc trên có tiêu đề “art(adventure): tính lại M5 và kiểm bước xuất neo bộ trận”. Không push.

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

Giữ 7 ID dừng theo §1A, gồm Bãi hết 3 lượt. Chỉ thay kết luận kỹ thuật của Bãi từ trượt màu sang chờ CP3. 51 ID đã duyệt theo phạm vi cũ, 772 chưa làm, 923 chưa ở trạng thái cuối.

📁 **File thay đổi chính**

[M5 và đề xuất lượt](map/M5.md) · [Bài học](../../../../../docs/maps/MAP_2D_LESSONS.md) · [Xuất neo](cong-cu/xuat_tran.py) · [Từng hành động](tran/cho-t9.json) · [Cổng](kiem/cong-kiem.json) · [Trạng thái](../TRANG-THAI.md) · [Sổ ID](../so-trang-thai.json) · [Sổ lượt](../so-luot.json).

🧪 **Đã kiểm tra**

- 20 SHA trạng thái, 167 SHA cũ, 81 hồ sơ, 356 đường dẫn cách ly và bốn gói duyệt. npm run check qua 235 tệp, 2.899 bài.
- [Thử một loài](kiem/thu-mot.json) rồi [81 loài](kiem/thu-xuat.json). 3.848 khung và 1.312 điểm phát khớp hồ sơ chuẩn. 26/26 khung sửa tái hiện sai 0 px, 1.587 đối chứng không đổi. Bước xuất riêng gọi neo.py sau khi đặt ảnh ở kích thước cuối, mặc định chạy khô. Chưa nhận bộ mới vào nguồn chính, chưa thay quy trình game.
- 0 lượt cho mọi ID. Qua M4 còn 1 lượt giữ ở Chân Núi, Bãi và Vịnh còn 0. Mèo Muội idle còn 0, 13 ngoại lệ vẫn khóa, M5 chưa mở lô. Không đổi prompt.

⚠️ **Vấn đề / quyết định đã tự đưa ra**

1. M5 tối đa 1/3. Thiếu bề rộng ở Chân Núi và Vịnh. Đề xuất cấp thêm 0 cho Chân Núi, 1 cho Vịnh và 0 cho Bãi trừ khi chủ loại, khi đó đề xuất 1. Chưa dùng lượt nào.
2. [Chưa nhận phiếu JSON](kiem/phieu.json). Chưa thể kết luận màu cát theo CP3. Không suy ra phiếu từ trang HTML. Trong 962 hành động, 74 loài chỉ còn T9 trong T1–T9, 7 loài còn cờ T3 hoặc T4, gồm 13 khung T3 và chain_censer cast ô 3. Chưa tích hợp, chưa nghiệm thu N trong game, e2e, ảnh chụp, assets:release hay rà IP cuối.

👉 **Chủ dự án cần kiểm tra**

Chỉ cần gửi lại tệp đã xuất hoặc chỉ đường dẫn thật. Nếu lựa chọn còn trong trình duyệt, mở đúng trình duyệt cũ và bấm Xuất kết quả. Đặt duyet-*.json vào [duyet](../duyet/). Thời gian nếu duyệt từ đầu gồm [CP3](../duyet/DUYET-CP3.html) 12–18 phút, [T9](../duyet/DUYET-T9.html) 110–145 phút, [cách ly](../duyet/DUYET-CACH-LY.html) 3–5 phút, [CP4](../duyet/DUYET-CP4.html) 6–10 phút.

➡️ **Bước tiếp theo**

Khi nhận “tiếp tục”, kiểm mốc và SHA, nhập phiếu vào bản sao cổng ở đợt mới, đối chiếu ghi chú của chủ. Giữ nguyên các đợt cũ. Ưu tiên một loài đủ điều kiện G3. Nhánh map giữ dừng chờ quyết định.
