# STATE — bản cập nhật 1.1

Chủ dự án (2026-12-26) duyệt đề xuất 1.1, thêm 11 góp ý, cho làm hết không hỏi lại, cho nhiều agent chạy song song. Nhánh `update-1-1`.

## Việc (mọi mục phải có trong báo cáo cuối)
Góp ý lần 1: S1 Sảnh phủ kín màn hình · S2 ẩn nút Sảnh khi ở Sảnh · S3 Menu và mọi bảng theo khung đẹp, nhóm viền nét đứt, có hình · S4 thanh âm lượng (Tổng, Nhạc nền, Hiệu ứng, Môi trường) · S5 bỏ bong bóng "Vào…", chỉ giữ hiệu ứng khu · S6 bỏ hình xoáy gió, làm lại hiệu ứng môi trường mọi khu.
Lỗi tự tìm: T1 đêm ở Mây, Thủy Cung là tấm màu phẳng · T2 Vườn không có đêm · T3 mùa chỉ có ở Farm · T4 mưa tuyết thưa, không chạm đất · T5 nước bẩn là tấm màu phẳng · T6 heo dồn đống, tên đè nhau · T7 bảng Chợ là khối chữ, Lịch sử thiếu lý do · T8 "khuông" → "khuôn", chữ Anh lẫn trong bản tiếng Việt.
Góp ý lần 2: A1 phim chiếu liên tục · A2 ô chặn vô hình / đường trống đi không được · A3 đi xuyên quái · A4 trận không có chuyển động (gốc: Windows tắt hiệu ứng động; game nay chỉ theo cài đặt của nó — đã sửa) · A5 màn tím mở trận → sương / phép thuật · A6 icon đè nhau bên trái màn trận · A7 qua map: màn đen trượt như lật giấy, không cổng ở lối đi; cổng dịch chuyển chỉ ở chỗ trùm canh, hạ trùm mới bật, Space mở bản đồ lớn chọn cổng · A8 sương mờ trước khi vào phim · A9 làm lại Trại Adventure · A10 bảng tên khu (Thủy Cung…) dời khỏi giữa màn hình · A11 gom kỹ năng và hiệu ứng từ nhánh `v6-r4`.

## Chia việc
M map (A2 A3) · P cổng và chuyển map (A7) · F phim (A1 A8) · B trận (A5 A6) · V nhánh v6-r4 (A11, worktree riêng) · C trại (A9) · U khung, Menu, bảng, âm lượng (S3 S4 T7 T8) · E ánh sáng thời tiết (S1 S2 S5 S6 T1–T6 A10)

## Luật chung cho agent
- Thư mục chung. Chỉ sửa file của việc mình; file dùng chung (`vi.ts`, `en`, `main.scss`, manifest) chỉ chèn nhỏ, đọc lại ngay trước khi sửa. Không commit, add, stash, checkout, reset. Chỉ đạo commit.
- Trình duyệt ngầm chỉ chạy qua `node <scratchpad>/slot.mjs "<lệnh>"` (tối đa 2 trên máy). Không mở cửa sổ game, không Electron.
- Không đụng save thật (`%APPDATA%\SobiWorld*`), nguồn phim `art_inbox/.codex/`, ảnh gốc `_vat/`.
- Test đỏ ở file người khác: ghi báo cáo, không sửa. Hết việc: ghi `art_inbox/agent-loop/update-1-1/<việc>/report.md`.

## Xong
- A4: game không còn theo `prefers-reduced-motion` của Windows.
- Mọi mục S1–S6, T1–T8, A1–A11 đã làm; ghép `merge-v6-r4`; hai vòng soi lỗi (hunt, hunt2). Còn: đóng bản cài 1.1.0.
