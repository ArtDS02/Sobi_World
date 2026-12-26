# Bậc Đá Lùi · `skill_e_retreating_steps` (V6 card v6_094)

```json scenario
{"id":"skill_e_retreating_steps","kind":"skill","name":"Bậc Đá Lùi","element":"EARTH","tier":2,"durationMs":2140,"status":"draft","refs":[],"bibles":["elements/EARTH","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Mỗi ô quái có một bậc đá ghi nhớ đường đánh vừa chạm tới. Nếu đường thứ hai đến từ đồng đội khác, đá lùi vào đất để hấp thu lực.

## 2. Hiện tại
Mẫu dùng chung. Đất. Trong 2 lượt của nguồn, mỗi vòng bắt đầu với các bậc trống. Nếu hai thành viên khác nhau của phe người chơi đánh trúng cùng một quái ở hai hành động tấn công trực tiếp liên tiếp, giảm 30% sát thương của hành động sau lên riêng quái đó. Nếu đủ điều kiện thì giảm đều các nhịp của hành động đó. Từng quái chỉ được giảm một lần mỗi vòng.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Các bậc đá thấp trồi dưới từng ô quái. Trên mỗi bậc có hai rãnh hướng ra sân.
- Thi triển · 570 ms — Hai rãnh tách nhau. Rãnh thứ nhất bắt sáng bằng bụi đất màu nâu nhạt, rãnh sau trống.
- Bùng nổ · 1050 ms — Phiến trên lùi thử nửa bậc với tiếng đá cọ. Không có số sát thương khi dựng.
- Giảm dần · 1490 ms — Bậc đá thu thấp. Đòn đầu in dấu nguồn đánh vào rãnh một. Khi chọn đích bị giảm lực, rãnh hai lõm xuống trước khi xác nhận.

## 4. Bóc lớp
Khi giảm lực, bậc đá trượt lùi trong 240 ms rồi vỡ. Một chiêu ba nhịp của cùng người không tự kích hoạt. Mỗi đòn lưu lại các ô đã trúng, thay danh sách đòn trước. Đòn diện rộng chỉ bị giảm ở ô trùng. Bỏ qua hồi máu, phản đòn và sát thương theo lượt. Đòn đánh trượt toàn bộ xóa dấu nối. Xóa dấu khi sang vòng mới hoặc nguồn gục.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_094` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Mỗi ô quái có một bậc đá ghi nhớ đường đánh vừa chạm tới. Nếu đường thứ hai đến từ đồng đội khác, đá lùi vào đất để hấp thu lực.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 570 · impact 1050 · settle 1490 · end 2140 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
