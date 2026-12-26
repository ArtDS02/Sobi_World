# Hố Sụt Không Đáy · `skill_e_bottomless_sink` (V6 card v6_091)

```json scenario
{"id":"skill_e_bottomless_sink","kind":"skill","name":"Hố Sụt Không Đáy","element":"EARTH","tier":2,"durationMs":1890,"status":"draft","refs":[],"bibles":["elements/EARTH","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một miệng hố không có đáy hiện ra giữa phiến nền. Sỏi rơi mãi mà không vọng lại tiếng chạm.

## 2. Hiện tại
Mẫu dùng chung. Đất. Đánh một địch ×1,20 vật lý. Nếu đích còn đầy máu trước đòn, cộng ×0,45 vào cùng một nhịp.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một khe nứt nhỏ mở giữa ô đích, sỏi trượt vào im lặng.
- Thi triển · 530 ms — Các vành đất hạ dần như bậc thang xoắn, để lộ một tâm đen.
- Bùng nổ · 990 ms — Hai vách đất ép ngang một lần với tiếng ầm cộc rồi khựng.
- Giảm dần · 1190 ms — Nền khép lại từ rìa. Viên sỏi cuối biến mất ngay trước lúc khe kín.

## 4. Bóc lớp
Đích đầy máu có thêm một vành đất sâu. Không tạo mất lượt hay hất khỏi ô.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_091` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một miệng hố không có đáy hiện ra giữa phiến nền. Sỏi rơi mãi mà không vọng lại tiếng chạm.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 530 · impact 990 · settle 1190 · end 1890 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
