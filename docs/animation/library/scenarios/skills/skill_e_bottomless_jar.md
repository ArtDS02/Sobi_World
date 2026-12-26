# Đáy Bình Không Đầy · `skill_e_bottomless_jar` (V6 card v6_110)

```json scenario
{"id":"skill_e_bottomless_jar","kind":"skill","name":"Đáy Bình Không Đầy","element":"VOID","tier":2,"durationMs":1760,"status":"draft","refs":[],"bibles":["elements/VOID","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một giọt năng lượng luôn rơi qua đáy chiếc bình không có mặt dưới. Giọt rơi khỏi sân sẽ trở lại muộn hơn.

## 2. Hiện tại
Mẫu dùng chung. Hư Không. Đặt dấu lên một địch trong 2 lượt. Lần đầu họ thực nhận MP từ kỹ năng, giữ lại một nửa số MP đó, làm tròn xuống, tối đa 10. Trả phần giữ lại cuối lượt hành động kế tiếp của họ.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một bình rỗng tím lam xuất hiện cạnh thanh MP, đáy lệch khỏi miệng.
- Thi triển · 500 ms — Một giọt thử rơi qua bình và biến mất ở khe mảnh bên dưới.
- Bùng nổ · 910 ms — Miệng bình khép thành dấu vòng có một lỗ trống ở đáy.
- Giảm dần · 1110 ms — Dấu mờ đi, chưa có MP nào bị trừ.

## 4. Bóc lớp
Khi giữ MP, hiện một giọt riêng dưới bình. Khi trả, giọt đi lên qua đáy. Gỡ dấu trả ngay phần đã giữ, không vượt trần MP.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_110` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một giọt năng lượng luôn rơi qua đáy chiếc bình không có mặt dưới. Giọt rơi khỏi sân sẽ trở lại muộn hơn.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 500 · impact 910 · settle 1110 · end 1760 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
