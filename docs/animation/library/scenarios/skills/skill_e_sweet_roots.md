# Rễ Chia Ngọt · `skill_e_sweet_roots` (V6 card v6_062)

```json scenario
{"id":"skill_e_sweet_roots","kind":"skill","name":"Rễ Chia Ngọt","element":"NATURE","tier":2,"durationMs":1910,"status":"draft","refs":[],"bibles":["elements/NATURE","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một rễ non nối hai ô quái. Chỉ lượng hồi đi qua rễ mới nuôi ô yếu hơn, giúp người chơi thấy đường tiếp tế cần cắt.

## 2. Hiện tại
Mẫu dùng chung. Thiên nhiên. Nối hai quái khác nhau trong 2 lượt của nguồn chiêu. Khi một đầu thực sự hồi máu, đầu kia hồi thêm 40% số máu vừa hồi, tối đa 10% máu tối đa của đầu nhận mỗi lần. Không truyền ngược lần hồi thêm.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Hai hạt xanh đáp xuống hai ô quái được chọn.
- Thi triển · 600 ms — Rễ từ hai đầu bò về giữa và quấn thành một nút lá.
- Bùng nổ · 1060 ms — Nút mở thành hai lá đối xứng, phát âm gỗ rỗng. Cả hai đầu chưa nhận máu.
- Giảm dần · 1260 ms — Phần rễ dài chìm xuống đất, giữ hai dấu lá giống nhau ở hai ô.

## 4. Bóc lớp
Khi phát sinh hồi, một giọt xanh chạy từ đầu được hồi sang đầu còn lại trong 350 ms. Gỡ liên kết ở một đầu hoặc hạ một quái làm cả rễ khô.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_062` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một rễ non nối hai ô quái. Chỉ lượng hồi đi qua rễ mới nuôi ô yếu hơn, giúp người chơi thấy đường tiếp tế cần cắt.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 600 · impact 1060 · settle 1260 · end 1910 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
