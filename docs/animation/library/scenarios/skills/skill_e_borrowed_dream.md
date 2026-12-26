# Mộng Đen Mượn Chỗ · `skill_e_borrowed_dream` (V6 card v6_104)

```json scenario
{"id":"skill_e_borrowed_dream","kind":"skill","name":"Mộng Đen Mượn Chỗ","element":"DARK","tier":2,"durationMs":1850,"status":"draft","refs":[],"bibles":["elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Mực tím chui vào một ô chiêu trống trên mặt gương rồi nằm cuộn như kén. Gương chỉ phản chiếu lựa chọn gần nhất.

## 2. Hiện tại
Mẫu dùng chung. Bóng tối. Đánh một địch ×0,90 phép. Nếu trúng, khóa kỹ năng thường vừa dùng trong hành động trước của họ cho đúng lượt hành động kế. Hồi chiêu vẫn chạy bình thường.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Tấm gương mực mỏng hiện sát đường biên ô đích.
- Thi triển · 530 ms — Hình chiêu hợp lệ gần nhất in trên gương, viền ảnh khép vào trong.
- Bùng nổ · 980 ms — Một đường mực rạch qua ảnh một lần, tiếng va bị nén như nghe dưới gối.
- Giảm dần · 1180 ms — Kén nằm trên đúng ô kỹ năng bị khóa. Những ô khác còn nguyên.

## 4. Bóc lớp
Nếu hành động trước không phải một kỹ năng thường, gương không bắt hình. Thanh tẩy dấu hoặc hết lượt sẽ trả ô.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_104` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Mực tím chui vào một ô chiêu trống trên mặt gương rồi nằm cuộn như kén. Gương chỉ phản chiếu lựa chọn gần nhất.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 530 · impact 980 · settle 1180 · end 1850 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
