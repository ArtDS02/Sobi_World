# Biển Treo Ngược · `skill_e_hanging_sea` (V6 card v6_117)

```json scenario
{"id":"skill_e_hanging_sea","kind":"skill","name":"Biển Treo Ngược","element":"WATER","tier":3,"durationMs":3020,"status":"draft","refs":[],"bibles":["elements/WATER","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một mặt biển lộn ngược treo trên đầu đội. Hình phản chiếu của từng tấm khiên rỉ xuống như mực, báo vị trí nước sắp đổ.

## 2. Hiện tại
Mẫu dùng chung. Nước. Khi xả, đánh mọi địch ×1,15 phép. Ô còn khiên ngay trước đòn chịu thêm ×0,50 trong cùng nhịp. Khiên vẫn hấp thụ sát thương bình thường.

## 3. Kịch bản theo nhịp
- Báo · 0 ms — Một mặt biển lộn ngược kết tụ trên đầu hàng địch. Cặn sẫm cuộn bên trong.
- Báo · 1040 ms — Mỗi ô có khiên kéo một giọt đen khổng lồ xuống thấp hơn các giọt khác. Cập nhật khi khiên đổi.
- Xả · 1380 ms — Biển đổ ngược qua từng cột, một cú dội mỗi ô. Giọt đen nổ cùng cột nước, không đánh lần hai.
- Xả · 1820 ms — Nước chảy trở lên trần, kéo theo cả bóng phản chiếu. Vệt cuối rời sân như sợi chỉ đứt.

## 4. Bóc lớp
Ô có giọt đen báo phần cộng lực. Đích mất khiên trước khi xả sẽ mất luôn giọt đen. Không xóa khiên bằng kịch bản.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_117` trong Xưởng animation trận. Tách lượt báo và lượt xả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một mặt biển lộn ngược treo trên đầu đội. Hình phản chiếu của từng tấm khiên rỉ xuống như mực, báo vị trí nước sắp đổ.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP báo 1040 (hết 2000) · xả release 570 · impact 1380 · settle 1820 · end 3020 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
