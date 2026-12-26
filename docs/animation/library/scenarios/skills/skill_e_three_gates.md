# Đập Nước Ba Cửa · `skill_e_three_gates` (V6 card v6_069)

```json scenario
{"id":"skill_e_three_gates","kind":"skill","name":"Đập Nước Ba Cửa","element":"WATER","tier":3,"durationMs":2820,"status":"draft","refs":[],"bibles":["elements/WATER","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Ba cửa xả dùng chung một hồ nước. Mỗi lệnh phòng thủ đóng một cửa, làm yếu đợt lũ cho cả đội.

## 2. Hiện tại
Mẫu dùng chung. Nước. Lượt báo dựng ba cửa. Khi xả, đánh tất cả đối thủ một nhịp phép. Hệ số là ×1,65 nếu chưa đóng cửa, giảm ×0,35 cho mỗi cửa đóng, thấp nhất ×0,60. Mỗi thành viên dùng Phòng thủ đóng tối đa một cửa.

## 3. Kịch bản theo nhịp
- Báo · 0 ms — Ba khung cửa đá mọc phía sau hàng quái, bờ nước dâng bên trong và đổ bóng xanh lên mặt sân.
- Báo · 930 ms — Chốt mỗi cửa ánh lên màu đồng đỏ. Mỗi lần có người phòng thủ, một chốt sập, nước dưới cửa ấy ngừng rỉ.
- Xả · 1260 ms — Cửa còn mở xả thành một con sóng chung. Nếu đóng cả ba, chỉ có nước tràn bờ. Sóng chạm từng ô đúng một lần.
- Xả · 1700 ms — Bọt rút qua các kẽ đá. Khung cửa chìm từ ngoài vào giữa, tiếng nước nhỏ dần theo lượng nước vừa xả.

## 4. Bóc lớp
Số cửa mở quyết định bề cao và âm lượng sóng. Không tạo ba nhịp đánh. Cửa đã khóa vẫn tính dù người phòng thủ đổi trạng thái sau đó.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_069` trong Xưởng animation trận. Tách lượt báo và lượt xả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Ba cửa xả dùng chung một hồ nước. Mỗi lệnh phòng thủ đóng một cửa, làm yếu đợt lũ cho cả đội.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP báo 930 (hết 1890) · xả release 570 · impact 1260 · settle 1700 · end 2820 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
