# Bấc Lửa Hai Đầu · `skill_e_twin_wick` (V6 card v6_061)

```json scenario
{"id":"skill_e_twin_wick","kind":"skill","name":"Bấc Lửa Hai Đầu","element":"FIRE","tier":2,"durationMs":1820,"status":"draft","refs":[],"bibles":["elements/FIRE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một dây bấc cháy dần từ hai đầu. Người mang dấu có đúng một lượt để quyết định có mạo hiểm dùng kỹ năng tấn công hay không.

## 2. Hiện tại
Mẫu dùng chung. Lửa. Đặt dấu lên một địch cho đến khi họ thực hiện xong hành động kế tiếp. Nếu chọn kỹ năng gây sát thương, sau hành động họ chịu ×1,20 phép Lửa. Đánh thường, phòng thủ, dùng vật phẩm hoặc hỗ trợ sẽ dập dấu.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một dải bấc đỏ hiện dưới ô đã chọn, hai đầu hướng vào nhau.
- Thi triển · 520 ms — Hai điểm lửa bật lên ở mép ngoài, phát tiếng lách tách luân phiên.
- Bùng nổ · 970 ms — Bấc cong thành chiếc móng ngựa, giữa hai đốm còn một khoảng cách rõ.
- Giảm dần · 1170 ms — Hai đốm dừng lại, chỉ tiếp tục khi người chơi chọn hành động. Chưa gây sát thương.

## 4. Bóc lớp
Khi kích hoạt, hai đốm lao vào nhau trong 260 ms rồi nổ đúng một lần. Nếu tránh được, chúng tắt lần lượt với hai tiếng xèo nhỏ.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_061` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một dây bấc cháy dần từ hai đầu. Người mang dấu có đúng một lượt để quyết định có mạo hiểm dùng kỹ năng tấn công hay không.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 520 · impact 970 · settle 1170 · end 1820 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
