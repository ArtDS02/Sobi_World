# Chuông Báo Bình Minh · `skill_qt_dawn_bell` (V6 card v6_024)

```json scenario
{"id":"skill_qt_dawn_bell","kind":"skill","name":"Chuông Báo Bình Minh","element":"LIGHT","tier":2,"durationMs":1890,"status":"draft","refs":[],"bibles":["elements/LIGHT","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một tiếng chuông vàng tách thành hai vòng đồng tâm. Mỗi vòng chỉ bắt một loại trạng thái xấu, còn tâm chuông mang MP.

## 2. Hiện tại
Mẫu dùng chung. Ánh sáng. Gỡ Phong ấn và Chậm cho một đồng đội, hồi 15 MP. Các trạng thái xấu khác giữ nguyên.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một giọt hổ phách treo trên ô bạn, bên trong có một giọt lam nhỏ hơn.
- Thi triển · 530 ms — Viền hổ phách loe thành chuông trong. Hai vòng sóng tách ra theo tiếng ngân kép.
- Bùng nổ · 970 ms — Vòng trong nhấc Phong ấn, vòng ngoài gỡ Chậm. Giọt lam xuyên giữa hai vòng và nhập vào thanh MP.
- Giảm dần · 1170 ms — Hai vòng mỏng dần, ngân âm tan theo những hạt sáng cuối cùng.

## 4. Bóc lớp
Thiếu trạng thái nào thì vòng đó đi qua trống. Giữ nguyên các dấu xấu khác. Khi chỉ hồi MP, giọt lam là điểm sáng nhất.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_024` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một tiếng chuông vàng tách thành hai vòng đồng tâm. Mỗi vòng chỉ bắt một loại trạng thái xấu, còn tâm chuông mang MP.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 530 · impact 970 · settle 1170 · end 1890 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
