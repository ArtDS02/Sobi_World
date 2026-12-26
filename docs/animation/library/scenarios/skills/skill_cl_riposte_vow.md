# Thế Thủ Phản Công · `skill_cl_riposte_vow` (V6 card v6_026)

```json scenario
{"id":"skill_cl_riposte_vow","kind":"skill","name":"Thế Thủ Phản Công","element":"SUPPORT","tier":0,"durationMs":1720,"status":"draft","refs":[],"bibles":["actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một dấu phẩy cong giữ sẵn lực trả đòn. Người chơi nhìn độ sáng của dấu để biết còn phản kích được trong vòng này hay không.

## 2. Hiện tại
Mẫu dùng chung. Hệ người dùng. Trong 2 lượt, phản kích ×1,00 vật lý sau hành động gây sát thương trực tiếp đầu tiên đánh trúng mình mỗi vòng, tối đa 2 lần.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một sợi sáng theo màu hệ vạch cung trước ô người dùng.
- Thi triển · 470 ms — Cung bị kéo ngược, rìa cong dày lên, đầu nhỏ rung nhẹ như dây đàn.
- Bùng nổ · 870 ms — Một tiếng bật ngắn khóa cung thành dấu phẩy có hai khấc.
- Giảm dần · 1070 ms — Dấu phẩy thu nhỏ. Hai khấc sáng cho biết còn tối đa hai lần trả đòn.

## 4. Bóc lớp
Khi đủ điều kiện, dấu bung thành cung quét ngược tới ô kẻ đánh sau 180 ms rồi thu trong 300 ms. Mất một khấc và mờ đến vòng sau. Bị Choáng hoặc gục thì không bung.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_026` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một dấu phẩy cong giữ sẵn lực trả đòn. Người chơi nhìn độ sáng của dấu để biết còn phản kích được trong vòng này hay không.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
