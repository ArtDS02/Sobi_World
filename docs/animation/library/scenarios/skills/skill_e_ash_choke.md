# Tro Bít Lò · `skill_e_ash_choke` (V6 card v6_080)

```json scenario
{"id":"skill_e_ash_choke","kind":"skill","name":"Tro Bít Lò","element":"FIRE","tier":3,"durationMs":2150,"status":"draft","refs":[],"bibles":["elements/FIRE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Tro không rơi xuống mà bốc từ các vết cháy, dồn vào giữa một ngọn lửa tím đến khi nó tắt.

## 2. Hiện tại
Mẫu dùng chung. Lửa. Đánh mọi địch ×0,70 phép. Mỗi đích trúng có 60% Giảm công phép 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một ngọn lửa cam rất nhỏ mở dưới mỗi ô địch.
- Thi triển · 580 ms — Vảy tro đen ngược dòng lửa, bám dày vào lõi tím bên trong.
- Bùng nổ · 1060 ms — Lõi xẹp từng ô với tiếng phù trầm. Mỗi ô trúng một lần.
- Giảm dần · 1500 ms — Vỏ tro rỗng vỡ ra, tàn lửa cuối còn bay lên quanh rìa.

## 4. Bóc lớp
Chỉ mũi tên tím đi xuống báo giảm chỉ số. Tro đen không che giao diện hoặc gây mù.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_080` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Tro không rơi xuống mà bốc từ các vết cháy, dồn vào giữa một ngọn lửa tím đến khi nó tắt.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 580 · impact 1060 · settle 1500 · end 2150 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
