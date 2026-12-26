# Đánh Cắp Tiếng Sấm · `skill_e_stolen_thunder` (V6 card v6_090)

```json scenario
{"id":"skill_e_stolen_thunder","kind":"skill","name":"Đánh Cắp Tiếng Sấm","element":"LIGHTNING","tier":2,"durationMs":1850,"status":"draft","refs":[],"bibles":["elements/LIGHTNING","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Tiếng sấm bị nén thành một vòng điện cứng. Nguồn dùng chính sức nặng của dấu Chậm trên đối thủ để đúc khiên.

## 2. Hiện tại
Mẫu dùng chung. Sấm. Đánh một địch ×1,05 phép. Nếu đích đã Chậm trước đòn và bị đánh trúng, tiêu Chậm để nguồn nhận khiên 16% trong 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một dải mây xám ngưng tụ ngay phía trên ô đích, âm nền trầm dần.
- Thi triển · 500 ms — Điện dồn ở bụng mây. Tia sét đánh xuống vào 98 ms cuối.
- Bùng nổ · 950 ms — Một tiếng nổ nghẹt tại đích, lò xo mang phần điện thừa về ô nguồn.
- Giảm dần · 1150 ms — Vòng điện khép thành khiên trong 220 ms nếu đã tiêu Chậm.

## 4. Bóc lớp
Không có Chậm thì chỉ một tia thẳng xuống. Dấu Chậm phải mất trước khi viền khiên xuất hiện.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_090` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Tiếng sấm bị nén thành một vòng điện cứng. Nguồn dùng chính sức nặng của dấu Chậm trên đối thủ để đúc khiên.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 500 · impact 950 · settle 1150 · end 1850 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
