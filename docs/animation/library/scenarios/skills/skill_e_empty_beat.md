# Chỗ Trống Giữa Hai Nhịp · `skill_e_empty_beat` (V6 card v6_109)

```json scenario
{"id":"skill_e_empty_beat","kind":"skill","name":"Chỗ Trống Giữa Hai Nhịp","element":"VOID","tier":2,"durationMs":1780,"status":"draft","refs":[],"bibles":["elements/VOID","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một phần rất ngắn của đường bay bị cắt khỏi sân. Khoảng trống chờ đúng nhịp thứ hai mới khép lại.

## 2. Hiện tại
Mẫu dùng chung. Hư Không. Che một quái trong 2 lượt. Trong hành động trực tiếp đầu tiên có ít nhất hai nhịp trúng quái đó, triệt sát thương của nhịp trúng thứ hai rồi hết. Các nhịp khác và hiệu ứng trạng thái vẫn tính.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Ba chấm tím xếp dọc trên một vòng quỹ đạo.
- Thi triển · 530 ms — Chấm giữa rơi khỏi đường cong, chỉ còn một khấc đen.
- Bùng nổ · 930 ms — Hai chấm ngoài lướt qua khoảng trống mà không chạm nhau. Âm giữa bị bỏ hẳn.
- Giảm dần · 1130 ms — Dấu ba chấm thiếu chấm giữa còn trên ô được bảo vệ.

## 4. Bóc lớp
Lúc kích hoạt, chỉ nhịp hai rơi vào khe. Hiện dấu chặn thay số sát thương. Hai đòn từ hai hành động khác nhau không cộng lại.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_109` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một phần rất ngắn của đường bay bị cắt khỏi sân. Khoảng trống chờ đúng nhịp thứ hai mới khép lại.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 530 · impact 930 · settle 1130 · end 1780 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
