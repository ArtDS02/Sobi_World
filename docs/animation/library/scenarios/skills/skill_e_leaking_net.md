# Lưới Điện Rò · `skill_e_leaking_net` (V6 card v6_089)

```json scenario
{"id":"skill_e_leaking_net","kind":"skill","name":"Lưới Điện Rò","element":"LIGHTNING","tier":2,"durationMs":1780,"status":"draft","refs":[],"bibles":["elements/LIGHTNING","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một mạng dây đứt cuốn quanh thanh năng lượng. Giọt MP càng đầy, đường điện càng dễ chạm nhau.

## 2. Hiện tại
Mẫu dùng chung. Sấm. Đặt dấu xấu lên một địch trong 2 lượt. Lần đầu họ nhận ít nhất 10 MP thực từ một kỹ năng chủ động, họ chịu ×0,95 phép Sấm sau khi hồi. Không rút MP.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Dây điện mảnh mở thành ô lưới có nhiều chỗ đứt.
- Thi triển · 470 ms — Hai đầu dây chìa về một giọt MP giả ở cạnh ô đã chọn.
- Bùng nổ · 930 ms — Một tia dò giật giữa hai đầu, dừng trước giọt lam. Chưa có đòn trúng.
- Giảm dần · 1130 ms — Lưới thu thành dấu dây hở cạnh thanh MP.

## 4. Bóc lớp
Nếu đủ ngưỡng, giọt hồi nối mạch, sét đánh một lần sau 220 ms. Hồi tự nhiên, đánh thường và phòng thủ không kích điện.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_089` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một mạng dây đứt cuốn quanh thanh năng lượng. Giọt MP càng đầy, đường điện càng dễ chạm nhau.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 930 · settle 1130 · end 1780 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
