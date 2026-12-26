# Gọi Bạn Trở Về · `skill_cl_call_back` (V6 card v6_034)

```json scenario
{"id":"skill_cl_call_back","kind":"skill","name":"Gọi Bạn Trở Về","element":"SUPPORT","tier":0,"durationMs":2630,"status":"draft","refs":[],"bibles":["actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một lối về được nối bằng cánh hoa. Điểm nhấn là khoảnh khắc ô đã tắt sáng trở lại, đúng lúc thanh máu của người bạn vừa gục được lấp đầy một phần tư.

## 2. Hiện tại
Mẫu dùng chung. Hỗ trợ. Chọn một bạn đã gục, đưa trở lại với 25% máu tối đa. Giới hạn một lần mỗi trận cho cả đội.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một cánh hoa đơn độc rơi vào ô đã gục. Âm nền hạ nhẹ để người xem chú ý khoảng trống.
- Thi triển · 680 ms — Những cánh tiếp theo xếp thành đường từ ô nguồn đến ô đích, dần sáng từ gần đến xa.
- Bùng nổ · 1380 ms — Cánh cuối khép thành vòng hoa. Một nốt chuông ấm vang lên đúng khi thanh máu trở lại ở 25%.
- Giảm dần · 1580 ms — Đường về cuốn dần vào vòng hoa, một cánh cuối bám vào dấu đã dùng của cả đội.

## 4. Bóc lớp
Chọn đúng ô đã gục. Không tạo huy hiệu Bất khuất hoặc tín hiệu được hành động ngay. Khi đã cứu thành công, ô chiêu của cả đội cùng khóa.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_034` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một lối về được nối bằng cánh hoa. Điểm nhấn là khoảnh khắc ô đã tắt sáng trở lại, đúng lúc thanh máu của người bạn vừa gục được lấp đầy một phần tư.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 680 · impact 1380 · settle 1580 · end 2630 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
