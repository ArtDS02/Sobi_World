# Dây Sấm Chùng · `skill_e_slack_thunder` (V6 card v6_054)

```json scenario
{"id":"skill_e_slack_thunder","kind":"skill","name":"Dây Sấm Chùng","element":"LIGHTNING","tier":2,"durationMs":1720,"status":"draft","refs":[],"bibles":["elements/LIGHTNING","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một đường điện đang căng bỗng chùng thành dây võng. Độ võng cho thấy đối thủ vừa mất lợi thế tốc độ.

## 2. Hiện tại
Mẫu dùng chung. Sấm. Đánh một địch ×1,10 phép. Nếu có Tăng tốc thì gỡ hiệu ứng đó. Nếu không, có 60% gây Chậm 1 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Hai chốt vàng xuất hiện hai bên ô mục tiêu, một tia ngắn nhảy giữa chúng.
- Thi triển · 470 ms — Các đoạn điện gấp khúc nối thành sợi dây căng, phát tiếng rít cao.
- Bùng nổ · 870 ms — Dây phóng điện một lần rồi đứt ở giữa. Nếu gỡ Tăng tốc, mũi tên vàng vỡ theo.
- Giảm dần · 1070 ms — Nếu Chậm thành công, hai đầu dây võng xuống trước khi tắt. Nếu bị kháng, chốt tan ngay.

## 4. Bóc lớp
Chỉ một trong hai kết quả có thể xảy ra. Gỡ Tăng tốc không đồng thời đặt Chậm.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_054` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một đường điện đang căng bỗng chùng thành dây võng. Độ võng cho thấy đối thủ vừa mất lợi thế tốc độ.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
