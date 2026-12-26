# Gai Mọc Trong Khiên · `skill_e_shield_thorns` (V6 card v6_084)

```json scenario
{"id":"skill_e_shield_thorns","kind":"skill","name":"Gai Mọc Trong Khiên","element":"NATURE","tier":2,"durationMs":1750,"status":"draft","refs":[],"bibles":["elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một hạt gai nằm chờ bên trong viền phòng vệ. Mỗi khi có màng chắn mới, lớp vỏ trong suốt hóa đất cho gai mọc.

## 2. Hiện tại
Mẫu dùng chung. Thiên nhiên. Đặt dấu xấu lên một địch trong 2 lượt của họ. Lần đầu nhận khiên mới, giá trị của khiên đó giảm 50% và dấu biến mất. Không làm mất máu.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một hạt thâm có móc nhỏ lăn đến mép ô đích.
- Thi triển · 480 ms — Lớp vỏ hạt hé ra, lộ một đường gai xoắn vào phía trong.
- Bùng nổ · 900 ms — Hạt neo sát vị trí dành cho huy hiệu khiên, kèm tiếng xước nhẹ.
- Giảm dần · 1100 ms — Vỏ khép lại, chỉ còn gai báo bẫy. Khiên đã có giữ nguyên.

## 4. Bóc lớp
Lúc kích hoạt, gai ăn nửa vành mới trong 300 ms. Thanh tẩy hoặc chờ hết hạn làm hạt rơi nguyên vẹn.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_084` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một hạt gai nằm chờ bên trong viền phòng vệ. Mỗi khi có màng chắn mới, lớp vỏ trong suốt hóa đất cho gai mọc.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 480 · impact 900 · settle 1100 · end 1750 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
