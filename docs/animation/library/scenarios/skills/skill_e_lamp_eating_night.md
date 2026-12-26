# Màn Đêm Ăn Đèn · `skill_e_lamp_eating_night` (V6 card v6_105)

```json scenario
{"id":"skill_e_lamp_eating_night","kind":"skill","name":"Màn Đêm Ăn Đèn","element":"DARK","tier":2,"durationMs":2200,"status":"draft","refs":[],"bibles":["elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Những lỗ tối di chuyển qua dãy đèn dầu. Mỗi chiếc đèn bị nuốt để lại một vành sáng lệch tâm.

## 2. Hiện tại
Mẫu dùng chung. Bóng tối. Đánh mọi địch ×0,65 phép. Nếu trúng đích có Tăng chính xác, gỡ trạng thái đó. Nếu không có, 50% gây Giảm chính xác 1 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Từng chiếc đèn sẫm hiện thấp ở rìa các ô địch, ngọn sáng lạc khỏi tâm.
- Thi triển · 630 ms — Một vệt mực đi qua mỗi bấc, thu ánh sáng vào bên trong.
- Bùng nổ · 1110 ms — Đèn tắt thành từng tiếng bụp khô. Mỗi mục tiêu bị đánh đúng một lần.
- Giảm dần · 1550 ms — Vòng ngắm cũ rơi xuống nếu bị gỡ, hoặc dấu chính xác giảm đi xuống nếu áp dụng được.

## 4. Bóc lớp
Không tắt toàn màn. Không vừa gỡ vừa giảm chính xác trên một người trong cùng đòn.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_105` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Những lỗ tối di chuyển qua dãy đèn dầu. Mỗi chiếc đèn bị nuốt để lại một vành sáng lệch tâm.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 630 · impact 1110 · settle 1550 · end 2200 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
