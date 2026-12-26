# Vòm Đá Xếp Bậc · `skill_qs_stepped_dome` (V6 card v6_020)

```json scenario
{"id":"skill_qs_stepped_dome","kind":"skill","name":"Vòm Đá Xếp Bậc","element":"EARTH","tier":3,"durationMs":2140,"status":"draft","refs":[],"bibles":["elements/EARTH","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Từng mái che có ba bậc đá lồng nhau như ngói. Ánh viền trong cho biết sức chống phép đi kèm khiên.

## 2. Hiện tại
Mẫu dùng chung. Đất. Tạo khiên 10% cho cả đội và Tăng thủ phép 2 lượt cho từng thành viên.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một hình lục giác thấp in xuống mỗi ô đồng minh còn sống.
- Thi triển · 570 ms — Ba phiến cong đội đất lên theo thứ tự từ bậc rộng nhất đến bậc hẹp nhất.
- Bùng nổ · 1050 ms — Các bậc chốt trong 220 ms thành một vòm. Đường vân chạy lên đỉnh và tách thành dấu thủ phép.
- Giảm dần · 1490 ms — Đất vụn rơi xuống, vòm mờ đi. Một đường gờ chung bao lấy cả ba bậc.

## 4. Bóc lớp
Ba phiến chỉ thể hiện một khiên. Khi khiên mất, gờ chung tắt, dấu Tăng thủ phép giữ đúng thời hạn riêng.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_020` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Từng mái che có ba bậc đá lồng nhau như ngói. Ánh viền trong cho biết sức chống phép đi kèm khiên.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 570 · impact 1050 · settle 1490 · end 2140 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
