# Rừng Nấm Tắt Màu · `skill_e_faded_mushrooms` (V6 card v6_085)

```json scenario
{"id":"skill_e_faded_mushrooms","kind":"skill","name":"Rừng Nấm Tắt Màu","element":"NATURE","tier":3,"durationMs":2040,"status":"draft","refs":[],"bibles":["elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một cụm nấm xám rút sắc tím từ chỗ đã nhiễm độc rồi chuyền đúng một bào tử sang ô bên cạnh.

## 2. Hiện tại
Mẫu dùng chung. Thiên nhiên. Đánh một địch ×1,10 phép. Nếu trúng đích đang Trúng độc, một địch khác chưa có độc có 75% nhận 1 tầng độc trong 2 lượt. Đích đầu giữ nguyên số tầng.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Mũ nấm màu xương mọc thấp dưới ô chính, gân nấm sẫm lên nếu có độc.
- Thi triển · 620 ms — Một đường sợi nấm bò tới ô còn sạch gần nhất theo thứ tự đội.
- Bùng nổ · 1080 ms — Mũ nấm vỡ ở đích đầu một lần, một bào tử chạy trên sợi nấm.
- Giảm dần · 1280 ms — Bào tử chạm ô thứ hai bằng một tiếng bụp nhỏ, sợi nấm khô rạn.

## 4. Bóc lớp
Ô thứ hai không nhận sát thương tức thời. Không có ô sạch thì sợi nấm không mọc.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_085` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một cụm nấm xám rút sắc tím từ chỗ đã nhiễm độc rồi chuyền đúng một bào tử sang ô bên cạnh.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 620 · impact 1080 · settle 1280 · end 2040 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
