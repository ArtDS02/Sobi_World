# Tàn Tro Mở Lối · `skill_e_ash_path` (V6 card v6_052)

```json scenario
{"id":"skill_e_ash_path","kind":"skill","name":"Tàn Tro Mở Lối","element":"FIRE","tier":2,"durationMs":1720,"status":"draft","refs":[],"bibles":["elements/FIRE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một đường viền than khoét lỗ trên tấm màn phép, báo trước cơ hội đánh nối bằng phép.

## 2. Hiện tại
Mẫu dùng chung. Lửa. Đánh một địch ×1,05 phép. Nếu trúng, có 70% gây Giảm thủ phép 2 lượt. Không gây Bỏng.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Ba đốm than đỏ tụ thành đường cong trước ô đích.
- Thi triển · 470 ms — Một sợi lửa mảnh chạy qua đốm than, đốt dọc mép một tấm màn tím trong suốt.
- Bùng nổ · 870 ms — Mép cháy khép thành vòng, tâm màn thủng một lần với tiếng phụt ngắn.
- Giảm dần · 1070 ms — Tàn cam bay lên. Nếu giảm thủ phép thành công, mảnh tím rơi xuống và để lại huy hiệu.

## 4. Bóc lớp
Lỗ thủng là điểm trúng. Chỉ dấu tím đi xuống mới báo giảm thủ phép. Không để lửa cháy dai trên đích.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_052` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một đường viền than khoét lỗ trên tấm màn phép, báo trước cơ hội đánh nối bằng phép.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
