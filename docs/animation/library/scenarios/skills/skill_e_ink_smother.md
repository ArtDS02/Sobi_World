# Mực Che Tàn Lửa · `skill_e_ink_smother` (V6 card v6_058)

```json scenario
{"id":"skill_e_ink_smother","kind":"skill","name":"Mực Che Tàn Lửa","element":"DARK","tier":2,"durationMs":1780,"status":"draft","refs":[],"bibles":["elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một giọt mực nuốt mất ánh cam của sức tấn công, để lại khoảng tối nhỏ như bấc đèn vừa tắt.

## 2. Hiện tại
Mẫu dùng chung. Bóng tối. Đánh một địch ×1,05 phép. Nếu trúng, có 70% gây Giảm công 2 lượt. Không ảnh hưởng công phép.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một đốm cam như bấc đèn xuất hiện cạnh ô mục tiêu.
- Thi triển · 530 ms — Mực tím loang ngang thành một nếp gấp, cuộn quanh đốm cam.
- Bùng nổ · 930 ms — Nếp gấp khép đột ngột, tiếng lửa tắt đánh dấu một lần trúng.
- Giảm dần · 1130 ms — Mực chảy xuống. Chỉ khi giảm công thành công, mũi tên cam mới đi theo nó.

## 4. Bóc lớp
Đốm cam là hình sức đánh, không phải Bỏng. Đòn này không gỡ hoặc tiêu Bỏng.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_058` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một giọt mực nuốt mất ánh cam của sức tấn công, để lại khoảng tối nhỏ như bấc đèn vừa tắt.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 530 · impact 930 · settle 1130 · end 1780 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
