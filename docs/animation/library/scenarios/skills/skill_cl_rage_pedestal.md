# Đế Khiên Tích Nộ · `skill_cl_rage_pedestal` (V6 card v6_025)

```json scenario
{"id":"skill_cl_rage_pedestal","kind":"skill","name":"Đế Khiên Tích Nộ","element":"SUPPORT","tier":0,"durationMs":1750,"status":"draft","refs":[],"bibles":["actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một chiếc đế chịu lực có lõi chứa Nộ. Lõi chỉ giải phóng Nộ khi đòn đánh phá vỡ khiên đúng hạn.

## 2. Hiện tại
Mẫu dùng chung. Hỗ trợ. Bản thân nhận khiên 15% và hồi 10 MP. Trong 2 lượt, nếu khiên này vỡ vì đòn địch, nhận thêm 15 Nộ một lần.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Vòng đế dày có rãnh sâu hạ xuống ô người dùng, bụi ép ra hai bên.
- Thi triển · 500 ms — Mép đế gập thành cánh khóa, giữa đế hiện một chấm hổ phách.
- Bùng nổ · 900 ms — Khiên liền mặt sau tiếng khóa trầm. Giọt lam đi lên báo hồi MP ngay.
- Giảm dần · 1100 ms — Đế thu thành viền mảnh, chấm hổ phách còn lại trong thời gian có thể nhận Nộ.

## 4. Bóc lớp
Khi khiên vỡ vì đòn địch đúng hạn, lõi hổ phách rơi vào thanh Nộ. Nếu khiên được thay, bị gỡ hoặc hết hạn, lõi chỉ tắt.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_025` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một chiếc đế chịu lực có lõi chứa Nộ. Lõi chỉ giải phóng Nộ khi đòn đánh phá vỡ khiên đúng hạn.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 500 · impact 900 · settle 1100 · end 1750 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
