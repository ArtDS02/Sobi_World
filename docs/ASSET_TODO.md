# ASSET_TODO — ảnh và âm thanh còn thiếu hoặc là bản tạm

Rà lại toàn bộ 2026-12-24: đối chiếu manifest (6.559 dòng, tất cả `production`), content và code. Bản cũ xem bằng `git log -- docs/ASSET_TODO.md`.

- `npm run assets:release` đạt chỉ có nghĩa là không còn dòng `placeholder`. Nó **không** thấy chỗ mượn ảnh khác hay ảnh chưa có dòng manifest; các chỗ đó nằm ở đây.
- Chỉ ghi việc **còn thiếu**. Làm xong thì xóa dòng, ghi vào `PROGRESS.md`. Ảnh chờ duyệt không ghi ở đây.
- Ảnh mới: thiết kế gốc (decision 048, AGENT_RULES §9), phong cách Sobi Farm (decision 022), đi qua manifest. Kế hoạch batch: `asset/batches/README.md`.

## Tóm tắt

| Ưu tiên | Nhóm | Số ảnh | Đang chờ |
|---|---|--:|---|
| 1 | Ảnh tạm ở map Rừng Sâu | vài vật | Thay bằng bộ dùng chung (code), xem riêng phần còn lại |
| 2, 3 | Ảnh mượn, icon bổ sung | 0 | Xong 2026-12-25 |
| 4 | Cutscene | 154 tranh | Chủ dự án duyệt kịch bản, chốt phạm vi |
| 5 | Không bắt buộc | — | Chỉ làm khi chủ dự án yêu cầu |

Âm thanh ghi riêng ở cuối.

## 1. Vật bản đồ 2D (decision 102)

Codex vẽ 246 vật cho 39 map; hồ sơ ghi 126 ảnh "chưa đạt" vì lệch ô dự kiến hoặc vượt tông **trên ảnh gốc**. Đã đo lại 24/12/2026 đúng chỗ map đang dùng: **không ảnh nào cần vẽ lại để chơi được**.

- 119/126 ảnh đang dùng. Bộ ghép co giãn đều theo bề ngang từng cảnh nên lệch ô dự kiến không hiện trong game; ảnh vẫn đủ nét ở cỡ xuất.
- Tông được `tone.py` kéo về nền lúc ghép. Chỗ còn vượt là màu cố ý chỉnh theo mẫu đã duyệt (`retouch`) và hai vệt bọt nước xoáy.
- Đã sửa bằng code: cổng sét dài Tổ Mây (bỏ thùng giữa lối), chắn mai và chắn bến lúc mở (trụ không nhảy), miếu lá (dịu mảng sáng).
- 7 ảnh chưa map nào dùng: vảy rồng, chỉ bạc b, màn tối đoạn, đá rễ dài, cầu xoắn, phù điêu cửa, ván nhỏ.
- Tùy chủ dự án, chỉ sửa được bằng vẽ lại: người giữ đài trông còn trẻ, vệt sét giống đường nứt.
- **Rừng Sâu** còn dùng ảnh game cũ cho rương, cổng, lối ra, dịch chuyển, suối, lữ khách, bia và vòng đá (`scripts/art/map2d/scenes/forest_deep.json`). Rương, suối, dịch chuyển, bia đã có bản 2D dùng chung (`*__chung__*`, `stone__rung__suoi_nho`): thay bằng code. Còn phải xem riêng: vòng đá, tường đá nứt, dây leo đã rẽ, lối ra.

## 2. Ảnh đang mượn hoặc dùng tạm (0)

Đã vẽ và nối đủ ngày 2026-12-25 (batch `missing-01`, prompt ở `scripts/art/prompts/missing_art.py`). `fx_water_ripple` không cần ảnh: `aquariumFxTextures.ts` vẽ luôn. 10 cảnh `scn_garden_landmark_01..10` có sẵn nhưng chưa hiện: `RANK_SPRITES_ON` đang tắt theo ý chủ dự án (2026-11-09).

## 3. Icon bổ sung (0)

Đã nối cùng đợt: 11 icon tính trạng, 4 icon công nghệ, 3 công trình Garden skin Tinh Tú.

## 4. Cutscene (decision 100)

- Kịch bản: **50 cảnh, 154 tranh** ([từng tranh](../art_inbox/.codex/story/kich-ban/so-tay-v1/02-Kich-ban-50-canh.md)), mỗi tranh 3–5 lớp WebP 90 ở 1920×1080. Hiện có hai phim thử (A01, C01), chưa vào game; game chưa có trình phát.
- **Cần chủ dự án chốt:** 8 cảnh giải thoát E01–E08 trùng chỗ với cảnh ngắn sau trận trùm ở decision 104. Chọn một trong hai trước khi vẽ nhóm E.

**Thanh tẩy (decision 104):** không vẽ thêm. Còn việc đưa ảnh `calm_idle` của 8 trùm khu vào manifest khi làm cảnh sau trận trùm.

## 5. Không bắt buộc

Game đã có hình hoặc hiệu ứng thay thế chấp nhận được.

- **Adventure, trận:** khung 4 của `fx_shield_dome` (đang dựng bằng code); `fxp_*` sheet B7–B12 nguồn ~300 px nên hơi mềm; icon kỹ năng K2, E1 hơi hẹp; Phượng Hoàng dáng hurt / ko nhỏ hơn idle; Heo Ngân Hà nguồn 1024 px; khung Tuyệt kỹ, băng phản ứng (đang là CSS).
- **Adventure, map:** ảnh riêng cho quái biến dị, kỳ dị, trùm phụ (đang phủ gân tím, cụm gai); hào quang cho quái Vàng Óng; ảnh riêng cho từng NPC trên map (đang dùng chung `adv_npc_traveler`); cổng dịch chuyển riêng `adv_warp_gate` (đang dùng `adv_portal`); nền xa `bg_adventure_<vùng>_beyond`.
- **Kiểu map cũ:** diorama vùng Rừng (bánh xe nước, ống gỗ, cổng gai, nền rêu, tia nắng, thác, cá, cầu vồng, rune…) và bộ ghép 2D cổ điển (vật mốc 8 map, mép chuyển tiếp, đạo cụ kit chưa dùng). Chỉ làm nếu chủ dự án giữ các kiểu này sau khi mở map 2D nhiều lớp.
- **Heo Sấm** `pig_storm`: đang dùng ảnh dựng bằng code, có đủ ngủ / thức. Vẽ lại theo thiết kế gốc nếu muốn nét đồng bộ hơn.
- **Farm, Garden, Cloud, Sảnh:** ổ khóa riêng từng cổng Sảnh; sạp Thương nhân, cờ và đồ trang trí lễ hội; trứng nở; hiệu ứng lên bậc ô đất, rèn skin; thanh canh nhịp tưới; cần câu, phao, nước bắn khi câu; vạc Tinh Tú vẽ rỗng.
- **Popup (`UI_POPUP_STANDARD.md`):** bảng gỗ tiêu đề, góc trang trí, icon chất lượng / cân nặng ở bảng bán, hình túi rỗng.
- **32 hậu duệ** (sheet D1–D4): gameplay để sau (decision 037).

## Âm thanh

- Nhạc nền: manifest chỉ có `music_farm`. Thiếu nhạc riêng cho Sảnh, Garden, Aquarium, Cloud, Adventure và trận.
- Tiếng riêng: gieo hạt, máy xay, câu cá, chích thuốc, mưa / gió, báo lễ hội và Thương nhân tới (đang dùng chung bộ có sẵn).
- Âm lượng bộ `adv_*` chưa chuẩn hóa: chỉnh `volume` trong manifest nếu to nhỏ lệch.

## Đã bỏ khỏi danh sách

| Mục cũ | Lý do |
|---|---|
| Hoa, cây trồng, cá, công trình, vật phẩm, nền các Area, kẻ địch GĐ5–GĐ11 | Đã có ảnh `production` |
| 26 cảnh theo bậc `scn_*`, skin ô đất, sâu mây, `ui_icon_lock`, `bg_cloud`, ảnh Bác Cú Giả Kim | Đã có ảnh `production` |
| Icon app | Đã thay bằng tranh heo thám hiểm (`build/icon.png`) |
| 25 dải VFX theo kịch bản, VFX 9 hệ `fx_adv_*` | 134 skill đã có hiệu ứng 3D được duyệt (decision 059, 060) |
| 12 quái N01–N12 | Không còn trong danh sách 81 sinh vật |
| Bộ phận rig, key pose trận, dáng map quái | 81 sinh vật đã đủ khung trận và dáng map |
| "Cổng Nước là ảnh hàng rào lửa" | Đúng thiết kế: tên cổng là hệ dùng để mở (lửa cần Nước, bụi gai cần Lửa) |
| 81 dáng thanh tẩy | Chốt không vẽ (decision 104) |
