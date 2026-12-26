# Thành Đồng Bất Diệt · `skill_ult_bronze_citadel` (V6 card v6_045)

```json scenario
{"id":"skill_ult_bronze_citadel","kind":"skill","name":"Thành Đồng Bất Diệt","element":"EARTH","tier":4,"durationMs":3150,"status":"draft","refs":[],"bibles":["elements/EARTH","elements/METAL","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một thành lũy có lõi thứ hai. Đất dựng móng, đồng bọc ngoài, mặt trong của lớp đồng chỉ lộ công dụng khi khiên vỡ.

## 2. Hiện tại
Mẫu dùng chung. Đất + Kim · Hỗ trợ. Mỗi thành viên nhận khiên bằng 20% máu tối đa của chính mình và Tăng thủ 2 lượt. Khi khiên này vỡ vì sát thương, người đó nhận Tăng thủ phép 2 lượt một lần.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Từ ô thứ nhất, rãnh đất mở quanh từng ô bạn. Ở ô thứ hai, dải đồng phân đốt cuộn lại chờ các chân móng.
- Thi triển · 830 ms — Các khối đá trồi lên, để chừa khe hẹp. Phiến đồng lướt từ ô thứ hai tới và cài vào đúng những khe đó.
- Bùng nổ · 1640 ms — Mỗi vòm khóa kín trong 220 ms. Tiếng đá trầm nối tiếng đồng sáng, dấu Tăng thủ nhô lên trên đường ghép.
- Giảm dần · 2150 ms — Móng chìm vào nền, đường ghép thu thành viền khiên. Một đường vân lam rất nhỏ còn ẩn dưới viền.

## 4. Bóc lớp
Khi sát thương phá vỡ khiên, đồng lật mặt trong 280 ms, vân lam hóa dấu Tăng thủ phép. Khiên bị gỡ chỉ tháo khớp rồi tan.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_045` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một thành lũy có lõi thứ hai. Đất dựng móng, đồng bọc ngoài, mặt trong của lớp đồng chỉ lộ công dụng khi khiên vỡ.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 830 · impact 1640 · settle 2150 · end 3150 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
