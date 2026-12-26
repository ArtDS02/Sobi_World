# Kén Rỗng · `skill_e_hollow_cocoon` (V6 card v6_086)

```json scenario
{"id":"skill_e_hollow_cocoon","kind":"skill","name":"Kén Rỗng","element":"NATURE","tier":3,"durationMs":2080,"status":"draft","refs":[],"bibles":["elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Dây tầm gửi rút màu từ một bên, bên kia nở ra chiếc kén trong có gân đen. Một mảng vỏ lá bị bỏ lại rỗng ruột.

## 2. Hiện tại
Mẫu dùng chung. Thiên nhiên. Nguồn trả 8% máu tối đa, hồi 24% máu tối đa cho một đồng bọn khác còn sống và gỡ một trạng thái xấu thường của họ. Chỉ dùng khi nguồn còn trên 25% máu.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Hai lá nối bằng gân sẫm hiện dưới hai ô quái.
- Thi triển · 570 ms — Lá nguồn bạc màu, một giọt nhựa dày chạy dọc gân tới ô nhận.
- Bùng nổ · 1120 ms — Kén mở đường dọc, nhả một mảnh dấu xấu nếu gỡ được rồi thả dấu cộng.
- Giảm dần · 1320 ms — Tiếng vỏ khô rách vụn. Gân rút lại, lá rỗng tan sau cùng.

## 4. Bóc lớp
Hiện chi phí máu ở nguồn trước số hồi ở ô bạn. Không tự hồi, không cứu ô đã gục, không gỡ Diệt vong.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_086` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Dây tầm gửi rút màu từ một bên, bên kia nở ra chiếc kén trong có gân đen. Một mảng vỏ lá bị bỏ lại rỗng ruột.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 570 · impact 1120 · settle 1320 · end 2080 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
