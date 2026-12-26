# Khe Nứt Ghép Đôi · `skill_e_paired_rift` (V6 card v6_074)

```json scenario
{"id":"skill_e_paired_rift","kind":"skill","name":"Khe Nứt Ghép Đôi","element":"VOID","tier":3,"durationMs":2780,"status":"draft","refs":[],"bibles":["elements/VOID","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Hai nửa khe trời nối hai ô. Một người tấn công, một người phòng thủ sẽ ghép được chúng thành vòng kín an toàn.

## 2. Hiện tại
Mẫu dùng chung. Hư Không. Đánh dấu hai đối thủ còn sống có tỷ lệ máu cao nhất. Nếu một người dùng Phòng thủ và người kia đánh trúng quái bằng đòn trực tiếp trong thời gian chờ, hủy chiêu. Nếu không, mỗi đích đã đánh dấu còn sống nhận ×1,50 phép Hư Không một lần.

## 3. Kịch bản theo nhịp
- Báo · 0 ms — Hai vòng khuyết tím lam mở ở mép hai ô được chọn. Một sợi sáng mảnh nối hai khoảng hở.
- Báo · 970 ms — Biểu tượng khiên và tia đánh hiện cạnh mỗi vòng. Hành động hợp lệ tô đặc nửa tương ứng, nửa còn thiếu ở ô kia nổi rõ.
- Xả · 1180 ms — Nếu chưa khép được, sợi nối đứt từ giữa, mỗi đầu cuộn về đúng ô của mình và nổ trầm một lần.
- Xả · 1380 ms — Các mảnh tím rơi chậm vào khe nhỏ rồi biến mất. Không chuyển phần sát thương của ô đã gục sang người còn lại.

## 4. Bóc lớp
Khi giải được, hai nửa ráp thành vòng tròn tại giữa sân trong 360 ms, phát hợp âm đi lên rồi tắt. Hai hành động phải tới từ hai ô khác nhau.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_074` trong Xưởng animation trận. Tách lượt báo và lượt xả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Hai nửa khe trời nối hai ô. Một người tấn công, một người phòng thủ sẽ ghép được chúng thành vòng kín an toàn.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP báo 970 (hết 1700) · xả release 470 · impact 1180 · settle 1380 · end 2780 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
