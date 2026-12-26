# Mưa Sắt Hóa Than · `skill_e_iron_rain` (V6 card v6_112)

```json scenario
{"id":"skill_e_iron_rain","kind":"skill","name":"Mưa Sắt Hóa Than","element":"METAL","tier":3,"durationMs":2170,"status":"draft","refs":[],"bibles":["elements/METAL","elements/FIRE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Những hạt sắt nung có vỏ ngoài đen lạnh. Hạt mắc vào chỗ giáp yếu mới tách ra để lộ lửa đỏ bên trong.

## 2. Hiện tại
Mẫu dùng chung. Kim + Lửa · Sát thương Kim. Đánh mọi địch ×0,85 vật lý. Đích trúng đang Giảm thủ có 80% bị Bỏng 2 lượt. Đòn không tiêu Giảm thủ.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Bóng hạt sắt chấm xuống từng ô địch trước khi thấy trận mưa.
- Thi triển · 600 ms — Hạt rơi theo đường thẳng, vỏ sắt sẫm có một khe đỏ nhỏ.
- Bùng nổ · 1080 ms — Mỗi ô nhận đúng một cụm va chạm. Chỉ ở ô có Giảm thủ, vỏ nứt và lửa cuộn lên.
- Giảm dần · 1520 ms — Bụi sắt rơi xuống trong khi than hồng bay lên, hai hướng tách hẳn.

## 4. Bóc lớp
Vỏ nứt báo đủ điều kiện. Chỉ lửa bám trên huy hiệu mới xác nhận Bỏng.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_112` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Những hạt sắt nung có vỏ ngoài đen lạnh. Hạt mắc vào chỗ giáp yếu mới tách ra để lộ lửa đỏ bên trong.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 600 · impact 1080 · settle 1520 · end 2170 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
