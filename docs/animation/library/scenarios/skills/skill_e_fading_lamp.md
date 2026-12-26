# Đèn Mực Tắt Dần · `skill_e_fading_lamp` (V6 card v6_067)

```json scenario
{"id":"skill_e_fading_lamp","kind":"skill","name":"Đèn Mực Tắt Dần","element":"DARK","tier":2,"durationMs":1840,"status":"draft","refs":[],"bibles":["elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Mực phủ nửa miệng đèn hồi phục. Lần chữa tiếp theo mạnh hay yếu tùy người chơi chọn cách tiêu lớp mực.

## 2. Hiện tại
Mẫu dùng chung. Bóng tối. Đặt dấu xấu có thể thanh tẩy lên một địch trong 2 lượt. Giảm 50% lượng hồi máu trực tiếp đầu tiên rồi tiêu dấu. Không ảnh hưởng khiên, Hồi phục theo lượt hoặc hồi sinh.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một tim đèn xanh nhỏ hiện bên cạnh ô người nhận dấu.
- Thi triển · 550 ms — Mực đen tím dâng từ đáy đèn, phủ đúng nửa mặt kính.
- Bùng nổ · 990 ms — Ánh đèn yếu đi một nửa với tiếng nấc nhỏ. Hình dấu cộng vẫn còn thấy được.
- Giảm dần · 1190 ms — Đèn thu nhỏ bên thanh máu, giữ ranh giới nửa sáng nửa tối.

## 4. Bóc lớp
Khi hồi trực tiếp, nửa dấu cộng tan vào mực, chỉ hiện số hồi thực tế. Thanh tẩy trước sẽ làm mực chảy xuống mà không nuốt dấu cộng.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_067` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Mực phủ nửa miệng đèn hồi phục. Lần chữa tiếp theo mạnh hay yếu tùy người chơi chọn cách tiêu lớp mực.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 550 · impact 990 · settle 1190 · end 1840 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
