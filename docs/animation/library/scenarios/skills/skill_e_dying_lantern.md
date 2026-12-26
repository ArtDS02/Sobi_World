# Lồng Đèn Tàn Bấc · `skill_e_dying_lantern` (V6 card v6_082)

```json scenario
{"id":"skill_e_dying_lantern","kind":"skill","name":"Lồng Đèn Tàn Bấc","element":"FIRE","tier":2,"durationMs":1790,"status":"draft","refs":[],"bibles":["elements/FIRE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một chiếc lồng đèn xém đen dựng quanh khiên. Màng khiên chính là thứ giữ lửa bên trong.

## 2. Hiện tại
Mẫu dùng chung. Lửa. Tự tạo khiên 18% trong 2 lượt. Nếu đòn trực tiếp làm vỡ khiên, trả một đòn ×0,95 phép Lửa vào người phá sau khi hành động kết thúc. Không kích khi bị gỡ.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Nan đèn cháy sém mọc quanh ô nguồn, ở tâm có bấc đỏ.
- Thi triển · 500 ms — Màng khiên căng giữa các nan, khép trong 220 ms.
- Bùng nổ · 910 ms — Ngọn lửa bên trong ép sát mặt kính, đầu bấc gõ nhẹ vào vách.
- Giảm dần · 1110 ms — Lồng thu lại thành viền khiên có một vết cháy đỏ.

## 4. Bóc lớp
Khi vỡ, bấc bắn về người phá trong 330 ms. Khi hết hạn hoặc bị gỡ, bấc rơi vào tro. Nguồn đã gục thì không trả đòn.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_082` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một chiếc lồng đèn xém đen dựng quanh khiên. Màng khiên chính là thứ giữ lửa bên trong.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 500 · impact 910 · settle 1110 · end 1790 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
