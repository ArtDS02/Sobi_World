# Khe Trời Nuốt Tên · `skill_e_sky_rift` (V6 card v6_122)

```json scenario
{"id":"skill_e_sky_rift","kind":"skill","name":"Khe Trời Nuốt Tên","element":"VOID","tier":3,"durationMs":3070,"status":"draft","refs":[],"bibles":["elements/VOID","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một trang tối không có chữ lật qua các ô kỹ năng. Một biểu tượng bị tách khỏi bản gốc và treo lơ lửng trong khe trời.

## 2. Hiện tại
Mẫu dùng chung. Hư Không. Khi báo, sao hình kỹ năng thường dùng gần nhất của một địch. Nếu người đó dùng một hành động khác trong lúc chờ, bản sao vỡ. Khi xả, đánh đích ×1,10 phép nếu đã vỡ. Nếu còn bản sao, đánh ×1,80 và khóa đúng kỹ năng đó trong 2 lượt khi trúng.

## 3. Kịch bản theo nhịp
- Báo · 0 ms — Khe tím lam mở sau dãy kỹ năng, đường viền một biểu tượng hợp lệ sáng lên. Ô thật vẫn bấm được.
- Báo · 1080 ms — Bản sao nổi vào khe tối, bị khoét mất phần tâm. Chọn hành động khác sẽ làm bản sao nứt thành hai nửa trong 260 ms.
- Xả · 1310 ms — Khe trời gập lại tại ô đã chọn. Bản còn nguyên tạo một ấn sâu, bản vỡ tạo gợn mỏng. Chỉ một lần sát thương.
- Xả · 1510 ms — Mảnh trang tối tách ra như tro tím. Nếu khóa thành công, một dấu khuyết nhỏ giữ trên đúng ô đó.

## 4. Bóc lớp
Chỉ báo khi đích còn ít nhất một lựa chọn khác và kỹ năng được sao đang sẵn sàng. Không khóa đánh thường, Phòng thủ, vật phẩm, tuyệt kỹ hay phối hợp. Có thể thanh tẩy dấu khóa.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_122` trong Xưởng animation trận. Tách lượt báo và lượt xả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một trang tối không có chữ lật qua các ô kỹ năng. Một biểu tượng bị tách khỏi bản gốc và treo lơ lửng trong khe trời.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP báo 1080 (hết 1810) · xả release 470 · impact 1310 · settle 1510 · end 3070 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
