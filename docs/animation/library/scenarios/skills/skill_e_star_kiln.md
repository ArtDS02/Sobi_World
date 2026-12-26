# Lò Sao Rạn Vỏ · `skill_e_star_kiln` (V6 card v6_070)

```json scenario
{"id":"skill_e_star_kiln","kind":"skill","name":"Lò Sao Rạn Vỏ","element":"FIRE","tier":3,"durationMs":3020,"status":"draft","refs":[],"bibles":["elements/FIRE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một ngôi sao nằm trong vỏ lò. Vỏ càng nứt, lửa càng thoát ra ngoài trước khi nó kịp nổ.

## 2. Hiện tại
Mẫu dùng chung. Lửa. Khi báo, tạo vỏ có độ bền bằng 12% máu tối đa của nguồn chiêu, giới hạn ở 2 lần chỉ số công vật lý hoặc công phép cao nhất bên đối thủ. Nếu vỏ còn lúc xả, đánh mọi địch ×1,65 phép và có 40% gây Bỏng 2 lượt cho từng địch trúng. Phá hết vỏ thì hủy đòn.

## 3. Kịch bản theo nhịp
- Báo · 0 ms — Một lõi sao đỏ nằm trước ô nguồn, năm phiến gốm đen trượt quanh lõi.
- Báo · 900 ms — Vỏ khóa, thanh độ bền riêng hiện dưới lõi. Mỗi lần nhận đòn, vết nứt dài thêm đúng theo phần độ bền đã mất.
- Xả · 1340 ms — Nếu vỏ còn, các phiến mở đồng loạt, một làn lửa xoắn bung tới từng địch. Mỗi ô có một lần lửa cuộn lên.
- Xả · 1780 ms — Lõi hết sáng, vỏ gốm rơi thành xỉ. Dấu Bỏng chỉ còn trên những ô đã nhận trạng thái.

## 4. Bóc lớp
Đòn trực tiếp nhắm nguồn trừ vỏ trước khiên thường, phần dư đi tiếp. Nếu vỡ sớm, hơi nóng thoát lên trong 400 ms, âm lò tắt và không có làn lửa.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_070` trong Xưởng animation trận. Tách lượt báo và lượt xả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một ngôi sao nằm trong vỏ lò. Vỏ càng nứt, lửa càng thoát ra ngoài trước khi nó kịp nổ.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP báo 900 (hết 1860) · xả release 570 · impact 1340 · settle 1780 · end 3020 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
