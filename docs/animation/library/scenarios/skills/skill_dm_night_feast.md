# Dạ Yến · `skill_dm_night_feast` (V6 card v6_002)

```json scenario
{"id":"skill_dm_night_feast","kind":"skill","name":"Dạ Yến","element":"DARK","tier":2,"durationMs":1790,"status":"draft","refs":[],"bibles":["elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một quả mọng tối màu chín dần bằng lượng máu thực sự rút được. Nhìn kích thước quả là biết lần hút này có đáng giá.

## 2. Hiện tại
Mẫu dùng chung. Bóng tối. Đánh một địch ×1,45 vật lý. Hồi lượng máu bằng 40% máu thực sự rút được, tối đa 20% máu bản thân. Chỉ tính lượng máu mất thực tế, không tính sát thương vượt máu còn lại.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Hai giọt mực tím sẫm xuất hiện ở hai bên mục tiêu.
- Thi triển · 470 ms — Chúng kéo thành hai múi cong ôm một khoảng trống hình quả mọng.
- Bùng nổ · 870 ms — Hai múi khép với một tiếng bụp êm. Phần rỗng đầy dần từ đáy theo lượng hồi.
- Giảm dần · 1070 ms — Quả rời đích theo cung thấp, nứt tại ô người dùng và thả dấu cộng xanh lên.

## 4. Bóc lớp
Trượt hoặc khiên chặn hết thì vỏ quả khô lại tại đích. Chỉ hiện một số hồi khi máu thực tăng.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_002` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một quả mọng tối màu chín dần bằng lượng máu thực sự rút được. Nhìn kích thước quả là biết lần hút này có đáng giá.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1790 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
