# Nhà Nguyện Của Bóng Rỗng · `skill_e_shadow_chapel` (V6 card v6_121)

```json scenario
{"id":"skill_e_shadow_chapel","kind":"skill","name":"Nhà Nguyện Của Bóng Rỗng","element":"LIGHT","tier":3,"durationMs":2720,"status":"draft","refs":[],"bibles":["elements/LIGHT","elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Cửa kính vàng chiếu xuống những khoảng sân không hề có bóng. Các bóng mất tích bị nhốt trong ba ngọn nến, chờ đổi thành sức sống cho quái.

## 2. Hiện tại
Mẫu dùng chung. Ánh sáng + Bóng tối · Hỗ trợ. Tạo một nến cho mỗi đối thủ còn đứng, tối đa 3. Mỗi người dùng một hành động hỗ trợ, vật phẩm hoặc Phòng thủ sẽ tự tắt nến của mình. Khi xả, mỗi nến còn cháy hồi 10% máu cho tất cả quái còn sống.

## 3. Kịch bản theo nhịp
- Báo · 0 ms — Cửa kính sẫm mở phía sau đội quái. Các dải sáng đánh cắp bóng dưới từng ô người chơi.
- Báo · 1000 ms — Mỗi bóng vặn thành một sợi bấc đen. Khi người chơi dập được nến, bóng của ô đó xuất hiện lại ngay.
- Xả · 1230 ms — Ánh nến còn lại trượt dọc các ô kính vàng, hợp thành một vệt hồi máu lướt qua đội quái.
- Xả · 1670 ms — Ô kính khép tối, bóng còn thiếu trở về đúng chỗ. Không có nến thì cửa sập rỗng, không có số hồi.

## 4. Bóc lớp
Một hành động diện rộng chỉ dập nến của người thực hiện. Tính kỹ năng hỗ trợ thuần, không tính đòn vừa đánh vừa hồi. Ô đã gục không tiếp tục nuôi nến.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_121` trong Xưởng animation trận. Tách lượt báo và lượt xả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Cửa kính vàng chiếu xuống những khoảng sân không hề có bóng. Các bóng mất tích bị nhốt trong ba ngọn nến, chờ đổi thành sức sống cho quái.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP báo 1000 (hết 1960) · xả release 570 · impact 1230 · settle 1670 · end 2720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
