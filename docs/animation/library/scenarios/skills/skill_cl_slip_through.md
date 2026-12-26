# Lách Qua Kẽ Hở · `skill_cl_slip_through` (V6 card v6_030)

```json scenario
{"id":"skill_cl_slip_through","kind":"skill","name":"Lách Qua Kẽ Hở","element":"SUPPORT","tier":0,"durationMs":1720,"status":"draft","refs":[],"bibles":["actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một đường sáng tách làm đôi trước khiên. Một nửa trượt men mặt ngoài, nửa còn lại lọt qua đường ráp để chạm phía trong.

## 2. Hiện tại
Mẫu dùng chung. Hệ người dùng. Một nhịp ×1,40 vật lý vào một địch. Nếu có khiên, 50% sát thương đi thẳng vào máu, phần còn lại xử lý qua khiên như thường.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một sợi sáng hai lõi căng ngang ở tầm thấp.
- Thi triển · 470 ms — Khi gặp khiên, hai lõi tách ra. Lõi ngoài bẻ theo vòm, lõi trong xuyên khe hẹp.
- Bùng nổ · 870 ms — Hai đầu sáng chạm cùng một lúc, một tiếng gõ sắc kèm tiếng trầm ngay dưới nó.
- Giảm dần · 1070 ms — Viền khiên còn sức tự liền lại, hai sợi chỉ tắt từ đích về nguồn.

## 4. Bóc lớp
Số khiên mất và số máu mất hiện cùng thời điểm ở hai độ cao. Nếu đích không có khiên, hai lõi đi chung thành một đường.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_030` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một đường sáng tách làm đôi trước khiên. Một nửa trượt men mặt ngoài, nửa còn lại lọt qua đường ráp để chạm phía trong.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
