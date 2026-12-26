# Đinh Rỉ Nở Hoa · `skill_e_rust_nail` (V6 card v6_095)

```json scenario
{"id":"skill_e_rust_nail","kind":"skill","name":"Đinh Rỉ Nở Hoa","element":"METAL","tier":2,"durationMs":1720,"status":"draft","refs":[],"bibles":["elements/METAL","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một chiếc đinh bằng sắt cũ nở ra những cánh rỉ đỏ trên mặt kim loại vừa va chạm.

## 2. Hiện tại
Mẫu dùng chung. Kim. Đánh một địch ×1,15 vật lý. Nếu đích đã gây chí mạng trong hành động gần nhất của họ, áp Giảm công 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Đinh rỗng lõi đen quay ngang, bột rỉ rơi khỏi thân.
- Thi triển · 470 ms — Vệt phản chiếu chạy dọc mũi đinh, dừng đột ngột ở một vết mẻ.
- Bùng nổ · 870 ms — Đinh đóng vào một đĩa kim loại trên ô đích. Một tiếng keng khàn, một điểm trúng.
- Giảm dần · 1070 ms — Khi đủ điều kiện, cánh rỉ mở từ vết mẻ rồi tách thành dấu giảm cam.

## 4. Bóc lớp
Nếu hành động trước không chí mạng, đinh chỉ cong rồi rơi. Không làm giảm công phép.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_095` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một chiếc đinh bằng sắt cũ nở ra những cánh rỉ đỏ trên mặt kim loại vừa va chạm.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
