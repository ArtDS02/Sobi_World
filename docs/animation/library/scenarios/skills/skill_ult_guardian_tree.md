# Đại Thụ Hộ Mệnh · `skill_ult_guardian_tree` (V6 card v6_049)

```json scenario
{"id":"skill_ult_guardian_tree","kind":"skill","name":"Đại Thụ Hộ Mệnh","element":"EARTH","tier":4,"durationMs":3260,"status":"draft","refs":[],"bibles":["elements/EARTH","elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Ba chiếc rễ giữ chung một vòng bảo vệ. Mỗi lần đỡ đòn mất đúng một rễ. Khi cây biến mất, lá rơi thành một trận mưa hồi máu.

## 2. Hiện tại
Mẫu dùng chung. Đất + Thiên nhiên · Hỗ trợ. Triệu hồi cây đến hết vòng kế tiếp. Cây giảm 40% sát thương trực tiếp của 3 lần trúng đầu tiên lên bất kỳ người nào trong đội. Khi rễ cuối gãy hoặc hết hạn, hồi 10% máu cả đội một lần. Tính trước khiên, theo thứ tự ô đội nếu nhiều người cùng trúng. Cây không chiếm ô.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Từ ô thứ nhất, một mô đất nổi lên sau đội. Hạt mầm từ ô thứ hai rơi đúng vào khe trên mô.
- Thi triển · 830 ms — Mô tách đôi, thân cây vươn cong theo đà, ba rễ lớn trượt vào cùng một vòng bảo vệ dưới đội.
- Bùng nổ · 1640 ms — Tán mở ở hậu cảnh, từng rễ bám vào vòng theo ba tiếng gỗ gõ. Không có số hồi lúc cây xuất hiện.
- Giảm dần · 2150 ms — Tán thu gọn về rìa sân. Ba đầu rễ nổi thành ba cung tách biệt trên vòng chung, còn bao nhiêu lần đỡ thấy bấy nhiêu cung.

## 4. Bóc lớp
Mỗi lần trúng, một cung chắn đúng ô rồi gãy trước khi tính khiên. Hết rễ hoặc hết hạn, lá bay đến từng bạn trong 500 ms và hồi đúng một lần.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_049` trong Xưởng animation trận. Chọn `v6_049_proc` để xem một rễ đỡ rồi gãy. Chọn `v6_049_plus` để xem cây hết hạn, lá rơi về từng ô và dấu cộng hiện một lần. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Ba chiếc rễ giữ chung một vòng bảo vệ. Mỗi lần đỡ đòn mất đúng một rễ. Khi cây biến mất, lá rơi thành một trận mưa hồi máu.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 830 · impact 1640 · settle 2150 · end 3260 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
