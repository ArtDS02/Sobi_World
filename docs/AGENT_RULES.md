# AGENT RULES — Luật làm việc cho AI agent

Áp dụng cho **mọi giai đoạn**. Đọc file này trước khi làm bất cứ việc gì.

## 1. Tài liệu
- Thứ tự ưu tiên khi mâu thuẫn: `SOBI_WORLD_PROJECT_SPEC_V2.md` > `ARCHITECTURE.md` > `GAME_BALANCE.md` > code hiện có.
- Đầu mỗi phiên: đọc `docs/PROGRESS.md` để biết trạng thái hiện tại.
- Cuối mỗi phiên: cập nhật `docs/PROGRESS.md` (đã làm gì, đang dở gì, quyết định đã đưa ra, vấn đề còn mở).
- Quyết định kỹ thuật quan trọng: ghi một file ngắn trong `docs/decisions/` (bối cảnh, lựa chọn, lý do), đánh số tiếp theo.
- `docs/decisions/` thắng `GAME_BALANCE.md` và tài liệu cũ khi mâu thuẫn về con số đã chốt.
- `docs/archive/plans/` (kế hoạch cũ đã xong) và tài liệu Sobi Farm cũ (tag git `sobi-farm-final`: spec v4, DECISIONS cũ) chỉ để tham khảo lịch sử. Không làm theo nếu mâu thuẫn với tài liệu Sobi World.

## 2. An toàn
- Làm trên nhánh git riêng cho từng giai đoạn: `phase-XX-<ten>`, tách từ `main`; xong giai đoạn thì merge về `main` và gắn tag `phase-XX`.
- Commit nhỏ, message rõ, sau mỗi bước chạy được.
- **Không làm mất save của người chơi.** Mọi thay đổi cấu trúc save phải có migration và test với save thật.
- Không xóa tính năng đang có trừ khi spec yêu cầu.

## 3. Kiến trúc
- Tuân thủ quy tắc phụ thuộc trong `ARCHITECTURE.md`. Area không import Area khác.
- Nội dung và con số đặt trong `content/`, có schema. Không hard-code.
- Mọi logic số liệu theo thời gian đi qua `simulate()`, dùng chung cho online, nền và offline.
- Ngẫu nhiên dùng `core/rng` có seed.
- Chữ hiển thị cho người chơi đặt trong bảng chuỗi (string table), không viết thẳng trong code, để sau này thêm tiếng Anh dễ.
- Không thêm thư viện mới nếu không cần. Nếu thêm, ghi lý do.
- Không thêm server, multiplayer, kết nối mạng.

## 4. Admin
- Nội dung mới của giai đoạn nào thì thêm màn hình Admin để chỉnh nội dung đó trong cùng giai đoạn.
- Admin không bao giờ có mặt trong bản build cho người chơi.

## 5. Chất lượng
- Viết test cho logic mới trong `core`, `systems` và `areas/*/logic`.
- Cổng chất lượng: `npm run check` (typecheck + lint + guard kiến trúc + asset + unit test) phải xanh sau mỗi commit.
- Trước khi báo xong: chạy toàn bộ test, chạy game và thử các luồng chính **bằng trình duyệt ngầm (§11)**, build bản desktop (từ GĐ4 trở đi).
- Cập nhật README của thư mục có thay đổi.

## 6. Khi phải tự quyết
- Spec chưa nói rõ: chọn phương án **hợp lý nhất, rồi hấp dẫn nhất, rồi dễ làm nhất**, giữ tinh thần cozy. Ghi lựa chọn vào `PROGRESS.md`.
- Thay đổi lớn về gameplay hoặc phạm vi: **hỏi chủ dự án trước**.
- Không tự mở rộng sang việc của giai đoạn khác.

## 7. Báo cáo (tiếng Việt, ngắn gọn)
Cuối mỗi bước lớn và cuối giai đoạn, báo theo mẫu:
```
✅ Đã làm:
📁 File thay đổi chính:
🧪 Đã kiểm tra:
⚠️ Vấn đề / quyết định đã tự đưa ra:
👉 Chủ dự án cần kiểm tra:
➡️ Bước tiếp theo:
```

## 8. Gameplay trước, art sau (decision 017)
- Giai đoạn gameplay dùng **placeholder** cho art, animation, VFX, âm thanh; UI chức năng vẫn đủ để chơi và kiểm thử. Placeholder không chặn merge nếu gameplay đạt tiêu chí nghiệm thu.
- Asset luôn đi qua id → manifest, nên thay placeholder bằng art cuối không được đụng logic.
- Nhu cầu art mới ghi vào `docs/ASSET_TODO.md`; **không làm art/animation/VFX/polish UI ngoài GĐ14** và không quay lại phase đã nghiệm thu chỉ vì việc đó.
- Vẫn được sửa phase cũ khi có **lỗi gameplay, lỗi kiến trúc hoặc vấn đề tích hợp thật**: đánh giá ảnh hưởng, sửa phần cần thiết, ghi vào `PROGRESS.md`. Không dùng nguyên tắc này để bỏ qua lỗi.
- Khi gắn tag hoặc merge: kiểm tra tag đã tồn tại chưa, không force-push, không tạo tag trùng.

## 9. Bản quyền / IP (decision 048) — LUẬT QUAN TRỌNG
- **Cấm** tạo, đặt tên, thêm hoặc mô tả bất kỳ asset/nội dung nào có hình ảnh, tên, thiết kế, câu thoại, âm thanh hoặc đặc trưng nhận diện của nhân vật, sinh vật, địa danh, sản phẩm, thương hiệu có bản quyền/nhãn hiệu của bên thứ ba (game, phim, anime, truyện, hãng đồ chơi, thương hiệu thật…). Gồm cả "lấy cảm hứng sát", "phiên bản nhái", viết lệch tên, đổi màu để né.
- Áp dụng cho: id, tên hiển thị, i18n, prompt tạo ảnh (Gemini, `image-to-asset`, `image-to-prompt`), tên file asset, content JSON, comment, ảnh reference mới đưa vào `asset/`.
- Sinh vật/nhân vật/vật phẩm phải là **thiết kế gốc**: dựa trên động vật có thật, thần thoại dân gian phổ thông (rồng, phượng hoàng, kỳ lân… ở dạng chung chung) hoặc sáng tạo riêng. Không copy dáng, bảng màu và đặc điểm nhận diện của một IP cụ thể.
- Nghi ngờ một tên/hình có thể trùng IP → **không dùng**, chọn phương án gốc và ghi vào `PROGRESS.md`; thay đổi lớn thì hỏi chủ dự án.
- Phần mềm, font, âm thanh, thư viện bên thứ ba phải có giấy phép cho phép dùng thương mại; ghi nguồn + license vào `docs/THIRD_PARTY.md`.
- Nội dung vi phạm có từ trước rule đã được xử lý ngày 2026-11-05 (`docs/IP_AUDIT_REPORT.md` mục G): Thor → Heo Sấm, Superman → Heo Anh Hùng, Battlebot → Heo Chiến Giáp, 2 loài cá đổi màu, Loki bỏ khỏi danh mục, Treant / Mimic đổi tên hiển thị. Id cũ được alias trong save (`src/core/save/retiredIds.ts`). Không thêm nội dung mới cùng kiểu.
- Rà soát toàn game theo `docs/IP_AUDIT_PROMPT.md` trước mỗi lần phát hành/tag giai đoạn và khi nghi ngờ.

## 10. Animation skill (decision 059, 060)
- Mọi animation skill mới hoặc sửa lại phải theo `docs/SKILL_ANIMATION_STANDARD.md`: hợp đồng nhìn thấy trước khi code, bộ phần của hệ, quy tắc hình §3, chụp sau lần sửa cuối, tự chấm ≥ 7, ghi `docs/animation/vfx3d/SCORES.md`.
- Mức chủ dự án đã duyệt (2026-11-15, 134 skill) là chuẩn tối thiểu; không nhận skill thấp hơn mức skill cùng hệ, cùng loại đòn.
- Thêm skill là đổi gameplay: cần decision trước khi sửa `content/` (mẫu decision 060) và bot cân bằng trước / sau.

## 11. Test không bật cửa sổ game (chủ dự án yêu cầu 2026-12-25) — LUẬT
Chủ dự án làm việc riêng trên cùng máy; cửa sổ game bật lên tắt xuống làm gián đoạn. Áp dụng cho mọi agent, mọi máy.
- **Cấm** mở cửa sổ game, Electron hay trình duyệt nhìn thấy được để test, đo, chụp. Không hỏi xin mở: tìm cách khác.
- **Đang bật cửa sổ thật, không chạy** cho tới khi có chế độ test ẩn: `npm run test:e2e`, `npm run verify:installer`, `npm run dist:win`
  (bước cuối là `verify:installer`), `scripts/maps/map2dShipWalk.ts`, `scripts/maps/map2dElectron*.ts`, `npm run dev:desktop`,
  `scripts/anim-review/battleUi.ts`, `scripts/capture/{adventureMaps,adventureShots,fxShots,uiShots}.ts`.
- **Dùng thay:** Chrome chạy ngầm (`openBrowser` trong `scripts/anim-review/lib/session.ts`) với máy chủ dev riêng trên thư mục tạm.
- **Dựng bản cài:** `npm run build`, rồi `npx electron-builder --win nsis`, rồi `npm run verify:build`.
- Phần không kiểm ngầm được (N5 đóng cửa sổ, N14 FPS Electron…): báo rõ là **chưa kiểm** để chủ dự án tự thử, không ghi là đạt.
- Xong việc thì tắt mọi tiến trình test do mình mở.
