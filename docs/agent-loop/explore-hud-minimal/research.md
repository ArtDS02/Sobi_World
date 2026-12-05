# Research — explore-hud-minimal (Explore sonnet, 2026-12-05)

## 1. Mẫu dùng lại
- Popover: chuông thông báo `src/ui/goals/guideLayer.ts:73-99` (aria-haspopup/expanded, đóng khi pointerdown ngoài, capture, dòng 57-60); style `src/styles/features/_guide.scss:22-110`. Mẫu cho Menu gộp.
- Toast: `src/ui/components/toast.ts` `createToaster` (`.c-toast`, 1400 ms, tối đa 4, chỉ chuỗi). Chưa có chip có icon.
- Vòng tiến độ: CHƯA CÓ (chỉ `bar()` `viewKit.ts:68`, `.c-bar` trong `hudLevel` `areaHud.ts:32-44`).
- Minimap: `minimap(ctx)` `exploreView.ts:23-36` (lưới CSS `.adventure-mini`, `MINI_COLOUR`, `.adventure-mini__me`), `minimapVm` `exploreVm.ts:162-177` (có sương mù, rương). Hiện chỉ mở bằng `state.showMap` (nút / phím M) trong `.adventure-explore__map`.
- Tooltip trong scene: `src/ui/world/nameTip.ts` (`NameTip.show(name, x, top)`, Phaser), chỉ Garden/Cloud dùng.
- Nút: `roundButton` `viewKit.ts:136` (`.adv-round`, aria-pressed, is-on); `hudNav` `areaHud.ts:58`.
- NPC hướng dẫn: `guideLayer.ts:125` `.npc-button` (`__art`, `__name`); dữ liệu "có điều mới" sẵn ở `noticesVm` (badge dòng 88). guideLayer dùng chung mọi Area.

## 2. Luồng dữ liệu
- HUD trên: `adventureUi.ts:112-126` `renderHud` = `hudPills(hudPill(coin), hudLevel)` + `hudNav(Ra Sảnh, Vật phẩm, Menu)`, nguồn `hudVm(w)` (`campVm.ts`), vẽ vào `.adventure-ui__hud.a-hud` dòng 163 bằng `patch`. inBattle bỏ nav.
- HUD khám phá: `exploreView.ts:38-96` `renderExplore` → `main` (`adventureUi.ts:171`). Cấu trúc `.adventure-explore` > `__top` (`__team` memberBar, `__where` tên/%/`__buttons`) + `__map` + `__event` (`.is-tip`) + `__hint` (`__prompt`, kbd).
- `memberBar` (`exploreView.ts:99`) dùng cả ở `renderRift` (dòng 125) → bản gọn phải là hàm riêng.
- `is-exploring` bật ở `adventureUi.ts:161` (explore && !rift && !report). SCSS `_adventure.scss:731` (main trong suốt, pointer-events none), 1875 (viền tối). Chưa có `.is-exploring .a-hud`. `.a-hud__pills` absolute (`_areahud.scss:14`).
- `data-parts` (`src/ui/dom.ts:61-88`): con giống (isEqualNode) giữ node + listener cũ → con trong layer data-parts chỉ phụ thuộc markup. Phần tạm (chip, hẹn giờ) làm DOM riêng, không qua patch.
- Nhận xu: `logic/events.ts` `ADVENTURE_BATTLE_WON`(coins), `ADVENTURE_CHEST_OPENED`(coins), `ADVENTURE_SWEPT`, `ADVENTURE_RIFT_FLOOR`; toast ở `areas/adventure/feedback.ts:41-111` qua `FeedbackDirector.other`. UI không nhận GameEvent. Đường ngắn: so `hudVm(w).coins` giữa hai lần render trong adventureUi (chip = bộ đếm xu hiện tạm, không phải toast).

## 3. Scene
- Focus: `AdventureScene.ts:68` `focus`, `updateFocus` 245-259 → `deps.report.focus(id)` → `adventureUi.ts:218` `state.focus`. Toạ độ vật: `thingsOf(map)` (ô × `map.tile`).
- Đội trưởng: `Walker.position` (`walker.ts:50`), `leaderTop` (210), `followerSpots()` (215); `scene.move(pos)` → `adventureUi.ts:206`, `lastPos`.
- px thiết kế → canvas: `MapRenderer.screenOf(px)` + `overlayScale()` (`mapRenderer.ts:18-21`), chuyển tiếp `rendererSwitch.ts:97-102`. Cổ điển `classicRenderer.ts:73` trả px nguyên (cần camera `mapCamera.ts`); diorama `dioramaRenderer.ts:221-229` đã có; map2d `map2dRenderer.ts:226` px nguyên, `state()` 277-297 có view/zoom/screenPerPx. Canvas → DOM: `canvas.getBoundingClientRect()`.
- `SceneReport` (`sceneState.ts:69-80`: move, foe, engage, focus, use, exit, warp?) — CHƯA có kênh toạ độ màn hình đội trưởng / vật.

## 4. Ràng buộc
- Decision 031 HUD tím dùng chung (AREA_HUD_ART) → decision 096 bổ sung cho màn khám phá. Decision 039: mẹo lần đầu chờ "Đã hiểu" (`seeTip`, `tipsSeen`), Thắng nhanh mặc định bật, không lưu. Decision 091: Space/phím tương tác vào trận, quái ưu tiên hơn vật (`foePrompt`), nhãn "Space / E" `src/app/areaOverlays.ts:55-56`.
- Guard `scripts/guard/config.mjs:16-18`: areas → core/systems/ui/i18n/content, không chéo Area; ui → core/systems/i18n (ui không import areas/app).
- Selector đang bám HUD (phải giữ hoặc sửa cùng): `tests/e2e/adventure.spec.ts:42,61,119` `.adventure-explore`; `tests/unit/adventureUi.test.ts` gọi `exploreVm`/`minimapVm` (16, 155-161); `scripts/maps/gameForest.ts:94,109,181`, `gameForestSteps.ts:146,151` (`.adventure-explore`, `__prompt` text 'Giao chiến'); `map2dDeep.ts`, `map2dFoeStep.ts`, `map2dStateExit.ts` (`__prompt`); `map2dPilotSave.ts:20,45,139`, `map2dPilotStrip.ts:202` (`.a-hud__nav`, `.a-hud__btn`, `.a-hud__pills`, `__top`); `scripts/capture/adventureShots.ts` (76,185,188,215,238,319), `fxShots.ts:125,127`, `uiShots.ts:219`; `src/app/devMap2d.ts:15` `WALK_HUD_CSS` ẩn `.a-hud__pills` + `__top`, dòng 131 KeyH ẩn/hiện HUD (dev).
- Công cụ chụp màn thật: `scripts/maps/gameForest.ts` + `gameForestSteps.ts` (openGame, shot, here, teleport, strongPig, waitRun).

## 5. Phím
- `src/core/settings/keys.ts:4-34` `CONTROLS` + `DEFAULT_KEYS` (E interact, I inventory, C codex, Esc menu, **H = dock**). `dock` gập dock Garden/Cloud/Aquarium (`src/areas/farm/ui/hotkeys.ts:33`). Adventure không có dock → dùng chung control `dock` cho "ẩn HUD" ở màn khám phá (không thêm phím, không migrate settings).
- M xử lý riêng `adventureUi.ts:243-257` (KeyM → showMap). I → panel inventory, Esc → menu (`hotkeys.ts:31-39`).

## 6. Cài đặt hiển thị
- `renderDisplaySettings` `src/ui/components/displaySettings.ts:169-203`, `options(...)` (mẫu TEXT_SIZES, MAP_VIEWS). Lưu `DisplayPrefs`/`DEFAULT_DISPLAY`/zod `src/core/settings/settings.ts:17-38,59-62,93-99`, `setDisplay` dòng 164 → settings.json (thiết bị, không phải save). Áp dụng `src/app/display.ts:23-30` (dataset trên documentElement). reduceMotion: save `core/save/world.ts:32,110` + prefers-reduced-motion (`adventureUi.ts:85-88`).

## 7. Khoảng trống
Vòng tiến độ / chân dung viền máu; chip +xu; nhớ "đã thấy gợi ý phím" mỗi map (dùng bộ nhớ phiên, không đổi save); hẹn giờ ẩn thẻ sự kiện; bong bóng tương tác trong scene Adventure cho 3 renderer; kênh toạ độ màn hình đội trưởng (né đội, mờ khi đi); Menu gộp popover trong Adventure; NPC 64px + "!" (guideLayer dùng chung → biến thể qua tham số/class); thanh dev gập (`devTools.ts:57-80`, `src/areas/farm/ui/app.ts:82`, `.c-devtools` `_components.scss:555`); chưa có test HUD khám phá.
