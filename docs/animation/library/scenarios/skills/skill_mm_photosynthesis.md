# Quang Hợp · `skill_mm_photosynthesis` (V6 card v6_008)

```json scenario
{"id":"skill_mm_photosynthesis","kind":"skill","name":"Quang Hợp","element":"NATURE","tier":3,"durationMs":2160,"status":"draft","refs":[],"bibles":["elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Đĩa hoa hướng dương đón nắng rồi tách mỗi hạt thành hai phần. Dấu cộng dành cho máu, giọt sương dành cho MP.

## 2. Hiện tại
Mẫu dùng chung. Thiên nhiên. Hồi ngay 10% máu và 8 MP cho mỗi thành viên còn đứng, kể cả bản thân.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một thân xanh mọc giữa đội, nụ nghiêng về vệt nắng trên sân.
- Thi triển · 570 ms — Cánh mở từ ngoài vào trong, làm lộ các hạt vàng ứng với những ô còn người.
- Bùng nổ · 1070 ms — Hạt nảy ra như tiếng hạt rang, mỗi hạt tách thành dấu cộng xanh lá và giọt lam ở ô nhận.
- Giảm dần · 1510 ms — Hai hình đi lên theo hai đường song song. Đĩa hoa rụng cánh và tan vào nền cỏ.

## 4. Bóc lớp
Nếu chỉ thiếu MP, giọt lam nổi riêng. Nếu chỉ thiếu máu, chỉ dấu cộng nổi. Không hiện số hồi bằng không.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_008` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Đĩa hoa hướng dương đón nắng rồi tách mỗi hạt thành hai phần. Dấu cộng dành cho máu, giọt sương dành cho MP.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 570 · impact 1070 · settle 1510 · end 2160 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
