# Vũng Nước Mượn Mặt · `skill_e_puddle_face` (V6 card v6_077)

```json scenario
{"id":"skill_e_puddle_face","kind":"skill","name":"Vũng Nước Mượn Mặt","element":"WATER","tier":3,"durationMs":1990,"status":"draft","refs":[],"bibles":["elements/WATER","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Phản chiếu của một huy hiệu có lợi chìm xuống vũng nước rồi trồi lên méo mó, quay ngược tác dụng trong chốc lát.

## 2. Hiện tại
Mẫu dùng chung. Nước. Đánh một địch ×1,10 phép. Nếu đang Tăng công hoặc Tăng công phép, áp Giảm cùng chỉ số 1 lượt. Nếu có cả hai, chọn hiệu ứng được nhận gần nhất. Không gỡ bản gốc.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Mặt nước tối mở sát ô đích, phản chiếu ngược dãy huy hiệu.
- Thi triển · 630 ms — Một mũi tên cam hoặc tím in dưới nước, đầu mũi tên từ từ chúc xuống.
- Bùng nổ · 1070 ms — Vũng nước lộn mặt, bắn lên một mảng nước lạnh với tiếng kính rung.
- Giảm dần · 1270 ms — Mặt nước gãy thành gợn tròn, dấu giảm hợp lệ rơi cạnh dấu tăng cũ.

## 4. Bóc lớp
Không tăng công thì vũng trống, chỉ gây sát thương. Giữ cả hai dấu nếu hiệu ứng mới được áp dụng.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_077` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Phản chiếu của một huy hiệu có lợi chìm xuống vũng nước rồi trồi lên méo mó, quay ngược tác dụng trong chốc lát.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 630 · impact 1070 · settle 1270 · end 1990 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
