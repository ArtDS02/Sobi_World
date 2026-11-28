# Bàn giao sang phiên mới (2026-11-28, phiên 2)

Nhánh `ui-popup-standard`. Đọc file này, rồi `docs/AGENT_RULES.md` và phần đầu `docs/PROGRESS.md`.
Thay cho `docs/HANDOFF_2026-11-28.md` (bàn giao sang máy này, nay đã cũ).

## 1. Git
- Mới nhất: `6914de22`. 6 commit chưa push (chỉ push khi chủ dự án bảo).
- Chưa commit, của Claude: `docs/PROGRESS.md` và file bàn giao này.
- Chưa commit, **không phải của Claude** (phần cá bơi, nơi khác đang sửa): `src/areas/aquarium/**`, `tools/admin/**`.
  Không sửa, không commit chung.
- `npm run check` xanh lần cuối trước `6914de22`: 213 file, 2683 test (lúc đó thư mục có cả file cá bơi). Test
  `a 30-day catch-up finishes quickly` từng quá giờ một lần khi chạy cả bộ; chạy lại thì đạt.

## 2. Đã xong trong phiên trước
| Việc | Commit |
|---|---|
| Rương: so với kinh nghiệm trận; chốt Gọn, sách nhẹ, rương Gỗ giữ sách, không Huyền thoại (decision 092) | `2dd4453e` |
| Art Biển, rồi Tàn Tích và Sứa Trôi cắt to: **cả bốn khu cũ đã có art mới** | `3afc1374`, `6914de22` |
| Sửa bảng tên quái trong trận | `907b4737` |
| Duyệt decision 089 và sơ đồ canh giữ (decision 093, Thác Rêu dùng Heo Rừng Gai) | `5dbbe0a0` |
| Sửa lỗi quái / heo tàng hình từ đầu lượt (`battleMoves.ts`) | `99b41bb6` |

Số rương, sách, luật phong ấn, đổi trùm Thác Rêu **chưa vào game**.

## 3. Đang làm: bước D, thử map 2D (góc Rừng Sâu, 48 × 27 ô)

**Cập nhật (phiên sau):** chủ dự án đã chốt nền là một tranh liền; prompt mới `art_inbox/.codex/map-2d/PROMPT-NEN.md`
đã viết, chờ chạy trên Codex (kết quả ở `map-2d/nen-lien/`). Phần dưới là trạng thái lúc bàn giao.

- Chặng 1: 3 tranh chuẩn, chủ dự án đi tiếp với **B** (`art_inbox/.codex/map-2d/chang-1/chon/tranh-chuan-B.png`).
- Chặng 2 và một lượt sửa đã chạy xong (`chang-2/`, báo cáo `bao-cao.md`, `bao-cao-sua.md`; gói game `chang-2/game/`
  gồm `nen.png`, `bo-cuc.json`, `di-duoc.png`). Ảnh Codex chủ dự án gửi cuối phiên là kết quả **lượt sửa** này, vẫn
  theo cách cũ. Claude mới xem `game/nen.png` của lượt sửa, chưa soát phần còn lại.
- **Lỗi của Claude:** `art_inbox/.codex/map-2d/PROMPT.md` mục G1–G5 bắt vẽ 4 ô nền lặp và 6 đoạn viền. Không tài liệu
  nào yêu cầu. Claude viết prompt mà không đọc `docs/maps/SOBI_ADVENTURE_NEW_MAP_DIRECTION.md`. Kết quả: nền là mảng
  đa giác lát hoa văn, chủ dự án thấy lệch ý tưởng. Lượt sửa cũng do Claude đề xuất và không chữa được.

**Tài liệu phải đọc đủ trước khi viết lại:**
- `docs/maps/SOBI_ADVENTURE_NEW_MAP_DIRECTION.md` (§4: **nền là một tranh địa hình liền**; §15.5 cấm quay lại cắt /
  ghép tile địa hình; §4.3 thứ không được nằm trong nền; §16.3 độ phân giải). Một số mục (camera, Gemini, pilot) là
  của đợt 02/11, đối chiếu với code và tài liệu mới hơn.
- `docs/ADVENTURE_STORY_MAP_PROPOSAL.md` §6–§9 (6 lớp; vật đứng vẽ riêng; tranh tổng thể làm chuẩn, không cắt lớp
  từ nó).
- `docs/ADVENTURE_GUARD_BLUEPRINT.md` §6–§7, `docs/maps/v3/M2_PLAN.md`.

**Hướng Claude đề xuất:** lớp nền = một tranh liền cho cả góc (cỏ, đất, đường, sông, bờ, gờ đất, cả dưới khu ẩn và
trong kho; không vật đứng), vẽ theo `tham-chieu/so-do-goc-thu.png`, phong cách theo tranh B. Giữ vật lớp 2–4 của
chặng 2 (cây, vòm, vách kho, tán phủ tốt; phong ấn và vật khác kiểm lại trên nền mới). Bỏ ô nền, đoạn viền, công thức
trong `cong-cu/dung-goc-thu.py`. Làm lại tọa độ và mặt nạ đi được.

**Còn mở:** độ nét (cần nguồn 3840 × 2160, công cụ Codex trả khoảng 1672 × 941): vẽ nhiều phần chồng mép hay chấp
nhận kém nét. Theo `M2_PLAN.md`, game đã dựng được nền liền kèm vật sắp theo chân (`map.scene`); **chưa kiểm code**.
Tiêu chí dừng: chủ dự án không thấy đẹp hơn bản 2.5D thì giữ 2.5D.

## 4. Chờ chủ dự án
- Chơi thử: art bốn khu, cỡ quái và cỡ đội (bước B, decision 090, chưa duyệt), trùm đổi pha khi đánh thật, dáng gục.
- Mảnh nguyên tố (phần còn lại của bước E): Claude chưa soạn nháp.

## 5. Chưa kiểm
Rà bản quyền theo `docs/IP_AUDIT_PROMPT.md` cho art mới (Rồng Dung Nham giữ đuôi lửa theo quyết định chủ dự án, vẫn
phải nêu; Hộ Pháp là kiểu người đá có lõi sáng, soi kỹ) · FPS · bản desktop · màn thấp cho mọi trận · Hồn Rune bay cao
hơn quái khác · quái cỡ Kỳ Dị chạm thanh lượt.

## 6. Mẹo trên máy này
- Không có lệnh `python`, dùng `py`. `art_inbox/.codex/monsters` là junction trỏ sang `sobi-monsters`.
- Windows thỉnh thoảng từ chối ghi (`OSError 22`); công cụ nhập quái đã tự thử lại.
- Chụp trong game: `npx tsx scripts/dev/maxSave.ts <max.json>`, rồi `art_inbox/.tools/sea/saves.ts` hoặc
  `saves_ruins.ts <max.json> <thư mục>`, bật preview `sandbox` (cổng 5181), chạy `shots.ts <saves> <out> <url> [tên…]`
  (`NO_AUTO=1`, `VW`, `VH`; in số đo bảng tên) hoặc `dense.ts` (chụp dày khi đánh tự động). Luôn dùng save tạm.
- Chữ mờ trong ô chat Codex là gợi ý của app Codex, không phải yêu cầu của chủ dự án.
- Ảnh gốc và prompt ở `art_inbox/` không đi theo git.
