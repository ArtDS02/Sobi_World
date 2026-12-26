# Nợ Lửa · `skill_e_fire_debt` (V6 card v6_081)

```json scenario
{"id":"skill_e_fire_debt","kind":"skill","name":"Nợ Lửa","element":"FIRE","tier":2,"durationMs":1770,"status":"draft","refs":[],"bibles":["elements/FIRE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một chiếc đèn bấc tự đốt vỏ để phóng ra lưỡi lửa mạnh hơn phần nhiên liệu còn lại.

## 2. Hiện tại
Mẫu dùng chung. Lửa. Nguồn trả 6% máu tối đa để đánh một địch ×1,65 vật lý hệ Lửa. Chỉ dùng khi còn trên 20% máu. Phần trả không tạo Nộ.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Bốn cạnh đèn đồng đen cong vào trong, thanh máu nguồn hiện phần sắp tiêu.
- Thi triển · 520 ms — Một cạnh tan thành dầu đỏ. Trừ chi phí máu một lần với tiếng nứt khô.
- Bùng nổ · 920 ms — Dầu cháy bùng thành lưỡi lửa mỏng cắt ngang đúng một đích.
- Giảm dần · 1120 ms — Viền đèn còn ba cạnh sáng âm ỉ rồi hóa tàn.

## 4. Bóc lớp
Trượt vẫn mất máu. Số ở nguồn là chi phí, không có đường hút máu từ đích.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_081` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một chiếc đèn bấc tự đốt vỏ để phóng ra lưỡi lửa mạnh hơn phần nhiên liệu còn lại.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 520 · impact 920 · settle 1120 · end 1770 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
