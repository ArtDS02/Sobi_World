# Điểm Hẹn · `skill_cl_rendezvous` (V6 card v6_028)

```json scenario
{"id":"skill_cl_rendezvous","kind":"skill","name":"Điểm Hẹn","element":"SUPPORT","tier":0,"durationMs":1720,"status":"draft","refs":[],"bibles":["actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Nửa nút dây nằm trên địch chờ một đồng đội thắt nửa còn lại. Mối nối hoàn tất đúng lúc đòn được tăng sức mạnh.

## 2. Hiện tại
Mẫu dùng chung. Hệ người dùng. Đánh một địch ×1,00 vật lý và đánh dấu mục tiêu trong 2 lượt của địch. Nhịp sát thương trực tiếp đầu tiên từ đồng đội khác lên địch này mạnh thêm 35%, sau đó xóa dấu.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một đường chỉ màu hệ uốn thành vòng hở bên ô nguồn.
- Thi triển · 470 ms — Đầu chỉ vút theo đường cong thấp tới mục tiêu, đầu còn lại chẻ hướng về đồng đội.
- Bùng nổ · 870 ms — Một tiếng siết gọn khi chạm. Nếu trúng, chỉ tạo thành nửa nút thắt sát mép ô địch.
- Giảm dần · 1070 ms — Đường dẫn dài thu đi, để lại nút hở với khoảng trống dễ nhìn ở giữa.

## 4. Bóc lớp
Đòn hợp lệ của bạn kéo nửa dây thứ hai vào chỗ trống. Nút khép rồi bung ngay nhịp được tăng lực. Đòn của người đặt, độc, phản kích và chiêu đôi không tiêu dấu.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_028` trong Xưởng animation trận. Duyệt riêng lần phát tác sau khi có kết quả. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Nửa nút dây nằm trên địch chờ một đồng đội thắt nửa còn lại. Mối nối hoàn tất đúng lúc đòn được tăng sức mạnh.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 470 · impact 870 · settle 1070 · end 1720 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
