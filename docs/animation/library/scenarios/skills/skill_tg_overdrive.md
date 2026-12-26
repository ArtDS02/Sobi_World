# Quá Tải · `skill_tg_overdrive` (V6 card v6_006)

```json scenario
{"id":"skill_tg_overdrive","kind":"skill","name":"Quá Tải","element":"METAL","tier":2,"durationMs":1760,"status":"draft","refs":[],"bibles":["elements/METAL","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một đồng hồ máy chạy quá vạch, để lại hai răng đồng đếm thời gian trước khi động cơ phải xả nhiệt.

## 2. Hiện tại
Mẫu dùng chung. Kim. Tự Tăng công, Tăng công phép và Tăng tốc trong 2 lượt kế. Khi kết thúc tự bị Chậm 1 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Vòng kim loại lộ ra trên nền sân, ba rãnh trống dẫn vào tâm.
- Thi triển · 470 ms — Kim quét nhanh qua rãnh cam, tím rồi vàng. Mỗi nấc phát tiếng cạch cao hơn.
- Bùng nổ · 910 ms — Kim vượt vạch cuối, ba rãnh bật thành dấu Tăng công, Tăng công phép và Tăng tốc.
- Giảm dần · 1110 ms — Vòng thu thành hai răng đồng ở cạnh huy hiệu. Qua mỗi lượt một răng tuột khỏi khớp.

## 4. Bóc lớp
Sau hai lượt, hơi trắng thoát trong 320 ms, âm máy hạ tông và dấu Chậm rơi xuống. Xóa tăng ích sớm vẫn giữ đồng hồ đếm.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_006` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một đồng hồ máy chạy quá vạch, để lại hai răng đồng đếm thời gian trước khi động cơ phải xả nhiệt.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 910 · settle 1110 · end 1760 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
