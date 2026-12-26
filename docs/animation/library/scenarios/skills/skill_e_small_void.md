# Khoảng Trống Nhỏ · `skill_e_small_void` (V6 card v6_059)

```json scenario
{"id":"skill_e_small_void","kind":"skill","name":"Khoảng Trống Nhỏ","element":"VOID","tier":2,"durationMs":1780,"status":"draft","refs":[],"bibles":["elements/VOID","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một khe rỗng ăn mất phần nhỏ của giọt MP rồi khép lại. Tài nguyên bị mất không chạy về phía quái.

## 2. Hiện tại
Mẫu dùng chung. Hư Không. Đánh một địch ×0,95 phép Hư Không. Nếu trúng, đích mất tối đa 6 MP, không làm MP xuống dưới 0.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một khe tím lam hình thoi mở ở cạnh ô mục tiêu, tách khỏi khu vực hiển thị số máu.
- Thi triển · 530 ms — Hai mép khe kéo giãn hình phản chiếu của một giọt MP.
- Bùng nổ · 930 ms — Khe khép một nhịp sát thương. Một lát của giọt lam bị hút vào tâm tối, kèm tiếng hụt hơi ngắn.
- Giảm dần · 1130 ms — Giọt còn lại nhập về thanh MP. Lượng MP thực mất hiện tách khỏi số sát thương.

## 4. Bóc lớp
Nếu đích hết MP, chỉ còn điểm trúng. Không vẽ giọt bay sang quái hoặc dấu hồi.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_059` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một khe rỗng ăn mất phần nhỏ của giọt MP rồi khép lại. Tài nguyên bị mất không chạy về phía quái.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 530 · impact 930 · settle 1130 · end 1780 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
