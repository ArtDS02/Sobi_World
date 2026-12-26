# Bình Minh Sai Hẹn · `skill_e_late_dawn` (V6 card v6_100)

```json scenario
{"id":"skill_e_late_dawn","kind":"skill","name":"Bình Minh Sai Hẹn","element":"LIGHT","tier":2,"durationMs":1880,"status":"draft","refs":[],"bibles":["elements/LIGHT","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một mặt trời nhợt nhạt mọc phía dưới đường chân trời, hứng giọt hồi phục đáng lẽ phải bay lên.

## 2. Hiện tại
Mẫu dùng chung. Ánh sáng. Đánh một địch ×1,00 phép. Nếu trúng đích đang Hồi phục, dời lần hồi đầu lượt kế của họ đến cuối lượt đó. Chỉ dời một lần, giữ nguyên lượng hồi.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Nửa đĩa vàng úa hiện dưới ô được chọn, lúc đầu cong lên như bình minh.
- Thi triển · 570 ms — Đường chân trời lật ngược, một giọt xanh bị giữ dưới vành đĩa.
- Bùng nổ · 1030 ms — Đĩa khép một lần tại đích rồi để lại dấu mặt trời úp nếu dời được hồi.
- Giảm dần · 1230 ms — Vệt nắng rút hết, giọt xanh treo cạnh dấu chờ.

## 4. Bóc lớp
Đầu lượt giọt vẫn bị giữ. Cuối lượt mới nhả dấu cộng nếu người đó còn sống. Thanh tẩy dấu trước đầu lượt trả lại lịch cũ.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_100` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một mặt trời nhợt nhạt mọc phía dưới đường chân trời, hứng giọt hồi phục đáng lẽ phải bay lên.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 570 · impact 1030 · settle 1230 · end 1880 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
