# U3c — kiểm (Chỉ đạo ghi, 05:07)
Lượt 1: 17/2738 đỏ, test 963 s. Lượt 2: 16 đỏ, test 954 s (thường ~150 s); chạy riêng 10 file đỏ còn 9 file / 14 test, đều quá giờ hoặc ngưỡng thời gian mô phỏng. Đo 05:06: Processor Performance 14%, vòng node 5e8 mất 15 s, cắm điện, pin 100%, plan Balanced. Số FPS và thời gian nạp Electron trong coder_report.md có thể đo lúc máy bị hạ tốc: chưa dùng để kết luận.

## Lượt trên máy bình thường (2026-11-29, sau xả nguồn)
npm run check XANH 217/217 file, 2738/2738 (173 s). Trình duyệt đủ bộ 24/24 PASS (RTX 2060). Electron: open 1/1, save 6/6 (gồm C2–C5, C8, đóng cửa sổ lúc pilot mở), noflag 1/1; nạp tới sảnh khoảng 70–160 s mỗi bước. mtime save thật không đổi. Máy chạy PIN: FPS trình duyệt (pilot 144 / 140) chỉ tham khảo; FPS Electron chưa đo lại.
