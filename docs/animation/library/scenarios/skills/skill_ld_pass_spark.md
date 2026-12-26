# Chuyền Chớp · `skill_ld_pass_spark` (V6 card v6_021)

```json scenario
{"id":"skill_ld_pass_spark","kind":"skill","name":"Chuyền Chớp","element":"LIGHTNING","tier":2,"durationMs":1730,"status":"draft","refs":[],"bibles":["elements/LIGHTNING","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một chiếc lược bằng điện gom chớp rồi chuyền chúng vào vòng hứng của đồng đội. Dòng điện đến nơi sẽ tách thành Nộ và tốc độ.

## 2. Hiện tại
Mẫu dùng chung. Sấm. Một đồng đội khác nhận 18 Nộ và Tăng tốc 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một dãy tia gấp khúc ngắn mọc dọc theo đường dẫn từ ô nguồn.
- Thi triển · 470 ms — Các tia lần lượt nhập làm một, tạo tiếng rè quét nhanh từ thấp lên cao.
- Bùng nổ · 870 ms — Tia cuối bắc sang vòng hứng ở ô bạn. Hạt Nộ trượt vào thanh, dấu Tăng tốc bật lên trên vòng.
- Giảm dần · 1070 ms — Răng lược tắt lần lượt từ xa về gần, để lại một đốm vàng cuối ở thanh Nộ.

## 4. Bóc lớp
Nếu Nộ đã đầy, chỉ hiện dấu Tăng tốc. Đường điện kết thúc dưới ô nhận để phân biệt với tia Sấm gây sát thương.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_021` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một chiếc lược bằng điện gom chớp rồi chuyền chúng vào vòng hứng của đồng đội. Dòng điện đến nơi sẽ tách thành Nộ và tốc độ.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1730 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
