# Ấn Tam Lôi · `skill_ld_triple_seal` (V6 card v6_003)

```json scenario
{"id":"skill_ld_triple_seal","kind":"skill","name":"Ấn Tam Lôi","element":"LIGHTNING","tier":2,"durationMs":1760,"status":"draft","refs":[],"bibles":["elements/LIGHTNING","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Ba nhánh sét gập lại thành một ấn tam giác. Khi mục tiêu còn ít máu, cạnh ngoài của ấn sáng thêm một vòng.

## 2. Hiện tại
Mẫu dùng chung. Sấm. Đánh một địch ×1,25 vật lý. Nếu địch còn tối đa 35% máu trước khi trúng, hệ số thành ×2,10.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Ba nét điện ngắn hiện ở ba góc quanh ô đích, cùng chĩa vào tâm.
- Thi triển · 470 ms — Điện nối ba góc thành một tam giác co nhanh. Tiếng rè cao dần.
- Bùng nổ · 910 ms — Ba góc đập vào tâm cùng lúc, đóng một ấn tam giác với tiếng sét khô.
- Giảm dần · 1110 ms — Dấu in rạn ra từ giữa, các mảnh điện tắt dần ngoài rìa.

## 4. Bóc lớp
Nếu địch còn tối đa 35% máu trước đòn, thêm viền trắng dày và âm trầm ngay lúc đóng dấu. Chỉ một lần tính sát thương.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_003` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Ba nhánh sét gập lại thành một ấn tam giác. Khi mục tiêu còn ít máu, cạnh ngoài của ấn sáng thêm một vòng.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 910 · settle 1110 · end 1760 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
