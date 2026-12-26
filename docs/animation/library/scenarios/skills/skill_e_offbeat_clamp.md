# Kẹp Đồng Lệch Nhịp · `skill_e_offbeat_clamp` (V6 card v6_056)

```json scenario
{"id":"skill_e_offbeat_clamp","kind":"skill","name":"Kẹp Đồng Lệch Nhịp","element":"METAL","tier":2,"durationMs":1720,"status":"draft","refs":[],"bibles":["elements/METAL","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Hai má kẹp bằng đồng khép lệch thời điểm. Tiếng khóa cuối báo rằng đòn kế tiếp sẽ khó né hơn.

## 2. Hiện tại
Mẫu dùng chung. Kim. Đánh một địch ×1,10 vật lý. Nếu trúng, có 75% gây Giảm né 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Hai nửa vòng đồng có răng cưa mảnh hiện ở hai bên đích.
- Thi triển · 470 ms — Nửa trái cài vào một rãnh trống, nửa phải trượt tới sau một nhịp ngắn.
- Bùng nổ · 870 ms — Hai mép khớp vào nhau, lóe một tia nhỏ và phát đúng một tiếng keng ở điểm trúng.
- Giảm dần · 1070 ms — Kẹp mở ngay. Nếu Giảm né thành công, một mảnh hình mũi tên ngọc rơi xuống.

## 4. Bóc lớp
Không để vòng khóa quanh ô sau cú đánh. Mục tiêu vẫn hành động bình thường.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_056` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Hai má kẹp bằng đồng khép lệch thời điểm. Tiếng khóa cuối báo rằng đòn kế tiếp sẽ khó né hơn.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
