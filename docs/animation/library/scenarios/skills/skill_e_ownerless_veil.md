# Tấm Màn Không Chủ · `skill_e_ownerless_veil` (V6 card v6_106)

```json scenario
{"id":"skill_e_ownerless_veil","kind":"skill","name":"Tấm Màn Không Chủ","element":"DARK","tier":2,"durationMs":1810,"status":"draft","refs":[],"bibles":["elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một tấm màn tối in sai bóng. Vết cắt hướng vào giữa nhưng lại hiện ở mép tấm màn phía sau.

## 2. Hiện tại
Mẫu dùng chung. Bóng tối. Chọn một đồng bọn còn sống khác. Trong 1 lượt của nguồn, chuyển toàn bộ đòn đơn đầu tiên nhắm nguồn sang đồng bọn đã chọn, gồm các nhịp và hiệu ứng đi kèm. Không chuyển tiếp lần hai.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một vệt mực trải ngang giữa hai ô quái, hai lỗ nhỏ mở ở hai đầu.
- Thi triển · 520 ms — Vệt dựng thành nếp màn, dấu đích thật lộ ở mép xa.
- Bùng nổ · 960 ms — Nếp gấp đổi chiều, một đường tím chảy từ ô nguồn sang ô nhận thay.
- Giảm dần · 1160 ms — Chỉ giữ hai mép vải đen và mũi chỉ hướng. Xem trước đích thật khi chọn đòn.

## 4. Bóc lớp
Đòn đơn làm màn lật một lần trước khi đánh. Đòn diện rộng không đổi đích. Nếu ô nhận gục trước, màn tan.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_106` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một tấm màn tối in sai bóng. Vết cắt hướng vào giữa nhưng lại hiện ở mép tấm màn phía sau.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 520 · impact 960 · settle 1160 · end 1810 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
