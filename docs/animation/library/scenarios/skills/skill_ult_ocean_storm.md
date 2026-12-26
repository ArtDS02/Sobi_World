# Bão Điện Đại Dương · `skill_ult_ocean_storm` (V6 card v6_043)

```json scenario
{"id":"skill_ult_ocean_storm","kind":"skill","name":"Bão Điện Đại Dương","element":"WATER","tier":4,"durationMs":3470,"status":"draft","refs":[],"bibles":["elements/WATER","elements/LIGHTNING","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Biển dựng những cột nước rỗng, sét chạy bên trong như thắp sáng ống thủy tinh. Cột nào đã có Ướt sẽ đóng thêm một vòng điện.

## 2. Hiện tại
Mẫu dùng chung. Nước + Sấm · Sát thương Sấm. Đánh mọi địch một nhịp ×1,55. Với địch trúng đòn đang Ướt, tiêu Ướt để nâng hệ số lên ×2,05 và có 35% gây Choáng 1 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Mây tụ ngay trên đầu hàng địch, dày dần từ giữa. Chớp nhỏ chạy trong mây, mưa bắt đầu đọng dưới chân từng đích.
- Thi triển · 900 ms — Nước dâng thành hai mép cột để hở lõi. Giọt Ướt có sẵn ở bên ngoài cột đầu trong nhánh tiêu Ướt.
- Bùng nổ · 1810 ms — Sét đánh thẳng từ mây vào từng lõi, cách nhau 120 ms. Giọt Ướt bị hút xuống và vành điện khép lại đúng tại ô tiêu Ướt.
- Giảm dần · 2320 ms — Cột sụp từ trên xuống, bọt rơi. Mây bở dần thành từng cụm ngay trên hàng địch, gợn nước tỏa rồi tan.

## 4. Bóc lớp
Mặt triều không tự gán Ướt. Vòng điện báo tiêu Ướt, huy hiệu riêng mới xác nhận Choáng. Không kích thêm Điện Giật.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_043` cho đội khô và `v6_043_plus` cho tình huống ô đầu đã Ướt. Chỉ ô đầu có giọt bị hút và vòng điện khép. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Biển dựng những cột nước rỗng, sét chạy bên trong như thắp sáng ống thủy tinh. Cột nào đã có Ướt sẽ đóng thêm một vòng điện.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 900 · impact 1810 · settle 2320 · end 3470 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
