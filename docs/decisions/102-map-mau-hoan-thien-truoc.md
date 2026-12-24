# 102 — Map 2D: vẽ mẫu hoàn thiện trước, rồi mới tách vật rời

**Ngày:** 2026-12-23 · **Trạng thái:** chủ dự án đề xuất hướng; chạy thử trọn vòng ở Bìa Rừng trước khi áp cho các map còn lại.

## Vì sao
40 map dựng từ tranh nền cộng vật rải bằng script. Không map nào có hình hoàn thiện để làm theo, nên vật chắn hở,
khu ẩn trông giả, bãi trống. Chủ dự án khoanh 7 chỗ hỏng chỉ riêng ở Bìa Rừng.

## Quyết định
1. Mỗi map có **mẫu hoàn thiện** được chủ dự án duyệt, trước khi vẽ bất kỳ vật rời nào.
2. Mẫu vẽ trên tranh nền có sẵn và **ảnh hướng dẫn** do `scripts/art/map2d/mock_guide.py` xuất từ `maps.json`.
3. Vật rời vẽ riêng theo danh sách tách từ mẫu, không cắt từ mẫu.
4. Ghép xong phải đặt cạnh mẫu để so trước khi gửi duyệt.
5. Cỡ quái luôn lấy từ `balance.json` (decision 090), không ghi tay trong hồ sơ cảnh.

Quy trình đầy đủ: `docs/maps/MAP_2D_STANDARD.md` §5.

## Làm mẫu cho cả bộ (chủ dự án, 2026-12-23)
Bìa Rừng đã chạy trọn vòng và được duyệt. Áp cho 39 map còn lại, trừ Rừng Sâu là map chuẩn:
1. Codex vẽ mẫu cho **cả 39 map**, mỗi map một bức, theo `PROMPT-TOAN-BO.md` và `de-bai.md` từng map (do `mock_brief.py` xuất). Duyệt một lần ở cuối.
2. Khu nào đủ mẫu thì lọc ngay, không chờ cả 39 (chủ dự án, 2026-12-24). Từ mẫu, Claude liệt kê vật **đạt / chưa đạt** so với kho có sẵn, gộp vật dùng chung theo khu.
3. Codex vẽ các vật chưa đạt.
4. Claude ghép lần lượt các map đã đủ vật.

## Mẫu Bìa Rừng
Ngày 2026-12-23 chủ dự án duyệt mẫu 2, thêm hoa và nấm theo mẫu 1.

## Rương Bìa Rừng (chủ dự án duyệt 2026-12-23, đã đưa vào `maps.json`)
- Dời rương gỗ `chest_f1_meadow` từ (24, 7) sang đồi sồi (50, 8). Giữ id.
- Thêm một rương bạc cho nhóm Tinh Anh ở (57, 22), theo decision 092 (Tinh Anh canh 1 rương bạc). Id mới `chest_f1_elite`, bảng rơi `treasure_forest` như các rương bạc khác của Rừng.

Save cũ: rương gỗ đã mở vẫn là đã mở; rương bạc mới hiện ra ở trạng thái chưa mở.
