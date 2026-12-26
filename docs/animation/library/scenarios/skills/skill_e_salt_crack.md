# Muối Trong Vết Nứt · `skill_e_salt_crack` (V6 card v6_076)

```json scenario
{"id":"skill_e_salt_crack","kind":"skill","name":"Muối Trong Vết Nứt","element":"WATER","tier":2,"durationMs":1720,"status":"draft","refs":[],"bibles":["elements/WATER","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Nước mặn len vào khiên rồi kết thành những nhánh muối đen mọc từ bên trong.

## 2. Hiện tại
Mẫu dùng chung. Nước. Trước khi đánh một địch ×1,00 phép, làm tan 40% lượng khiên còn lại nếu đòn trúng. Không trừ thẳng vào máu bằng phần ăn mòn.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một dải nước xanh chì trườn tới viền ô địch.
- Thi triển · 470 ms — Nhánh muối đen chạy dọc mặt khiên như vết rạn cửa kính.
- Bùng nổ · 870 ms — Muối nở bung với tiếng rắc. Nước dội một nhịp qua lớp khiên còn lại.
- Giảm dần · 1070 ms — Hạt muối rơi thành vệt trắng đục rồi bị hút xuống khe.

## 4. Bóc lớp
Không có khiên thì chỉ có nước dội. Chỉ phát tiếng vỡ nếu khiên thực sự hết.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_076` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Nước mặn len vào khiên rồi kết thành những nhánh muối đen mọc từ bên trong.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
