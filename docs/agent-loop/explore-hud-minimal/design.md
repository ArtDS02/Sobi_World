# explore-hud-minimal — HUD màn khám phá Adventure gọn ở 3 góc, giữa màn trống, thông tin chỉ hiện khi cần

Thước: UI — mọi kiểm ở B + C phải ✅ (AGENT_RULES §8); reviewer chấm thêm điểm /10 theo C, **ngưỡng ≥ 8**. Mốc chuẩn: ảnh `s-idle` chụp ở commit trước U1 (HUD che ≈ 11,5%) và mockup `docs/ui-hud/explore_hud_mockup.html` (≈ 5,5%).
Nguồn: research.md, `docs/ui-hud/EXPLORE_HUD_PROPOSAL.md` (chủ dự án đã duyệt 4 điểm: kính tối mờ, ẩn xu, Ra Sảnh vào Menu, bản đồ nhỏ luôn hiện), decision 031, 039, 091.

## A. Phần chung
- File: `src/areas/adventure/ui/` — `exploreView.ts` (vẽ), `exploreVm.ts` (dữ liệu thuần), file mới `exploreHud.ts` (cụm đội gọn, vòng Cấp, cột nút, Menu gộp) và `exploreHudFx.ts` (phần tạm: chip xu, bong bóng, mờ/né — DOM riêng gắn vào `d.host`, KHÔNG nằm trong cây `main` patch data-parts). Logic quyết định (mờ/né, hẹn giờ) là hàm thuần trong `exploreHudVm.ts` để test. SCSS `styles/features/_adventure.scss` (mọi luật mới bọc trong `.adventure-ui.is-exploring`). Mỗi file ≤ 300 dòng. Guard: `src/ui/` không import areas/app.
- Token kính (chỉ màn khám phá): `--xhud-glass: rgba(28,22,36,.58)`, `--xhud-glass-strong: rgba(28,22,36,.78)`, `--xhud-rim: rgba(255,236,200,.22)`, chữ `#fff3dc`; nhấn vàng `#f2c14e` chỉ cho trạng thái đang bật. Đo: `getComputedStyle(...).backgroundColor` alpha 0,5–0,8 và độ sáng RGB < 0,15.
- Dữ liệu: không đổi `content/`, không đổi save. Đội/máu/mana/nộ: `exploreVm().team` (`MemberBarVm`); Cấp: `hudVm(w)` (`levelNumber`, `xpProgress`, `xp`); bản đồ: `minimapVm`; mẹo: `exploreVm().tip`; NPC mới: `noticesVm` (task > 0). Icon: `AREA_HUD_ART.menu/items/plaza/coin`, `ACTION_ART.sweep/camp/interact` — icon thiếu → ghi `docs/ASSET_TODO.md`, không vẽ. Chuỗi mới: `src/i18n/vi.ts` + `en` (mục `adventure.explore.hud`).
- `memberBar` giữ nguyên cho Vết Nứt; bản gọn là hàm riêng `memberDot`. Giữ selector `.adventure-explore`, `.adventure-explore__top` (cụm trên trái), `.adventure-explore__prompt` (+ text 'Giao chiến'). Đổi/bỏ `.a-hud__pills`, `.a-hud__nav` ở màn khám phá → sửa cùng lượt `src/app/devMap2d.ts` `WALK_HUD_CSS` và các script ở research §4.
- **Công cụ chụp (U1 làm, đơn vị sau thêm trạng thái)**: `scripts/maps/exploreHudShots.ts`, dùng lại `openGame/shot/here/teleport/strongPig/waitRun/chestSpots/closeWindows` của `scripts/maps/gameForestSteps.ts`. Chụp 1600×900, ghi `<out>/report.json`: mỗi trạng thái có `rects` (getBoundingClientRect từng cụm), `hudShare` (diện tích HỢP các ô HUD cố định ÷ 1 440 000, đo lưới 4 px), `centerHits` (số ô HUD cố định cắt khung giữa 60% = x 320–1280, y 180–720), `ms` các mốc. Ô HUD cố định = con hiện của `.adventure-ui__hud`, `.adventure-explore` (trừ `__prompt`, `__event`, `__map`), `.guide` (chuông + NPC). Không tính `.c-devtools` (chỉ `?dev`), bong bóng, chip. In PASS/FAIL từng kiểm, FAIL → exit 1.
  - Server dev riêng (PowerShell): `$env:UNIN_USER_DATA="$env:TEMP\sobi-hud"; npx vite --port 5197 --strictPort`
  - Chụp: `npx tsx scripts/maps/exploreHudShots.ts --base http://localhost:5197 --userData "$env:TEMP\sobi-hud" --out art_inbox/explore_hud/<U> --states <ds id>` (bỏ `--states` = chụp hết; `--view classic|diorama`).
  - Bản 2D nhiều lớp: thêm `--m2d` (script mở URL `?dev&m2d`).
  - Mốc trước: `--baseline` (chạy trên commit trước U1) ghi `art_inbox/explore_hud/baseline/` gồm ảnh + `hud-camp.html`, `hud-battle.html`, `hud-garden.html` (outerHTML gốc HUD). Lượt sau so trùng chuỗi.
- Trạng thái chụp (id): U1 `s-idle` (đứng yên 2 s, ô trống không focus ở map_forest_edge, coder ghi ô vào report), `s-coin` (mở rương: mốc +0,5 s và +3,5 s), `s-camp`, `s-battle`, `s-garden`; U2 `s-menu`, `s-map`; U3 `s-enter` (mốc 1 s, 9 s), `s-lore` (1 s, 7 s), `s-tip` (save mới, 10 s), `s-dev`; U4 `s-focus-chest`, `s-focus-foe` × 3 renderer; U5 `s-walk` (giữ phím 0,3 s và 1,0 s), `s-dodge`, `s-hidden`, `s-scale80`, `s-scale120`, `s-reduce`.
- KHÔNG ĐƯỢC (mọi đơn vị): 1. Thẻ kem sáng / khối đặc ở màn khám phá. 2. Cụm HUD bị cắt mép khung 1600×900 hay 1024×640. 3. Phần tử HUD cố định trong khung giữa 60%. 4. HUD Farm, Garden, Cloud, Aquarium, Sảnh, Trại và trận Adventure đổi. 5. Tên, hình gợi IP bên thứ ba (decision 048). 6. Phần tạm đi qua patch data-parts; hẹn giờ gắn trên node bị patch giữ lại.

## B. Đơn vị (pilot trước)
### B1. U1 (pilot) — đội đọc được trong một liếc, xu im lặng tới khi có tiền về
- Hình chủ đạo: cụm trên trái nền kính — vòng Cấp Ø 56 px (viền vàng = % KN, số cấp giữa) + 3 chân dung tròn (đội trưởng Ø 56 + dấu ▲, hai bạn Ø 48), viền chân dung = máu, 2 vạch 3 px dưới là mana/nộ.
- PHẢI THẤY:
  1. `s-idle`: cụm `.adventure-explore__top` ≤ 300×90 px, nằm trong góc (left, top ≤ 16 px); `hudShare` riêng cụm ≤ 2,0% — đo: report.
  2. Viền máu: class `is-hp-high` (> 50%) xanh, `is-hp-mid` (25–50%) cam, `is-hp-low` (< 25%) đỏ; gục: `is-down` + `filter: grayscale(1)`; `aria-label` = "tên: máu/tối đa" (i18n); `title` cho rê chuột — đo: unit test + ảnh.
  3. Vòng Cấp `role=progressbar`, `aria-valuenow` = `hudVm.xpProgress` — đo: unit test.
  4. Khám phá: không có viên xu, không có `.a-hud__pills` trong DOM; Trại / trận vẫn có — đo: `s-idle`, `s-camp`, `s-battle`.
  5. Chip `.adventure-ui__coin-chip` "+1.250 · 6,37 Tr" (en "+1,250 · 6.37M") dưới cụm đội: có ở mốc +0,5 s, mất ở +3,5 s (`s-coin`); hiện 3000 ms, lần nhận mới trong lúc hiện cộng dồn và tính lại 3000 ms; quay về từ trận thắng có xu → chip hiện; vào chuyến từ Trại / tiêu xu → không. Số rút gọn qua helper `src/i18n/format.ts` (có sẵn thì dùng, không có thì thêm `formatCompact`).
  6. Token kính đúng số ở A trên cụm đội và chip — đo: computed style ghi vào report.
  7. Công cụ chụp chạy được: `s-idle`, `s-coin`, `s-camp`, `s-battle`, `s-garden` + baseline; 3 file `hud-*.html` trùng baseline.
- KHÔNG ĐƯỢC: tên / số máu luôn hiện; chip làm thay toast của FeedbackDirector (toast giữ nguyên).
- Điểm duyệt: `s-idle`, `s-coin` +0,5 s / +3,5 s, `s-camp`.

### B2. U2 — góc phải là la bàn: biết đang ở đâu, còn bao nhiêu, ba nút đủ dùng
- Hình chủ đạo: cụm trên phải `.adventure-explore__where` nền kính: bản đồ nhỏ (`minimap(ctx)`, sương mù, rương, cổng, chấm đội) ≤ 200×140, tên khu + "%" trên; cột trái `.adventure-explore__buttons` 3 nút tròn icon 40 px: Thắng nhanh, Về Trại, Menu. Phước lành: chỉ icon nhỏ, chữ ở `title`/`aria-label`.
- PHẢI THẤY:
  1. `s-idle`: cụm phải (gồm cột nút) ≤ 280×200 px, right/top ≤ 16 px; không còn `.a-hud__nav` khi khám phá; nút Bản đồ cũ bỏ (bấm bản đồ nhỏ hoặc M mở `.adventure-explore__map`) — đo: report, `s-map`.
  2. Thắng nhanh: `aria-pressed`, khi bật viền `#f2c14e` + nhãn "BẬT"/"ON"; mặc định bật, không lưu (decision 039).
  3. Menu: `aria-haspopup="menu"`, `aria-expanded`; popover `.adventure-explore__menu` role=menu có 3 mục icon + phím: Vật phẩm (I) → `openPanel('inventory')`, Ra Sảnh → `leave`, Cài đặt/Lưu (Esc) → `openPanel('menu')`. Đóng khi pointerdown ngoài (capture, mẫu chuông `guideLayer.ts:57-60`), Esc, chọn mục; mở qua lần vẽ lại (`UiState.hudMenu`). Popover nằm trong khung, không cắt mép — đo: `s-menu`, unit test.
  4. `s-idle` sau U2: `hudShare` (đội + phải) ≤ 5,7%; `centerHits` = 0.
  5. Decision 096 (Chỉ đạo viết) cần có: bổ sung 031 cho riêng màn khám phá Adventure; 3 góc + giữa trống; kính tối mờ (token A); ẩn xu + chip 3 s; bản đồ nhỏ luôn hiện; Menu gộp (Vật phẩm, Ra Sảnh, Cài đặt/Lưu); Trại / trận / Area khác giữ HUD 031; hiện khi cần (gợi ý phím 8 s, thẻ sự kiện 6 s, mẹo 039 vẫn chờ "Đã hiểu"); mờ khi đi / né đội / H / cỡ 80–120%; không đổi save, `hudScale` ở settings.json thiết bị.
- KHÔNG ĐƯỢC: Ra Sảnh rời chuyến chỉ bằng một cú bấm từ HUD (phải qua Menu).
- Điểm duyệt: `s-idle`, `s-menu`, `s-map`.

### B3. U3 — chữ chỉ ở lại lâu bằng thời gian cần đọc
- PHẢI THẤY:
  1. Dải phím `.adventure-explore__keys` hiện lần đầu vào mỗi map trong phiên, 8000 ms: có ở `s-enter` 1 s, mất ở 9 s; vào lại cùng map cùng phiên → không hiện (Set mapId trong closure adventureUi, không save) — đo: ảnh + unit test.
  2. Thẻ `__event` (bia đá, khách) hiện 6000 ms rồi mất (`s-lore` 1 s có / 7 s không); sự kiện khác (khoá `kind:id` mới trong vm) hiện lại. Mẹo `.is-tip` không tự ẩn: `s-tip` 10 s vẫn có, mất khi bấm "Đã hiểu".
  3. NPC ở màn khám phá: `.npc-button.is-compact` tròn 64×64 ±2, tên chỉ ở `title`; chấm `.npc-button__news` "!" chỉ khi `noticesVm` có task (aria-label thêm "có điều mới"). Biến thể qua tham số mới `GuideDeps.compact?: () => 'compact' | 'hidden' | false` (mặc định false); Area khác: outerHTML NPC/chuông trùng baseline.
  4. Thanh dev (`?dev`): nút gập `.c-devtools__fold`; gập thì cao ≤ 28 px, rộng ≤ 40 px ở mép trên (`s-dev`); không có `?dev` → không có thanh.
  5. `s-idle` sau U3: `hudShare` ≤ **6,0%**, `centerHits` = 0 (số chốt của cả task).
- KHÔNG ĐƯỢC: hẹn giờ gắn trên node của cây patch; đổi `tipsSeen`/save.
- Điểm duyệt: `s-enter`, `s-lore`, `s-tip`, `s-idle`.

### B4. U4 — việc cần làm nổi ngay trên vật, không phải đọc ở mép màn
- Kênh: `MapRenderer.canvasOf(px): {x,y} | null` (toạ độ canvas đã tính camera) cho cả classic / diorama / map2d; `SceneReport.marks?(m)` báo `{ leader: Rect | null; focus: {x,y} | null }` theo phần khung canvas 0..1, ≤ 30 lần/s, chỉ khi đổi > 1 px. UI đặt bong bóng `.adventure-ui__bubble` (DOM riêng, transform) = kbd + nhãn của `exploreVm().prompt` (xám + lý do khi `reason`), tâm trên đỉnh vật 8 px, kẹp trong khung.
- PHẢI THẤY:
  1. `s-focus-chest`, `s-focus-foe` ở 3 renderer: bong bóng có, chữ = nhãn prompt; |tâm x bong bóng − `data-x` neo| ≤ 4 px; rương / quái nằm trong 80 px dưới đáy bong bóng (reviewer xem ảnh).
  2. Viên giữa dưới `.adventure-explore__prompt` vẫn có, text quái chứa 'Giao chiến'; script `gameForest.ts --battle` PASS.
  3. Hết focus → bong bóng mất trong ≤ 100 ms.
- KHÔNG ĐƯỢC: bong bóng che đội trưởng (giao khung đội trưởng = 0 ở `s-focus-*`).
- Điểm duyệt: 6 ảnh `s-focus-*` (3 renderer × 2).

### B5. U5 — HUD nhường đường khi đội đi
- PHẢI THẤY:
  1. `s-walk`: 0,3 s opacity cụm = 1; 1,0 s = 0,45 ±0,02 (`is-walking` sau 600 ms đi liên tục); dừng / rê chuột lên HUD / tổng máu giảm → 1 trong ≤ 200 ms.
  2. `s-dodge`: khung đội trưởng (+16 px) chạm cụm → cụm đó `is-dodged`, opacity 0,2, `pointer-events: none`; cụm khác không đổi.
  3. `s-hidden`: phím của control `dock` (mặc định H) ẩn mọi cụm + NPC (`compact` = 'hidden'), bấm lại hiện; nhớ trong phiên, không thêm phím, không đổi settings/keys; dev KeyH ở `devMap2d.ts:131` gộp vào cùng đường, không bắn hai lần.
  4. Cài đặt hiển thị: lựa chọn Cỡ HUD 80/100/120 (`DisplayPrefs.hudScale`, zod `.default(100)`, settings.json cũ đọc được); `s-scale120` rộng cụm đội = 1,2 × `s-idle` ±2 px, `hudShare` ≤ 8,7%; `s-scale80` ≤ 4,0%; cụm không cắt mép ở 1024×640.
  5. `s-reduce` (reduceMotion bật): `transition-duration` = 0s trên cụm, chip, thẻ sự kiện, bong bóng.
- Điểm duyệt: `s-walk` 1,0 s, `s-dodge`, `s-scale120`.

## C. Nghiệm thu chung (reviewer chấm /10, ≥ 8; mỗi mục 1 điểm)
1. `s-idle` `hudShare` ≤ 6,0% (từ ≈ 11,5%), `centerHits` = 0.
2. Ba góc đúng chỗ (trên trái đội, trên phải định hướng, dưới trái NPC), lề ≤ 16 px, không cắt mép 1600×900 và 1024×640.
3. Nền kính tối đúng token, không còn thẻ kem ở màn khám phá; nhấn vàng chỉ ở trạng thái bật.
4. Máu từng heo đọc được từ màu viền ở `s-idle` không cần rê chuột.
5. Phần tạm đúng giờ: chip 3000 ms, dải phím 8000 ms, thẻ sự kiện 6000 ms, mẹo 039 chờ "Đã hiểu".
6. Menu gộp đủ 3 mục, đóng đúng 3 cách, a11y aria đủ.
7. Bong bóng đúng ở 3 renderer, viên `__prompt` + 'Giao chiến' giữ.
8. Mờ / né / ẩn / cỡ đúng số ở B5.
9. HUD Trại, trận, Garden trùng baseline (outerHTML) + ảnh trước/sau; chuỗi đủ vi + en; không icon mới ngoài ASSET_TODO.
10. `npm run check` xanh, `npm run guard` xanh, e2e `tests/e2e/adventure.spec.ts` xanh, script chụp exit 0.

## D. Test (đỏ khi bỏ phần sửa)
- `tests/unit/exploreHud.test.ts`: `memberDot` class máu/aria/is-down; vòng Cấp aria; không pills khi khám phá, có ở Trại; minimap luôn có; Menu mở/đóng (Esc, pointerdown ngoài, chọn mục gọi `openPanel`/`leave`); Thắng nhanh aria-pressed.
- `tests/unit/exploreHudFx.test.ts` (fake timers): chip 2999 ms có / 3001 ms không, cộng dồn, không chip khi vào từ Trại; dải phím lần 1 có, lần 2 cùng map không; thẻ sự kiện 6000 ms; tip không tự ẩn.
- `tests/unit/exploreHudVm.test.ts`: hàm mờ/né thuần (600 ms, +16 px, máu giảm); `formatCompact` vi/en (nếu thêm).
- `canvasOf` cho 3 renderer (camera giả); `guideLayer` compact chỉ khi dep trả 'compact'; `settings` đọc file cũ không có `hudScale` → 100.
- Hồi quy: `tests/unit/adventureUi.test.ts`, `tests/e2e/adventure.spec.ts`, `gameForest.ts --battle --chest`.

## E. Ngoài phạm vi
Art / icon mới (chỉ ghi ASSET_TODO), HUD trận, HUD Trại, HUD Area khác, màn Vết Nứt (`memberBar` giữ), đổi gameplay, đổi save / content, thêm phím mới, lưu trạng thái ẩn HUD.

## F. Cần chủ dự án quyết
- Không có điểm bắt buộc. Lưu ý cho Chỉ đạo: (1) nếu chuông thông báo của `guideLayer` rơi vào khung giữa 60% ở Adventure, U2 đặt nó vào góc trên phải cạnh cột nút bằng biến thể `compact` — nếu cần đổi vị trí chuông ở Area khác thì dừng hỏi; (2) đề xuất gốc nói "H nhớ theo cài đặt" — brief chốt chỉ nhớ trong phiên; muốn nhớ qua lần mở game thì cần quyết thêm trường settings.
