# Kế hoạch đưa 50 cutscene vào game · 25/12/2026

**Trạng thái:** đã duyệt cả 5 đề xuất ở mục 2 (25/12/2026). Đợt 1 xong: A01, B01, C01 ([decision 108](decisions/108-phim-ke-chuyen-trong-game.md)).

Nền tảng: [decision 100](decisions/100-cutscene-tranh-chuyen-dong.md). Nguồn dựng: `art_inbox/.codex/cutscene/_xuong/sua2/` (v2).
Kịch bản và lịch chiếu: `art_inbox/.codex/story/kich-ban/so-tay-v1/`.

## 1. Hướng làm

Không đưa video vào game. Chuyển phần **code dựng cảnh** của v2 sang TypeScript và chạy trực tiếp trong game, dùng lại tranh có sẵn.

| | Số đo |
|---|---|
| Nội dung | 50 cảnh, 154 tranh, 978 giây |
| Code dựng v2 | 3 file, khoảng 41 KB, dùng chung cho 48 cảnh. A01 và C01 có code riêng (khoảng 19 KB) |
| Ảnh của 48 cảnh | 149 ảnh: 105 ảnh đã có trong game, 44 ảnh mới |
| Ảnh nguồn riêng của cutscene | 57 PNG (gồm bản thử không dùng). Đổi thử WebP 90: 19,9 MB |
| Nhạc | 50 file, hiện khoảng 27 MB. Nén 128 kbps ước còn 16 MB |
| **Bản cài tăng thêm** | **ước khoảng 36 MB**, trần đã đề xuất là 120 MB. Bộ MP4 v2 nặng 2,9 GB |

Ba chỗ v2 khác decision 100, cần ghi decision bổ sung khi bắt đầu code:
- Chuyển động viết bằng code riêng từng tranh trên một bộ hàm chung, không phải preset khai báo trong content. Đề xuất giữ code: viết lại thành preset là dựng lại 154 tranh.
- Tranh tạo bằng imagegen, không phải Gemini. Phải rà IP trước khi ship.
- Tranh gốc 1672×941, không phải 1920×1080. Cảnh phóng gần có thể mềm nét trên màn hình lớn.

## 2. Cần chủ dự án chốt

| # | Câu hỏi | Đề xuất |
|---|---|---|
| 1 | Game chưa có mảnh nguyên tố, nhưng cảnh E và G nói về mảnh | Mảnh chỉ để kể chuyện: hạ trùm khu lần đầu thì có mảnh khu đó. Chưa cộng sức mạnh hay mở skill |
| 2 | Cảnh Farm, Garden, Aquarium, Cloud chiếu lúc nào | Sau lần chăm sóc đầu tiên (theo lịch chiếu), không phải lúc bước vào khu |
| 3 | Người chơi có save cũ | Không chiếu dồn. Cảnh đã qua nằm sẵn trong sổ để xem lại |
| 4 | Chỗ xem lại | "Phim kể chuyện" ở Sảnh, vì truyện gồm cả Farm chứ không riêng Adventure |
| 5 | 11 cảnh cuối chưa có gameplay đi kèm | Để ngoài đợt này, không cho xem trước vì lộ kết |

## 3. Cảnh nào nối được

| Nhóm | Số cảnh | Mốc trong game | Tình trạng |
|---|---:|---|---|
| A01 mở đầu | 1 | tạo hồ sơ mới | nối được |
| B01–B04 đời sống | 4 | `PIG_FED` hoặc `TROUGH_FILLED` · `GARDEN_WATERED` · `AQUARIUM_RELEASED` hoặc `AQUARIUM_FISH_FED` · `CLOUD_WATER_COLLECTED` hoặc `CLOUD_WATERED` | nối được |
| C01 biến cố | 1 | vào Trại Adventure lần đầu | nối được |
| D01–D08 vào vùng | 8 | `ADVENTURE_RUN_STARTED`, `ADVENTURE_AREA_ENTERED` | nối được. D01 chờ qua cầu Rừng Sâu |
| E01–E08 giải thoát | 8 | `ADVENTURE_ZONE_CLEARED` với `first` | nối được, cần chốt câu 1 |
| G01–G08 lịch sử | 8 | về Trại, theo số khu đã giải thoát | nối được, cần chốt câu 1 |
| F01–F08 ký ức | 8 | soi vật ở map nhánh | cần thêm 8 điểm soi vào content |
| H01 bí mật | 1 | ghép đầu dây ở Trại | cần thêm một tương tác nhỏ |
| H02, H03, D09, I01–I08 | 11 | cổng cuối, Khoảng Lặng, The Hollow, ba cận vệ, trận cuối | **bị chặn**: content chưa có các map và trận này |

Tổng nối được đợt này: **39 cảnh**. Nhóm 5–8 của D, E, F và cảnh G05–G08 cần 4 khu mới được mở. Bản đã commit mới phát hành 18 map. Thư mục làm việc đang có thay đổi chưa commit để mở đủ 41 map, nên phải chờ việc đó xong.

## 4. Thiết kế

| Phần | Chỗ đặt | Việc |
|---|---|---|
| Luật chiếu | `src/core/story/` | Hàm thuần: nhận event và trạng thái, trả về cảnh đủ điều kiện. Có test |
| Dữ liệu cảnh | `content/story/cutscenes.json` + schema | id, mốc, thời lượng từng tranh, khóa phụ đề, nhạc, tóm tắt, câu thay thế khi chơi lệch thứ tự |
| Trình phát và cảnh | `src/ui/story/` | Canvas phủ toàn màn hình. Code tranh chia theo nhóm A–I để không quá 300 dòng mỗi file |
| Nối game | `src/app/storyFlow.ts` | Nghe event, xếp hàng, chờ lúc an toàn, gọi trình phát qua FeedbackDirector |
| Ảnh, nhạc | manifest, mục `story` mới | Chỉ nạp ảnh của cảnh sắp chiếu, chiếu xong thì giải phóng |
| Lời | `src/i18n/` tiếng Việt và tiếng Anh | Phụ đề là chữ DOM. Bản tiếng Anh phải dịch mới |

Decision 100 đề xuất scene Phaser. Kế hoạch chọn canvas phủ riêng vì code v2 vẽ bằng Canvas 2D sẵn, và phim chiếu được trên mọi khu mà không đụng scene đang chạy.

**Save.** Thêm trường `story`: cảnh đã mở, đã xem, đã bỏ qua, đang chờ. Tăng phiên bản save (hiện v13, lấy số kế tiếp lúc làm), có migration và test với save thật. Save cũ suy ra cảnh đã qua từ khu đã mở và trùm đã hạ.

**Luật chiếu.**
- Không chiếu giữa trận, khi đang mở bảng, đang chuyển khu, hoặc từ tiến trình offline. Mỗi lần trả quyền điều khiển chiếu nhiều nhất một phim.
- Luôn bỏ qua được. Bỏ qua thì hiện tóm tắt một hai câu. Phần thưởng và tiến độ không phụ thuộc việc xem.
- Mất tiêu điểm cửa sổ thì tạm dừng cả hình và nhạc. Nhạc nền game im trong lúc chiếu.
- Tắt nhạc hoặc hiệu ứng trong Cài đặt thì phim cũng im. Bật giảm chuyển động thì dùng chế độ tĩnh có sẵn của v2.
- Thiếu ảnh hoặc lỗi vẽ thì ghi log, hiện tóm tắt và trả điều khiển, không treo game.

## 5. Các đợt làm

| Đợt | Việc | Xong khi |
|---|---|---|
| 0. Giữ nguồn | Sao lưu nguồn dựng và kịch bản (khoảng 720 MB, hiện nằm ngoài git). Ghi decision bổ sung | Có bản thứ hai ngoài ổ này |
| 1. Khung và ba cảnh | Trình phát, luật chiếu, save, manifest, phụ đề. Nối A01, C01 và B01 | Ba cảnh chạy đúng mốc. B01 chứng minh bộ code chung của 48 cảnh chạy được |
| 2. Mạch chính | B02–B04, D01–D08, E01–E08 | 19 cảnh chiếu đúng mốc, đúng một lần |
| 3. Lịch sử và ký ức | G01–G08, F01–F08, H01, sổ "Phim kể chuyện" | Đủ 39 cảnh, xem lại được, chơi lệch thứ tự không lộ truyện |
| 4. Hoàn thiện | Màn Admin phát thử cảnh, bản tiếng Anh, rà IP, đo dung lượng | `npm run check` xanh, dựng được bản cài |
| Để sau | 11 cảnh cuối | Khi có gameplay hồi cuối |

Chủ dự án duyệt một lần sau đợt 4, giữa chừng không cần dừng chờ.

## 6. Kiểm tra

- Test luật chiếu: đúng mốc, không lặp, chơi lệch thứ tự, bỏ qua, tải lại giữa phim, save cũ.
- So khung hình trong game với MP4 v2 ở cùng giây bằng Chrome ngầm, mỗi tranh ít nhất một khung.
- Đo khung hình mỗi giây và bộ nhớ ở I07 bằng trang thử (31 ảnh, nặng nhất), dù cảnh này chưa nối.
- Không mở cửa sổ game (AGENT_RULES §11). Hiệu năng trong Electron và trên máy yếu sẽ ghi là chưa kiểm.

## 7. Rủi ro

- **Chất lượng tranh chưa duyệt.** Xem lướt bảng ảnh nhỏ 72 trong 154 tranh, vài tranh trông như nhân vật dán lên nền hoặc bị mờ chồng: D07-1, G08-2, I05-3, I07-6. Cần xem phim thật để kết luận. Sửa tranh sau không phải đổi khung code.
- **Đụng việc đang làm.** Content và logic map Adventure đang có thay đổi chưa commit. Đợt 1 ít đụng, đợt 2 và 3 phải chờ commit đó.
- **Hiệu năng.** v2 mới kiểm bằng trình duyệt và xuất video, chưa chạy chồng lên game.
- **Truyện còn đổi.** Mảnh nguyên tố sau này có thêm sức mạnh thì phải giữ tương thích với mảnh kể chuyện đã lưu.
