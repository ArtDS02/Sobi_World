# Nhặt Gai Độc · `skill_mm_thorn_picker` (V6 card v6_019)

```json scenario
{"id":"skill_mm_thorn_picker","kind":"skill","name":"Nhặt Gai Độc","element":"NATURE","tier":2,"durationMs":1940,"status":"draft","refs":[],"bibles":["elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một chiếc lá cuộn nhặt từng gai độc lên rồi ươm chúng thành mầm. Càng gỡ nhiều tầng, bó lá hồi máu càng đầy.

## 2. Hiện tại
Mẫu dùng chung. Thiên nhiên. Hồi 12% máu cho một bạn, gỡ tối đa 3 tầng Trúng độc. Mỗi tầng gỡ được hồi thêm 6% máu, tổng tối đa 30%.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một lá non mọc dưới ô đồng đội, trên lá có sẵn một giọt sương.
- Thi triển · 550 ms — Mép lá cuộn vào, kéo từng hạt độc màu tím khỏi dấu Trúng độc.
- Bùng nổ · 1030 ms — Mỗi tầng gỡ được tạo một tiếng tách và một mầm xanh. Tối đa ba mầm mọc cạnh giọt sương.
- Giảm dần · 1230 ms — Lá mở phẳng, giọt sương và các mầm cùng hóa thành một số hồi duy nhất.

## 4. Bóc lớp
Không có độc thì chỉ giọt sương tan, hồi 12%. Nếu gỡ đủ ba tầng, ba mầm cùng mở và hồi 30%. Không động vào dấu xấu khác.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_019` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một chiếc lá cuộn nhặt từng gai độc lên rồi ươm chúng thành mầm. Càng gỡ nhiều tầng, bó lá hồi máu càng đầy.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 550 · impact 1030 · settle 1230 · end 1940 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
