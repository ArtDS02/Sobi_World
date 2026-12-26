# Vành Rạn Giữ Chân · `skill_qs_reef_ring` (V6 card v6_016)

```json scenario
{"id":"skill_qs_reef_ring","kind":"skill","name":"Vành Rạn Giữ Chân","element":"EARTH","tier":3,"durationMs":1970,"status":"draft","refs":[],"bibles":["elements/EARTH","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một vành đá san hô mọc lệch tâm, thu hẹp khoảng trống quanh mục tiêu mà vẫn để người chơi thấy nó còn lượt.

## 2. Hiện tại
Mẫu dùng chung. Đất. Đánh một địch ×1,10 vật lý, gây Chậm 2 lượt và Giảm né 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một vết nứt hình vành khuyên mở quanh ô địch. Cát mịn tụ về mép trong.
- Thi triển · 530 ms — Các nhánh san hô đá trồi từ khe, đầu nhánh móc vào nhau để tạo thành cung thấp.
- Bùng nổ · 1040 ms — Vành đá khép một nhịp, sỏi nảy theo tiếng cộp. Dấu Chậm và Giảm né đi xuống ở hai phía.
- Giảm dần · 1240 ms — Mép trên vỡ vụn, nền sân về nguyên trạng, chỉ các huy hiệu hợp lệ ở lại.

## 4. Bóc lớp
Cho hai trạng thái xuất hiện độc lập. Nếu chỉ Giảm né thành công, không giữ dấu Chậm hoặc hình khóa chân.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_016` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một vành đá san hô mọc lệch tâm, thu hẹp khoảng trống quanh mục tiêu mà vẫn để người chơi thấy nó còn lượt.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 530 · impact 1040 · settle 1240 · end 1970 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
