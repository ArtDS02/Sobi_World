# Tia Nắng Rỗng Lõi · `skill_e_hollow_sunbeam` (V6 card v6_099)

```json scenario
{"id":"skill_e_hollow_sunbeam","kind":"skill","name":"Tia Nắng Rỗng Lõi","element":"LIGHT","tier":2,"durationMs":1720,"status":"draft","refs":[],"bibles":["elements/LIGHT","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Ánh sáng chạy thành hai viền vàng song song. Ở nơi đáng ra phải sáng nhất chỉ còn một khoảng rỗng hút hết sắc nền.

## 2. Hiện tại
Mẫu dùng chung. Ánh sáng. Đánh một địch ×1,25 phép Ánh sáng. Bỏ qua 25% thủ phép hiện tại của đích khi tính riêng đòn này.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một khe vàng dọc mở trước ô nguồn, lõi giữa lập tức tắt.
- Thi triển · 470 ms — Hai mép khe kéo thẳng tới mục tiêu, màu nền bên trong nhợt đi.
- Bùng nổ · 870 ms — Hai viền chập vào cùng một điểm với tiếng ngân cụt. Một nhịp sát thương.
- Giảm dần · 1070 ms — Viền vàng rút về hai đầu, màu sân lấp lại khoảng trống từ bên ngoài.

## 4. Bóc lớp
Không để dấu Giảm thủ phép sau đòn. Không bỏ qua khiên hoặc phòng thủ.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_099` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Ánh sáng chạy thành hai viền vàng song song. Ở nơi đáng ra phải sáng nhất chỉ còn một khoảng rỗng hút hết sắc nền.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
