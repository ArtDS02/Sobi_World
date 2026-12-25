# 107 — Mở đủ 8 khu Adventure trong bản 1.0

Ngày: 2026-12-25. Chủ dự án: "mở đủ 8 khu trong bản 1.0 luôn". Đây là lần duyệt riêng mà decision 101 yêu cầu.

## Quyết định
1. Game thật có 41 bản đồ, 8 khu, 69 loài: thêm Thành Đèn Tắt, Thung Lũng Không Ngủ, Đỉnh Giông Trôi, Đảo Mai Rùa (20 bản đồ) và ba nhánh
   phụ (hai ở Bờ Biển, một ở Tàn Tích). Chỉ còn một thế giới: bỏ `reviewScope.json`, `reviewBalance.ts` và bộ lọc nội dung.
2. Thứ tự mở khóa theo `zones.json` (cấp thế giới và khu phải hạ trùm trước), không đổi so với bản duyệt:
   Đỉnh Giông sau Núi, Đảo Mai Rùa sau Bờ Biển, Thành Đèn Tắt và Thung Lũng Không Ngủ sau Tàn Tích.
3. Số liệu cân bằng thử nay nằm thẳng trong `content/adventure/`. **Tàn Tích dễ hơn bản cũ**: quái yếu hơn, nhóm thường tối đa hai con,
   lính hộ tống đổi loại. Hai khu cuối dành cho đội cấp 28–30.
4. Các khu mới không có hình cổ điển, nên luôn vẽ bằng tranh dù cài đặt chọn kiểu nào.
5. Gói tranh `public/assets/maps2d/` 57 → 108 MB.
6. Sự kiện `event_draft_*` đổi thành tên chính thức (`event_clock_winder`, `event_fountain_keeper`, `event_dream_mender`,
   `event_cloud_herder`, `event_shell_guide`). Các ID này chưa từng phát hành nên không cần di trú.

## Save
Phiên bản save không đổi. Khu, trùm đã hạ, rương đã mở giữ nguyên. Đội đang đứng ở ô nay thành tường được đưa ra chỗ đứng được gần nhất
(`settleWalker`). Kiểm bằng `tests/unit/adventureOpenRegions.test.ts` và một save thử của bản cũ: nạp vào không khác chi tiết nào.

## Cân bằng (mô phỏng, 30 chuyến mỗi đội, trang bị thường)
Tỉ lệ xong chuyến từ cấp thấp đến cấp cao của khu:

| Khu | Đội khởi đầu | Đội khác qua được |
|---|---|---|
| Tàn Tích | 43 → 97% | Ám + Quang 17 → 90% |
| Bờ Biển | 30 → 100% | |
| Đỉnh Giông Trôi | 47 → 100% | |
| Đảo Mai Rùa | 100% | đội nhiều đỡ đòn 0 → 67–77% |
| Thành Đèn Tắt | 97–100% | đội nhiều đỡ đòn 67–93% |
| Thung Lũng Không Ngủ | 47–67% | đội nhiều đỡ đòn 77–90% |

Đội lệch (ba con đánh, không đỡ, không hồi) thua, đúng ý đồ. Tiền mỗi chuyến tăng dần theo khu: Tàn Tích 215–299, Bờ Biển khoảng 272,
Đỉnh Giông 341–442, Mai Rùa 393–530, Đèn Tắt 499–693, Không Ngủ 616–630. Vết Nứt có thêm loài mới nhưng độ sâu và tiền không đổi
(`npm run sim:rift`).

## Sấm ở Đỉnh Giông
Vẽ tia sét làm đứng game khoảng 1,5–3 giây khi mở map. Nay làm mờ một lần cho cả tia thay vì từng đoạn, hình như cũ.

## Chưa kiểm
Cảm giác chơi thật của người, máy có card đồ họa yếu, bản cài Electron. Lỗi sập còn mở (`docs/maps/LOI_SAP_MAP_2D.md`).
