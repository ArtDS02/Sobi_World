# Phá Vòng Vây · `skill_cl_break_ranks` (V6 card v6_027)

```json scenario
{"id":"skill_cl_break_ranks","kind":"skill","name":"Phá Vòng Vây","element":"SUPPORT","tier":0,"durationMs":2150,"status":"draft","refs":[],"bibles":["actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một vòng lực nén chặt rồi nứt ra theo hướng từng kẻ địch. Những mảnh vỡ kéo sức tấn công của chúng xuống.

## 2. Hiện tại
Mẫu dùng chung. Hệ người dùng. Đánh mọi địch ×0,75 vật lý. Mỗi địch trúng đòn có 70% bị Giảm công 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một vòng màu nguyên tố thấp và rộng rút nhanh về ô nguồn.
- Thi triển · 580 ms — Vòng co đến cực hạn, xuất hiện một vết nứt hướng về mỗi địch.
- Bùng nổ · 1060 ms — Các cung vỡ lao ra sát đất, mỗi cung chạm một ô với một tiếng rắc nhẹ.
- Giảm dần · 1500 ms — Mảnh vỡ cắm xuống rồi vụn ra. Dấu công màu cam hạ xuống ở nơi giảm công thành công.

## 4. Bóc lớp
Không dùng dấu phép tím. Địch kháng hiệu ứng vẫn có điểm va nếu đã trúng đòn, nhưng không còn vệt suy yếu.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_027` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một vòng lực nén chặt rồi nứt ra theo hướng từng kẻ địch. Những mảnh vỡ kéo sức tấn công của chúng xuống.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 580 · impact 1060 · settle 1500 · end 2150 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
