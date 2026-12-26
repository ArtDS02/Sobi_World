# Vỗ Sóng Đôi · `skill_nh_double_wave` (V6 card v6_018)

```json scenario
{"id":"skill_nh_double_wave","kind":"skill","name":"Vỗ Sóng Đôi","element":"WATER","tier":3,"durationMs":1950,"status":"draft","refs":[],"bibles":["elements/WATER","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Sóng đầu dò mặt nước. Nếu gặp một vũng có sẵn, sóng sau bẻ góc theo vệt phản chiếu để mang nước tới ô khô.

## 2. Hiện tại
Mẫu dùng chung. Nước. Đánh 2 nhịp vật lý ×0,65. Chốt đường sóng trước nhịp đầu. Nếu đích chính đã Ướt, nhịp hai nảy sang địch chưa Ướt gần nhất theo thứ tự ô. Nếu không có địch khô, giữ nhịp hai ở ô chính. Nếu không, cả hai đánh đích chính. Sau chuỗi, mỗi đích trúng ít nhất một lần nhận Ướt 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Gợn nước quanh ô chính hiện thêm một khe khuyết nếu có đường nảy. Dải bọt mảnh chỉ sang ô phụ dự kiến.
- Thi triển · 480 ms — Một gợn thấp lao tới trước. Gợn cao cuộn theo, giữ nguyên hướng cho tới khi chạm vũng.
- Bùng nổ · 880/1100 ms — Nhịp đầu vỗ thấp. Nhịp hai bẻ góc qua khe và đổ xuống ô phụ, hoặc dâng thẳng tại ô chính. Tiếng sau cao hơn khi nảy.
- Giảm dần · 1300 ms — Bọt rút thành đường gạch mảnh giữa hai ô nếu đã nảy. Mỗi ô chỉ giữ một huy hiệu Ướt khi áp dụng thành công.

## 4. Bóc lớp
Xét trúng riêng. Nhịp đầu trượt không đổi đường nảy đã chốt. Nếu đích chính gục, sóng vẫn tới ô phụ đã chọn còn sống. Nếu không có ô phụ, bỏ nhịp thừa. Khi hai ô khô gần như nhau, ưu tiên ô đứng trước.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_018` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Sóng đầu dò mặt nước. Nếu gặp một vũng có sẵn, sóng sau bẻ góc theo vệt phản chiếu để mang nước tới ô khô.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 480 · impact 880/1100 · settle 1300 · end 1950 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
