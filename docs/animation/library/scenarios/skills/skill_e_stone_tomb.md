# Nấm Mồ Của Đá · `skill_e_stone_tomb` (V6 card v6_093)

```json scenario
{"id":"skill_e_stone_tomb","kind":"skill","name":"Nấm Mồ Của Đá","element":"EARTH","tier":2,"durationMs":1910,"status":"draft","refs":[],"bibles":["elements/EARTH","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Ba bia đá trơn không chữ nhận hộ một phần lực đánh. Phần lực ấy được chôn xuống, chờ bia cuối vỡ mới thoát.

## 2. Hiện tại
Mẫu dùng chung. Đất. Trong 2 lượt, giảm 25% sát thương trực tiếp lên nguồn ở 3 nhịp trúng đầu tiên. Nếu đủ 3 nhịp, quái chịu lại một nửa tổng lượng đã giảm khi nhịp ba kết thúc. Hết hạn sớm thì phần đã giảm mất đi.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Ba phiến đá câm trồi lệch nhau quanh ô nguồn.
- Thi triển · 600 ms — Mỗi bia có một hốc vuông quay về tâm. Bụi dần lấp đầy các rãnh nứt.
- Bùng nổ · 1060 ms — Đá đóng xuống theo ba âm nặng. Mỗi hốc mở một lần, chưa gây sát thương.
- Giảm dần · 1260 ms — Còn ba vạch đá thấp, mỗi lần đỡ mất một vạch.

## 4. Bóc lớp
Sau nhịp ba, phần lực chôn dưới đất bật lên ở chính nguồn trong 350 ms. Không kích phản đòn. Quái gục thì bỏ nhịp trả.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_093` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Ba bia đá trơn không chữ nhận hộ một phần lực đánh. Phần lực ấy được chôn xuống, chờ bia cuối vỡ mới thoát.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 600 · impact 1060 · settle 1260 · end 1910 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
