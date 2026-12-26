# Bàn Cân Sét · `skill_e_lightning_scales` (V6 card v6_072)

```json scenario
{"id":"skill_e_lightning_scales","kind":"skill","name":"Bàn Cân Sét","element":"LIGHTNING","tier":3,"durationMs":2490,"status":"draft","refs":[],"bibles":["elements/LIGHTNING","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một quả cân điện chạy dọc trên các thanh MP. Đích bị tia sét khóa có thể thay đổi ngay trong lượt báo.

## 2. Hiện tại
Mẫu dùng chung. Sấm. Theo dõi lượng MP hiện có của từng đối thủ còn đứng. Lúc xả, chọn ô có MP tuyệt đối cao nhất, đánh đúng 2 nhịp phép ×0,95. Nếu hòa, ưu tiên ô đội trước. Nếu tất cả hết MP, chiêu tắt.

## 3. Kịch bản theo nhịp
- Báo · 0 ms — Mỗi ô đối thủ có một cột điện mảnh cao theo MP còn lại. Một quả cân sáng treo trên cột cao nhất.
- Báo · 870 ms — Hai khấc điện sáng trên quả cân. Khi MP thay đổi, cân nhảy tới mục tiêu mới và phát một tiếng gõ nhẹ.
- Xả · 970/1180 ms — Khóa mục tiêu một lần khi bắt đầu xả. Tia đầu xuyên dọc cột, tia sau đánh dày hơn và bẻ gãy hai khấc.
- Xả · 1380 ms — Các cột hạ xuống, một vệt điện còn lại dưới ô vừa trúng rồi tắt hẳn.

## 4. Bóc lớp
Chỉ một cột mang quả cân. Nếu mọi người hết MP, quả cân rơi khỏi giá và các cột biến mất. Không đổi đích giữa hai nhịp. Đích gục sau tia đầu thì tia sau tắt trên cao.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_072` trong Xưởng animation trận. Tách lượt báo và lượt xả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một quả cân điện chạy dọc trên các thanh MP. Đích bị tia sét khóa có thể thay đổi ngay trong lượt báo.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP báo 870 (hết 1600) · xả release 470 · impact 970/1180 · settle 1380 · end 2490 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
