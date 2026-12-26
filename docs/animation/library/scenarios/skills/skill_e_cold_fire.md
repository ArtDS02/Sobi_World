# Đêm Cháy Lạnh · `skill_e_cold_fire` (V6 card v6_118)

```json scenario
{"id":"skill_e_cold_fire","kind":"skill","name":"Đêm Cháy Lạnh","element":"FIRE","tier":3,"durationMs":3180,"status":"draft","refs":[],"bibles":["elements/FIRE","elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Những ngọn lửa có lõi đen rút ánh sáng khỏi sân. Đốm Bỏng còn sót lại ở bất kỳ đâu đều nuôi cả vòm lửa.

## 2. Hiện tại
Mẫu dùng chung. Lửa + Bóng tối · Sát thương Lửa. Khi xả, mỗi địch chịu một nhịp ×0,95 phép, cộng ×0,25 cho mỗi thành viên đội họ đang Bỏng, tối đa ×1,70. Sau khi tính sát thương, tiêu Bỏng trên những người trúng còn sống.

## 3. Kịch bản theo nhịp
- Báo · 0 ms — Một vòng tro tròn hiện sau hàng địch. Lửa cam chỉ còn một đường viền mỏng.
- Báo · 990 ms — Mỗi người đang Bỏng nối một sợi tàn vào vòm. Mỗi sợi thắp thêm một khoang tối. Thanh tẩy sẽ tắt khoang tương ứng.
- Xả · 1470 ms — Các khoang dồn vào nhau, vành lửa sập xuống từng ô trong một nhịp rền dài.
- Xả · 1910 ms — Tro lắng xuống, các sợi Bỏng đã tiêu bị hút ngược về tâm lạnh rồi tắt.

## 4. Bóc lớp
Chốt số người Bỏng một lần cho cả đợt. Không giảm hệ số ở ô sau vì vừa tiêu Bỏng của ô trước. Không có Bỏng vẫn xảy ra đợt lửa nền.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_118` trong Xưởng animation trận. Tách lượt báo và lượt xả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Những ngọn lửa có lõi đen rút ánh sáng khỏi sân. Đốm Bỏng còn sót lại ở bất kỳ đâu đều nuôi cả vòm lửa.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP báo 990 (hết 1950) · xả release 570 · impact 1470 · settle 1910 · end 3180 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
