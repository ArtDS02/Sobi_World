# Xích Giữ Lời Thề · `skill_e_oath_chain` (V6 card v6_098)

```json scenario
{"id":"skill_e_oath_chain","kind":"skill","name":"Xích Giữ Lời Thề","element":"METAL","tier":3,"durationMs":1970,"status":"draft","refs":[],"bibles":["elements/METAL","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một đoạn xích cũ đi xuyên qua hai ổ khóa lệch nhau. Hễ hai đầu cùng chịu đòn, mối nối tự vỡ.

## 2. Hiện tại
Mẫu dùng chung. Kim. Nối nguồn với một đồng bọn khác trong 2 lượt của nguồn. Nguồn chịu thay 40% sát thương máu từ đòn đơn đầu tiên mỗi vòng nhắm vào bạn đó. Một hành động đánh trúng cả hai sẽ phá xích sau hành động.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Hai ổ khóa đen hiện ở hai ô quái, mép khóa có vệt đồng bạc màu.
- Thi triển · 550 ms — Xích chạy dọc nền theo từng mắt vuông, một mắt giữa đã nứt.
- Bùng nổ · 1040 ms — Hai ổ khớp cùng lúc, chốt giữa phát tiếng căng kim loại.
- Giảm dần · 1240 ms — Xích thu thành hai dấu móc có cùng đường rạn.

## 4. Bóc lớp
Khi chia đòn, mắt sáng chạy về nguồn. Đòn trúng cả hai bẻ mắt giữa trong 200 ms. Không chia lặp hoặc nhận thay hiệu ứng xấu.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_098` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một đoạn xích cũ đi xuyên qua hai ổ khóa lệch nhau. Hễ hai đầu cùng chịu đòn, mối nối tự vỡ.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 550 · impact 1040 · settle 1240 · end 1970 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
