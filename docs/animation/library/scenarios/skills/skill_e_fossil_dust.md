# Bụi Hóa Thạch · `skill_e_fossil_dust` (V6 card v6_092)

```json scenario
{"id":"skill_e_fossil_dust","kind":"skill","name":"Bụi Hóa Thạch","element":"EARTH","tier":3,"durationMs":2140,"status":"draft","refs":[],"bibles":["elements/EARTH","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Cát xám phủ lên bề mặt phép, biến lớp bảo vệ nhẹ thành một vỏ đá nặng.

## 2. Hiện tại
Mẫu dùng chung. Đất. Đánh mọi địch ×0,65 vật lý. Đích trúng đã có khiên trước đòn chịu Chậm 1 lượt. Khiên chỉ chịu sát thương bình thường.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một luồng cát chì bò là là trên mặt sân, đọng đậm dưới các vòm khiên.
- Thi triển · 570 ms — Các vân hóa thạch in lên lớp bụi theo hình xoắn.
- Bùng nổ · 1050 ms — Cát nén lại rồi rơi xuống từng ô, một tiếng nện nhỏ mỗi ô.
- Giảm dần · 1490 ms — Các khối đất vỡ thành sạn. Chỉ ô bị Chậm còn dấu nặng.

## 4. Bóc lớp
Vân đá chỉ chọn ô vốn có khiên. Không tạo thêm hiệu ứng phá khiên hay giảm thủ.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_092` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Cát xám phủ lên bề mặt phép, biến lớp bảo vệ nhẹ thành một vỏ đá nặng.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 570 · impact 1050 · settle 1490 · end 2140 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
