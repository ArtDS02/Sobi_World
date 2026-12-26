# Mưa Ngược Đáy Giếng · `skill_e_rising_well` (V6 card v6_075)

```json scenario
{"id":"skill_e_rising_well","kind":"skill","name":"Mưa Ngược Đáy Giếng","element":"WATER","tier":2,"durationMs":2140,"status":"draft","refs":[],"bibles":["elements/WATER","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Mặt sân hóa miệng giếng. Những hạt nước xanh xám rơi ngược lên trời, để cặn đen dính dưới đáy mỗi giọt.

## 2. Hiện tại
Mẫu dùng chung. Nước. Đánh mọi địch ×0,65 phép. Mỗi đích trúng có 65% bị Ướt 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Vòng đá giếng phản chiếu dưới từng ô, mặt nước sâu hơn nền sân.
- Thi triển · 570 ms — Gợn sóng thu từ mép vào tâm. Tiếng mưa chạy ngược như bị hút qua ống.
- Bùng nổ · 1050 ms — Các hạt mưa cùng bật thẳng lên, mỗi ô chỉ có một tiếng ục và một lần trúng.
- Giảm dần · 1490 ms — Nước biến mất trên cao. Cặn đen rơi xuống muộn rồi vỡ thành bụi.

## 4. Bóc lớp
Giọt Ướt thật còn nguyên trên huy hiệu. Cặn dưới đất không phải độc.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_075` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Mặt sân hóa miệng giếng. Những hạt nước xanh xám rơi ngược lên trời, để cặn đen dính dưới đáy mỗi giọt.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 570 · impact 1050 · settle 1490 · end 2140 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
