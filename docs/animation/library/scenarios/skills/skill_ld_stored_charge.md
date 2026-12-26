# Tích Điện · `skill_ld_stored_charge` (V6 card v6_004)

```json scenario
{"id":"skill_ld_stored_charge","kind":"skill","name":"Tích Điện","element":"LIGHTNING","tier":2,"durationMs":1800,"status":"draft","refs":[],"bibles":["elements/LIGHTNING","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Cất một cơn giông vào hạt thủy tinh. Khi xả điện, hạt bung ra, hạt hết hạn sẽ xẹp xuống.

## 2. Hiện tại
Mẫu dùng chung. Sấm. Trong 2 lượt kế, đòn kỹ năng thường gây sát thương tiếp theo mạnh thêm 45% và mang hệ Sấm. Hồi ngay 12 MP sau khi trả phí, tăng ròng tối đa 4 MP. Lần phóng hợp lệ tiêu điện dù trượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một quả cầu rỗng lơ lửng sát mép ô người dùng, dưới nó là mảng mây bé xíu.
- Thi triển · 500 ms — Điện từ mây nhảy vào lòng cầu theo các đoạn gấp khúc ngắn.
- Bùng nổ · 950 ms — Một tia khóa kín đường nứt trên vỏ. Giọt MP bay lên khi tiếng rè ngừng đột ngột.
- Giảm dần · 1150 ms — Cầu thu về cỡ huy hiệu, bên trong còn một nét sét chớp rất nhẹ.

## 4. Bóc lớp
Khi phóng chiêu hợp lệ, cầu bung trước luồng phép, viền điện đi cùng cả chuỗi. Hết hạn thì mây hút cầu xuống, không có tiếng nổ.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_004` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Cất một cơn giông vào hạt thủy tinh. Khi xả điện, hạt bung ra, hạt hết hạn sẽ xẹp xuống.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 500 · impact 950 · settle 1150 · end 1800 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
