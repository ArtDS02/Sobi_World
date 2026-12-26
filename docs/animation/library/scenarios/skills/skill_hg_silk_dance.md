# Vũ Điệu Lụa Lửa · `skill_hg_silk_dance` (V6 card v6_013)

```json scenario
{"id":"skill_hg_silk_dance","kind":"skill","name":"Vũ Điệu Lụa Lửa","element":"FIRE","tier":3,"durationMs":2140,"status":"draft","refs":[],"bibles":["elements/FIRE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Ba dải lụa lửa dệt thành một bông hoa ngay tại đích. Phần lụa còn thừa trở thành dấu tăng né.

## 2. Hiện tại
Mẫu dùng chung. Lửa. Đánh một địch 3 nhịp ×0,48 vật lý mỗi nhịp. Tự Tăng né 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một sợi cam mảnh tách ra thành ba dải trong mờ, mép sáng như chỉ thêu.
- Thi triển · 470 ms — Ba dải rẽ theo ba đường thấp, cao và ngang. Tiếng lụa lướt dâng dần.
- Bùng nổ · 870/1080/1290 ms — Dải thứ nhất quét thấp, dải thứ hai vòng cao, dải cuối vắt ngang khép bông hoa. Ba tiếng chạm, tiếng cuối đậm nhất.
- Giảm dần · 1490 ms — Hoa rã thành tàn bay lên. Một đường lụa mảnh quay về ô nguồn và mở thành dấu né màu ngọc.

## 4. Bóc lớp
Nếu địch gục sớm, lụa thừa bay thẳng lên, bỏ các tiếng chạm dư. Tín hiệu Tăng né vẫn theo kết quả của hiệu ứng riêng.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_013` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Ba dải lụa lửa dệt thành một bông hoa ngay tại đích. Phần lụa còn thừa trở thành dấu tăng né.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870/1080/1290 · settle 1490 · end 2140 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
