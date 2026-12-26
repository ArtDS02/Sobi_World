# Lưỡi Cưa Mất Răng · `skill_e_broken_saw` (V6 card v6_096)

```json scenario
{"id":"skill_e_broken_saw","kind":"skill","name":"Lưỡi Cưa Mất Răng","element":"METAL","tier":2,"durationMs":1980,"status":"draft","refs":[],"bibles":["elements/METAL","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một vành cưa mẻ mất một góc, mỗi vòng quay lại đánh rơi một chiếc răng sắt về phía khác.

## 2. Hiện tại
Mẫu dùng chung. Kim. Đánh mục tiêu chính ×1,10 vật lý. Một địch khác có thủ vật lý thấp nhất chịu một mảnh ×0,65 vật lý, xét riêng kể cả khi đòn đầu trượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một vành sắt đen có khe khuyết xoay ở mép sân.
- Thi triển · 520 ms — Khe khuyết lướt qua hai dấu chỉ đích, phát hai tiếng nấc.
- Bùng nổ · 920/1130 ms — Vành cắt qua ô chính, một răng rời đâm sang ô phụ. Hai âm kim loại có cao độ khác nhau.
- Giảm dần · 1330 ms — Vành gãy đôi và rơi phẳng, không bay trở lại.

## 4. Bóc lớp
Chỉ còn một đích thì răng văng ra ngoài và không hiện số thứ hai. Mỗi ô có kết quả trúng riêng.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_096` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một vành cưa mẻ mất một góc, mỗi vòng quay lại đánh rơi một chiếc răng sắt về phía khác.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 520 · impact 920/1130 · settle 1330 · end 1980 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
