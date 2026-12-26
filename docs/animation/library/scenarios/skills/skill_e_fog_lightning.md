# Đèn Sét Trong Sương · `skill_e_fog_lightning` (V6 card v6_113)

```json scenario
{"id":"skill_e_fog_lightning","kind":"skill","name":"Đèn Sét Trong Sương","element":"LIGHTNING","tier":2,"durationMs":2040,"status":"draft","refs":[],"bibles":["elements/LIGHTNING","elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Đèn trong màn sương chỉ sáng ở những ô đã mất chính xác. Tia sét dùng chính các đốm mờ ấy làm đường dẫn.

## 2. Hiện tại
Mẫu dùng chung. Sấm + Bóng tối · Sát thương Sấm. Đánh một địch ×1,10 phép. Nếu trúng, tia phụ ×0,65 phép nhảy sang một địch khác đang Giảm chính xác. Không có đích phụ thì dừng.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Sương mực thấp trôi qua đội, đèn vàng đục nổi trên các ô Giảm chính xác.
- Thi triển · 570 ms — Tia điện chính men theo mép mây, một nhánh cụt tìm đèn khác gần nhất.
- Bùng nổ · 970/1190 ms — Sét chạm ô chính rồi mới bật tới đèn phụ hợp lệ. Nhịp sau nghe như tiếng điện dưới lớp vải.
- Giảm dần · 1390 ms — Mực chảy qua vòng đèn, thu hết ánh vàng thừa.

## 4. Bóc lớp
Không đánh lại ô chính. Chỉ viền đèn được chọn mới sáng đặc. Nếu nhịp đầu trượt thì bỏ nhịp sau.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_113` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Đèn trong màn sương chỉ sáng ở những ô đã mất chính xác. Tia sét dùng chính các đốm mờ ấy làm đường dẫn.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 570 · impact 970/1190 · settle 1390 · end 2040 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
