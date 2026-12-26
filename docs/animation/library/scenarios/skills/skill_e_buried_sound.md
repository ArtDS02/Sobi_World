# Triều Chôn Tiếng · `skill_e_buried_sound` (V6 card v6_078)

```json scenario
{"id":"skill_e_buried_sound","kind":"skill","name":"Triều Chôn Tiếng","element":"WATER","tier":2,"durationMs":2200,"status":"draft","refs":[],"bibles":["elements/WATER","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một quả chuông ngập nước treo giữa đội đối phương. Âm thứ nhất bị nhốt trong bọt khí. Âm thứ hai làm bọt vỡ đúng trên ô vừa tiêu MP.

## 2. Hiện tại
Mẫu dùng chung. Nước. Đặt chuông chung từ lúc tung tới đầu lượt kế của nguồn, tối đa một chuông trên mỗi phe bị đánh dấu. Đếm các hành động chủ động thực trả MP trong khoảng này. Khi hành động tiêu MP thứ hai kết thúc, thử Phong ấn người vừa dùng trong 1 lượt kế rồi chuông tan. Không gây sát thương hoặc hủy chiêu đã chọn.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Mặt nước xanh chì dựng sau cả hàng đối phương. Hai hốc khí cạnh chuông tách rõ, chưa có ô nào bị khóa.
- Thi triển · 630 ms — Cặn muối kéo chuông chìm xuống. Hai hốc rỗng xếp thành một đường ngang phía trên đội.
- Bùng nổ · 1110 ms — Một tiếng ngân bị cắt ngang, dải nước nối các ô thành chung một mặt hồ.
- Giảm dần · 1550 ms — Chuông thu vào viền sân, giữ hai hốc. Lần trả MP đầu lấp hốc thứ nhất. Trước khi xác nhận hành động trả MP kế tiếp, hiện đường nước từ chuông tới ô sẽ chịu Phong ấn.

## 4. Bóc lớp
Lần hai làm hai bọt nhập rồi nổ câm trong 260 ms. Nếu kháng, không hiện khóa. Mỗi hành động chỉ đếm một lần, kể cả đánh nhiều nhịp. Chi phí Nộ hoặc MP bị rút không tính. Hai lần trả MP của cùng một người vẫn tính. Chưa đủ hai lần khi hết hạn hoặc nguồn gục thì bọt nổi lên và tan.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_078` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một quả chuông ngập nước treo giữa đội đối phương. Âm thứ nhất bị nhốt trong bọt khí. Âm thứ hai làm bọt vỡ đúng trên ô vừa tiêu MP.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 630 · impact 1110 · settle 1550 · end 2200 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
