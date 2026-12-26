# Chòm Sao Lạc Nhịp · `skill_ult_offbeat_stars` (V6 card v6_038)

```json scenario
{"id":"skill_ult_offbeat_stars","kind":"skill","name":"Chòm Sao Lạc Nhịp","element":"VOID","tier":4,"durationMs":3500,"status":"draft","refs":[],"bibles":["elements/VOID","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Bầu trời chép lại ánh sáng từ các huy hiệu có lợi. Bản sao trôi ngược quỹ đạo về phía đồng minh, còn ngôi sao gốc vẫn ở đúng chỗ.

## 2. Hiện tại
Mẫu dùng chung. Hư Không. Đánh mọi địch ×1,40 phép Hư Không một lần. Trước đòn, đếm các tăng ích chỉ số khác loại trên từng địch còn sống, tối đa 2 mỗi địch và 6 toàn sân. Hồi cho mỗi đồng minh còn sống 8 MP cộng 3 MP mỗi sao, tối đa 26 MP. Không gỡ tăng ích. Hồi MP độc lập với trúng đòn.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một dải trời tím lam trải giữa hai đội. Một giọt lam lớn mở sẵn ở đầu dải phía đồng minh để báo 8 MP cơ bản.
- Thi triển · 890 ms — Các huy hiệu hợp lệ hắt bóng lên dải trời. Mỗi bóng thắp một sao rỗng, còn huy hiệu gốc vẫn nguyên vẹn. Sáu hốc nhỏ cho thấy giới hạn.
- Bùng nổ · 1720 ms — Dải trời thắt lại trên từng ô địch, một tiếng trầm cho mỗi lần chạm. Sao rỗng tách khỏi hình phản chiếu, ngân cao dần khi quay về.
- Giảm dần · 2230 ms — Các sao rót vào giọt lam ban đầu. Dải trời chia thành một nhánh cho mỗi đồng minh, mỗi người thấy một số MP thực nhận.

## 4. Bóc lớp
Ba dấu hợp lệ trên ba địch cho mỗi bạn 17 MP trước giới hạn thanh. Ba dấu trên cùng một địch chỉ cho 14 MP. Không dấu vẫn có 8 MP. Khiên, Hồi phục và Bất khuất không được đếm.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_038` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Bầu trời chép lại ánh sáng từ các huy hiệu có lợi. Bản sao trôi ngược quỹ đạo về phía đồng minh, còn ngôi sao gốc vẫn ở đúng chỗ.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 890 · impact 1720 · settle 2230 · end 3500 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
