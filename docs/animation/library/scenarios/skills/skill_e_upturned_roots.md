# Rừng Rễ Ngược · `skill_e_upturned_roots` (V6 card v6_119)

```json scenario
{"id":"skill_e_upturned_roots","kind":"skill","name":"Rừng Rễ Ngược","element":"NATURE","tier":3,"durationMs":2880,"status":"draft","refs":[],"bibles":["elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Tán cây mọc dưới đất, rễ khô treo trên cao. Mỗi người phải tự bẻ chiếc rễ đang dò xuống ô của mình.

## 2. Hiện tại
Mẫu dùng chung. Thiên nhiên. Mỗi địch nhận một rễ chờ. Người gây ít nhất một nhịp sát thương trực tiếp lên nguồn trong thời gian báo sẽ bẻ rễ của mình. Khi xả, ô còn rễ chịu ×1,30 phép và Chậm 2 lượt. Ô đã bẻ chỉ chịu ×0,55 phép.

## 3. Kịch bản theo nhịp
- Báo · 0 ms — Bóng tán lá chuyển động dưới nền như ở đáy ao, những rễ màu xương hạ từ rìa trên.
- Báo · 1080 ms — Mỗi rễ buộc thành một nút trên ô đích. Một nhịp trúng nguồn làm đúng nút của người đánh bung thành sợi.
- Xả · 1400 ms — Rễ còn nút đâm xuống, rễ đứt chỉ quệt qua thành luồng lá khô. Cả hai loại đều một nhịp mỗi ô.
- Xả · 1840 ms — Cây rút xuống dưới lớp đất. Chỉ ô còn nút và nhận Chậm thật mới để dấu nặng.

## 4. Bóc lớp
Không chuyển rễ giữa người chơi. Phản đòn tự động, độc và Bỏng không tính là đòn chủ động bẻ rễ.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_119` trong Xưởng animation trận. Tách lượt báo và lượt xả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Tán cây mọc dưới đất, rễ khô treo trên cao. Mỗi người phải tự bẻ chiếc rễ đang dò xuống ô của mình.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP báo 1080 (hết 2040) · xả release 570 · impact 1400 · settle 1840 · end 2880 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
