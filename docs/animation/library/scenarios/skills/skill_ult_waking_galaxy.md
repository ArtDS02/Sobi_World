# Ngân Hà Thức Giấc · `skill_ult_waking_galaxy` (V6 card v6_050)

```json scenario
{"id":"skill_ult_waking_galaxy","kind":"skill","name":"Ngân Hà Thức Giấc","element":"LIGHT","tier":4,"durationMs":3400,"status":"draft","refs":[],"bibles":["elements/LIGHT","elements/VOID","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một ngôi sao đi qua khe trời rồi chọn một trong hai đường. Một đường nối về ô bạn đã tắt, nhiều đường tỏa ra hàng địch.

## 2. Hiện tại
Mẫu dùng chung. Ánh sáng + Hư Không · Sát thương Hư Không. Nếu có một đồng đội đã gục, hồi sinh với 30% máu và 10 MP. Nếu mọi thành viên còn đứng, đánh mọi địch ×1,55 Hư Không và hồi 10 MP cho cả đội.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Xem trước đường về ô đã gục hoặc các đường tới địch. Khi xác nhận, sao vàng từ ô thứ nhất đến mép khe tím lam do ô thứ hai mở.
- Thi triển · 830 ms — Sao qua khe Hư Không và đổi sang tím lam. Nhánh cứu kéo một sợi sao liền tới ô trống. Nhánh công tách các sợi thành quỹ đạo riêng.
- Bùng nổ · 1650 ms — Nhánh cứu mở cột sao, khôi phục thanh máu ở 30% với một hợp âm đi lên. Nhánh công siết từng quỹ đạo một lần, mỗi địch có một tiếng trầm.
- Giảm dần · 2160 ms — Khe trời khép. Nhánh cứu để một giọt MP ở ô vừa hồi sinh. Nhánh công gửi các giọt MP đến cả đội. Sao vàng cuối cùng tắt ở ô nguồn.

## 4. Bóc lớp
Chỉ hiện một nhánh. Đội xuất trận với đúng hai người và cả hai còn sống dùng nhánh công. Nhánh cứu không có điểm trúng địch và không cấp lượt ngay.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_050` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một ngôi sao đi qua khe trời rồi chọn một trong hai đường. Một đường nối về ô bạn đã tắt, nhiều đường tỏa ra hàng địch.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 830 · impact 1650 · settle 2160 · end 3400 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
