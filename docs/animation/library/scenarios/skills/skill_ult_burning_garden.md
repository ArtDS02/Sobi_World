# Rừng Hoa Rực Cháy · `skill_ult_burning_garden` (V6 card v6_044)

```json scenario
{"id":"skill_ult_burning_garden","kind":"skill","name":"Rừng Hoa Rực Cháy","element":"FIRE","tier":4,"durationMs":3290,"status":"draft","refs":[],"bibles":["elements/FIRE","elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một luống hoa ăn độc để nở lửa. Số lá tím biến mất chính là số tầng độc mà người chơi vừa đánh đổi.

## 2. Hiện tại
Mẫu dùng chung. Lửa + Thiên nhiên · Sát thương Lửa. Đánh mọi địch ×1,25. Trên mỗi địch trúng đòn, tiêu toàn bộ Trúng độc và cộng ×0,35 mỗi tầng, tối đa ×2,30. Địch mất ít nhất một tầng còn bị Bỏng 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Rễ xanh từ ô thứ nhất bò tới từng ô địch, một đốm cam từ ô thứ hai đậu ở gốc luống.
- Thi triển · 830 ms — Mỗi nụ mọc thêm từ không đến ba lá tím theo tầng độc đang có. Đốm lửa chạy trên rễ, lá lần lượt nghiêng về tâm.
- Bùng nổ · 1640 ms — Khi lửa chạm nụ, các lá bị tiêu cuộn vào trong, hoa lật màu và bung lên một lần. Càng nhiều lá, vành hoa càng dày và âm càng trầm.
- Giảm dần · 2150 ms — Cành rũ xuống, tàn lửa bay lên. Chỉ nơi thật sự bị Bỏng còn huy hiệu lửa sau khi hoa tắt.

## 4. Bóc lớp
Ô không độc vẫn có hoa nhỏ và một nhịp sát thương. Ba lá tuyệt đối không thành ba lần trúng. Không kích thêm Cháy Rừng.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_044` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một luống hoa ăn độc để nở lửa. Số lá tím biến mất chính là số tầng độc mà người chơi vừa đánh đổi.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 830 · impact 1640 · settle 2150 · end 3290 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
