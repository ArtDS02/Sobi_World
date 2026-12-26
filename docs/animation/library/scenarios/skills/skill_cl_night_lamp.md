# Đèn Trông Đêm · `skill_cl_night_lamp` (V6 card v6_036)

```json scenario
{"id":"skill_cl_night_lamp","kind":"skill","name":"Đèn Trông Đêm","element":"SUPPORT","tier":0,"durationMs":2180,"status":"draft","refs":[],"bibles":["actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một ngọn đèn mang hai cánh lá làm hai lần hồi. Mỗi cánh tìm người có tỷ lệ máu thấp nhất ngay trước lúc rời đèn.

## 2. Hiện tại
Mẫu dùng chung. Hỗ trợ. Triệu hồi một đèn cho cả đội. Cuối vòng hiện tại và vòng kế, đèn hồi 12% máu cho người còn sống có tỷ lệ máu thấp nhất. Đèn không chiếm ô và không thể bị chọn làm mục tiêu.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một đốm vàng ấm xuất hiện sau hàng đồng minh, cao hơn đường viền hiệu ứng dưới đất.
- Thi triển · 580 ms — Hai lá khum thành chụp đèn. Ánh sáng lọt qua các gân lá, quai đèn mở lên.
- Bùng nổ · 1090 ms — Đèn vào vị trí với tiếng chuông nhỏ. Hai cánh tách vừa đủ để đếm được, chưa có dấu hồi.
- Giảm dần · 1530 ms — Đèn yên bên rìa đội, giữ sáng hai gân lá. Không che hàng trạng thái.

## 4. Bóc lớp
Cuối mỗi vòng, một cánh bay tới người cần hồi trong 420 ms rồi hóa dấu cộng. Hết cánh thứ hai, quai đèn khép. Nếu hòa, chọn ô trước. Tối đa một đèn.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_036` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một ngọn đèn mang hai cánh lá làm hai lần hồi. Mỗi cánh tìm người có tỷ lệ máu thấp nhất ngay trước lúc rời đèn.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 580 · impact 1090 · settle 1530 · end 2180 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
