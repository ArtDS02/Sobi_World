# Than Đói · `skill_e_hungry_coal` (V6 card v6_079)

```json scenario
{"id":"skill_e_hungry_coal","kind":"skill","name":"Than Đói","element":"FIRE","tier":2,"durationMs":1760,"status":"draft","refs":[],"bibles":["elements/FIRE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một ngọn lửa cháy lõm vào trong. Nó hút than còn bám ở đích về lò thay vì thổi thêm lửa ra ngoài.

## 2. Hiện tại
Mẫu dùng chung. Lửa. Đánh một địch ×1,20 phép. Nếu trúng đích đang Bỏng, tiêu Bỏng và hồi cho nguồn 6% máu mỗi lượt Bỏng còn lại, tối đa 18%.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một hốc than đen viền cam mở ở ô nguồn.
- Thi triển · 480 ms — Lưỡi lửa rỗng ruột vươn tới đích, mép lửa cuộn trở vào lòng hốc.
- Bùng nổ · 880 ms — Lửa khép một lần. Mỗi lượt Bỏng bị tiêu hóa thành một hòn than bay ngược.
- Giảm dần · 1080 ms — Than chìm vào hốc, phát tiếng lách tách nghẹn và một số hồi tổng.

## 4. Bóc lớp
Không có Bỏng thì hốc nguội ngay. Không tạo Bỏng mới.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_079` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một ngọn lửa cháy lõm vào trong. Nó hút than còn bám ở đích về lò thay vì thổi thêm lửa ra ngoài.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 480 · impact 880 · settle 1080 · end 1760 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
