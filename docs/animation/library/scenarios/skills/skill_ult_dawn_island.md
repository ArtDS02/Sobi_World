# Đảo Đón Bình Minh · `skill_ult_dawn_island` (V6 card v6_037)

```json scenario
{"id":"skill_ult_dawn_island","kind":"skill","name":"Đảo Đón Bình Minh","element":"EARTH","tier":4,"durationMs":3500,"status":"draft","refs":[],"bibles":["elements/EARTH","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một đảo đá xếp tầng nổi lên đón bình minh. Nắng chiếu qua lớp khiên cũ mới làm cỏ mọc, cho thấy vì sao có người được hồi thêm.

## 2. Hiện tại
Mẫu dùng chung. Đất. Mỗi thành viên còn sống nhận khiên 22%. Ai có khiên trước khi tung chiêu còn được hồi 18% máu. Cả đội Tăng thủ 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Các đường đồng mức xếp tầng trên mặt sân dưới đội. Những ô đã có khiên giữ một đường viền vàng từ trước khi đảo nổi.
- Thi triển · 850 ms — Các tầng đá nâng thành bậc thấp ở hậu cảnh. Quầng bình minh ló sau đỉnh, kéo bóng bậc đá lùi về rìa sân.
- Bùng nổ · 1750 ms — Vòm đá ghép trên từng ô trong 220 ms. Khi nắng chạm đường vàng cũ, cỏ non bật lên và dấu cộng nở ở đó. Dấu thủ hiện trên toàn đội.
- Giảm dần · 2260 ms — Tiếng đá trầm lắng dần thành tiếng lá. Đảo chìm theo từng bậc, nắng rút qua khe cuối, các huy hiệu còn lại rõ ràng.

## 4. Bóc lớp
Khi thử với một ô có khiên cũ và hai ô trống, cả ba có vòm mới nhưng chỉ một ô có cỏ và số hồi. Xét lớp khiên cũ ngay trước khi cấp khiên mới.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_037` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một đảo đá xếp tầng nổi lên đón bình minh. Nắng chiếu qua lớp khiên cũ mới làm cỏ mọc, cho thấy vì sao có người được hồi thêm.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 850 · impact 1750 · settle 2260 · end 3500 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
