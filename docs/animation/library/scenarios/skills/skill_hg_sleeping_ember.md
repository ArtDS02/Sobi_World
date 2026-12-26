# Hạt Lửa Ngủ · `skill_hg_sleeping_ember` (V6 card v6_010)

```json scenario
{"id":"skill_hg_sleeping_ember","kind":"skill","name":"Hạt Lửa Ngủ","element":"FIRE","tier":2,"durationMs":1870,"status":"draft","refs":[],"bibles":["elements/FIRE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một hạt lửa nằm ngủ trong vỏ hồng. Nó chỉ nở khi người nhận vừa sống sót qua một đòn nguy hiểm.

## 2. Hiện tại
Mẫu dùng chung. Lửa. Chọn một đồng đội còn sống. Trong 2 lượt của bạn đó, sau đòn địch đầu tiên khiến bạn vẫn sống và còn tối đa 40% máu, hồi 24% máu một lần.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Tàn lửa đỏ hồng xoắn quanh một lõi sáng nhỏ.
- Thi triển · 530 ms — Vỏ hạt dệt từ những sợi lửa mỏng, khép quanh lõi rồi trôi về ô bạn.
- Bùng nổ · 1020 ms — Hạt chạm vòng bảo hộ, nứt một khe nhỏ phát ra tiếng ngân ấm.
- Giảm dần · 1220 ms — Hạt neo bên cạnh thanh máu. Chấm lửa trong khe sáng dịu cho biết hiệu ứng đang chờ.

## 4. Bóc lớp
Khi đủ điều kiện, tơ lửa mở thành hoa trong 400 ms rồi thả dấu cộng. Nếu đòn đó hạ gục người nhận, hạt tắt hẳn.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_010` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một hạt lửa nằm ngủ trong vỏ hồng. Nó chỉ nở khi người nhận vừa sống sót qua một đòn nguy hiểm.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 530 · impact 1020 · settle 1220 · end 1870 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
