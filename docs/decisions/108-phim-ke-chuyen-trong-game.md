# 108 — Phim kể chuyện chạy trong game (đợt 1: A01, B01, C01)

Ngày: 2026-12-25. Chủ dự án duyệt `docs/CUTSCENE_PLAN.md` cùng 5 đề xuất ở mục 2. Tiếp nối decision 100.

## Quyết định
1. **Vẽ bằng code, không dùng video.** Code dựng cảnh v2 chuyển sang TypeScript ở `src/ui/story/`, vẽ lên canvas 2D của lớp DOM phủ toàn
   màn hình. Không làm Scene Phaser: code v2 vốn là canvas 2D, và lớp riêng không đụng vòng đời scene của các Area.
2. **Nội dung ở `content/story/cutscenes.json`**: lúc chiếu, nơi chiếu, mốc tranh, mốc phụ đề, id tranh và nhạc. Lời ở `src/i18n/`.
3. **Lúc chiếu**: A01 khi có thế giới mới; B01 sau lần chăm heo đầu tiên (không phải khi vào Farm); C01 khi lần đầu vào Adventure.
   Chỉ hành động của người chơi mới gọi phim; thời gian trôi hay lúc bù offline thì không. Phim đợi tới khi không có bảng, trận đấu hay
   màn chờ. Mỗi lần trả lại quyền điều khiển, chỉ chiếu tiếp khi người chơi đã làm gì đó.
4. **Save v14**: `story.due` (đang chờ) và `story.told` (`seen`, `skipped`, `past`). Phim chỉ rời `due` khi kết thúc, nên thoát giữa chừng
   thì lần sau chiếu lại. Save cũ: A01, B01 ghi `past`; C01 ghi `past` nếu đã có chiến binh. Không chiếu dồn.
5. **Phim không cho thưởng** và không chặn tiến trình. Mảnh nguyên tố chỉ là chi tiết truyện, không cộng sức mạnh.
6. **Luôn bỏ qua được** (nút hoặc Esc), kèm 1–2 câu tóm tắt. Lỗi tranh hay lỗi vẽ cũng đi đường này và ghi log. "Giảm chuyển động" giữ
   tranh đứng yên. Nhạc theo cài đặt nhạc; nút trong phim chỉ đổi cho phim đó. Nhạc nền của game nghỉ khi chiếu.
7. **Tranh và nhạc** ở mục `story` của manifest (manifest v4), `public/assets/story/`, 5 MB, đóng gói bằng
   `scripts/art/cutscene/pack.py`. Chỉ tải khi chiếu. Tranh do công cụ tạo ảnh của Codex vẽ (không phải Gemini), gốc 1672×941; nhạc tổng hợp
   bằng code. Nhân vật đều của game (heo, Đậu, Cô Cừu Mơ).
8. **Trình duyệt chạy tự động** (`navigator.webdriver`) không chiếu phim trừ khi có `?story=1`, để chụp và đo không bị che. Công cụ mở
   Electron dùng `scripts/lib/passFilms.ts`.

## Thêm phim mới
Tranh, nhạc vào `pack.py` → dòng trong `cutscenes.json` → lời ở `vi.ts` và `en/partD.ts` → hàm vẽ `src/ui/story/scene<ID>.ts`, đăng ký ở
`films.ts` → so khung với video: `npx tsx scripts/capture/storyFrames.ts <thư mục> <ID>`.

## Chưa kiểm
FPS và âm thanh trong Electron, máy yếu, `npm run test:e2e` (mở cửa sổ game). Nguồn gốc cutscene ở `art_inbox/.codex/cutscene/` không
nằm trong git; bản sao 25/12/2026 ở `D:\Sobi_World_Backup\cutscene-2026-12-25`.

## Cập nhật 2026-12-26: đủ 39 phim
- Thêm D05–D08, E01–E08 (sau khi đóng bảng thưởng của trùm), G01–G08 (về Trại sau 1–8 khu), F01–F08 (đã soi bia ở map nhánh **và** khu đó đã hạ trùm, thứ tự nào cũng được), H01 (đã hạ trùm Thung và Thành). Không thêm bia hay tương tác mới: dùng bia sẵn có.
- Mỗi lần ở Trại chiếu nhiều nhất một phim. Save cũ đã qua mốc nào thì phim đó ghi "đã qua", không chiếu dồn. Không đổi phiên bản save.
- Xem lại: Menu → "Phim kể chuyện" (`src/ui/story/library*.ts`). Phim chưa tới chỉ hiện "???". Xem lại không ghi save.
- Vật dán đè hoặc lơ lửng trong tranh nguồn đã sửa ở nhiều phim, nên khác video gốc có chủ ý. `story_clock` che một hình chạm giống nhân vật của hãng khác.
- 11 cảnh kết vẫn để ngoài bản 1.0.

## Cập nhật 1.1 (2026-12-26): phim không bao giờ chiếu dồn, có màn sương
Thay điểm 3, một phần điểm 4 và điểm 6 ở trên.
- **Gốc lỗi "chiếu liên tục"**: bước ghi "đã qua" khi mở save chỉ chạy một lần cho mỗi thế giới, và bị bỏ mất khi file save đổi lúc game đang mở (kho từ chối hành động) hoặc khi nhập lại save của cùng thế giới. Sau đó luật nhìn vào save, thấy khu đã hạ trùm, nên gọi phim cũ.
- **Luật mới** (`core/story/rules.ts`): phim chỉ được gọi bởi đúng hành động vừa xảy ra trong phiên này (so trước và sau hành động). Mở save bằng cách nào cũng đưa mọi phim đã qua và mọi phim đang chờ vào danh sách, trừ phim mở đầu của thế giới chưa làm gì. `StoreSnapshot.opened` đếm số lần mở save.
- Mỗi lúc nhiều nhất một phim; cách phim trước 4 phút (phim ở Trại: 1 phút). Phim phải nhường thì đợi dịp cùng loại lần sau; chờ quá 2 phim thì phim cũ nhất vào danh sách.
- Hệ quả: thoát game khi phim còn chờ thì phim đó vào danh sách, không tự chiếu ở phiên sau.
- "Bỏ qua" (hoặc Esc) về game ngay; câu tóm tắt chỉ còn trong danh sách phim và khi tranh lỗi.
- Vào và ra phim đi qua màn sương `ui/components/mistTransition.ts`; giảm chuyển động hoặc tắt hiệu ứng thì chỉ mờ dần. Nhạc nhỏ dần thay vì ngắt.
