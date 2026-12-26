# Vòng Khuyết Năng Lượng · `skill_e_broken_ring` (V6 card v6_068)

```json scenario
{"id":"skill_e_broken_ring","kind":"skill","name":"Vòng Khuyết Năng Lượng","element":"VOID","tier":2,"durationMs":1790,"status":"draft","refs":[],"bibles":["elements/VOID","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một vành tím thiếu đúng một đoạn. Chiêu tốn nhiều MP sẽ lấp khe hở và làm vòng khép lại.

## 2. Hiện tại
Mẫu dùng chung. Hư Không. Đánh dấu một địch đến hết lượt hành động kế. Nếu họ chi từ 15 MP trở lên trong một hành động, sau đó mất thêm tối đa 8 MP. Không gây sát thương máu.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một vành méo mở cạnh thanh MP, một cung ngắn bị khuyết.
- Thi triển · 530 ms — Dọc mép vành xuất hiện ba cụm sáng nhỏ, mỗi cụm tượng trưng 5 MP.
- Bùng nổ · 940 ms — Khoảng rỗng hút nhẹ giọt lam ở giữa nhưng vẫn để hở một đoạn.
- Giảm dần · 1140 ms — Vành đứng yên, lúc chọn kỹ năng có xem trước phần MP có thể mất thêm.

## 4. Bóc lớp
Đủ ngưỡng, vòng khép trong 250 ms và hút MP còn lại đến giới hạn. Dưới ngưỡng, hai đầu tách ra, không mất thêm MP. Chỉ xét số MP thực trả của hành động, không tính phần MP mất vì nguyên nhân khác.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_068` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một vành tím thiếu đúng một đoạn. Chiêu tốn nhiều MP sẽ lấp khe hở và làm vòng khép lại.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 530 · impact 940 · settle 1140 · end 1790 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
