# Dây Leo Cắm Vào Hư Vô · `skill_e_void_vine` (V6 card v6_115)

```json scenario
{"id":"skill_e_void_vine","kind":"skill","name":"Dây Leo Cắm Vào Hư Vô","element":"NATURE","tier":2,"durationMs":1890,"status":"draft","refs":[],"bibles":["elements/NATURE","elements/VOID","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một dây leo mọc ra từ khoảng trống giữa hai chiếc lá. Đầu rễ bên kia bám vào dấu hồi máu và hút màu xanh qua khe.

## 2. Hiện tại
Mẫu dùng chung. Thiên nhiên + Hư Không · Sát thương Hư Không. Đánh một địch ×1,00 phép. Nếu trúng đích còn Hồi phục, giảm thời hạn trạng thái đó 1 lượt và nguồn hồi 8% máu. Không lấy lần hồi tức thời.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Hai lá sẫm trượt lệch nhau, một khe tím lam mở ở khoảng trống.
- Thi triển · 550 ms — Rễ màu xương mọc xuyên khe, dò tới chồi Hồi phục ở ô đích.
- Bùng nổ · 970 ms — Một nhịp thắt ở đích. Nếu lấy được một lượt, một lá xanh rụng vào khe.
- Giảm dần · 1170 ms — Lá thoát ra ở ô nguồn rồi đổi thành dấu cộng, khe khép như một vết cắt mảnh.

## 4. Bóc lớp
Không có Hồi phục thì rễ rút về rỗng. Còn đúng một lượt thì huy hiệu ở đích biến mất.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_115` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một dây leo mọc ra từ khoảng trống giữa hai chiếc lá. Đầu rễ bên kia bám vào dấu hồi máu và hút màu xanh qua khe.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 550 · impact 970 · settle 1170 · end 1890 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
