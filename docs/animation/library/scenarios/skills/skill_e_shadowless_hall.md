# Thánh Đường Không Bóng · `skill_e_shadowless_hall` (V6 card v6_102)

```json scenario
{"id":"skill_e_shadowless_hall","kind":"skill","name":"Thánh Đường Không Bóng","element":"LIGHT","tier":3,"durationMs":2230,"status":"draft","refs":[],"bibles":["elements/LIGHT","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Những ô kính màu dựng một mái vòm thiếu hẳn bóng đổ. Chỉ miếng kính đại diện cho điểm yếu nguyên tố là đen đặc.

## 2. Hiện tại
Mẫu dùng chung. Ánh sáng. Trong 2 lượt của nguồn, mỗi quái còn sống được chặn phần sát thương cộng do khắc hệ của đúng một nhịp trúng. Sát thương nền, chí mạng và phản ứng vẫn tính.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Các ô kính vàng rời nhau hiện trên sân quái, mỗi ô có một miếng đen.
- Thi triển · 630 ms — Kính ghép thành mái cong thấp, hình phản chiếu dưới đất bị xóa dần.
- Bùng nổ · 1140 ms — Mỗi quái nhận dấu cửa kính một mảnh tối theo từng tiếng chuông lệch tông.
- Giảm dần · 1580 ms — Mái vòm tan, từng ô giữ riêng dấu kính chưa dùng.

## 4. Bóc lớp
Chỉ đòn được lợi do khắc hệ làm mảnh đen vỡ. Đòn trung tính đi qua không mất dấu. Không biến khắc hệ thành kháng.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_102` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Những ô kính màu dựng một mái vòm thiếu hẳn bóng đổ. Chỉ miếng kính đại diện cho điểm yếu nguyên tố là đen đặc.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 630 · impact 1140 · settle 1580 · end 2230 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
