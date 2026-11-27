# 088 — Garden 10 khu × 24 ô

**Ngày:** 2026-11-27 · **Trạng thái:** Số khu 5–10 do chủ dự án duyệt (2026-11-27); vòi tưới cấp 6–7 chờ chủ dự án duyệt (sửa được ở Admin)

## Bối cảnh
Decision 028 cho Garden 4 khu × 24 ô (cuối: 96 ô, cấp 16, 90.000). Người chơi hết chỗ mở sau cấp 16 và còn dư tiền, nên cần thêm khu để Garden còn mục tiêu dài hạn đến cấp 44.

## Quyết định
- **10 khu × 24 ô = 240 ô.** Khu 5–10 mở trọn khu, cần cấp thế giới và tiền (đã duyệt): khu 5 = 120 ô, cấp 20, 150.000; khu 6 = 144 ô, cấp 24, 240.000; khu 7 = 168 ô, cấp 28, 380.000; khu 8 = 192 ô, cấp 33, 600.000; khu 9 = 216 ô, cấp 38, 900.000; khu 10 = 240 ô, cấp 44, 1.400.000.
- **Tên khu 5–10:** Đồng Cải Hoa Vàng / Yellow Blossom Field; Ruộng Bậc Thang / Terraced Paddies; Đồi Dâu Đỏ / Red Berry Hill; Bãi Bí Ngô / Pumpkin Flats; Vườn Gió Chiều / Evening Breeze Garden; Thảo Nguyên Mặt Trời / Sunlit Meadow.
- **Vòi tưới thêm 2 cấp (chờ duyệt)**, nhịp như cấp 4–5, giá khoảng ×2,5: cấp 6 = 168 ô, 80.000 + 80 vảy, 12 ngọc trai, 12 bánh răng cổ; cấp 7 = 240 ô, 200.000 + 120 vảy, 18 ngọc trai, 18 bánh răng cổ.
- **Cảnh:** không art mới. `zoneTints` thêm 6 màu code (cách mọi màu trước ≥ 10 ΔE, có test); landmark dùng lại 4 cảnh cũ theo vòng (`sceneryForZone(z)` = landmark `(z mod 4) + 1`). Cảnh riêng khu 5–10 ghi `docs/ASSET_TODO.md`.

## Save không đổi
Ô đất vẫn là một mảng; khu = `floor(chỉ số ô / 24)`; `ZONE_COUNT` tự theo dữ liệu (`ceil(MAX_PLOTS / 24)`). Schema `balance.ts` đã nhận (tăng dần, bội 24), không đổi. Save cũ ≤ 96 ô tải nguyên (test `garden.test.ts`: save 96 ô, ô kế là khu 5 cấp 20 / 150.000).

## Admin
Sửa được qua trang balance (`plotExpansions`, `sprinkler`), không đổi code admin.

## Số đo `npm run sim:week` (seed 7, sau thay đổi)
Bot chơi 7 ngày chỉ tới cấp 5 (ngày 7,3) với 18 ô, nên không chạm khu 5–10: cấp 2 ngày 2,3; cấp 3 ngày 4,3; cấp 4 ngày 5,5; cấp 5 ngày 7,3; Garden mở ngày 4,5 (85 giờ); ô cuối ngày 7 = 18. Ngày mở khu 5 (cấp 20) nằm ngoài tuần mô phỏng.

## Hệ quả
Test cập nhật: `garden.test.ts` (ZONE_COUNT 10, khu 5 cần cấp 20 / 150.000, save 96 ô), `gardenUi.test.ts` (tên khu 10, khóa khu 5 và 9, vòi cấp 6–7), `rankScenery.test.ts` (mọi khu có cảnh, 6 màu), `plotSkins.test.ts` (số khu).
