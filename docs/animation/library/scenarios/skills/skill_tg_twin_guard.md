# Ấn Chắn Đôi · `skill_tg_twin_guard` (V6 card v6_011)

```json scenario
{"id":"skill_tg_twin_guard","kind":"skill","name":"Ấn Chắn Đôi","element":"METAL","tier":2,"durationMs":1720,"status":"draft","refs":[],"bibles":["elements/METAL","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một tấm huy hiệu thép chia đôi cho hai đồng đội. Khi nguy hiểm tới, đường nối cho thấy ai nhận thay phần sát thương nào.

## 2. Hiện tại
Mẫu dùng chung. Kim. Trong 2 lượt của người dùng, nhận thay 60% sát thương máu từ đòn đơn đầu tiên nhắm vào một đồng đội khác đã chọn. Chia lượng sát thương còn lại sau khi trừ khiên của bạn. Trạng thái vẫn áp lên mục tiêu ban đầu.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Hai nửa huy hiệu ghép kín ở ô người dùng, đường ráp sáng lên.
- Thi triển · 470 ms — Một nửa lướt sát đất tới ô cần bảo vệ, kéo theo đường bạc mảnh.
- Bùng nổ · 870 ms — Hai rãnh khóa quay đối nhau và cùng chốt bằng tiếng cạch đôi.
- Giảm dần · 1070 ms — Đường nối lặn xuống nền, chỉ giữ nửa huy hiệu ở mỗi đầu để tránh rối sân.

## 4. Bóc lớp
Khi chắn, đường bạc hiện lại trong 220 ms. Đốm sáng mang phần 60% về ô người dùng, số máu mất hiện ở cả hai đầu. Đòn bị khiên hấp thụ hết không tạo số giả.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_011` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một tấm huy hiệu thép chia đôi cho hai đồng đội. Khi nguy hiểm tới, đường nối cho thấy ai nhận thay phần sát thương nào.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
