# Chuông Đồng Rỗng · `skill_e_hollow_bell` (V6 card v6_065)

```json scenario
{"id":"skill_e_hollow_bell","kind":"skill","name":"Chuông Đồng Rỗng","element":"METAL","tier":2,"durationMs":1850,"status":"draft","refs":[],"bibles":["elements/METAL","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Quả chuông giữ lại tiếng ngân cuối của một kỹ năng vừa dùng, khiến vòng hồi chiêu chậm thêm một nấc.

## 2. Hiện tại
Mẫu dùng chung. Kim. Đánh một địch ×1,00 vật lý. Nếu trúng, cộng 1 lượt chờ cho đúng một kỹ năng thường đang hồi có thời gian chờ còn lại ngắn nhất. Bỏ qua tuyệt kỹ và phối hợp.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Bóng chuông tròn đổ xuống ô đích, một khấc nhỏ xuất hiện ở viền ngoài.
- Thi triển · 520 ms — Các lá đồng khớp lại, lòng chuông lộ một khoảng rỗng lệch tâm.
- Bùng nổ · 920 ms — Chuông giáng một lần với âm đục. Một khấc đồng rời vành, hướng về đúng ô kỹ năng bị tác động.
- Giảm dần · 1120 ms — Khấc gài vào vòng hồi chiêu, con số tăng một lần. Chuông tách thành lá mỏng và tan.

## 4. Bóc lớp
Không có kỹ năng đang hồi thì chỉ có tiếng va. Nếu hòa thời gian, chọn ô trước. Một ô không bị kéo dài hai lần trong cùng chu kỳ hồi.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_065` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Quả chuông giữ lại tiếng ngân cuối của một kỹ năng vừa dùng, khiến vòng hồi chiêu chậm thêm một nấc.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 520 · impact 920 · settle 1120 · end 1850 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
