# Đổi Đà · `skill_cl_change_step` (V6 card v6_029)

```json scenario
{"id":"skill_cl_change_step","kind":"skill","name":"Đổi Đà","element":"SUPPORT","tier":0,"durationMs":1750,"status":"draft","refs":[],"bibles":["actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một vòng bánh đà biến lực va chạm thành bước lùi của đồng hồ hồi chiêu. Đường về kết thúc ở đúng ô người chơi đã chọn.

## 2. Hiện tại
Mẫu dùng chung. Hệ người dùng. Đánh một địch ×1,15 vật lý. Nếu trúng, giảm 1 lượt chờ của một kỹ năng thường khác đang hồi do người chơi chọn trước khi đánh.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Vành răng nhỏ xuất hiện quanh ô kỹ năng được chọn, một răng sáng hơn các răng khác.
- Thi triển · 470 ms — Một vành cùng hình trượt nhanh từ ô người dùng tới đích, để lại vệt xoắn ngắn.
- Bùng nổ · 870 ms — Vành nghiêng bật khỏi điểm trúng theo tiếng cạch. Một răng sáng tách khỏi mép và bay về giao diện.
- Giảm dần · 1070 ms — Răng sáng khớp đúng vào vành ban đầu, số lượt chờ lùi một nấc rồi vành tan.

## 4. Bóc lớp
Nếu trượt, vành tan tại đích. Không có kỹ năng đang hồi thì vẫn thấy cú đánh, bỏ toàn bộ phần liên quan đến ô kỹ năng.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_029` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một vòng bánh đà biến lực va chạm thành bước lùi của đồng hồ hồi chiêu. Đường về kết thúc ở đúng ô người chơi đã chọn.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1750 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
