# Cầu Vồng Qua Mưa · `skill_ult_rain_rainbow` (V6 card v6_039)

```json scenario
{"id":"skill_ult_rain_rainbow","kind":"skill","name":"Cầu Vồng Qua Mưa","element":"LIGHT","tier":4,"durationMs":3500,"status":"draft","refs":[],"bibles":["elements/LIGHT","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Cầu vồng được dệt từ những giọt mưa đã rửa sạch dấu xấu. Ba lớp sáng lần lượt nói rõ thanh tẩy, hồi máu và tăng tốc.

## 2. Hiện tại
Mẫu dùng chung. Ánh sáng. Gỡ tối đa 2 trạng thái xấu có thể thanh tẩy trên mỗi bạn, không gỡ Diệt vong. Cả đội hồi 22% máu và Tăng tốc 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một hàng giọt sáng trong suốt treo phía trên các ô đồng minh. Dưới mỗi giọt có bóng một cung cong nhỏ.
- Thi triển · 830 ms — Giọt nối thành cầu sáng, lõi trắng ấm và viền tách màu mảnh. Mỗi ô có một chân cầu riêng.
- Bùng nổ · 1680 ms — Chân cầu quét từ thấp lên, mang theo tối đa hai dấu đã gỡ. Sau 280 ms là dấu cộng, thêm 280 ms nữa là mũi tên vàng.
- Giảm dần · 2190 ms — Cầu rút thành mưa sáng bay ngược lên. Ba tiếng chuông cách nhau theo đúng ba lớp hiệu ứng, dư âm tan ở mép trên.

## 4. Bóc lớp
Diệt vong luôn giữ nguyên nếu đang có. Ô không có gì để gỡ vẫn nhận hồi và Tăng tốc, vòng đầu đi qua trống.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_039` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Cầu vồng được dệt từ những giọt mưa đã rửa sạch dấu xấu. Ba lớp sáng lần lượt nói rõ thanh tẩy, hồi máu và tăng tốc.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 830 · impact 1680 · settle 2190 · end 3500 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
