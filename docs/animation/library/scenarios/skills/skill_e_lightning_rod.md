# Cột Thu Lôi · `skill_e_lightning_rod` (V6 card v6_063)

```json scenario
{"id":"skill_e_lightning_rod","kind":"skill","name":"Cột Thu Lôi","element":"LIGHTNING","tier":2,"durationMs":1760,"status":"draft","refs":[],"bibles":["elements/LIGHTNING","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một cột điện có hai khe trống. Mỗi kỹ năng gây sát thương phép của đội người chơi có thể lấp một khe.

## 2. Hiện tại
Mẫu dùng chung. Sấm. Mỗi hành động dùng phép trực tiếp đánh trúng phe quái nạp một tia, tối đa 2. Đầu lượt kế của nguồn chiêu, cột tự bắn số tia đã tích vào địch có tỷ lệ máu cao nhất, ×0,65 phép mỗi tia. Không tiêu thêm lượt hành động.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Chân cột hình đĩa đồng hiện ở rìa sân quái, hai rãnh bên trong còn đen.
- Thi triển · 500 ms — Một nét điện gấp khúc dựng cột rỗng, đầu cột mở thành chạc đôi.
- Bùng nổ · 910 ms — Hai khe lần lượt lóe viền rồi tắt, báo sức chứa. Không gây sát thương khi dựng.
- Giảm dần · 1110 ms — Cột hạ thấp, hai khe nằm ngang để đọc được số điện đã tích.

## 4. Bóc lớp
Mỗi hành động nạp tối đa một khe dù đánh nhiều nhịp. Khi xả, tia đầu sau 240 ms, tia hai sau 450 ms. Không có điện thì cột gập im. Hạ nguồn sẽ hủy cột. Không đổi đích nếu tia đầu đã hạ mục tiêu.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_063` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một cột điện có hai khe trống. Mỗi kỹ năng gây sát thương phép của đội người chơi có thể lấp một khe.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 500 · impact 910 · settle 1110 · end 1760 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
