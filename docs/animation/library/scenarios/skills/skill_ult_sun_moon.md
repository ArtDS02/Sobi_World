# Nhật Nguyệt Giao Hòa · `skill_ult_sun_moon` (V6 card v6_046)

```json scenario
{"id":"skill_ult_sun_moon","kind":"skill","name":"Nhật Nguyệt Giao Hòa","element":"LIGHT","tier":4,"durationMs":3360,"status":"draft","refs":[],"bibles":["elements/LIGHT","elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Hai nửa nhật thực lướt ngược nhau. Mỗi trạng thái gỡ được trở thành một hạt sáng lấp khoảng trống giữa hai nửa.

## 2. Hiện tại
Mẫu dùng chung. Ánh sáng + Bóng tối · Sát thương Ánh sáng. Đánh mọi địch ×1,30, gỡ một tăng ích trên từng địch trúng. Gỡ một trạng thái xấu có thể thanh tẩy trên mỗi bạn, trừ Diệt vong. Mỗi lần gỡ thành công hồi 3% máu cả đội, tối đa 15%.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Từ ô thứ nhất, một nửa đĩa vàng nổi lên. Từ ô thứ hai, nửa còn lại trải bằng mực ở phía dưới.
- Thi triển · 840 ms — Nửa sáng quay qua đội mình, nửa tối trườn tới hàng địch. Giữa sân vẫn hở một vòng tròn rỗng.
- Bùng nổ · 1650 ms — Mép tối cắt từng địch một nhịp, mép sáng nhấc dấu xấu khỏi từng bạn. Mỗi lần gỡ thành công gửi một hạt về tâm kèm tiếng ngân.
- Giảm dần · 2160 ms — Đĩa khép, các hạt tích lại rồi tỏa thành một làn hồi duy nhất cho cả đội. Vệt sáng cuối tắt như vành nhật thực.

## 4. Bóc lớp
Năm hạt đầu làm đầy tâm. Hạt thứ sáu tan ở viền để biểu đạt trần 15%. Không gỡ được gì thì đĩa khép trong im lặng, không có dấu cộng.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_046` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Hai nửa nhật thực lướt ngược nhau. Mỗi trạng thái gỡ được trở thành một hạt sáng lấp khoảng trống giữa hai nửa.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 840 · impact 1650 · settle 2160 · end 3360 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
