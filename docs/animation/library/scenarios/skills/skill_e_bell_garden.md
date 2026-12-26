# Vườn Chuông Trái Mùa · `skill_e_bell_garden` (V6 card v6_071)

```json scenario
{"id":"skill_e_bell_garden","kind":"skill","name":"Vườn Chuông Trái Mùa","element":"NATURE","tier":3,"durationMs":2510,"status":"draft","refs":[],"bibles":["elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Ba nụ hoa chuông chờ nở thành một đợt hồi lớn. Mỗi hành động đánh trúng một quái bất kỳ làm rụng một nụ.

## 2. Hiện tại
Mẫu dùng chung. Thiên nhiên. Khi báo, mọc 3 nụ dùng chung cho phe quái. Mỗi hành động gây sát thương trực tiếp trúng ít nhất một quái làm rụng 1 nụ, tối đa 1 nụ mỗi hành động. Khi xả, mỗi nụ còn lại hồi 8% máu cho từng quái còn sống.

## 3. Kịch bản theo nhịp
- Báo · 0 ms — Một luống lá mọc dọc hàng quái, nhô lên ba cuống cong có bóng nụ tròn.
- Báo · 850 ms — Ba nụ phồng theo ba tiếng chuông khác cao độ. Nụ rụng sẽ để lại cuống trống trong thời gian chờ.
- Xả · 1110 ms — Nụ còn lại mở miệng chuông, phấn xanh nhập thành một làn hồi đi qua từng ô quái còn sống.
- Xả · 1550 ms — Lá rũ xuống, mỗi ô hiện một số hồi tổng. Chỉ những nụ còn lại mới phát âm lúc nở.

## 4. Bóc lớp
Khi rụng hết nụ, ba cuống khép vào đất, âm chuông tắt. Kỹ năng đánh nhiều mục tiêu hoặc nhiều nhịp không làm rụng nhiều nụ cùng lúc.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_071` trong Xưởng animation trận. Tách lượt báo và lượt xả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Ba nụ hoa chuông chờ nở thành một đợt hồi lớn. Mỗi hành động đánh trúng một quái bất kỳ làm rụng một nụ.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP báo 850 (hết 1810) · xả release 570 · impact 1110 · settle 1550 · end 2510 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
