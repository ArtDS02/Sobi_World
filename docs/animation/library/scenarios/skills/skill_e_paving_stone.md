# Đá Lót Đường · `skill_e_paving_stone` (V6 card v6_055)

```json scenario
{"id":"skill_e_paving_stone","kind":"skill","name":"Đá Lót Đường","element":"EARTH","tier":2,"durationMs":1920,"status":"draft","refs":[],"bibles":["elements/EARTH","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một phiến đá vỡ ở phía người chơi, mảnh lớn nhất lăn về làm viên gạch đầu tiên của một bức tường.

## 2. Hiện tại
Mẫu dùng chung. Đất. Đánh một địch ×1,10 vật lý. Nếu trúng, tạo khiên bằng 10% máu tối đa của nguồn chiêu cho đồng bọn khác có tỷ lệ máu thấp nhất trong số chưa có khiên.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một rãnh nông vạch từ ô quái tới đích, đầu rãnh có bóng phiến đá.
- Thi triển · 500 ms — Phiến đá trượt sát đất, cát vun ở cạnh trước, mép sau rạn đôi.
- Bùng nổ · 940 ms — Đá dập xuống một lần. Mảnh lớn quay theo rãnh đất trở lại phía quái.
- Giảm dần · 1140 ms — Mảnh đá đứng thành tấm chắn thấp, khép vòm bảo vệ trong 220 ms. Cát lắng ở chân vòm.

## 4. Bóc lớp
Nếu không có đồng bọn phù hợp, đá vỡ vụn tại chỗ. Không chuyển khiên sang chính nguồn chiêu.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_055` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một phiến đá vỡ ở phía người chơi, mảnh lớn nhất lăn về làm viên gạch đầu tiên của một bức tường.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 500 · impact 940 · settle 1140 · end 1920 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
