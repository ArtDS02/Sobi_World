# 095 — Rừng Sâu 2D: một nguồn bố cục, art tạm, chỉ cờ dev

Ngày: 2026-11-29 · Trạng thái: **đã duyệt** (chủ dự án trả lời 4 câu hỏi trước U5, sau khi đạt cổng G1)

## Bối cảnh
Nền liền của Rừng Sâu (đã nhận) có đất, suối và cầu khác `content/adventure/maps.json`. Luật game, save và bản đồ nhỏ
tính chỗ đi được từ maps.json (ô 40 px). Nhiều loại đối tượng chưa có ảnh dáng map 2D (research:
`docs/agent-loop/map-2d/research-u5.md`).

## Quyết định
1. **Một nguồn bố cục:** sửa địa hình của `map_forest_deep` trong maps.json cho khớp tranh. Giữ id; giữ vị trí đối tượng
   nếu được; giữ số lượng, loại, hành vi (094 §6). Va chạm vẫn theo ô 40 px của maps.json. Chấp nhận bản cổ điển và 2.5D
   của riêng map này lệch hình ở chỗ đổi; chúng vẫn phải chạy và chơi được. Thay đổi bố cục phải test với bản sao save.
2. **Art thiếu:** tạm dùng ảnh game hiện có; ghi `docs/ASSET_TODO.md`. Không vẽ mới trong U5.
3. **Cách bật:** chỉ cờ dev. Bản đóng gói không đổi, không chứa gói map. Đưa vào bản phát hành là bước riêng sau khi chủ
   dự án chấp nhận map.
4. **Quái dáng map lượt 2** (ember_fox, gale_sparrow, dew_frog): tạm dùng, chủ dự án chấm trên cảnh trong game.

## Quan hệ
094 (hướng 2D) giữ hiệu lực. Điều chỉnh câu "2.5D và cổ điển vẫn chạy" của 094 §5 cho `map_forest_deep`: chạy được,
nhưng hình có thể lệch dữ liệu mới.
