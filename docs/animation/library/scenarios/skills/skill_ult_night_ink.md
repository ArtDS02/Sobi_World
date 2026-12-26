# Ấn Mực Đêm · `skill_ult_night_ink` (V6 card v6_040)

```json scenario
{"id":"skill_ult_night_ink","kind":"skill","name":"Ấn Mực Đêm","element":"DARK","tier":4,"durationMs":3500,"status":"draft","refs":[],"bibles":["elements/DARK","actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Mực đen xóa sạch dấu vết trên sân rồi bất ngờ để lại một ấn mực hình trăng khuyết. Ba tiếng nhỏ dẫn tới một nhịp cuối nặng.

## 2. Hiện tại
Mẫu dùng chung. Bóng tối. Đánh một địch 4 nhịp vật lý. Ba nhịp đầu ×0,55. Nhịp cuối ×1,10, tăng thành ×1,60 nếu địch đang Giảm chính xác khi bắt đầu chuỗi.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một vệt mực chảy từ ô nguồn qua các khe nền, hút những đốm sáng quanh mục tiêu vào trong.
- Thi triển · 850 ms — Vệt chia thành ba cung ở ba phía. Chính giữa còn một khoảng trống hình trăng khuyết, không che tâm đích.
- Bùng nổ · 1660/1870/2080/2290 ms — Ba cung lần lượt quật vào cùng một điểm. Nhịp bốn hút mực từ cả ba phía, đóng ấn trăng vào khoảng trống với tiếng trầm nhất.
- Giảm dần · 2560 ms — Mực thừa rút theo đường cũ, ấn trăng là thứ cuối cùng tan trên nền sân.

## 4. Bóc lớp
Nếu có Giảm chính xác trước chuỗi, ấn trăng có thêm vòng viền dày ngay cùng nhịp. Khi địch gục sớm, các cung chưa đánh rút thẳng về.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_040` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Mực đen xóa sạch dấu vết trên sân rồi bất ngờ để lại một ấn mực hình trăng khuyết. Ba tiếng nhỏ dẫn tới một nhịp cuối nặng.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 850 · impact 1660/1870/2080/2290 · settle 2560 · end 3500 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
