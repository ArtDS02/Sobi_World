# research — ui-update-01 (tóm từ agent Explore, 2026-11-27)

## 1. Mẫu dùng lại
- Dock chung Garden/Cloud/Aquarium: `areaDock(v: DockVm)` src/ui/components/areaHud.ts:168 (DockVm :157, thẻ hạt :101, thẻ hành động :133). Gọi: gardenUi.ts:132 (renderBottom :127), cloudUi.ts:107, aquariumUi.ts:109; class `<prefix>-ui__dock`. Vị trí CSS `.a-hud__bottom` _areahud.scss:~141, khung `.a-dock` :153, reduced-motion :378.
- Farm dock riêng: src/areas/farm/ui/components/topBar.ts:~96-155 (`<nav class="a-dock topbar__nav">`, navButton :~62, treatButton :~77), lắp ở hud.ts:34-44.
- Mẫu nút mở/đóng: `createSideMenu` src/ui/components/sideMenu.ts:22 (aria-expanded, .is-open, Esc, bấm ngoài, host riêng để HUD vẽ lại mỗi giây không phát lại animation). CSS _sidemenu.scss (reduced-motion :122; tests/unit/sideMenu.test.ts:80 đọc chuỗi CSS).
- Chấm báo `.c-dot` (+ `c-dot-pulse`, tắt khi `.is-reduced-motion`) src/styles/core/_layout.scss:183-206; dùng ở topBar.ts:71-73, :88.
- "Có việc": `bulkVm(...)` gardenUi.ts:128, cloudUi.ts:101 (reason null = làm được); `noticesVm` src/ui/goals/nextStep.ts; chuông guideLayer.ts:~72-95.
- Bong bóng tên Garden: `NameTip` src/areas/garden/scene/gardenFx.ts:49 (show :64, hide), `GARDEN_VIEW.tip` gardenView.ts:~95, nối ở GardenScene.ts:154-170 (POINTER_OVER/OUT, swell, tắt tween khi reduceMotion), tạo :76.
- Cloud bảng chữ = `plank()` cloudBuildings.ts:100-109, gọi :56-57; `hoverAnswer` :112 (cho plank :105 và building :88). Spot đọc ở cloudView.ts:65-69 (`need(SPOTS,'springLabel')` vỡ nếu xoá spot trước khi sửa code). Schema content/schemas/shared/areaLayout; test tests/unit/areaLayout.test.ts.
- Bóng đổ: `followContactShadow` src/ui/world/contactShadow.ts:89; Cloud đã gọi cloudBuildings.ts:67 (reach 0.34, tint `skinBuildingShadowTint` cloudView.ts:35).
- Đổi tầng Cloud: `playTierMove` cloudFx.ts:~212-270 (frame loop `runFor`); vòng elip vàng + sao ở `tierWisps` cloudFx.ts:~203-222 (`WIDE_RING` tint 0xe9a840, 4×`FX_SPARK4`). Thông số `CLOUD_VIEW.tierMove` cloudView.ts:111 {outMs 240, inMs 340, shift 60, sky 16, veilAlpha 0.92, veilScale 1.25, veilBlur 2, travel 240}; `makeVeil`; gọi CloudScene.ts:~198-225 (goTier, `this.moving`, tức thì khi reduceMotion :~206).
- Đổi khu Garden: `GardenField.slide` gardenField.ts:217-232 (tween x ±420, `GARDEN_VIEW.zoneMove {px 420, outMs 260, inMs 380}`), `changeZone` GardenScene.ts:192-208; UI ‹ › `renderZones` gardenUi.ts:95-113, `zoneVm` gardenZoneVm.ts:33-41.
- Aquarium plaque: aquariumProps.ts:47 (tạo), :67, :79-82 (vị trí + chữ); spot `plaque` content/aquarium/layout.json mỗi view, đọc aquariumView.ts:128, size :145; test tests/unit/aquariumUi.test.ts:289.
- Adventure legend: campView.ts:219 (toggle), :222 (art có điều kiện); adventureUi.ts:97 (`legend:false`), viewKit.ts:36-37 (type), logic/art.ts:43,:71 (GUARDIANS_LEGEND_ART), vi.ts:1282, en/partC.ts:199. Không test nào dùng.
- Mẫu 10 tầng: Cloud `vi.cloud.tierNames` vi.ts:346, tests/unit/cloud.test.ts:200-214.

## 2. Số liệu
- content/garden/balance.json: plotExpansions dòng 4-14 (cuối 96@lv16/90000), sprinkler 5 cấp (cuối 96 ô). Schema content/schemas/garden/balance.ts:17, :31, refine :40-45 (tăng dần, sau khu 1 là bội plotsPerZone). Không giới hạn số khu.
- `ZONE_COUNT = ceil(MAX_PLOTS/PLOTS_PER_ZONE)` src/areas/garden/logic/config/content.ts:71-78 — tự theo data.
- zones.json = bảng bậc nâng (không phải danh sách khu); scripts/economy/tiers.ts:58 lặp theo ZONE_COUNT.
- Hard-code 4 khu: `zoneTints` 4 màu gardenView.ts:115; zoneNames vi.ts:691, en/partB.ts:238; GARDEN_SCENERY gardenView.ts:184 (rankScenery.test.ts:37 mong landmark = ZONE_COUNT).
- Test vỡ khi lên 10 khu: garden.test.ts:215,217,224,239-240; gardenUi.test.ts:261; rankScenery.test.ts:37.
- Admin: tools/admin/balance.ts (:42 danh sách file), tools/admin/areaLayout.ts:42. sim:week = `tsx scripts/simulate-week.ts`.

## 3. Ràng buộc
- 028: khu đang xem không lưu; khu = floor(index/24); gieo kín / bón phân chỉ khu đang xem; save cũ chạy được.
- 031: HUD chung areaHud.ts; dock một hàng; thẻ tắt mờ + lý do, vẫn focus; chuyển động 150 ms tắt theo reduced-motion.
- 057: hiệu ứng qua feedback → FeedbackDirector; Mức hiệu ứng off|light|full; vị trí cảnh ở content/<area>/layout.json.
- 066: style mềm; bóng theo contactShadow.
- Phím: src/core/settings/keys.ts:5-14 CONTROLS, DEFAULT_KEYS :27-36, RESERVED_KEYS :39, rebind :64; vi.controls vi.ts:167; keySettingsView.ts, ui/world/keySettings.ts, settingsScreen.ts, gamepad.ts:25; Farm hotkeys.ts:23-33; Garden/Cloud/Aquarium lớp phím: ui/world/controlInput.ts (chưa đọc).
- Giảm chuyển động: host.reduceMotion() src/ui/world/host.ts:25; class `.is-reduced-motion`; scene `deps.reduceMotion()`.

## 4. Khoảng trống
- Chưa có hàm "có việc" theo khu cho chấm báo (gộp từ bulkVm / trạng thái bể).
- Chưa có cơ chế dock ẩn / nút mở / tab đóng / phím dock.
- Tutorial chỉ ở Farm (tutorialVm.ts 7 bước, tutorialCard.ts, không trỏ phần tử). Garden/Cloud/Aquarium không có tutorial trỏ dock.
- Cloud chưa có màn mây che kín; Garden khu 5–10 chưa có tên/màu/cảnh.
- E2E vỡ khi dock ẩn: garden.spec.ts:25,48,49,51,75; aquarium.spec.ts:40,41,42,76; Farm away.spec.ts:26, smoke.spec.ts:45, species.spec.ts:96,140,149. Không có e2e Cloud.
- Unit chạm dock: sideMenu.test.ts, gardenUi.test.ts:171 ("field clear of the dock").
