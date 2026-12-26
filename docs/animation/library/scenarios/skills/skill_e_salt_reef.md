# Rạn Muối Trổ Gai · `skill_e_salt_reef` (V6 card v6_111)

```json scenario
{"id":"skill_e_salt_reef","kind":"skill","name":"Rạn Muối Trổ Gai","element":"WATER","tier":3,"durationMs":2050,"status":"draft","refs":[],"bibles":["elements/WATER","elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Rễ cây kết tinh ngay trong nước đọng. Những hạt muối trắng mở ra, bên trong có gai tím đang mọc ngược.

## 2. Hiện tại
Mẫu dùng chung. Nước + Thiên nhiên · Sát thương Thiên nhiên. Đánh một địch ×1,15 phép. Nếu trúng đích đang Ướt, tiêu Ướt và thử áp 2 tầng Trúng độc trong 2 lượt, mỗi tầng có 70% cơ hội riêng, giữ trần 3 tầng.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Nước rịn từ khe đất, gom quanh dấu giọt nước nếu có.
- Thi triển · 630 ms — Hai tinh thể rỗng nhú lên trên rễ, gai xoắn ngược vào tâm.
- Bùng nổ · 1110 ms — Cụm muối vỡ một lần. Nếu tiêu Ướt, hai hạt tím thoát ra theo hai tiếng tách nhỏ.
- Giảm dần · 1310 ms — Rễ mục thành bột trắng, chỉ còn số tầng độc thật trên huy hiệu.

## 4. Bóc lớp
Hai lần xét độc không phải hai đòn. Không có Ướt thì muối vỡ nhưng không nhả hạt.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_111` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Rễ cây kết tinh ngay trong nước đọng. Những hạt muối trắng mở ra, bên trong có gai tím đang mọc ngược.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 630 · impact 1110 · settle 1310 · end 2050 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
