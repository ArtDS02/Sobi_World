# Sóng Hồi Âm · `skill_e_echo_wave` (V6 card v6_051)

```json scenario
{"id":"skill_e_echo_wave","kind":"skill","name":"Sóng Hồi Âm","element":"WATER","tier":2,"durationMs":1930,"status":"draft","refs":[],"bibles":["elements/WATER","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một viên sỏi nước nảy trên hai mặt hồ. Vòng sóng ở điểm thứ nhất sinh ra viên sỏi thứ hai, nhỏ hơn hẳn.

## 2. Hiện tại
Mẫu dùng chung. Nước. Đánh một mục tiêu ×1,05 phép. Nếu trúng, sóng nảy thêm một lần ×0,55 phép sang đồng đội khác còn sống có tỷ lệ máu cao nhất.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Hai gợn tròn hiện dưới các ô dự kiến. Gợn thứ hai chỉ có một nét mảnh.
- Thi triển · 470 ms — Giọt nước bẹt như viên sỏi lướt tới gợn lớn, để lại vệt bọt đứt đoạn.
- Bùng nổ · 870/1080 ms — Tiếng tõm đầu vang trầm. Mép sóng văng một giọt nhỏ tới ô thứ hai, tiếng sau cao hơn.
- Giảm dần · 1280 ms — Hai vòng lan rộng rồi tan, không có nước bám lại.

## 4. Bóc lớp
Nếu nhịp đầu trượt hoặc không còn đích thứ hai, gợn mảnh tan ngay. Không nảy trở lại cùng một ô.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_051` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một viên sỏi nước nảy trên hai mặt hồ. Vòng sóng ở điểm thứ nhất sinh ra viên sỏi thứ hai, nhỏ hơn hẳn.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870/1080 · settle 1280 · end 1930 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
