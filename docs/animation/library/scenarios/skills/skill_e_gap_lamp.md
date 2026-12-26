# Đèn Soi Khe Hở · `skill_e_gap_lamp` (V6 card v6_057)

```json scenario
{"id":"skill_e_gap_lamp","kind":"skill","name":"Đèn Soi Khe Hở","element":"LIGHT","tier":2,"durationMs":1890,"status":"draft","refs":[],"bibles":["elements/LIGHT","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Một tia sáng đi qua mục tiêu rồi phản chiếu vào các thấu kính phía quái. Cùng một tia vừa gây sát thương vừa giúp ngắm chuẩn.

## 2. Hiện tại
Mẫu dùng chung. Ánh sáng. Đánh một địch ×0,90 phép. Nếu trúng, tất cả quái còn sống nhận Tăng chính xác 2 lượt.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một điểm vàng mở thành lăng kính mỏng trước ô nguồn.
- Thi triển · 480 ms — Tia sáng lõi trắng xuyên lăng kính, hội tụ vào một đốm nhỏ ngay trên đích.
- Bùng nổ · 880 ms — Một tiếng chuông ở điểm chạm. Tia phản chiếu tỏa ngược về từng ô quái.
- Giảm dần · 1080 ms — Mỗi ô nhận một vòng ngắm sáng có bốn vạch, sau đó thu thành dấu chính xác.

## 4. Bóc lớp
Chỉ tia đi gây sát thương. Nếu trượt, không có tia phản chiếu và các vòng ngắm.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_057` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Một tia sáng đi qua mục tiêu rồi phản chiếu vào các thấu kính phía quái. Cùng một tia vừa gây sát thương vừa giúp ngắm chuẩn.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 480 · impact 880 · settle 1080 · end 1890 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
