# Phân Thân Bóng Đêm · `skill_dm_shadow_double` (V6 card v6_001)

```json scenario
{"id":"skill_dm_shadow_double","kind":"skill","name":"Phân Thân Bóng Đêm","element":"DARK","tier":2,"durationMs":1720,"status":"draft","refs":[],"bibles":["elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một vũng mực in ra cái bóng thứ hai. Khi đòn đánh xuyên qua bóng, mực văng thành một nét bút quét ngược về phía kẻ tấn công.

## 2. Hiện tại
Mẫu dùng chung. Bóng tối. Trong 2 lượt, né đòn đơn gây sát thương đầu tiên nhắm vào mình và phản kích một lần ×0,85 vật lý. Không né đòn diện rộng.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Mực tím rơi xuống ô người dùng, loang thành hai hình bầu dục dính nhau.
- Thi triển · 470 ms — Một bản in đen đặc nổi khỏi vũng gần địch hơn. Bên trong để trống một nét cong.
- Bùng nổ · 870 ms — Giọt mực nối hai bóng đứt đôi với tiếng tách nhỏ. Bản in chìm xuống mặt sân.
- Giảm dần · 1070 ms — Còn hai bóng lệch nhau nửa ô. Nét cong vẫn rỗng để báo hiệu đang chờ.

## 4. Bóc lớp
Khi né, đòn tới xuyên qua khoảng rỗng. Sau 200 ms mực vỡ, kéo một nét ngược về nguồn đòn và chạm một lần. Hết hạn thì hai bóng nhập làm một.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_001` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một vũng mực in ra cái bóng thứ hai. Khi đòn đánh xuyên qua bóng, mực văng thành một nét bút quét ngược về phía kẻ tấn công.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
