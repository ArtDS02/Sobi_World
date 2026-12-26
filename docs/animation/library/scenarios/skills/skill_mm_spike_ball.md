# Cầu Gai Độc · `skill_mm_spike_ball` (V6 card v6_014)

```json scenario
{"id":"skill_mm_spike_ball","kind":"skill","name":"Cầu Gai Độc","element":"NATURE","tier":2,"durationMs":1720,"status":"draft","refs":[],"bibles":["elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một quả cầu gai trong suốt bao quanh ô người dùng. Mỗi chóp gai là một túi bào tử chỉ mở khi bị đụng tới.

## 2. Hiện tại
Mẫu dùng chung. Thiên nhiên. Tự Khiêu khích 1 lượt và nhận khiên 18%. Trước lượt kế của người dùng, mỗi địch đánh trúng trực tiếp có 65% bị Trúng độc 2 lượt, xét một lần mỗi kẻ.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Bọt trong suốt nối thành màng tròn, các túi hạt nhỏ chạy ra mép.
- Thi triển · 470 ms — Áp lực đẩy màng phồng lên. Các túi nhô thành gai xanh có chấm tím ở đầu.
- Bùng nổ · 870 ms — Viền khiên khóa lại. Vòng Khiêu khích từ phía địch thu về tâm cầu với tiếng hút nước.
- Giảm dần · 1070 ms — Quả cầu hạ độ sáng, giữ viền khiên và các túi gai thành hai lớp.

## 4. Bóc lớp
Lần đầu mỗi kẻ đánh trúng trong thời hạn, một túi bật về đúng ô đó. Chỉ hiện độc khi áp dụng thành công. Hết Khiêu khích thì gai xẹp, khiên còn lại vẫn đọc được.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_014` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một quả cầu gai trong suốt bao quanh ô người dùng. Mỗi chóp gai là một túi bào tử chỉ mở khi bị đụng tới.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
