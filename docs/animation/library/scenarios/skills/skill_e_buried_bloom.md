# Hoa Nở Dưới Đất · `skill_e_buried_bloom` (V6 card v6_083)

```json scenario
{"id":"skill_e_buried_bloom","kind":"skill","name":"Hoa Nở Dưới Đất","element":"NATURE","tier":2,"durationMs":1720,"status":"draft","refs":[],"bibles":["elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một bông hoa có cánh cắm sâu vào đất, chỉ bộ rễ trắng bệch xòe lên hứng khí trời.

## 2. Hiện tại
Mẫu dùng chung. Thiên nhiên. Đánh một địch ×1,00 phép. Xác suất gây một tầng Trúng độc 2 lượt là 80% nếu trước đòn đích còn trên 70% máu, còn lại là 35%.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Bóng cánh hoa hiện dưới lớp đất mờ, đầu cánh hướng xuống.
- Thi triển · 470 ms — Rễ trắng uốn lên, một giọt nhựa tím chạy từ ngọn về gốc.
- Bùng nổ · 870 ms — Rễ khép vào tâm với tiếng đất ướt, một đám bào tử thấp phụt ra.
- Giảm dần · 1070 ms — Rễ rút ngược, vết hoa úa dần từ ngoài vào trong.

## 4. Bóc lớp
Đích còn nhiều máu có vòng rễ lớn hơn. Bào tử vẫn tan nếu bị kháng, không để lại huy hiệu giả.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_083` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một bông hoa có cánh cắm sâu vào đất, chỉ bộ rễ trắng bệch xòe lên hứng khí trời.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
