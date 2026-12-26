# Lụa Lửa Khai Hoa · `skill_ult_silk_bloom` (V6 card v6_041)

```json scenario
{"id":"skill_ult_silk_bloom","kind":"skill","name":"Lụa Lửa Khai Hoa","element":"FIRE","tier":4,"durationMs":3500,"status":"draft","refs":[],"bibles":["elements/FIRE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một đóa lửa được cắt từ lụa. Các cánh nở tại hàng địch, nhưng chỉ cánh đi qua địch đang Bỏng mới mang sức sống về.

## 2. Hiện tại
Mẫu dùng chung. Lửa. Đánh mọi địch ×1,85 vật lý hệ Lửa. Mỗi địch trúng chiêu đã Bỏng từ trước giúp người dùng hồi 8% máu, tối đa 24%.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một nếp lụa cam cuộn quanh tâm rỗng phía trên sân địch. Những đốm than nhỏ đánh dấu các ô đã Bỏng.
- Thi triển · 860 ms — Dải lụa mở thành quạt, mép ngoài bén lửa thành từng cánh. Bóng cánh trên sân chỉ rõ các đích sắp trúng.
- Bùng nổ · 1740 ms — Hoa bung từ tâm, tại mỗi địch có một cánh lật mặt và một tiếng lửa phụt. Cánh đủ điều kiện giữ được hạt than ở gốc.
- Giảm dần · 2250 ms — Cánh thường tan lên cao. Cánh có than tách ngược về ô nguồn, gập thành một nụ xanh rồi nở một số hồi tổng.

## 4. Bóc lớp
Tối đa ba hạt than trở về. Không tự tạo Bỏng. Giữa chiêu 13 và 41, dấu hiệu phân biệt là ba đường cắt tại một điểm so với một lần nở trên nhiều ô.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_041` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một đóa lửa được cắt từ lụa. Các cánh nở tại hàng địch, nhưng chỉ cánh đi qua địch đang Bỏng mới mang sức sống về.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 860 · impact 1740 · settle 2250 · end 3500 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
