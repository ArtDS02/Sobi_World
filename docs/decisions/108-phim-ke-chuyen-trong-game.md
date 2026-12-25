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
nằm trong git ; bản sao 25/12/2026 ở `D:\Sobi_World_Backup\cutscene-2026-12-25`.
