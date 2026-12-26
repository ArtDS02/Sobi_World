# Miệng Lò Tí Hon · `skill_hg_tiny_furnace` (V6 card v6_017)

```json scenario
{"id":"skill_hg_tiny_furnace","kind":"skill","name":"Miệng Lò Tí Hon","element":"FIRE","tier":2,"durationMs":1770,"status":"draft","refs":[],"bibles":["elements/FIRE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một lò gốm nhỏ có hai hốc than. Nhìn số hốc đang đỏ là biết đòn Lửa kế tiếp mạnh tới đâu.

## 2. Hiện tại
Mẫu dùng chung. Lửa. Tự Tăng thủ 2 lượt. Mỗi hành động địch đánh trúng trong thời gian đó nạp 1 than, tối đa 2. Đòn đơn mục tiêu gây sát thương kế tiếp trong 3 lượt kể từ khi mở lò được cộng ×0,30 mỗi than vào nhịp đầu, giữ nguyên hệ của đòn. Không tính tuyệt kỹ hay chiêu đôi.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Ba mảnh vỏ gốm phủ tro trồi quanh một miệng lò nhỏ ở cạnh ô nguồn.
- Thi triển · 520 ms — Vỏ gốm ghép lớp, đường rạn đỏ chạy quanh miệng lò.
- Bùng nổ · 920 ms — Nắp khóa bằng tiếng cụp nặng, dấu thủ xanh đi lên. Hai hốc dưới nắp vẫn tối.
- Giảm dần · 1120 ms — Lò thu thành biểu tượng hai hốc, khói mỏng tan hết để lộ than.

## 4. Bóc lớp
Mỗi hành động đánh trúng nạp sáng một hốc trong 180 ms. Khi dùng đúng chiêu, than bay vào nhịp đầu. Than hết hạn nguội dần, không phát nổ.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_017` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một lò gốm nhỏ có hai hốc than. Nhìn số hốc đang đỏ là biết đòn Lửa kế tiếp mạnh tới đâu.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 520 · impact 920 · settle 1120 · end 1770 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
