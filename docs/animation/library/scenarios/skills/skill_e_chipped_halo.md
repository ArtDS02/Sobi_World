# Hào Quang Sứt Mép · `skill_e_chipped_halo` (V6 card v6_101)

```json scenario
{"id":"skill_e_chipped_halo","kind":"skill","name":"Hào Quang Sứt Mép","element":"LIGHT","tier":2,"durationMs":1750,"status":"draft","refs":[],"bibles":["elements/LIGHT","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một vòng hào quang trông nguyên vẹn nếu nhìn lướt qua. Một mảnh bị khuyết lại đổ bóng vào chính khoảng trống của nó.

## 2. Hiện tại
Mẫu dùng chung. Ánh sáng. Che một quái trong 2 lượt. Giảm 45% sát thương của nhịp trực tiếp đầu tiên đánh trúng rồi mất. Nếu đó là đòn đánh thường, vòng tan trước khi giảm sát thương.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một vòng sáng vàng nhạt dựng sau ô quái, khuyết một lát bên trên.
- Thi triển · 500 ms — Bóng mảnh khuyết trượt ngược chiều vòng, cố lấp chỗ trống.
- Bùng nổ · 900 ms — Vệt sáng đi qua đường ráp và tắt một nhịp, để lộ vị trí yếu.
- Giảm dần · 1100 ms — Vòng thu nhỏ nhưng vẫn giữ một khoảng hở đen dễ nhìn.

## 4. Bóc lớp
Đánh thường làm vòng bung ra trước khi số máu hiện. Kỹ năng làm viền khép đỡ một lần rồi tan.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_101` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một vòng hào quang trông nguyên vẹn nếu nhìn lướt qua. Một mảnh bị khuyết lại đổ bóng vào chính khoảng trống của nó.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 500 · impact 900 · settle 1100 · end 1750 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
