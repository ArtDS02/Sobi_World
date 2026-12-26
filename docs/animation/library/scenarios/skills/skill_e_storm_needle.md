# Kim Chỉ Bão · `skill_e_storm_needle` (V6 card v6_088)

```json scenario
{"id":"skill_e_storm_needle","kind":"skill","name":"Kim Chỉ Bão","element":"LIGHTNING","tier":2,"durationMs":1750,"status":"draft","refs":[],"bibles":["elements/LIGHTNING","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Kim la bàn rỉ sét từ chối chỉ hướng bắc, cứ quay về phía có vận tốc lớn nhất.

## 2. Hiện tại
Mẫu dùng chung. Sấm. Tự chọn đối thủ có tốc độ hiện tại cao nhất. Đánh ×1,20 vật lý hệ Sấm, tăng lên ×1,65 nếu người đó đang có Tăng tốc.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — La bàn rỉ sét hiện giữa sân. Kim quay từng nấc, mây dồn ngay trên đầu mục tiêu.
- Thi triển · 480 ms — Kim xoay theo đường ngắn nhất để khóa hướng. Chớp thăm dò lóe dưới bụng mây.
- Bùng nổ · 900 ms — Kim rời trục, đâm theo nét sét gấp khúc với một tiếng thép chát.
- Giảm dần · 1100 ms — Trục quay trống một vòng, vụn điện tắt trên vành.

## 4. Bóc lớp
Khi có thưởng, hai kim chồng thành một mũi dày, vẫn chỉ một đòn. Không gỡ Tăng tốc.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_088` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Kim la bàn rỉ sét từ chối chỉ hướng bắc, cứ quay về phía có vận tốc lớn nhất.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 480 · impact 900 · settle 1100 · end 1750 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
