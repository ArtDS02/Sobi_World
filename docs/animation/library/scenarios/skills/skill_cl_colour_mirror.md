# Gương Đổi Sắc · `skill_cl_colour_mirror` (V6 card v6_032)

```json scenario
{"id":"skill_cl_colour_mirror","kind":"skill","name":"Gương Đổi Sắc","element":"SUPPORT","tier":0,"durationMs":1790,"status":"draft","refs":[],"bibles":["actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một ô kính trống lấy mẫu nguyên tố từ đồng đội. Đòn tiếp theo đi qua kính sẽ đổi cả chất liệu lẫn màu.

## 2. Hiện tại
Mẫu dùng chung. Hệ đồng đội. Chọn một đồng đội khác, ghi lại hệ chính của bạn. Trong 2 lượt kế, kỹ năng thường gây sát thương tiếp theo đổi sang hệ đã ghi và mạnh thêm 20%.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một khung kính rỗng mở giữa hai ô đồng minh, viền chia thành các mặt nhỏ.
- Thi triển · 500 ms — Trong kính đọng lại một mẫu hệ chính của người cho, như giọt nước có bọt hoặc nhánh điện gấp khúc.
- Bùng nổ · 940 ms — Kính nghiêng về ô người mượn, phát tiếng ngân trong. Mẫu nguyên tố lấp đầy một góc kính.
- Giảm dần · 1140 ms — Khung thu nhỏ, giữ mẫu cạnh biểu tượng chiêu hợp lệ tới khi dùng hoặc hết hạn.

## 4. Bóc lớp
Kính chỉ đổi hệ của lần tung chiêu đó. Hệ phòng thủ, tuyệt kỹ và phối hợp giữ nguyên. Khi có cả Tích Điện và Gương Đổi Sắc, dùng hệ từ hiệu ứng đặt sau, lấy mức tăng sát thương cao hơn.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_032` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một ô kính trống lấy mẫu nguyên tố từ đồng đội. Đòn tiếp theo đi qua kính sẽ đổi cả chất liệu lẫn màu.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 500 · impact 940 · settle 1140 · end 1790 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
