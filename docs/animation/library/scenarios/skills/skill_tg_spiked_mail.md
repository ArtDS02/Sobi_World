# Giáp Gai · `skill_tg_spiked_mail` (V6 card v6_007)

```json scenario
{"id":"skill_tg_spiked_mail","kind":"skill","name":"Giáp Gai","element":"METAL","tier":2,"durationMs":1720,"status":"draft","refs":[],"bibles":["elements/METAL","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Hai lớp phòng vệ tách biệt. Khiên có thể vỡ trước, vòng gai vẫn nhớ cách trả lực.

## 2. Hiện tại
Mẫu dùng chung. Kim. Tạo khiên 12% cho mình trong 2 lượt. Trong thời gian này, phản 30% sát thương vật lý thực nhận vào khiên và máu, giới hạn ở 12% máu tối đa của người dùng cho mỗi hành động địch.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Các mảnh thép hẹp trồi lên thành vòng hở quanh ô người dùng.
- Thi triển · 470 ms — Mảnh thép xoay cạnh sắc ra ngoài, phản chiếu một vệt sáng lạnh chạy vòng.
- Bùng nổ · 870 ms — Vòm khiên trong khép bên trong vành gai với tiếng keng gọn.
- Giảm dần · 1070 ms — Vòm dịu xuống, viền gai ngoài giữ các chóp bạc dễ đếm bằng mắt.

## 4. Bóc lớp
Cuối hành động vật lý đủ điều kiện, một sóng gai chạy ngược tới nguồn đòn trong 180 ms. Khiên vỡ chỉ mất vòm trong. Hết hai lượt gai mới cụp.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_007` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Hai lớp phòng vệ tách biệt. Khiên có thể vỡ trước, vòng gai vẫn nhớ cách trả lực.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
