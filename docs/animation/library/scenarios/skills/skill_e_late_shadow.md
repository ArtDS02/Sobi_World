# Bóng Đổ Muộn · `skill_e_late_shadow` (V6 card v6_103)

```json scenario
{"id":"skill_e_late_shadow","kind":"skill","name":"Bóng Đổ Muộn","element":"DARK","tier":2,"durationMs":1720,"status":"draft","refs":[],"bibles":["elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Bóng mực chỉ nhớ nơi đòn trước kết thúc. Khi người bị đánh chuyển sang một đích khác, cái bóng từ đường cũ quay lại tìm chủ.

## 2. Hiện tại
Mẫu dùng chung. Bóng tối. Đánh một địch ×0,80 phép. Nếu trúng, ghi lại quái họ đã nhắm ở lần tấn công trực tiếp đơn mục tiêu gần nhất trong trận. Trong hành động kế của người có dấu, nếu họ chủ động tấn công đơn vào một quái khác còn sống, sau hành động bóng đánh người mang dấu ×0,55 phép một lần. Sau đó dấu hết.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một bóng loãng xuất hiện dưới ô sẽ bị đánh, mép sau kéo dài về ô quái từng bị nhắm nếu còn hợp lệ.
- Thi triển · 470 ms — Một nét mực đi trước, vệt sau vẫn ghim vào ô cũ. Hai đầu vệt dùng cùng hình dấu ngoặc.
- Bùng nổ · 870 ms — Nét đầu chạm đích một lần với tiếng trầm. Không có cú đánh thứ hai ngay sau đó.
- Giảm dần · 1070 ms — Vệt thu thành hai dấu ngoặc liên kết. Khi xem trước đích mới, đường mực bật đỏ tím nếu đổi đích sẽ bị phạt.

## 4. Bóc lớp
Đổi đích hợp lệ khiến bóng trượt ngược trong 320 ms và gây nhịp phụ sau hành động, dù đòn vừa chọn trượt. Giữ đích cũ, đánh diện rộng, bị ép đổi đích, hỗ trợ, phòng thủ, thanh tẩy dấu hoặc mất một đầu liên kết đều làm bóng tan. Không có lịch sử hợp lệ thì chỉ đánh nhịp đầu.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_103` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Bóng mực chỉ nhớ nơi đòn trước kết thúc. Khi người bị đánh chuyển sang một đích khác, cái bóng từ đường cũ quay lại tìm chủ.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
