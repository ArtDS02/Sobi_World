# Đại Hồng Chung Rạn Vỡ · `skill_e_cracked_bell` (V6 card v6_120)

```json scenario
{"id":"skill_e_cracked_bell","kind":"skill","name":"Đại Hồng Chung Rạn Vỡ","element":"METAL","tier":3,"durationMs":2940,"status":"draft","refs":[],"bibles":["elements/METAL","elements/LIGHTNING","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một quả chuông sắt vỡ được ghim bằng hai thanh sét. Mỗi thanh chỉ chịu thua một loại lực khác nhau. Càng nhiều chốt bị bật, tiếng chuông càng yếu.

## 2. Hiện tại
Mẫu dùng chung. Kim + Sấm · Sát thương Kim. Khi báo, chuông có 2 chốt. Một đòn vật lý trực tiếp trúng nguồn phá chốt vuông. Một đòn phép trực tiếp trúng nguồn phá chốt tròn. Khi xả, đánh mọi địch ×0,65 vật lý, cộng ×0,50 mỗi chốt còn nguyên.

## 3. Kịch bản theo nhịp
- Báo · 0 ms — Quả chuông nứt hiện sau hàng quái, hai chốt rõ hình búa vuông và giọt phép tròn.
- Báo · 1020 ms — Điện hàn mép chuông. Mỗi chốt bị phá để lại khe hở có tia điện thoát lên, không phục hồi chốt.
- Xả · 1320 ms — Chuông rung đúng một lần. Vòng lực thép quét qua mỗi ô. Còn càng nhiều chốt, viền vòng càng dày.
- Xả · 1760 ms — Chốt còn lại tuột ra, âm kim loại tắt theo từng đường rạn. Không còn vòng lực thứ hai.

## 4. Bóc lớp
Nếu đã phá cả hai, chuông kêu khàn và vẫn có nhịp nền ×0,65. Một hành động chỉ phá chốt theo loại sát thương của nó.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_120` trong Xưởng animation trận. Tách lượt báo và lượt xả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một quả chuông sắt vỡ được ghim bằng hai thanh sét. Mỗi thanh chỉ chịu thua một loại lực khác nhau. Càng nhiều chốt bị bật, tiếng chuông càng yếu.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP báo 1020 (hết 1980) · xả release 570 · impact 1320 · settle 1760 · end 2940 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
