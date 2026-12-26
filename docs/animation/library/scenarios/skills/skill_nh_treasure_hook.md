# Vớt Kho Báu · `skill_nh_treasure_hook` (V6 card v6_012)

```json scenario
{"id":"skill_nh_treasure_hook","kind":"skill","name":"Vớt Kho Báu","element":"WATER","tier":2,"durationMs":1900,"status":"draft","refs":[],"bibles":["elements/WATER","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một túi nước trong vớt đúng một món từ biển tăng ích. Chiến lợi phẩm biến thành Nộ ngay trên đường về.

## 2. Hiện tại
Mẫu dùng chung. Nước. Đánh một địch ×1,15 vật lý, xóa một trạng thái tốt có thể gỡ. Nếu gỡ thành công, bản thân nhận 15 Nộ.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một vòng bọt chạy dọc mặt đất, lòng vòng trũng xuống như miệng túi.
- Thi triển · 470 ms — Màng nước phồng lên và trượt tới dưới dãy huy hiệu của mục tiêu.
- Bùng nổ · 920 ms — Túi khép một lần theo tiếng nước vỗ. Tăng ích vừa gỡ lọt vào lòng túi.
- Giảm dần · 1120 ms — Túi vỡ ở ô người dùng, hạt vàng bay thẳng vào thanh Nộ và để lại gợn tròn.

## 4. Bóc lớp
Nếu không gỡ được gì, nước rút ngay tại đích. Không có hạt vàng, đồng xu hay vật phẩm rơi.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_012` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một túi nước trong vớt đúng một món từ biển tăng ích. Chiến lợi phẩm biến thành Nộ ngay trên đường về.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 920 · settle 1120 · end 1900 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
