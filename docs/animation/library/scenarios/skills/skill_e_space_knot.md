# Nút Thắt Không Gian · `skill_e_space_knot` (V6 card v6_107)

```json scenario
{"id":"skill_e_space_knot","kind":"skill","name":"Nút Thắt Không Gian","element":"VOID","tier":3,"durationMs":2000,"status":"draft","refs":[],"bibles":["elements/VOID","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Hai vòm khiên đứng yên tại chỗ. Chỉ phần sáng bên trong bị rút thành hai dải khác độ dày, luồn qua nút tím và đi sang vòm đối diện.

## 2. Hiện tại
Mẫu dùng chung. Hư Không. Chọn hai địch có khiên còn giá trị khác nhau. Đánh ô có khiên mỏng hơn ×0,75 phép Hư Không. Nếu trúng và sau đòn cả hai vẫn còn khiên, hoán đổi chính xác số điểm chắn còn lại. Không đổi thời hạn, chủ sở hữu, hiệu ứng gắn với khiên hay máu. Không tạo khiên mới.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Chọn ô có khiên dày nhất và mỏng nhất. Hai vòm giữ nguyên viền, vạch nhỏ ghi mức chắn ban đầu. Hai ô đã chọn hiện đường nối hình số tám.
- Thi triển · 530 ms — Vệt tím mảnh nối phần lõi. Hai vòng bao ngoài lệch pha nhưng không rời ô, để phân biệt với chuyển mục tiêu.
- Bùng nổ · 950 ms — Nút thắt bật một nhịp vào khiên mỏng. Dừng ngắn cho thấy lượng chắn vừa mất. Nếu cả hai còn khiên, phần sáng đi qua nhau trong 360 ms với hai âm trượt trái chiều.
- Giảm dần · 1150 ms — Hai thanh chắn cập nhật đồng thời, viền thời hạn không đổi. Nút giữa sân tháo ra, không có số hồi máu hoặc điểm trúng thứ hai.

## 4. Bóc lớp
Ví dụ hai khiên còn 80 và 30. Đòn trừ 10 vào khiên mỏng, sau đổi còn 20 và 80. Tổng sau đổi vẫn là 100. Nếu đòn trượt, một khiên vỡ hoặc một ô mất hiệu lực, hủy đổi và giữ kết quả sát thương thật.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_107` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Hai vòm khiên đứng yên tại chỗ. Chỉ phần sáng bên trong bị rút thành hai dải khác độ dày, luồn qua nút tím và đi sang vòm đối diện.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 530 · impact 950 · settle 1150 · end 2000 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
