# Nhật Thực Lệch Pha · `skill_e_skewed_eclipse` (V6 card v6_073)

```json scenario
{"id":"skill_e_skewed_eclipse","kind":"skill","name":"Nhật Thực Lệch Pha","element":"DARK","tier":3,"durationMs":3110,"status":"draft","refs":[],"bibles":["elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một đĩa tối che mặt trời riêng trên từng ô. Tăng ích càng nhiều, càng có nhiều mảnh trăng tối đợi rơi.

## 2. Hiện tại
Mẫu dùng chung. Bóng tối. Đánh mọi đối thủ một nhịp phép Bóng tối ×0,85, cộng ×0,30 cho mỗi tăng ích chỉ số khác loại đang có trên từng đích, tối đa 3 loại. Không đếm khiên, Hồi phục hay Bất khuất. Không gỡ tăng ích.

## 3. Kịch bản theo nhịp
- Báo · 0 ms — Một vành sáng mỏng xuất hiện ở mỗi ô đối phương, tâm vành tối dần.
- Báo · 1020 ms — Từng tăng ích chỉ số thắp một lưỡi liềm tối có viền tím, tối đa ba. Lưỡi liềm cập nhật ngay khi tăng ích đổi.
- Xả · 1440 ms — Ở mỗi ô, các mảnh chụm vào tâm thành một lần nhật thực. Một tiếng trầm vang theo số mảnh, mỗi ô chỉ trúng một nhịp.
- Xả · 1880 ms — Viền sáng ló lại từ một cạnh rồi tắt, để nguyên các huy hiệu tăng ích đã có.

## 4. Bóc lớp
Không có tăng ích vẫn còn đĩa nhỏ ×0,85. Ba mảnh là ×1,75. Mảnh là mức sức mạnh, không phải số đòn hoặc số dấu bị xóa.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_073` trong Xưởng animation trận. Tách lượt báo và lượt xả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một đĩa tối che mặt trời riêng trên từng ô. Tăng ích càng nhiều, càng có nhiều mảnh trăng tối đợi rơi.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP báo 1020 (hết 1980) · xả release 570 · impact 1440 · settle 1880 · end 3110 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
