# Kính Hứng Ban Mai · `skill_e_dawn_glass` (V6 card v6_066)

```json scenario
{"id":"skill_e_dawn_glass","kind":"skill","name":"Kính Hứng Ban Mai","element":"LIGHT","tier":2,"durationMs":1720,"status":"draft","refs":[],"bibles":["elements/LIGHT","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Kính vàng che một huy hiệu quan trọng. Lần gỡ đầu tiên làm nứt kính, lần tiếp theo mới lấy được tăng ích.

## 2. Hiện tại
Mẫu dùng chung. Ánh sáng. Bảo vệ tăng ích chỉ số mới nhất của một quái trong 2 lượt của quái đó. Chặn một lần gỡ nhắm trúng tăng ích này. Các tăng ích khác vẫn bị gỡ bình thường.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một chấm sáng đậu trên huy hiệu được chọn.
- Thi triển · 470 ms — Từ chấm sáng, một mặt kính sáu cạnh mở rộng theo đúng kích thước huy hiệu.
- Bùng nổ · 870 ms — Ánh trắng lướt qua rồi tách thành đường viền kép với tiếng ngân mảnh.
- Giảm dần · 1070 ms — Kính thu thành góc vàng nhỏ sát huy hiệu, không phủ kín cả ô quái.

## 4. Bóc lớp
Lần gỡ trúng làm mặt kính vỡ trong 220 ms, huy hiệu gốc còn lại. Nếu tăng ích tự hết hạn thì góc vàng tắt cùng nó.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_066` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Kính vàng che một huy hiệu quan trọng. Lần gỡ đầu tiên làm nứt kính, lần tiếp theo mới lấy được tăng ích.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
