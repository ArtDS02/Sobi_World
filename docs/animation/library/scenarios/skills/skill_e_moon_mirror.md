# Gương Sắt Mặt Trăng · `skill_e_moon_mirror` (V6 card v6_116)

```json scenario
{"id":"skill_e_moon_mirror","kind":"skill","name":"Gương Sắt Mặt Trăng","element":"METAL","tier":2,"durationMs":1830,"status":"draft","refs":[],"bibles":["elements/METAL","elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một vầng trăng bằng thép có bề mặt xước. Hình phản chiếu bị gãy thành vệt đen và cắt ngược về đúng người vừa tung phép.

## 2. Hiện tại
Mẫu dùng chung. Kim + Bóng tối · Sát thương Bóng tối. Đặt gương lên một quái trong 2 lượt. Nhịp phép trực tiếp đầu tiên trúng quái vẫn gây đủ sát thương. Nếu quái còn sống, sau hành động gương đáp lại một lần ×0,85 phép theo công phép của nguồn đặt gương.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một phiến kim loại bạc lạnh dựng sau ô quái được chọn.
- Thi triển · 520 ms — Mực chảy từ mép trên, che nửa phiến để lại mặt trăng khuyết có một vết xước.
- Bùng nổ · 980 ms — Vết xước bắt sáng rồi đổi sang tím đậm, báo gương sẵn sàng.
- Giảm dần · 1180 ms — Gương co thành dấu bán nguyệt, mặt phản chiếu xoay về phía đối thủ.

## 4. Bóc lớp
Khi kích hoạt, gương rạn trong 180 ms và bắn duy nhất một lưỡi mực sau 360 ms. Không phản đòn đáp trả. Gương mất khi nguồn gục.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_116` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một vầng trăng bằng thép có bề mặt xước. Hình phản chiếu bị gãy thành vệt đen và cắt ngược về đúng người vừa tung phép.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 520 · impact 980 · settle 1180 · end 1830 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
