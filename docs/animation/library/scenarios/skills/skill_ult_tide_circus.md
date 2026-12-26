# Rạp Xiếc Thủy Triều · `skill_ult_tide_circus` (V6 card v6_042)

```json scenario
{"id":"skill_ult_tide_circus","kind":"skill","name":"Rạp Xiếc Thủy Triều","element":"WATER","tier":4,"durationMs":3500,"status":"draft","refs":[],"bibles":["elements/WATER","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một quả bóng nước biểu diễn hai màn. Lúc đi nó tách thành sóng dội, lúc về nước tụ thành thấu kính giúp ngắm chuẩn.

## 2. Hiện tại
Mẫu dùng chung. Nước. Đánh mọi địch ×1,55 vật lý hệ Nước, áp dụng Ướt 2 lượt cho địch trúng. Cả đội hồi 18 MP và Tăng chính xác 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một quả bóng trong bật khỏi gợn nước trên sân. Phản quang cầu vồng chạy quanh vỏ, bóng đổ dự báo đường bay.
- Thi triển · 830 ms — Bóng lăn trên mào sóng, đi qua các vòng bọt treo ở những độ cao khác nhau. Mỗi vòng làm tiếng nước cao thêm một bậc.
- Bùng nổ · 1740 ms — Vỏ bóng tách ở đỉnh, từng mái nước đổ lên một ô địch. Các điểm chạm đi dọc hàng địch, chỉ một lần mỗi ô.
- Giảm dần · 2250 ms — Nước rút, để lại thấu kính tròn trên từng ô bạn. Giọt MP xuyên tâm kính, viền kính thu thành dấu Tăng chính xác và tiếng chuông trong.

## 4. Bóc lớp
Các vòng bọt đầu chỉ là đường dẫn. Sóng rút không gây thêm sát thương. Huy hiệu Ướt chỉ ở địch thực sự nhận trạng thái.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_042` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một quả bóng nước biểu diễn hai màn. Lúc đi nó tách thành sóng dội, lúc về nước tụ thành thấu kính giúp ngắm chuẩn.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 830 · impact 1740 · settle 2250 · end 3500 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
