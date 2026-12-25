# Adventure · Đợt 05 · 19/12/2026

## ✅ Đã làm

**Chưa đủ §0.** Mốc đầu f442e6f6 trên ui-popup-standard. Đã ghi nguyên văn hai quyết định, giữ 356 tệp ngoài game, áp dụng ủy quyền và ngừng chờ JSON. Phiếu chủ đến sau vẫn được ưu tiên.

|Nhóm|ID|Tích hợp|Khóa|Dừng|Đã duyệt|Đạt kỹ thuật|Chờ duyệt|Chưa làm|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|A|41|0 → 0|6 → 6|1 → 35|0 → 0|0 → 0|13 → 0|21 → 0|
|B|41|0 → 0|4 → 4|4 → 36|1 → 1|0 → 0|5 → 0|27 → 0|
|C|9|0 → 0|0 → 0|0 → 8|1 → 1|0 → 0|1 → 0|7 → 0|
|D|415|0 → 0|0 → 0|0 → 383|32 → 32|0 → 0|0 → 0|383 → 0|
|E|113|0 → 0|1 → 1|2 → 112|0 → 0|0 → 0|0 → 0|110 → 0|
|F|89|0 → 32|0 → 0|0 → 3|8 → 54|0 → 0|81 → 0|0 → 0|
|G|81|0 → 0|0 → 0|0 → 72|9 → 9|0 → 0|0 → 0|72 → 0|
|H|81|0 → 32|0 → 0|0 → 3|0 → 46|0 → 0|0 → 0|81 → 0|
|I|10|0 → 0|0 → 0|0 → 2|0 → 8|0 → 0|0 → 0|10 → 0|
|J|30|0 → 0|0 → 0|0 → 30|0 → 0|0 → 0|0 → 0|30 → 0|
|K|2|0 → 0|0 → 0|0 → 2|0 → 0|0 → 0|0 → 0|2 → 0|
|L|16|0 → 0|0 → 0|0 → 16|0 → 0|0 → 0|0 → 0|16 → 0|
|M|10|0 → 0|0 → 0|0 → 0|0 → 0|0 → 10|0 → 0|10 → 0|
|N|3|0 → 0|0 → 0|0 → 0|0 → 0|0 → 3|0 → 0|3 → 0|
|Tổng|941|0 → 64|11 → 11|7 → 702|51 → 151|0 → 13|100 → 0|772 → 0|

Số trước → sau. 64 ID tích hợp là 32 bộ F và 32 hồ sơ H tương ứng. 702 ID dừng gồm cả các mục phụ thuộc B4, không phải 702 ảnh hỏng. 164 ID chưa ở trạng thái cuối gồm 151 đã duyệt theo phạm vi và 13 hồ sơ M–N đã đối chiếu. Hồ sơ, nhóm và ID tham chiếu không cộng thành số ảnh. Không chuyển phê duyệt thành tích hợp để đủ chỉ tiêu.

- 0128c891 duyệt 74 bộ đầu, nhận bốn khung nghỉ Mèo Muội.
- 84863339 thử Rêu Con, nối điểm phát theo khung.
- 24096b89 nối 31 bộ tiếp theo, kiểm 512 điểm phát.
- 4d960c87 nhận hi sinh Kỵ Sĩ, so 1.312 điểm phát.
- 0300bf2f nối 46 bộ mở rộng trên sân thử và tách tải ảnh theo trận.
- Mốc sau 0300bf2f ghi hồ sơ kiểm G6–G8 và quyết định 097. Không push, không sửa U8.2 hay save.

## 📁 File thay đổi chính

[Sổ trạng thái](../TRANG-THAI.md) · [941 ID](../so-trang-thai.json) · [lượt](../so-luot.json) · [cổng](kiem/cong-kiem.json) · [lý do theo từng ID](kiem/phu-thuoc.json) · [quyết định 097](../../../../../docs/decisions/097-adventure-khung-va-nen.md) · [bài học §6](../../../../../docs/maps/MAP_2D_LESSONS.md).

[Tranh theo khung](../../../../../src/areas/adventure/ui/battleFrames.ts) · [sân trận](../../../../../src/areas/adventure/scene/battle/BattleScene.ts) · [manifest](../../../../../public/assets/manifest/assets.json) · [đổi đường dẫn](tran/mo-rong/doi-duong.json). Các plan gốc ghi đường dẫn lúc nhận. Chuyển toàn bộ 3.720 ảnh sang props/combat/adventure, giữ nguyên ID và SHA.

## 🧪 Đã kiểm tra

- [T9](tran/duyet.json) đạt 957/962 động tác. Đã xem dải bốn ô và ảnh chồng trên hai nền, kiểm bước, vòng và cờ mở. [Đường chân](tran/chan.json) · [đỏ](tran/chan-0.jpg) · [sáng](tran/chan-1.jpg). Dùng kết quả nhận CP2 thay cho bản Kỵ Sĩ cũ. [Xuất qua neo](../dot-codex-20261219-03/cong-cu/xuat_tran.py) từng qua P1, sai 0 px trên 26 khung, 1.587 đối chứng giữ nguyên. Không chạy xuất lại hàng loạt.
- [88 pha và ảnh](kiem/pha.json) của 78 loài, 930 động tác trọn bộ, 3.720 khung, 1.268 điểm phát. Đủ hành động theo hồ sơ, kể cả pha có ít hơn 11. Sai số lớn nhất dưới 0,000004 px khi thử lật, quay, co và dịch. [Mẫu](tran/mau/enemy_mossling.jpg) · [31 bộ](tran/chinh/soi.jpg) · [46 bộ](tran/mo-rong/soi.jpg). Có 32/33 mã địch hiện dùng bộ mới. 46 bộ chưa có đối tượng gameplay chỉ kiểm BattleScene cô lập.
- [Sân 1280×720](kiem/san.jpg) · [nhật ký](kiem/san.json). Edge chạy ẩn, WebGL, tắt lớp hiệu ứng bổ sung, không có HUD. Sói Đêm đánh 41,43 FPS và tung phép 40,97 FPS ở lần đo riêng. Đủ bốn khung mỗi động tác, giải phóng 16 ảnh khi ra. Số đo thay đổi theo tải máy. Chưa đại diện cho toàn game.
- [395 PNG](vat/du.json) trên hai nền gồm 266 cảnh, 82 vật chung và 47 dáng. V2 khớp 357, thiếu bảng cỡ 38 mẫu. 41 vượt trần thô trước phối màu. V1 chưa soi hết viền 400%, V3/V4 cần nền đích. Chưa sửa ảnh. [8 nền](nen/du.json) 1600×900 khớp gốc theo pixel, thử ba nhân vật trên từng nền và vùng giao diện 640×360. Duyệt tĩnh, chưa đưa vào khu chơi. Hai nền Thung Lũng giữ theo lệnh.
- [Check](kiem/check-g8.log) 235 tệp, 2.899 kiểm thử. [Release](kiem/release.log) đạt. [Build](kiem/build-r2.log) và [E2E](kiem/e2e-r2.log) qua 2/2 trong 41,7 giây. [Hồ sơ M–N](kiem/mn.json) có 11 SHA kết quả khớp, hai tài liệu có mốc thay cho trường SHA trống, bản ZIP 6.753.656.424 byte khớp SHA.
- [Rà IP](kiem/ip.json) trên 426 tệp hoặc phần liên quan, 941 tên, 81 bộ prompt và các lượt mới. Đã xem tranh, bộ trận và các hình đối chiếu. Không phát hiện nghi vấn mới trong phần Adventure kiểm được. Tên hiển thị Cổ Thụ và Rương Giả theo [báo cáo cũ, mục G](../../../../../docs/IP_AUDIT_REPORT.md). Không đổi ID. Không thêm font, âm thanh hay thư viện. Không rà lại vùng bị cấm, không xác nhận pháp lý hay kết luận cho toàn dự án.

## ⚠️ Vấn đề và quyết định

1. **Dừng map B4.** [Chấm lại 16 tranh và 3 lượt U9](map/B4.md). M5 0/3, cần 2/3. Vân xiên ở 153/155, 151/155 và 151/155 mẫu đất. Chưa mở B3b, G7, N1–N16 trong game, đi mọi lối ra, rương và cổng hoặc kiểm save cũ. Không đổi địa hình.
2. **Đã sửa lỗi tải ảnh.** Hai E2E ban đầu hết 30 giây ở Sảnh. Đặt ảnh vào thư mục trận đã được loại khỏi tải chung, chạy lại qua với cùng giới hạn. Không sửa khu khác.
3. **Chưa duyệt ba bộ.** Lư Xích cast 3 còn cờ T4, thân đặc y448 và alpha mờ y491 so với y492. Thầy Tế Bóng Tối cast 3, hurt 1/4, ultimate 4 và Gương Méo hurt 1/3/4 còn T3. Không đủ căn cứ dịch nguyên khối, xuất lại, miễn hay kết luận lỗi ảnh nguồn. Bảo toàn D09 và các khung Claude đã nhận.
4. **Lượt từ Bổ sung 1 là 4.** Chân Núi U9 dùng 3/3, còn 0. Bãi và Vịnh mỗi ca dùng 0/3, cả 6 chưa mở. Giữ 10 lượt U8.2 và 13 ngoại lệ đóng. [Kỵ Sĩ](tran/dark_lamp_knight/sacrifice-2/BRIEF.md) dùng thêm 1, tổng 2/3, chỉ đổi vị trí ủng, đã nhận nên giữ 1. Năm động tác chưa phân xử còn trần số học 2, 1, 2, 1, 2 theo thứ tự trên. Không đủ điều kiện dùng. **Không còn lượt được mở ngay** trong các nhánh đang dừng.

## 👉 Chủ dự án cần kiểm tra

Không cần mở trang duyệt hay gửi JSON. Nếu tự chơi thử, ưu tiên sáu chỗ trong khoảng 5–10 phút.

1. Mở Sảnh và vào Adventure sau khi khởi động lại.
2. Xem Sói Đêm đánh và phát phép về phía heo.
3. Đổi pha Cổ Thụ lúc còn hiệu ứng.
4. Mở Rương Giả, xem tư thế trụ và ngã.
5. Bật giảm chuyển động rồi thoát và vào lại trận.
6. Gặp Thầy Tế Bóng Tối để xem hình cũ khi đứng cạnh bộ mới.

## ➡️ Bước tiếp theo

Chỉ mở lại map khi có quyết định mới thay B4. Cần làm rõ chân trụ hoặc chủ đích chuyển động của ba bộ còn cờ trước khi sửa. Giữ nguyên 46 bộ và 8 nền tĩnh đến khi có nội dung chơi tương ứng. Chưa đủ điều kiện nghiệm thu toàn bộ §0.