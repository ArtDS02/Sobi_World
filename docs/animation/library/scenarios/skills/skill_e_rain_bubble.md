# Bong Bóng Giữ Mưa · `skill_e_rain_bubble` (V6 card v6_060)

```json scenario
{"id":"skill_e_rain_bubble","kind":"skill","name":"Bong Bóng Giữ Mưa","element":"WATER","tier":2,"durationMs":1820,"status":"draft","refs":[],"bibles":["elements/WATER","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một bong bóng lớn hứng đúng một phép rồi vỡ thành mưa chữa lành. Đòn vật lý có thể chọc thủng nó trước.

## 2. Hiện tại
Mẫu dùng chung. Nước. Bọc một quái trong 2 lượt của bên nhận. Nếu đòn trực tiếp đầu tiên trúng là phép, giảm 40% sát thương nhịp đầu và hồi 8% máu sau đòn nếu còn sống. Nếu là vật lý, bóng vỡ ngay mà không giảm sát thương hay hồi máu.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một hạt mưa lơ lửng trên ô quái được bảo vệ.
- Thi triển · 530 ms — Một màng nước dâng lên từ gợn tròn và ôm hạt mưa vào giữa.
- Bùng nổ · 970 ms — Màng khép kín, ánh cầu vồng chạy một vòng theo tiếng nước đầy.
- Giảm dần · 1170 ms — Bong bóng thu thành giọt tròn có màng bọc cạnh ô nhận. Chưa có hồi máu.

## 4. Bóc lớp
Phép làm bóng vỡ thành mưa đi lên rồi hiện dấu cộng. Đòn vật lý xé ngang màng trong 180 ms, nước đổ xuống, không có dấu cộng.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_060` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một bong bóng lớn hứng đúng một phép rồi vỡ thành mưa chữa lành. Đòn vật lý có thể chọc thủng nó trước.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 530 · impact 970 · settle 1170 · end 1820 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
