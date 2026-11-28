# 093 — Adventure: sơ đồ canh giữ và quy cách bài thử map 2D

2026-11-28. Chủ dự án duyệt toàn bộ mục 8 của `docs/ADVENTURE_GUARD_BLUEPRINT.md`. **Chưa đưa vào game.**

- Thung Nấm, Đèo Gió, Đường Hầm Cổ, Hầm Mộ Rune phong ấn theo kiểu tiền sảnh: cửa chính vào tiền sảnh có Trùm Phụ,
  hạ xong thì mọi cửa của vùng mở. Thác Rêu, Đầm Sương, Rạn San Hô đi tự do, Trùm Phụ canh một kho.
- Chấp nhận mất lối đi sớm Bìa Rừng → Thung Nấm → Thác Rêu cho tới khi hạ Trùm Phụ Thung Nấm.
- Kỳ Dị đứng ở cửa phòng kín; phòng vẫn đóng khi nó vắng, hạ rồi thì mở vĩnh viễn.
- Trùm Phụ Thác Rêu: **Heo Rừng Gai**, tên "Chúa Gai Thác Rêu", giữ id nhóm `g_n2_boss`. Có thể thay bằng biến thể
  có hình riêng sau này. Khi làm phải chạy `npm run sim:adventure`.
- Save cũ theo bảng ở mục 5.2 của sơ đồ.
- Khoảng trống theo bậc, quy cách map 2D (gồm ảnh quái trên map cạnh dài 640 px) được duyệt **để làm bài thử**;
  số cuối chốt sau bài thử.

Số rương và sách: decision 092. Luật canh giữ và phong ấn bật theo từng khu khi khu đó sang map 2D
(`docs/ADVENTURE_UPDATE_PLAN.md` mục 8.2).
