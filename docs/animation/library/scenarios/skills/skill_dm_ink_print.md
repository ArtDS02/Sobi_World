# Bản In Mực · `skill_dm_ink_print` (V6 card v6_023)

```json scenario
{"id":"skill_dm_ink_print","kind":"skill","name":"Bản In Mực","element":"DARK","tier":3,"durationMs":1990,"status":"draft","refs":[],"bibles":["elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một tờ mực mềm lấy dấu từ huy hiệu của địch rồi bóc bản sao về phía mình. Bản gốc phải luôn đọc được.

## 2. Hiện tại
Mẫu dùng chung. Bóng tối. Đánh một địch ×1,10 phép. Sao chép tăng ích chỉ số mới nhất của địch về mình trong tối đa 2 lượt, không dài hơn thời gian còn lại.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Giọt mực tím dẹt ra thành tấm phim có góc cong.
- Thi triển · 520 ms — Tấm phim lướt tới mục tiêu, mép ngoài uốn như giấy ướt.
- Bùng nổ · 980 ms — Tấm phim áp xuống một lần với tiếng bộp nhẹ. Hình tăng chỉ số hợp lệ in nổi lên bề mặt.
- Giảm dần · 1180 ms — Góc phim tự bóc, mang bản in về ô nguồn. Bản in xoay đúng chiều trước khi thành huy hiệu.

## 4. Bóc lớp
Giữ huy hiệu gốc ở phía địch. Nếu chỉ có khiên, Bất khuất hoặc Hồi phục, phim không bắt hình và chảy xuống ngay tại đích.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_023` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một tờ mực mềm lấy dấu từ huy hiệu của địch rồi bóc bản sao về phía mình. Bản gốc phải luôn đọc được.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 520 · impact 980 · settle 1180 · end 1990 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
