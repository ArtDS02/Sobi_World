# STATE — phát hành 1.0

Chủ dự án duyệt kế hoạch 5 chặng ngày 2026-12-25 và cho chạy nhiều agent song song. Nhánh `ui-popup-standard`.

## Kế hoạch
1. Dọn và làm nhẹ: hai bước kiểm phát hành xanh, ảnh PNG → WebP (giữ gốc), giảm RAM khi vào map và trận.
2. Nội dung: 36 phim còn lại (39 trừ A01, B01, C01) và chỗ xem lại; vệt tím tan khi quái gục; khu sáng màu lại sau khi hạ trùm; nhạc riêng từng khu và trận, tiếng gieo hạt, câu cá, mưa gió.
3. Bot chơi từ save mới tới hết 8 khu; chỉnh cân bằng.
4. Rà bản quyền, chữ Việt và Anh, giấy phép, save đời cũ.
5. Đóng 1.0.0: chỉ ở chặng này được mở cửa sổ game, và phải báo chủ dự án trước. Đẩy và gộp main khi xong. Không tự đăng bán.

## Đã quyết
- Sau trùm khu chiếu phim E01–E08, bỏ cảnh ngắn của decision 104. 11 phim hồi cuối để sau 1.0.
- Lỗi sập không chặn phát hành nữa (chủ dự án, 2026-12-25): nghi thiếu RAM. Đo RAM và chạy lâu trên bản cài ở chặng 5.
- Nhạc mới tổng hợp bằng code. Nhạc Mureka chưa rõ quyền thì thay.

## Luật chung cho agent (một thư mục chung)
- Chỉ sửa file trong brief. Không commit, không git add, không stash, không checkout. Chỉ đạo commit.
- Manifest: chỉ sửa bằng script đọc–sửa–ghi ngay một lần, đúng mục của mình.
- Nhiều nhất hai trình duyệt ngầm cùng lúc trên máy; mỗi agent một. Không mở cửa sổ game.
- Test đỏ ở file của người khác: ghi vào báo cáo, không sửa.

## Đang làm (00:01)
| Việc | Ai | Báo cáo ở `art_inbox/agent-loop/release-1-0/` |
|---|---|---|
| V1 vệt tím tan, khu sáng lại | coder | purify/report.md |
| F3 phim G01–G08, F01–F08, H01 | coder | film3/report.md |
| P1 bảng "Phim kể chuyện" ở Sảnh | coder | replay/report.md |

Kế tiếp: đọc lại chữ Việt, Anh của phim và bảng mới; rồi chặng 5 (báo chủ dự án trước khi mở cửa sổ game).

## Xong
- Chặng 1: ảnh nén lúc đóng gói 976 → 497 MB, nạp ảnh khi cần, hai bước kiểm phát hành xanh (decision 109).
- F1: B02–B04, D01–D04 (`art_inbox/agent-loop/release-1-0/film1/report.md`). Cần sửa: D04 tranh 2.
- N1: 10 bài nhạc, 9 tiếng (`…/music/report.md`). Chưa ai nghe.

- Chặng 3: bot qua 8 khu 18/18 lượt, mở khu sớm hơn (decision 110). Giấy phép thư viện, nhạc nông trại tự soạn.
- Save đời cũ: test nạp file save thật v1, v7–v10, v12 đều xanh.

- F2 phim D05–D08, E01–E08; nhạc và tiếng bật sẵn ở thế giới mới (chủ dự án chốt); bản đóng gói bỏ 12 bộ quái chưa ra mắt, còn 463 MB.
- Rà bản quyền phần mới: đã sửa mô tả cá, đuôi Rồng Dung Nham, tên trong phim E01 (decision 109).

## Chờ chủ dự án
- Thế giới mới bật sẵn âm thanh hay không (đang tắt sẵn, test `worldSave` giữ điều đó).

## Ghi chú
Không commit: `-1.json`, `scripts/maps/_tmp*.ts`.
