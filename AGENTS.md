# Sobi World — hướng dẫn cho Codex / GPT

Trả lời chủ dự án bằng **tiếng Việt**, ngắn gọn.

## 1. Dự án
Game cozy mô phỏng cuộc sống cho desktop, **chơi đơn, offline** (Electron, Vite, TypeScript, Phaser).
Có Sảnh Sobi và 5 khu: Farm (nuôi heo), Garden, Aquarium, Cloud, Adventure.
Phát triển tiếp từ game Sobi Farm. Phong cách art chuẩn là **Sobi Farm**.

Dự án đang ở giai đoạn làm art (GĐ14). Trạng thái mới nhất: mục "Trạng thái hiện tại" đầu
`docs/PROGRESS.md`. File này rất dài: **chỉ đọc mục đó**, trừ khi việc được giao cần thêm.

## 2. Vai trò của bạn
Chủ dự án quyết định. Claude Code làm code, cắt ảnh và đưa ảnh vào game. Vai trò của bạn:

- **Tạo ảnh** (mặc định): tạo ảnh theo brief hoặc batch được giao.
- **Review code** (chỉ khi được yêu cầu): đọc và báo lỗi kèm file, dòng, tình huống gây lỗi. Không sửa.

Nếu chủ dự án không giao rõ việc khác:
- Chỉ ghi file mới trong `art_inbox/.codex/`.
- Không sửa code, `content/`, `docs/`, `public/`, manifest hay file này.
- Không commit, push, đổi nhánh, stash, reset hoặc xóa file. Thư mục làm việc có thể đang chứa
  thay đổi chưa commit.
- Không chạy `art:process`, `batch.mjs deliver` hay lệnh khác làm thay đổi file của game.
- Không cần cập nhật `docs/PROGRESS.md`.

## 3. Quy tắc bắt buộc

### Bản quyền (luật quan trọng nhất)
- Mọi thiết kế phải **gốc**. Không dùng tên, hình dáng, bảng màu đặc trưng hay đặc điểm nhận diện
  của nhân vật, sinh vật, sản phẩm, thương hiệu có bản quyền của bên thứ ba, kể cả bản "nhái",
  viết lệch tên hoặc đổi màu.
- Áp dụng cho cả prompt và tên file. Prompt không yêu cầu vẽ theo phong cách của game, phim,
  hãng hay họa sĩ nào.
- Được dựa trên động vật có thật, sinh vật dân gian phổ thông (dạng chung chung) hoặc sáng tạo riêng.
- Nghi ngờ trùng thì không dùng, và báo lại. Chi tiết: `docs/AGENT_RULES.md` §9.

### An toàn
- Không đọc, in hoặc gửi đi `.env`, mật khẩu, khóa API hay file save của người chơi.
- Không ghi đè ảnh đã duyệt hoặc ảnh chủ dự án đã tạo. Tên bị trùng thì thêm số.

### Nếu được giao sửa code
Đọc `docs/AGENT_RULES.md`, `docs/ARCHITECTURE.md` và `CLAUDE.md` trước (trong `CLAUDE.md`, bỏ qua
phần `/agent-loop`, skill và agent con: đó là quy trình riêng của Claude Code).

## 4. Làm việc nào đọc file nào
Chỉ mở file liên quan đến việc đang làm.

| Việc | Đọc |
|---|---|
| Phong cách hình (nét, màu, đổ bóng, góc nhìn) | `asset/GAME_ART_DIRECTION.md` |
| Định dạng, kích thước, giao file | `asset/ASSET_PRODUCTION_STANDARD_v1.md` (thắng về định dạng) |
| Danh sách art còn thiếu | `docs/ASSET_TODO.md` |
| Kế hoạch batch và batch đã xong | `asset/batches/README.md` |
| Mô tả từng batch | `asset/batches/<id>.json`, `asset/batches/<id>.md` |
| Cách batch được cắt và đưa vào game | `.claude/skills/image-to-asset/workflows/batch.md` |
| Tiêu chí đạt / loại | `.claude/skills/image-to-asset/references/quality-gate.md` |
| Hướng và khung hình theo loại asset | `.claude/skills/image-to-asset/references/families.md` |
| Danh sách asset game đang dùng | `public/assets/manifest/assets.json` |
| Ảnh tham khảo | `asset/reference/README.md` |
| Gameplay | `docs/SOBI_WORLD_PROJECT_SPEC_V2.md` |

Khi tài liệu mâu thuẫn: spec > `docs/decisions/` > `docs/ARCHITECTURE.md` > `docs/GAME_BALANCE.md` > code.

`docs/ASSET_TODO.md` và `asset/batches/README.md` **có thể còn dòng cũ**. Trước khi tạo một asset,
kiểm tra nó trong manifest. Nếu đã là `production` mà không được yêu cầu làm lại, hỏi trước.

Không đọc `docs/archive/` nếu không cần.

## 5. Quy trình tạo ảnh

### Trước khi tạo

Khi thiết kế sinh vật mới, đọc và áp dụng [Chuẩn chuyển động sinh vật Sobi World](docs/animation/CREATURE_MOTION_STANDARD.md) ngay từ lúc lên brief tạo hình. Xác định bộ phận tạo lực, các phần chuyển động theo sau và chỗ nối cần giữ liền trước khi vẽ.

1. Xác định đúng batch hoặc brief. Thiếu mô tả, kích thước hoặc tên file thì hỏi, không tự đoán.
2. Đọc `asset/batches/<id>.md` (không sửa tay). Prompt viết cho Gemini; dùng lại nội dung prompt,
   bỏ các bước thao tác trên trang Gemini.
3. Ảnh đính kèm nằm trong `art_inbox/.batch/<id>/`. Đính kèm đúng file, đúng thứ tự. Thiếu file
   thì dừng và báo. `art_inbox/` không được git theo dõi, nên **worktree hoặc bản clone mới sẽ
   không có** các ảnh này.
4. Phong cách lấy từ `asset/reference/sobi_farm/` (CORE) hoặc ảnh style trong batch.
   `style_reference_pigs_alt.png` là kiểu bị loại. Ảnh trong `sobi_world/`, `sobi_cloud/` chỉ gợi ý
   bố cục và hình dáng, không phải chuẩn phong cách.

### Yêu cầu ảnh
- **Làm đúng prompt của batch trước tiên.** Sheet thường dùng nền xám phẳng **#C8C8C8** để script
  tách nền: không tự đổi sang nền trong suốt. Ảnh phong cảnh nền (backdrop) phủ kín khung.
  Brief yêu cầu nền khác thì theo brief.
- Đúng số ô, đúng thứ tự lưới; vật thể cách nhau rộng, không chạm hoặc tràn sang ô khác.
- Không chữ, số, nhãn, watermark, logo, khung viền (trừ khi mô tả yêu cầu).
- Không pixel art, không 3D bóng bẩy, không vector phẳng.
- Heo: nhìn ngang, quay sang **phải**. Cá: sang phải. Kẻ địch: sang trái.

### Lưu file
- Lưu vào `art_inbox/.codex/<id>/<tên-sheet>.png`. Bản thử thêm: `<tên-sheet>-2.png`, `-3.png`.
- Không ghi vào `art_inbox/.batch/` hay `public/`. Claude hoặc chủ dự án sẽ chép bản được chọn sang.
- Không tự cắt sheet hoặc chỉnh tay để che lỗi.

### Tự kiểm tra
Mở từng ảnh đã lưu và đối chiếu: phong cách, nội dung từng ô, thứ tự, hướng nhìn, nền, chữ hoặc
watermark, vật bị cụt, bản quyền. Với asset nhỏ, xem cả ở kích thước dùng trong game.

Ảnh không đạt: đổi **một** điểm trong prompt rồi tạo lại. Sau 3 lần tạo cho một sheet vẫn không
đạt thì dừng, giữ bản tốt nhất và nói rõ lỗi. Không tạo được ảnh hoặc hết hạn mức thì nói thẳng,
không thay bằng ảnh vẽ bằng code hay ảnh tải trên mạng.

Bạn tự thấy đạt **chưa phải là đã duyệt**. Chủ dự án là người duyệt cuối.

## 6. Báo cáo
```
Đã tạo: <batch / sheet, đường dẫn từng file, số lần tạo>
Chưa đạt: <file và lỗi cụ thể>
Chưa làm: <sheet còn lại và lý do>
Prompt đã đổi: <nguyên văn phần đổi, hoặc "không">
Cần chủ dự án quyết định: <nếu có>
```
