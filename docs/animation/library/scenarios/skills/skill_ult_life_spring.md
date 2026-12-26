# Suối Nguồn Sự Sống · `skill_ult_life_spring` (V6 card v6_047)

```json scenario
{"id":"skill_ult_life_spring","kind":"skill","name":"Suối Nguồn Sự Sống","element":"WATER","tier":4,"durationMs":3290,"status":"draft","refs":[],"bibles":["elements/WATER","elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Nước hồi máu chảy vào những đài hoa. Chỉ phần tràn qua mép hoa mới khép lại thành khiên, khiến người chơi nhìn thấy giá trị của hồi dư.

## 2. Hiện tại
Mẫu dùng chung. Nước + Thiên nhiên · Hỗ trợ. Hồi 24% máu cả đội và cho Hồi phục 2 lượt. Phần hồi tức thời vượt máu tối đa đổi thành khiên, tối đa 12% máu từng người.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Từ ô thứ nhất, dây leo vươn tới từng bạn và nở thành đài hoa hình chén. Từ ô thứ hai, một giọt lớn tách thành các dòng nhỏ.
- Thi triển · 830 ms — Dòng nước tìm đúng miệng hoa, cánh cong xuống theo sức nặng. Mức nước cao dần, nghe rõ tiếng rót.
- Bùng nổ · 1640 ms — Dấu cộng bật lên theo lượng hồi thực. Nước thừa tràn qua cánh thành vòm trong, khép trong 220 ms. Ô không hồi dư không có vòm.
- Giảm dần · 2150 ms — Suối rút xuống đất, hoa khép còn một chồi báo Hồi phục. Tiếng giọt rơi cuối chỉ vang tại ô nhận khiên.

## 4. Bóc lớp
Còn 92% máu thì hồi 8% và tạo khiên 12%. Đầy máu vẫn có khiên nhưng không hiện số hồi. Hồi phục các lượt sau không tạo vòm mới.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_047` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Nước hồi máu chảy vào những đài hoa. Chỉ phần tràn qua mép hoa mới khép lại thành khiên, khiến người chơi nhìn thấy giá trị của hồi dư.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 830 · impact 1640 · settle 2150 · end 3290 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
