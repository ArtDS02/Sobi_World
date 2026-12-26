# Bùn Nuốt Ánh Ngọc · `skill_e_gem_mud` (V6 card v6_114)

```json scenario
{"id":"skill_e_gem_mud","kind":"skill","name":"Bùn Nuốt Ánh Ngọc","element":"EARTH","tier":2,"durationMs":1940,"status":"draft","refs":[],"bibles":["elements/EARTH","elements/LIGHT","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Đáy bùn phản chiếu một quầng ngọc tròn. Ánh sáng biến mất dưới đất rồi hiện trên lớp đất nứt ở phía đối diện.

## 2. Hiện tại
Mẫu dùng chung. Đất + Ánh sáng · Sát thương Đất. Đánh một địch ×1,20 vật lý. Nếu trúng, gỡ Tăng thủ hoặc Tăng thủ phép mới nhất của họ. Nếu gỡ thành công, nguồn nhận cùng tăng ích 1 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một vệt bùn có ánh kim màu mật ong tràn tới ô đích.
- Thi triển · 550 ms — Quầng ngọc khóa vào đúng dấu thủ có thể lấy. Mặt bùn bắt đầu đục từ ngoài vào.
- Bùng nổ · 1000 ms — Đất sụt một lần. Quầng chìm cùng dấu bị gỡ rồi hiện ở ô nguồn qua khe sáng dưới nền.
- Giảm dần · 1200 ms — Một lớp đất mỏng quanh nguồn đóng vân ngọc, dấu thủ hiện lên nếu chuyển thành công.

## 4. Bóc lớp
Đích mất dấu trước khi nguồn nhận. Không lấy khiên hoặc Bất khuất. Khi không có gì để lấy, chỉ còn vết bùn.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_114` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Đáy bùn phản chiếu một quầng ngọc tròn. Ánh sáng biến mất dưới đất rồi hiện trên lớp đất nứt ở phía đối diện.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 550 · impact 1000 · settle 1200 · end 1940 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
