# Khóa Neo · `skill_tg_anchor_lock` (V6 card v6_022)

```json scenario
{"id":"skill_tg_anchor_lock","kind":"skill","name":"Khóa Neo","element":"METAL","tier":3,"durationMs":2020,"status":"draft","refs":[],"bibles":["elements/METAL","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một vòng neo kéo huy hiệu tăng ích xuống đáy. Hình khuyết trên neo ghi lại đúng loại vừa bị khóa.

## 2. Hiện tại
Mẫu dùng chung. Kim. Đánh một địch ×1,25 vật lý và gỡ một tăng ích. Nếu gỡ được, ngăn mục tiêu nhận lại đúng loại đó trong 1 lượt mục tiêu.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một vòng kim loại mở khớp, các mắt xích xếp thành đường ngắn trên sân.
- Thi triển · 580 ms — Vòng lướt tới ô địch, bóng tròn bên dưới thu nhỏ dần.
- Bùng nổ · 1020 ms — Neo chạm đất một lần. Tăng ích gỡ được in vào lòng neo thành một vết lõm rõ hình.
- Giảm dần · 1220 ms — Xích rút với tiếng leng keng ngắn, chỉ còn neo nhỏ cạnh huy hiệu của mục tiêu.

## 4. Bóc lớp
Nếu địch nhận lại đúng tăng ích bị khóa, hình đó hiện trong vết lõm rồi khép tắt. Không gỡ được gì thì thu cả neo.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_022` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một vòng neo kéo huy hiệu tăng ích xuống đáy. Hình khuyết trên neo ghi lại đúng loại vừa bị khóa.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 580 · impact 1020 · settle 1220 · end 2020 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
