# Research — popups-rest (nhóm 07–19)
Gốc: `u/`=src/ui, `a/`=src/areas, `S/`=src/styles/features. DLG = c-dialog chưa cozy; WIN[x] = c-window[data-panel=x] chưa cozy.

## Dùng lại
- DLG: `useCozyFrame(body,{closeOnly,picture,size:'m'|'l'})` u/components/dialog.ts:80 (không size = S). Dialog dựng qua `openLive(...)` (Garden/Cloud/Adventure) hoặc `kit.open(title, render, dress, icon)` (a/aquarium/ui/dialogKit.ts) — gắn khung ở tham số `dress`.
- WIN: thêm panel vào danh sách selector src/styles/core/_popup.scss (khối `.c-window[data-panel='well']…`, mixin `cozy-frame`, `cozy-plaque`). Vỏ WIN u/components/popup.ts:55; bề rộng cũ pig, inventory: core/_components.scss:231-244; định tuyến a/farm/ui/panels.ts:50.
- popupParts.ts (itemPicture, costList, progressBar, upgradeCard), breakdown.ts (breakdown, totalPill).
- Kiểu đã làm mẫu: thẻ cặp `.c-pairs` (S/_lab.scss), lưới chip hoa (S/_heredity.scss), lưới chọn (S/_breed.scss, khối "Cozy frame (group 06)").

## Thành viên theo nhóm (builder · SCSS · khung · cách mở)
- 07: a/farm/ui/screens/inventoryScreen.ts:168 (thẻ :135), inventoryNursery.ts, inventoryVm.ts · S/_inventory · WIN[inventory] · dock "Kho đồ". Cá trong túi: a/aquarium/ui/tankDialogs.ts `openBag` · S/_aquarium `.aquarium-dialog__bag` · DLG · dock "Cá trong túi (n)".
- 08: thẻ heo a/farm/ui/components/pigPanel.ts:53 (screens/farmScreen.ts:15) · S/_farm `[data-screen=farm]` · WIN[pig] (không header, popup.ts:70) · bấm heo trên canvas. Phả hệ a/farm/ui/heredityViews.ts:37-57 · S/_heredity · DLG. Thẻ cá a/aquarium/ui/fishDialogs.ts:58 `openFish` · S/_aquarium:65-135 · DLG · bấm cá.
- 09 (5 tab): a/adventure/ui/adventureDialogs.ts:216 `openSheet`, `sheetBody` :112; sheetTree.ts; workshopView.ts `growSection` · S/_adventure ~1481-1956; _popup.scss `.adventure-sheet__tabs` (đang nằm trong khối store) · DLG · nút "Hồ sơ" trên thẻ đồng hành (campCards.ts:81). adventureDialogs.ts 281/300 dòng.
- 10: u/goals/guideLayer.ts:101 `openNpc` (5 khu dùng chung) · S/_guide, S/_cloud `.npc-button` · DLG · nút chân dung NPC. Nhà lai giống heredityViews.ts:58 · S/_guide `.npc` + S/_heredity `.breeder*` · WIN[breeder] · Menu.
- 11: u/goals/goalsScreens.ts:165 Bộ sưu tập (S/_collection, WIN[collection]); :118 Thành tích (S/_achievements, WIN[achievements]); a/farm/ui/screens/historyScreen.ts (S/_history, WIN[history]; bấm số xu hoặc Menu).
- 12: u/goals/panels.ts:26 tab, goalsScreens.ts:39 `renderBoard`, a/farm/ui/screens/ordersScreen.ts · S/_orders (+_access) · WIN[orders].
- 13: Chợ u/goals/marketScreen.ts (S/_market, WIN[market]). Thời tiết/Sự kiện u/live/livePanels.ts:19,:42 (S/_sky, WIN[weather], WIN[festival]). Chip trời u/live/skyLayer.ts (lớp phủ). Thông báo guideLayer.ts:73 `bellView` (khung riêng `.notices__panel`). Vắng mặt a/farm/ui/components/awayDialog.ts (DLG `--away`, core/_overlays).
- 14: Menu a/farm/ui/screens/menuScreen.ts (S/_world `.menu-screen`, WIN[menu]). Cài đặt screens/settingsScreen.ts + u/components/displaySettings.ts, keySettingsView.ts (S/_settings, S/_world `.keys`, WIN[settings]). Menu tròn u/components/sideMenu.ts (S/_sidemenu, khung riêng).
- 15: Đúng nhịp u/components/rhythmDialog.ts (S/_rhythm, DLG; thẻ ô đất → "🎯 Đúng nhịp"). Câu cá a/aquarium/ui/fishingDialog.ts (296/300 dòng!), fishingScene.ts, fishingLog.ts · S/_aquarium:146-673 · DLG `--rod` · dock "Câu cá".
- 16: kết quả câu fishingDialog.ts:246-271 `.aquarium-rod__result`; Đi nhanh/Về Trại a/adventure/ui/exploreView.ts:137 `renderDone` (`.adventure-ui__done`, màn riêng, `renderRift` dùng chung); Chiến thắng a/adventure/ui/reportView.ts (lớp `.adventure-board`).
- 17 (không dùng khung popup): a/adventure/ui/campView.ts, campCards.ts · S/_adventure:176-720.
- 18 (không dùng khung popup): battleView.ts, battleDock.ts, battleField.ts `turnBar`, battleLog.ts · S/_adventure:723-1343,1523-1690. HUD đã đổi theo decision 062.
- 19: màn tải Phaser (a/farm/scene/prefabs/LoadingScreen.ts); mẹo & bong bóng exploreView.ts:74-86; bản đồ nhỏ exploreView.ts:23; nhãn quái a/adventure/scene/foeMarks.ts:51 (Phaser, màu viết cứng).

## Test bám selector (giữ nguyên)
- unit sideMenu.test.ts đòi chuỗi `.is-reduced-motion .c-sidemenu__panel.is-fresh { animation: none; }` trong S/_sidemenu.scss.
- e2e: away/garden/aquarium (`.c-dialog` + "Trong lúc bạn vắng mặt"); live (`.sky__chip--*`, `[data-screen=festival|weather|merchant]`, `[data-entry]`, `.live__offer`); smoke/world (`.topbar__menu`, `.menu-screen__item`, `.plazabar__btn`); display (`[data-setting]`, `[data-section=access]`); plaza (`[data-section=keys]`, `.keys__message`, đếm `[role=dialog]`); species (`.topbar__nav`, `.collection`); aquarium (`.c-sidemenu__toggle`, `[data-item=expand]`); adventure (`.adventure-ui__fighter|-pick|__prep|__prep-list button|__hub`, `.adventure-explore`, `.adventure-ui__done`).
- Runtime bám: farm/ui/app.ts `.c-dialog`; awayDialog/fishingDialog `closest('.c-dialog__panel')`; `.aquarium-rod__go/__hold`; `[data-inventory-search]`; `.adventure-board__*`; `.adventure-ui__battle [data-unit]`; `data-keep-scroll`, `data-drag-scroll`; dialog.ts dựa `.c-dialog__bar/__badge/__close`. scripts/capture, scripts/anim-review bám `.adventure-ui__*`, `.c-window`.

## Ràng buộc & khoảng trống
- Chuẩn docs/UI_POPUP_STANDARD.md (đã chốt 5 điều); decision 048 (thiết kế gốc); AGENT_RULES §8 (placeholder, không làm art).
- `.aquarium-dialog`, `.adventure-dialog`, `.live*` dùng chung với popup đã chuyển (nhóm 01–06) → kiểm cả hai phía.
- TS ≤ 300 dòng (guard): app.ts 299, fishingDialog.ts 296, battleVm.ts 295, goalsVm.ts 292, battleField.ts 288.
