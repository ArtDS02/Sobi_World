# Luống Gai Ngầm · `skill_mm_thorn_bed` (V6 card v6_009)

```json scenario
{"id":"skill_mm_thorn_bed","kind":"skill","name":"Luống Gai Ngầm","element":"NATURE","tier":2,"durationMs":1930,"status":"draft","refs":[],"bibles":["elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một luống đất trông vô hại giấu nụ gai cuộn lò xo. Địch tự kích hoạt bẫy sau khi ra đòn.

## 2. Hiện tại
Mẫu dùng chung. Thiên nhiên. Đánh một địch ×0,95 vật lý và đặt bẫy dưới chân nếu trúng. Trong 2 lượt địch, lần đầu nó dùng đòn gây sát thương, bẫy bật sau đòn, gây Trúng độc 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Hai đường nứt song song xuất hiện trên đất phía người dùng.
- Thi triển · 530 ms — Một gờ đất chạy dọc giữa hai đường, đẩy sỏi sang hai bên và kéo theo rễ non.
- Bùng nổ · 1010 ms — Gờ đất đội lên tại đích với một tiếng phập. Nếu trúng, rễ quấn thành nụ có chóp tím.
- Giảm dần · 1210 ms — Đất lấp kín luống, chỉ nụ nhỏ còn nhô lên bên cạnh ô bị gài.

## 4. Bóc lớp
Sau đòn địch đủ điều kiện, nụ bung trong 300 ms. Bào tử tan ngay nếu độc bị kháng. Hết hạn hoặc đích gục thì nụ khô, không bung.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_009` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một luống đất trông vô hại giấu nụ gai cuộn lò xo. Địch tự kích hoạt bẫy sau khi ra đòn.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 530 · impact 1010 · settle 1210 · end 1930 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
