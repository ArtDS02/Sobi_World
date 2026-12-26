# Vách Sóng · `skill_nh_wave_wall` (V6 card v6_015)

```json scenario
{"id":"skill_nh_wave_wall","kind":"skill","name":"Vách Sóng","element":"WATER","tier":2,"durationMs":1730,"status":"draft","refs":[],"bibles":["elements/WATER","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một khối nước đầu bằng như mặt đe. Nếu gặp khiên, nước ép thành một lớp mỏng giữa hai mặt trước khi bung ra.

## 2. Hiện tại
Mẫu dùng chung. Nước. Đánh một địch ×1,35 vật lý. Nếu mục tiêu đang có khiên, phần sát thương trừ vào khiên tính gấp đôi, phần vượt khiên tính bình thường.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một vách nước ngắn dâng thẳng ở ô nguồn, bọt bị nén thành đường trắng ngang.
- Thi triển · 470 ms — Vách lao sát mặt sân, mặt trước giữ phẳng, hai cạnh cuộn ngược.
- Bùng nổ · 880 ms — Một cú dội trầm. Nếu có khiên, mặt nước ép bẹt theo độ cong của khiên rồi bắn sang hai bên.
- Giảm dần · 1080 ms — Hai luồng nước thừa trượt qua mép đích và xẹp thành vũng, không thêm va chạm.

## 4. Bóc lớp
Chỉ vẽ khiên nứt khi thực sự vỡ. Ví dụ sức đánh 100 gặp khiên 60, phần phá khiên dùng 30, phần còn lại trừ 70 máu.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_015` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một khối nước đầu bằng như mặt đe. Nếu gặp khiên, nước ép thành một lớp mỏng giữa hai mặt trước khi bung ra.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 880 · settle 1080 · end 1730 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
