# Chia Bữa · `skill_cl_share_meal` (V6 card v6_035)

```json scenario
{"id":"skill_cl_share_meal","kind":"skill","name":"Chia Bữa","element":"SUPPORT","tier":0,"durationMs":2150,"status":"draft","refs":[],"bibles":["actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một đĩa lá chia phần theo nhu cầu. Giọt lớn luôn dành cho người được chọn, các phần nhỏ giữ nguyên kích thước.

## 2. Hiện tại
Mẫu dùng chung. Hỗ trợ. Hồi 22% máu cho một bạn đã chọn và 8% cho mỗi thành viên còn sống khác, kể cả người dùng nếu chưa được chọn.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Lá tròn trải giữa đội, một hạt sương nặng làm lõm phần giữa.
- Thi triển · 570 ms — Lá nghiêng về ô chính. Một giọt lớn tách trước, sau đó mới tách các giọt nhỏ ứng với các ô còn sống khác.
- Bùng nổ · 1060 ms — Giọt lớn chạm trước với tiếng nước đầy, giọt nhỏ theo sau. Mỗi ô hiện một dấu cộng đúng cỡ.
- Giảm dần · 1500 ms — Lá cuộn từ hai mép, các giọt dư tan ngay tại ô nhận, không chuyển sang người khác.

## 4. Bóc lớp
Chỉ còn một thành viên thì lá thả đúng một giọt lớn. Dù chọn người thi triển, vẫn không cộng thêm phần 8% vào phần chính.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_035` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một đĩa lá chia phần theo nhu cầu. Giọt lớn luôn dành cho người được chọn, các phần nhỏ giữ nguyên kích thước.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 570 · impact 1060 · settle 1500 · end 2150 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
