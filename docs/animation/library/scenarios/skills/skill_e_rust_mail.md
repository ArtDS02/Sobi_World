# Giáp Khâu Chỉ Gỉ · `skill_e_rust_mail` (V6 card v6_097)

```json scenario
{"id":"skill_e_rust_mail","kind":"skill","name":"Giáp Khâu Chỉ Gỉ","element":"METAL","tier":2,"durationMs":1870,"status":"draft","refs":[],"bibles":["elements/METAL","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một đường chỉ sắt gỉ kéo hai mép giáp nứt vào nhau. Đường ráp kín vật chất nhưng ánh tím vẫn rò qua lỗ kim.

## 2. Hiện tại
Mẫu dùng chung. Kim. Nguồn nhận khiên 15% và Tăng thủ 2 lượt, đồng thời tự Giảm thủ phép 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Hai tấm giáp cong hiện ở hai mép ô, lỗ kim đối xứng nhau.
- Thi triển · 520 ms — Sợi sắt đỏ xỉn luồn chéo từng cặp lỗ, các tia sáng tím bị ép ra ngoài.
- Bùng nổ · 1020 ms — Hai mép ráp khít với tiếng kéo khóa nặng, khiên khép và dấu thủ đi lên.
- Giảm dần · 1220 ms — Đường ráp còn hở ba lỗ tím, dấu Giảm thủ phép rơi xuống.

## 4. Bóc lớp
Phải đọc được cả lợi thế lẫn điểm yếu. Mất khiên không tự xóa hai thay đổi chỉ số.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_097` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một đường chỉ sắt gỉ kéo hai mép giáp nứt vào nhau. Đường ráp kín vật chất nhưng ánh tím vẫn rò qua lỗ kim.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 520 · impact 1020 · settle 1220 · end 1870 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
