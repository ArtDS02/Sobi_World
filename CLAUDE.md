# Sobi World
Game desktop (Electron + Vite + TypeScript + Phaser), chơi đơn, offline. Phát triển từ Sobi Farm (lịch sử git giữ nguyên, tag `sobi-farm-final`).

Bắt đầu mỗi phiên: đọc `docs/AGENT_RULES.md` rồi `docs/PROGRESS.md`. Nguồn sự thật: `docs/SOBI_WORLD_PROJECT_SPEC_V2.md` > `docs/decisions/` > `docs/ARCHITECTURE.md` > `docs/GAME_BALANCE.md` > code. Prompt từng giai đoạn: `docs/HUONG_DAN_TRIEN_KHAI.md`.
- Việc lớn nhiều bước: gọi skill `/agent-loop <mô tả task>` (`.claude/skills/agent-loop/`, quy trình `docs/AGENT_LOOP.md`, bài học `docs/agent-loop/LESSONS.md`; phiên chính chỉ đạo; agent `designer`/`coder`/`checker`/`reviewer` ở `.claude/agents/`). Agent con không đọc `PROGRESS.md`, chỉ đọc file trong brief. Chủ dự án nói "tiếp tục việc còn đang dang dở" → làm đúng `docs/AGENT_LOOP.md` §5 (đọc `docs/agent-loop/*/STATE.md` + git, không làm lại bước đã xong).
- Không đọc trừ khi task cần: `docs/archive/` (kế hoạch cũ đã xong, chỉ tham khảo; tài liệu Sobi Farm cũ ở tag `sobi-farm-final`), `asset/` (nguồn art), ảnh.
- `src/core/` thuần tuyệt đối: không import game/ui/store/platform, không DOM/browser/Node API, không `Date.now()`/`Math.random()`. `now`/`rng` luôn inject. Node API chỉ ở `electron/`.
- Tiền chỉ đổi qua 1 helper ghi Transaction. Chuỗi hiển thị ở `src/i18n/`, asset chỉ qua id → manifest.
- Mọi action thành công phát GameEvent; animation/VFX/âm thanh/toast chỉ qua FeedbackDirector.
- Không HTTP server/port/mạng trong bản ship. Save = file qua SaveStorage port; lỗi ghi không được nuốt. Không làm mất save người chơi.
- **Test không bật cửa sổ game (AGENT_RULES §11)**: chủ dự án làm việc trên cùng máy. Không chạy `npm run test:e2e`, `npm run dist:win`, `verify:installer`, `map2dShipWalk.ts`, `map2dElectron*.ts`, `anim-review/battleUi.ts`, `scripts/capture/{adventureMaps,adventureShots,fxShots,uiShots}.ts` khi chúng còn hiện cửa sổ; đo và chụp bằng Chrome ngầm. Không hỏi xin mở.
- Cổng chất lượng: `npm run check` xanh trước khi commit. File LF (`.gitattributes`).
- Gameplay trước, art sau (decision 017, AGENT_RULES §8): art/animation/VFX/âm thanh chỉ làm ở GĐ14; trước đó dùng placeholder và ghi `docs/ASSET_TODO.md`.
- **Bản quyền (decision 048, AGENT_RULES §9)**: không tạo asset/tên/mô tả có hình ảnh hoặc tên liên quan nhân vật, sinh vật, sản phẩm, thương hiệu có bản quyền của bên thứ ba; mọi thiết kế phải gốc. Rà soát bằng `docs/IP_AUDIT_PROMPT.md`.
- **Animation skill** (VFX 3D trận Adventure): làm và duyệt theo `docs/SKILL_ANIMATION_STANDARD.md` (chuẩn đã duyệt, 134 skill mẫu); skill mới đi đủ quy trình §2 của file đó.
- **Map 2D nhiều lớp**: trước mọi việc (prompt vẽ, ghép, ánh sáng, dựng trong game) đọc `docs/maps/MAP_2D_LESSONS.md` và `docs/maps/MAP_2D_STANDARD.md` (luật cứng + nghiệm thu N1–N16, mẫu Rừng Sâu; map sau không được kém; map mới: báo chủ dự án trước để Codex tạo ảnh, chưa làm gì khác); mọi asset đặt lên map qua `scripts/art/map2d/tone.py`; chủ dự án chỉ ra lỗi thì ghi bài học vào file đó ngay trong lượt.
- Skill `image-to-asset` dùng cho art (từ GĐ14). Guard kiến trúc: `scripts/guard/` (`npm run guard`).
- Comment code tiếng Anh. Trả lời tiếng Việt, báo cáo theo mẫu trong AGENT_RULES §7.
