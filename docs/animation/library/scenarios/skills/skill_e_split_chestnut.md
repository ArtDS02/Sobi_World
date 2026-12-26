# Hạt Dẻ Chia Đôi · `skill_e_split_chestnut` (V6 card v6_053)

```json scenario
{"id":"skill_e_split_chestnut","kind":"skill","name":"Hạt Dẻ Chia Đôi","element":"NATURE","tier":2,"durationMs":1900,"status":"draft","refs":[],"bibles":["elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Vỏ hạt cứng dùng để đánh. Nhân hạt còn nguyên được gửi về cứu đồng bọn yếu nhất.

## 2. Hiện tại
Mẫu dùng chung. Thiên nhiên. Đánh một địch ×0,95 vật lý. Nếu trúng, hồi 10% máu cho đồng bọn còn sống có tỷ lệ máu thấp nhất, kể cả nguồn chiêu.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một hạt dẻ gân xanh nằm trong đài lá bật khỏi mặt sân.
- Thi triển · 500 ms — Hạt lăn theo một cung nông, đường ráp trên vỏ hé dần.
- Bùng nổ · 910 ms — Vỏ tách thành hai mảnh ở điểm va. Nhân hạt mang một lá mầm bắn ngược về phía quái.
- Giảm dần · 1110 ms — Lá mầm mở dưới ô được hồi, dấu cộng nổi lên cùng một tiếng hạt nứt nhỏ.

## 4. Bóc lớp
Hai mảnh vỏ chỉ gây một lần trúng. Trượt thì hạt lăn khỏi sân, không có lá mầm. Đội quái đầy máu thì bỏ số hồi.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_053` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Vỏ hạt cứng dùng để đánh. Nhân hạt còn nguyên được gửi về cứu đồng bọn yếu nhất.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 500 · impact 910 · settle 1110 · end 1900 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
