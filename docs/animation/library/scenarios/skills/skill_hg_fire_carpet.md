# Thảm Lửa Cuộn · `skill_hg_fire_carpet` (V6 card v6_005)

```json scenario
{"id":"skill_hg_fire_carpet","kind":"skill","name":"Thảm Lửa Cuộn","element":"FIRE","tier":3,"durationMs":2280,"status":"draft","refs":[],"bibles":["elements/FIRE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một dải lửa dày như men nung, quét qua đâu thì làm than cũ đỏ lại ở đó.

## 2. Hiện tại
Mẫu dùng chung. Lửa. Đánh mọi địch ×1,05 phép. Mục tiêu chưa Bỏng có 50% bị Bỏng 2 lượt. Nếu đã Bỏng, kéo dài thêm 1 lượt, tối đa 3.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Không khí trên đường phun gợn lên, các tàn lửa bị hút về một điểm phía người dùng.
- Thi triển · 680 ms — Một lõi vàng phóng ra, vỏ cam cuộn bên ngoài, miệng quạt rộng dần tới hàng địch.
- Bùng nổ · 1170 ms — Mép lửa lướt qua từng đích, mỗi điểm chạm lõm xuống rồi phồng lên một lần theo tiếng lửa rền.
- Giảm dần · 1610 ms — Luồng chính bị cắt ở gốc, đuôi lửa cuộn thành những dải mỏng bay lên.

## 4. Bóc lớp
Nếu Bỏng được kéo dài, than trong huy hiệu cũ đỏ lại. Chỉ gắn Bỏng mới khi thành công. Luồng lửa trên sân luôn tan hết.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_005` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một dải lửa dày như men nung, quét qua đâu thì làm than cũ đỏ lại ở đó.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 680 · impact 1170 · settle 1610 · end 2280 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
