# ui-update-01 — dock ẩn/mở được ở 4 khu, sửa cảnh Cloud/Aquarium/Adventure, màn mây đổi tầng (đợt 1); Garden 10 khu (đợt 2)

Thước: UI (U1–U5) = **mọi kiểm đánh số của đơn vị ✅** (AGENT_RULES §8, GĐ14); một kiểm ❌ = đơn vị chưa đạt. Logic (U2 phím, U6) = test nêu tên xanh **và** test hồi quy đỏ khi bỏ phần sửa. Mốc chuẩn: pilot U1 sau duyệt (`art_inbox/ui_update_01/after/1600/GD*`).
Nguồn: research.md (file:dòng), decision 028, 031, 057, 066; mẫu host riêng `src/ui/components/sideMenu.ts`; mẫu chụp `scripts/capture/fxShots.ts`, fx-polish design §A.3.

## A. Phần chung
**A.1 Kiến trúc / file** (mỗi file ≤ 300 dòng, guard xanh, Area không import Area):
- Mới `src/ui/components/dockToggle.ts`: `createDockToggle(host, opts)` → `{ render(dock: HTMLElement|null, s: DockToggleVm), isOpen(), set(open), toggle(), dispose() }`. `DockToggleVm = { art, label, alert: boolean, badge?: string, forceOpen?: boolean }`. Trạng thái `open` chỉ trong closure (mỗi lần vào khu = controller mới = **đóng**); không store, không save, không localStorage. Host riêng như sideMenu: HUD vẽ lại mỗi giây gọi `render` nhưng chỉ lần vẽ ngay sau đổi trạng thái mang class `is-fresh` (phát animation); giữ focus qua lần vẽ lại.
- DOM: `.a-docktgl` chứa nút mở `.a-docktgl__open` (tròn, `aria-expanded`, `aria-controls`, chấm `.c-dot` khi `alert`, huy hiệu `.a-docktgl__badge` khi có `badge`), khung dock (giữ trong DOM, khi đóng có `inert` + `aria-hidden="true"`), tab đóng `.a-docktgl__close` ("⌄", 44×24 px, nằm đè mép trên dock, cách mép phải dock 16 px). Mở → focus tab đóng; đóng → focus nút mở.
- CSS: `src/styles/features/_docktoggle.scss` (mới) dùng animation `@keyframes` (không transition) để dev hook bước được: dock trượt `translateY(calc(100% + 16px))` → 0 trong 220 ms ease-out (đóng: ngược lại 220 ms ease-in); nút mở 1 → scale 0.6 + opacity 0 trong 160 ms rồi `visibility:hidden`. Nút mở 64 px ở 1600×900 (`clamp(52px, 4vw, 64px)`), `right:16px; bottom:16px`. `.is-reduced-motion` và `prefers-reduced-motion` → `animation:none`, hiện/ẩn ngay.
- Chuỗi: `vi.dock { open: 'Mở thanh chức năng', close: 'Thu thanh chức năng' }` + en; `vi.controls.dock` "Ẩn/hiện thanh chức năng" + en.
- Art tạm (không ảnh mới): hằng `DOCK_OPEN_ART` ở `core/config/assetIds.ts` trỏ id có sẵn — garden `ui_btn_breed`, cloud = icon hạt hoa có sẵn, aquarium = icon cá/thức ăn có sẵn, farm = icon có sẵn; 4 id khác nhau, coder ghi vào STATE. Thêm 4 dòng `docs/ASSET_TODO.md`: `ui_dock_open_garden|cloud|aquarium|farm` (tròn 128 px, nền trong).

**A.2 Công cụ chụp** (coder U1 dựng trước, dùng lại mọi đơn vị): `npm run dev:sandbox` rồi
`npx tsx scripts/capture/uiShots.ts --save <save giàu từ npm run dev:rich-save> --url http://localhost:5181 --out art_inbox/ui_update_01 --tag before|after [--only U1] [--size 1600x900|1024x640]`
- Dựa fxShots.ts (Electron + Playwright, bản save tạm, `freshen`, `lastExportAt` = bây giờ, `tweak` từng cảnh). Dùng hook `src/app/devFx.ts` (`?dev=1`, `freeze/step/resume`); `step` phải đặt `currentTime` cho **mọi** `document.getAnimations()` (kể cả CSS animation của dock). Thêm vào hook (chỉ dev, không ghi save): `window.__sobiUi.rects()` trả rect màn hình (px) của: nút mở, dock, tab đóng, chân dung NPC, plaque Aquarium, spring/cauldron Cloud, vùng cánh đồng Garden/Cloud; `?cloudskin=<id>` (skin tầng đang xem, chỉ bộ nhớ); `play('tierCurtain:peak')` (U5).
- Ra `<out>/<tag>/<size>/<shot>_<ms>.png`, `sheet_<shot>.png`, `boxes.json` (rects mỗi khung), `timing.json`. Giảm chuyển động: `tweak` bật cài đặt giảm chuyển động trong bản save tạm.
- Dải chuẩn: dock **0/110/220/350 ms** sau bấm; màn mây **0/150/350/500/700 ms**; Garden đổi khu **0/130/260/450/640 ms**.

**A.3 KHÔNG ĐƯỢC** (mọi đơn vị):
1. Khối tối / bóng đen mép cứng không có nguồn. 2. Vật chính (nút mở, plaque, công trình) bị cắt mép khung ở điểm duyệt. 3. Dock/nút/plaque che chân dung NPC góc dưới trái (giao rect = 0) hoặc nút menu phải. 4. Nút mở 4 khu cùng icon. 5. Tên/hình gợi IP bên thứ ba (048). 6. Đổi gameplay, save, giá (trừ U6 đã duyệt).

## B. Đơn vị (U1 pilot)
### B1. U1 PILOT — khung đóng/mở dock + Garden: "cánh đồng thoáng, dock ra khi cần"
- File: `dockToggle.ts`, `_docktoggle.scss`, `areaHud.ts` (`areaDock` nhận thêm `toggle?`), `gardenUi.ts` (renderBottom), uiShots + devFx. Chấm Garden: hàm thuần `gardenDockAlert(bulk)` = true khi thao tác hái / tưới / gieo kín có `reason === null` (không tính nhóm "Mở rộng", không tính Hứng nước).
- PHẢI THẤY:
  1. GD0 vào Garden (1600×900): dock không thấy (rect dock nằm dưới mép khung hoặc `visibility:hidden`); nút mở 64±2 px, cách phải 16±2, cách dưới 16±2 — đo: boxes.json.
  2. GD1 dải mở: 0 ms dock dưới khung; 110 ms dock lộ 40–80 % chiều cao; 220 ms và 350 ms dock ở vị trí cuối (lệch ≤ 1 px giữa 2 khung); nút mở opacity 0 từ khung 220 — đo: boxes.json + sheet.
  3. GD2 mở xong: tab "⌄" thấy rõ ở mép trên phải dock (rect 44×24 ±2), dock không đè chân dung NPC (giao = 0), pill "‹ Khu n · tên ›" giữ nguyên vị trí như ảnh TRƯỚC (lệch ≤ 2 px).
  4. GD3 dải đóng (bấm tab): 0/110/220/350 ngược GD1; ở 350 nút mở đủ 64 px opacity 1.
  5. GD4 save có cây chín: chấm đỏ trên nút mở (≥ 10 px, góc trên phải). GD4b (tweak: mọi ô đang lớn, đã tưới, không ô trống): không chấm.
  6. GD5 giảm chuyển động: khung 0 và khung 16 ms sau bấm — dock đã ở vị trí cuối ngay khung 16 ms; `getAnimations()` trên dock = 0.
  7. GD6 vẽ lại: dock mở, chạy thật 3 s, chụp mỗi 500 ms — rect dock không đổi (≤ 1 px), không animation nào chạy lại sau 350 ms, focus giữ trên phần tử đang focus.
  8. GD7 1024×640 đóng và mở: nút mở ≥ 52 px, không cắt mép; dock mở không đè NPC; tab đóng thấy được.
  9. Rời Garden rồi vào lại khi đang mở → dock đóng (GD8 boxes).
- Test: `tests/unit/dockToggle.test.ts` (mặc định đóng; toggle đổi `aria-expanded`/`inert`; `render` lặp không thêm `is-fresh`; không gọi localStorage/store); `gardenDockAlert` đúng 3 trường hợp; sửa `gardenUi.test.ts:171`; e2e garden.spec.ts (dòng ở research §4) thêm bước mở dock.

### B2. U2 — dock đóng/mở cho Cloud, Aquarium, Farm + phím H + tutorial
- Cloud (`cloudUi.ts`): chấm = hái/tưới/gieo kín `reason null` như Garden (hàm `cloudDockAlert`). Aquarium (`aquariumUi.ts`): `badge` "n/m" (số cá / sức chứa, chữ ≥ 11 px dưới đáy nút); chấm khi có cá đói, nước bẩn hoặc có vảy thu (hàm thuần `aquariumDockAlert`). Farm (`topBar.ts`, `hud.ts`): bọc `<nav class="a-dock topbar__nav">` bằng cùng `dockToggle`; chấm = có ít nhất một `c-dot` trong nav (tính từ cùng dữ liệu, không đọc DOM).
- Phím: thêm control `dock` vào `CONTROLS`, `DEFAULT_KEYS.dock = ['KeyH', null]`. **Không đổi save**: file settings thiếu `keys.dock` đã được `parseSettings` (settings.ts:80-84) điền mặc định → không migration, không tăng version. Riêng trường hợp người chơi đã gán H cho control khác: `parseSettings` cho `dock` phím trống đầu tiên trong `['KeyH','KeyJ','KeyK','KeyL']` thay vì reset toàn bộ phím. Mỗi khu nghe `input.onPress('dock', toggle)` (như Farm hotkeys.ts:29); bỏ qua khi có popup/dialog. Gamepad: chỉ thêm nếu gamepad.ts có nút trống (vd Select), không thì ghi STATE "để sau".
- Tutorial Farm: `tutorialVm` thêm trường `needsDock` cho bước nhắc nút dock (coder liệt kê bước theo nội dung chữ, ghi STATE); bước đó hiện → `set(true)` một lần; người chơi vẫn đóng được.
- PHẢI THẤY: 1. CD0/AD0/FD0 vào khu: dock ẩn, nút mở góc dưới phải 64±2 px. 2. CD1/AD1/FD1 dải mở 0/110/220/350 như GD1.2. 3. AD2 nút mở có "n/m" đọc được ở 1600 và 1024. 4. CD/AD/FD 4 icon nút mở khác nhau (sheet ghép). 5. FD2 bước tutorial có `needsDock` → dock mở ở khung chụp. 6. Phím H ở 3 khu: 2 lần bấm = mở rồi đóng (boxes). 7. 1024×640: Cloud dock mở không che thanh tên tầng + 2 mũi tên (giao = 0, decision 031).
- Test: `keys.test`/`settings.test` (thêm: file cũ thiếu dock → dock = KeyH, các phím khác giữ; H đã bị gán → dock = KeyJ, phím người chơi giữ); `aquariumDockAlert`, `cloudDockAlert`, `tutorialVm` needsDock. E2E vỡ (research §4: garden, aquarium, away, smoke, species): thêm bước mở dock, không đổi ý nghĩa.

### B3. U3 — Cloud bỏ bảng chữ, công trình khớp ô
- Bỏ `plank()` cloudBuildings.ts:56-57/100-109 và spot `springLabel`/`cauldronLabel` (thứ tự: sửa code + `need()` cloudView.ts:65-69 trước, rồi content, schema areaLayout, test areaLayout, admin areaLayout). `hoverAnswer` giữ cho building.
- Bong bóng tên: chuyển `NameTip` (gardenFx.ts:49) sang `src/ui/world/nameTip.ts` dùng chung; Garden và Cloud cùng import; tắt tween khi giảm chuyển động như GardenScene.ts:154-170.
- Vị trí: script `scripts/measure/cloudPads.ts` đo tâm ô trống (vùng nền dành cho công trình) trên 10 ảnh `public/assets/environment/bg_cloud*.png` theo alpha/màu; ghi bảng số vào STATE. Nếu mọi skin lệch nhau ≤ 6 px thiết kế → một vị trí chung trong `content/cloud/layout.json`. Nếu lệch hơn → thêm trường tùy chọn `skinSpots: { <skinId>: { spring?, cauldron? } }` vào layout.json + schema (thiếu = dùng spot chung; admin không bắt buộc sửa). Giữ `followContactShadow`.
- PHẢI THẤY: 1. CB0 Cloud trưa: 0 bảng chữ "Suối mây"/"Vạc nấu" trong cảnh. 2. CB1 rê chuột lên suối/vạc: bong bóng tên hiện trong ≤ 200 ms, không cắt mép, cùng kiểu với bong bóng Garden (sheet ghép). 3. CB2 ×10 skin (`?cloudskin=`): tâm rect spring/cauldron cách tâm ô đo ≤ 6 px — đo: boxes.json vs bảng STATE. 4. Bóng đổ còn dưới chân cả 2 công trình ở 10 ảnh.
- Test: `areaLayout.test.ts` (không còn spot nhãn; `skinSpots` nếu có đọc đúng, thiếu thì rơi về chung); `nameTip` test show/hide.

### B4. U4 — Aquarium plaque góc dưới phải; Adventure bỏ legend
- Plaque (aquariumProps.ts:47/67/79-82, spot `plaque` ở 5 view `level_1..5` content/aquarium/layout.json): cỡ 70 % hiện tại, đặt góc dưới phải sát trái nút mở dock. Khi dock mở: alpha 0.2 trong 220 ms (giảm chuyển động: ngay). UI báo cảnh qua cầu nối nội bộ Aquarium (không qua Area khác).
- Adventure: xoá toggle "Chín First Guardians" campView.ts:219-222, `legend` adventureUi.ts:97, viewKit.ts:36-37, chuỗi vi.ts:1282 / en partC.ts:199, nhánh `GUARDIANS_LEGEND_ART` logic/art.ts:43,71. Asset giữ trong manifest nếu `npm run assets:check` báo thiếu/orphan; ghi kết quả STATE.
- PHẢI THẤY: 1. AP1..AP5 (tweak level 1..5, dock đóng, 1600×900): mép phải plaque cách mép trái nút mở 8–20 px; tâm dọc plaque lệch tâm nút ≤ 16 px; giao rect = 0; rộng plaque = 70 ± 3 % bản TRƯỚC. 2. AP3 ở 1024×640 cùng điều kiện. 3. AP6 dock mở: plaque alpha ≤ 0.25 (hook trả alpha) và không đè dock. 4. AV1 sảnh Adventure: không còn toggle; grep `legend` trong `src/areas/adventure` = 0.
- Test: sửa `aquariumUi.test.ts:289` theo vị trí mới cả 5 level; test plaque alpha theo trạng thái dock.

### B5. U5 — màn mây đổi tầng Cloud, sương mép đổi khu Garden: "mây mờ nhẹ nhàng"
- Cloud: bỏ `tierWisps` (WIDE_RING + 4 FX_SPARK4, cloudFx.ts:~203-222). Màn mây mới trong `cloudFx.ts` (hoặc `cloudCurtain.ts` nếu > 300 dòng) từ ảnh `env_cloud_*` có sẵn: full 12 mảng / 3 lớp (cỡ ×1.6/×2.2/×3 so ảnh gốc, alpha 0.7/0.85/1), light 6 mảng / 2 lớp. Lên tầng: mây trôi từ trên xuống; xuống tầng: dưới lên. Cánh đồng mờ còn 0.35 và trôi 40 px theo hướng đi; đổi tầng đúng lúc mây dày nhất (~350 ms); bảng tên tầng mờ chuyển. Tổng 700 ms. `CLOUD_VIEW.tierMove` đổi số tương ứng. Off / giảm chuyển động: mờ chuyển 200 ms, không mây.
- Garden: giữ trượt ngang; thêm 2 dải sương dọc mép trái/phải (rộng ≤ 12 % khung, gradient mềm, alpha ≤ 0.35) chỉ trong lúc trượt.
- PHẢI THẤY: 1. CT1 lên tầng dải 0/150/350/500/700: 150 mây vào từ trên, 350 dày nhất, 500 mây rút xuống, 700 không còn mây. CT2 xuống tầng: ngược hướng. 2. `play('tierCurtain:peak')` (cánh đồng tô magenta): ≥ 70 % pixel vùng cánh đồng bị mây phủ (ΔE > 40 so magenta). 3. `timing.json`: thời điểm đổi tầng 330–370 ms. 4. Không lóe: 0 vùng trắng 255 liền ≥ 8×8 px; độ sáng trung bình khung 350 tăng ≤ 12 % so khung 0; 0 vòng tròn/elip, 0 sao (grep `WIDE_RING|tierWisps` trong cloudFx = 0). 5. CT3 light: ≤ 6 mảng; CT4 off và CT5 giảm chuyển động: không mây, mờ chuyển xong ≤ 220 ms. 6. GZ1 Garden đổi khu 0/130/260/450/640: sương 2 mép thấy ở 130–450, khung 0 và 640 không còn.
- Test: test frame-loop thuần (nếu tách được) cho mốc đổi tầng = 0.5 × tổng ± 5 %; số mảng theo mức hiệu ứng.

### B6. U6 (đợt 2, logic) — Garden 10 khu × 24 ô
- `content/garden/balance.json` plotExpansions thêm (đã duyệt): 120@lv20/150000, 144@lv24/240000, 168@lv28/380000, 192@lv33/600000, 216@lv38/900000, 240@lv44/1400000. Sprinkler đề xuất (nhịp cấp 4–5, ×~2.5 giá): cấp 6 = 168 ô, 80000 + item_scale 80, item_pearl 12, item_ancient_cog 12; cấp 7 = 240 ô, 200000 + item_scale 120, item_pearl 18, item_ancient_cog 18. Schema chấp nhận (refine tăng dần, bội 24).
- Tên khu 5–10 (vi.ts:691, en partB.ts:238): Đồng Cải Hoa Vàng / Yellow Blossom Field; Ruộng Bậc Thang / Terraced Paddies; Đồi Dâu Đỏ / Red Berry Hill; Bãi Bí Ngô / Pumpkin Flats; Vườn Gió Chiều / Evening Breeze Garden; Thảo Nguyên Mặt Trời / Sunlit Meadow.
- Không art mới: `zoneTints` thêm 6 màu code (khác nhau, khác 4 màu cũ ΔE ≥ 10); `GARDEN_SCENERY` giữ 4 landmark, khu z dùng `GARDEN_SCENERY[z % 4]` qua hàm `sceneryForZone(z)`; `rankScenery.test.ts:37` đổi thành "mọi khu 0..ZONE_COUNT-1 có cảnh". ASSET_TODO: 6 cảnh riêng khu 5–10 (sau).
- Coder viết `docs/decisions/088-garden-ten-zones.md`: Bối cảnh (028 có 4 khu, người chơi hết chỗ mở sau cấp 16); Quyết định (10 khu, số trên, tên trên, vòi cấp 6–7 chờ duyệt, cảnh dùng lại theo vòng 4); Save không đổi (khu = floor(index/24), ZONE_COUNT tự theo data); Admin sửa được qua balance page.
- PHẢI THẤY: 1. GX1 save tweak 240 ô: pill "‹ Khu 10 · Thảo Nguyên Mặt Trời ›" không cắt chữ ở 1600 và 1024. 2. GX2 khu 9 chưa mở: hiện khóa + cấp 38 / giá 900.000.
- Test: `garden.test.ts` (ZONE_COUNT = 10; mở khu 5 cần lv20/150000; save 24 ô cũ load nguyên), `gardenUi.test.ts:261`, `rankScenery.test.ts`; `npm run sim:week` ghi số vào STATE (so trước/sau).

## C. Nghiệm thu chung
1. Mọi kiểm đánh số của đơn vị ✅ trên ảnh/boxes.json của `after/`. 2. `npm run check` xanh, guard xanh, 0 file > 300 dòng. 3. Grep: không `localStorage` mới; trạng thái dock không vào store/save. 4. `npm run build` rồi grep `__sobiUi` trong `dist/` = 0. 5. `git diff` không đổi save schema/migration, không tăng version settings, không đổi giá ngoài U6.

## D. Test (tổng)
dockToggle, gardenDockAlert/cloudDockAlert/aquariumDockAlert, settings (dock key, va chạm H), tutorialVm needsDock, areaLayout, nameTip, aquariumUi plaque, garden/gardenUi/rankScenery 10 khu; e2e research §4 xanh.

## E. Ngoài phạm vi
Bảng tên khu Garden mới (art), nền Farm, icon nút "...", sảnh Adventure và chia class, cửa hàng v2, art mới nói chung (icon nút mở chỉ tạm), 134 skill trận, Plaza, cảnh riêng khu 5–10.

## F. Cần chủ dự án quyết
1. Giá + vật liệu vòi tưới cấp 6–7 (đề xuất ở B6) — coder làm theo đề xuất, ghi "chờ duyệt" trong 088; chủ dự án đổi ở Admin nếu muốn.
2. Icon nút mở dock chính thức `ui_dock_open_*` (art GĐ14, ASSET_TODO).
