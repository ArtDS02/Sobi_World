# Hạt Phép Hẹn Giờ · `skill_cl_timed_seed` (V6 card v6_031)

```json scenario
{"id":"skill_cl_timed_seed","kind":"skill","name":"Hạt Phép Hẹn Giờ","element":"SUPPORT","tier":0,"durationMs":1820,"status":"draft","refs":[],"bibles":["actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một hạt phép đếm ngược bằng chính đường rạn trên vỏ. Tiếng nứt ở cuối lượt mới là báo hiệu đòn đánh thật.

## 2. Hiện tại
Mẫu dùng chung. Hệ người dùng. Gắn hạt lên một địch. Cuối lượt kế của địch, nếu còn sống, nhận một đòn ×1,90 phép theo hệ người đặt. Khi gieo chưa gây sát thương. Lấy công phép lúc gieo và trạng thái đích lúc nổ.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Hạt rỗng hút các mảnh vật chất của hệ người dùng, lõi thu hẹp dần.
- Thi triển · 550 ms — Hạt bay theo vòng cung cao, bóng nhỏ đi trước để chỉ rõ ô đích.
- Bùng nổ · 970 ms — Hạt đáp nhẹ, vỏ khép với tiếng tách nhỏ. Không có điểm va hay số sát thương.
- Giảm dần · 1170 ms — Vỏ giữ một khe sáng mảnh. Hạt nằm yên bên cạnh ô địch đến cuối lượt kế của địch.

## 4. Bóc lớp
Đến hạn, khe sáng chạy quanh vỏ trong 220 ms, nổ một nhịp theo hệ rồi tan trong 350 ms. Nếu địch gục sớm, hạt vỡ thành bụi lặng.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_031` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một hạt phép đếm ngược bằng chính đường rạn trên vỏ. Tiếng nứt ở cuối lượt mới là báo hiệu đòn đánh thật.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 550 · impact 970 · settle 1170 · end 1820 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
