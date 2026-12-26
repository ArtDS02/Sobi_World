# Địa Tầng Mỏng · `skill_e_thin_strata` (V6 card v6_064)

```json scenario
{"id":"skill_e_thin_strata","kind":"skill","name":"Địa Tầng Mỏng","element":"EARTH","tier":2,"durationMs":1840,"status":"draft","refs":[],"bibles":["elements/EARTH","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Ba phiến nền lỏng lẻo xô lệch mỗi khi chủ ô ra đòn. Càng nhiều lần đánh trong một lượt, mặt đất càng dễ sụp.

## 2. Hiện tại
Mẫu dùng chung. Đất. Đánh dấu một địch trong lượt hành động kế. Nếu họ gây từ 2 nhịp sát thương trực tiếp trở lên lên cùng một quái trong lượt đó, đất sụp sau hành động, gây ×1,40 vật lý một lần.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Đường nứt hình chữ Y xuất hiện trong ô đích.
- Thi triển · 580 ms — Cát rút vào các khe, để ba mép đá cao thấp khác nhau.
- Bùng nổ · 990 ms — Hai hòn sỏi lăn qua vết nứt, mỗi hòn phát một tiếng cộc, báo ngưỡng hai nhịp.
- Giảm dần · 1190 ms — Nền dừng ở trạng thái rạn, không gây sát thương lúc đặt.

## 4. Bóc lớp
Nhịp trúng thứ nhất làm một mép đá lún xuống. Đạt ngưỡng thì cả nền sụp sau hành động trong 320 ms. Thiếu nhịp thì khe tự lấp.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_064` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Ba phiến nền lỏng lẻo xô lệch mỗi khi chủ ô ra đòn. Càng nhiều lần đánh trong một lượt, mặt đất càng dễ sụp.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 580 · impact 990 · settle 1190 · end 1840 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
