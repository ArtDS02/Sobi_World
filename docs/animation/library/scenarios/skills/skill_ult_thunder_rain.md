# Thiên Lôi Hỏa Vũ · `skill_ult_thunder_rain` (V6 card v6_048)

```json scenario
{"id":"skill_ult_thunder_rain","kind":"skill","name":"Thiên Lôi Hỏa Vũ","element":"FIRE","tier":4,"durationMs":3330,"status":"draft","refs":[],"bibles":["elements/FIRE","elements/LIGHTNING","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Sấm chia một giọt lửa thành ba hạt mưa nóng. Nhịp cuối hút ánh than từ mục tiêu đang Bỏng để khuếch đại cú rơi.

## 2. Hiện tại
Mẫu dùng chung. Lửa + Sấm · Sát thương Lửa. Đánh một địch 3 nhịp mang hệ Lửa, lần lượt ×0,65, ×0,75 và ×1,05. Nếu địch đang Bỏng trước chuỗi, nhịp cuối thành ×1,50, không tiêu Bỏng.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Từ ô thứ nhất, một giọt lửa lớn bay lên trên ô địch. Từ ô thứ hai, một tia điện đi ngang và dừng trước vỏ giọt.
- Thi triển · 830 ms — Điện bẻ ngang giọt thành ba phần, hai phần nhỏ đi trước, phần nặng tích ở cuối đường rơi.
- Bùng nổ · 1640/1850/2060 ms — Ba giọt chạm cùng một ô, cách nhau 210 ms. Hai tiếng nổ ngắn rồi một tiếng trầm. Giọt cuối dàn rộng thành quạt lửa.
- Giảm dần · 2330 ms — Tàn lửa bay lên xuyên qua khe giữa ba vệt mưa. Điện tắt ngược về nguồn, huy hiệu Bỏng cũ vẫn ở lại.

## 4. Bóc lớp
Nếu đã Bỏng trước chuỗi, vành than ôm giọt cuối, không tiêu Bỏng. Điện chỉ chia giọt, không có lần đánh thứ tư. Đích gục thì giọt dư bốc hơi.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_048` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Sấm chia một giọt lửa thành ba hạt mưa nóng. Nhịp cuối hút ánh than từ mục tiêu đang Bỏng để khuếch đại cú rơi.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 830 · impact 1640/1850/2060 · settle 2330 · end 3330 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
