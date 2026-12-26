# Tiếng Vọng Bỏ Quên · `skill_e_forgotten_echo` (V6 card v6_108)

```json scenario
{"id":"skill_e_forgotten_echo","kind":"skill","name":"Tiếng Vọng Bỏ Quên","element":"VOID","tier":2,"durationMs":1730,"status":"draft","refs":[],"bibles":["elements/VOID","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một viên cầu đi qua khe tím rồi để lại một lỗ trống đúng hình của nó. Lỗ trống chính là viên đạn thứ hai.

## 2. Hiện tại
Mẫu dùng chung. Hư Không. Đánh một địch ×0,90 phép. Nếu trúng, đặt dấu có thể thanh tẩy. Cuối lượt hành động kế của đích, dấu gây thêm ×0,70 phép nếu nguồn và đích còn sống.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một hạt tím lam tách khỏi lõi đen, sau nó còn một vết khuyết tròn.
- Thi triển · 480 ms — Hạt xuyên qua khoảng sân bị bóp méo. Lỗ khuyết vẫn ở phía nguồn.
- Bùng nổ · 880 ms — Hạt chạm một lần. Nếu trúng, lỗ khuyết dịch tới cạnh ô đích.
- Giảm dần · 1080 ms — Vệt bay biến mất, lỗ tròn giữ một viền mỏng đứt đoạn.

## 4. Bóc lớp
Ở lần phát tác, viền co vào trong 240 ms rồi nổ nhỏ. Thanh tẩy làm viền mở ra ngoài, không có đòn hai.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_108` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một viên cầu đi qua khe tím rồi để lại một lỗ trống đúng hình của nó. Lỗ trống chính là viên đạn thứ hai.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 480 · impact 880 · settle 1080 · end 1730 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
