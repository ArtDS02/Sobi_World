# 109 — Bản chơi nhẹ hơn, ít RAM hơn, có nhạc riêng từng nơi

2026-12-25. Thuộc kế hoạch phát hành 1.0 chủ dự án đã duyệt.

1. **Nén ảnh lúc đóng gói, không đổi ảnh gốc.** `public/` giữ PNG vì công cụ vẽ đọc chúng. `npm run build` đổi PNG trong `dist/` sang WebP và sửa danh sách ảnh
   (`scripts/build/shrinkArt.py`). Mỗi ảnh được so với gốc trên phần có hình: dưới 36 dB ở mức 90 thì nén mức 96, vẫn dưới thì nén không mất dữ liệu.
   Kết quả: 2.999 ảnh từ 644 xuống 124 MB, bản game từ 976 xuống 497 MB.
2. `verify:build` kiểm thêm: game đọc được danh sách ảnh đã sửa, và mọi file trong đó có thật.
3. **Chỉ nạp ảnh khi cần** (`src/ui/world/lateArt.ts`): nền các khu và skin, nền trận, và ảnh heo không còn nạp hết từ đầu. Nông trại nạp heo đang nuôi trước khi mở
   cảnh, Adventure nạp heo của đội, map nạp trước nền trận của khu và chỉ giữ một nền trận.
4. **Nhạc và tiếng** tổng hợp bằng code (`scripts/art/music*.ts`): 10 bài, 9 tiếng, không vay mượn giai điệu. Nhạc lặp qua Web Audio nên không hở.
   Nông trại vẫn dùng `music_farm`; `music_farm_own` là bài thay thế sẵn sàng nếu quyền của bài cũ không rõ (đổi `FARM_MUSIC` trong `musicChoice.ts`).
5. Thế giới mới vẫn tắt sẵn nhạc và tiếng như trước. Có đổi sang bật sẵn hay không: chờ chủ dự án.
