# Sấm Mất Tiếng · `skill_e_silent_thunder` (V6 card v6_087)

```json scenario
{"id":"skill_e_silent_thunder","kind":"skill","name":"Sấm Mất Tiếng","element":"LIGHTNING","tier":2,"durationMs":2010,"status":"draft","refs":[],"bibles":["elements/LIGHTNING","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một tia sét để lại vết cháy hình nhánh cây. Nhịp thứ hai đi từ mặt đất lên, kéo tiếng sấm của nhịp đầu theo nó.

## 2. Hiện tại
Mẫu dùng chung. Sấm. Đánh một địch 2 nhịp phép ×0,65. Nếu nhịp đầu trượt, nhịp sau vẫn được xét trúng riêng.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một khe mây vàng bẩn mở sát phía trên ô địch.
- Thi triển · 550 ms — Điện âm ỉ trong khe mây, tia chỉ phóng xuống vào 94 ms cuối trước nhịp đầu.
- Bùng nổ · 950/1160 ms — Nhát đầu đánh xuống hoàn toàn im lặng. Nhát hai bật ngược trên đường rạn, hai âm trầm dội cùng lúc.
- Giảm dần · 1360 ms — Vết cháy co vào một chấm vàng rồi chấm ấy tắt.

## 4. Bóc lớp
Mỗi nhịp có số trúng riêng. Nếu đích gục từ nhịp đầu, chỉ còn tiếng vọng, không có tia thứ hai.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_087` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một tia sét để lại vết cháy hình nhánh cây. Nhịp thứ hai đi từ mặt đất lên, kéo tiếng sấm của nhịp đầu theo nó.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 550 · impact 950/1160 · settle 1360 · end 2010 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
