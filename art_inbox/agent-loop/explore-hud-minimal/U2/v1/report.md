# explore-hud-minimal U2 v1 - report

Files changed
- src/areas/adventure/ui/exploreHudRight.ts (new): compass cluster `__where` (name + %, blessing icons, small map button, 3 round 40 px buttons, Menu list).
- src/areas/adventure/ui/exploreHudMenu.ts (new): Menu open/close controller (Esc + press outside on capture, only while open; pick -> openPanel / leave).
- src/areas/adventure/ui/exploreHudVm.ts: HUD_MENU_ITEMS, hudMenuTarget, closesMenu; hudSections nav = false while exploring.
- src/areas/adventure/ui/exploreView.ts, viewKit.ts, adventureUi.ts (UiState.hudMenu, ViewCtx.hudMenu, wiring; 299 lines): new cluster, no `.a-hud__nav` on the map.
- src/styles/features/_adventure.scss: compass/button/menu/big-map glass rules (under `.adventure-ui.is-exploring`) + bell moved to the compass's left edge on the exploring screen only.
- src/i18n/vi.ts, src/i18n/en/partC.ts: hud.pct/quick/on/menu/openMap/menuItems.
- src/app/devMap2d.ts (WALK_HUD_CSS keeps the 3 buttons + list visible), scripts/maps/map2dPilotSave.ts + map2dPilotStrip.ts (leave / bag through the Menu).
- scripts/maps/exploreHudShots.ts + exploreHudMeasure.ts: `--size`, states s-menu, s-map, s-hp-mixed, edges, shareTeamRight.
- tests/unit/exploreHud.test.ts, exploreHudDom.ts, exploreHudRight.test.ts (new); src/areas/adventure/README.md; docs/ASSET_TODO.md (settings icon placeholder = menu icon).

Self-check: npm run typecheck OK (incl. scripts); eslint changed files OK; vitest exploreHud* + adventureUi: 5 files / 43 tests pass; npm run guard OK. Shots exit 0, 0 page errors, all checks PASS (1600 and 1024x640). Dev server 5197 stopped; 5173 untouched.

Contract table
- B2 #1 s-idle right cluster <= 280x200, right/top <= 16, no .a-hud__nav, old map button gone, click mini / M opens big map: DUNG (where 262x171.6 at x1326 y12 -> right 12, top 12; navCount 0; s-map: click opens, M closes, M opens).
- B2 #2 quick win aria-pressed, gold border + BAT badge, default on: DUNG (pressed "true", border rgb(242,193,78), badge "BAT"; not saved).
- B2 #3 Menu aria-haspopup/expanded, role=menu, 3 items with keys, closes on Esc / outside / pick, inside frame: DUNG (s-menu all PASS; menu rect 190x116 at x1397 y188.6, right gap 13; picking Vat pham opens the bag panel). "Ra Sanh" -> leave covered by unit test (hudMenuTarget + pick) and the pilot scripts' selectors, not clicked live (it would leave the trip).
- B2 #4 hudShare (team + right) <= 5.7, centerHits 0: DUNG with a reading note: shareTeamRight 4.62% (top + where + bell); whole-HUD hudShare 6.39% because it also counts the hint line + NPC card (U3's); centerHits 0.
- B2 #5 decision 096: already exists, not touched.
- (a) s-hp-mixed: DUNG (3 pigs: is-hp-high leader, is-hp-mid orange 4.000/9.999, is-hp-low is-down grey 0/9.999; diorama_s-hp-mixed.png).
- (b) 1024x640 s-idle + s-menu: DUNG (top cluster left 12 / top 12, compass right 12 / top 12, menu right 13; nothing cut; hint left/right 291.5). The 1600-frame ceilings (2.0% top share, middle-60%) are not applied at 1024: centerHits is 1 there (compass left edge x750 and bell x708 lie inside x205-819, unavoidable for a 262 px corner in 1024 px), recorded as "measured only". 1024 shares: shareTeamRight 10.15, hudShare 14.03.

Measures (1600x900, report.json): top 244x80 at 12,12 (shareTop 1.36); where 262x171.6; bell 38x38 at x1284 y12 (left of compass, outside the middle zone); big map 448x286 at x1140 y202; glass alpha 0.58 lum 0.095 (menu 0.78).

Skipped / uncertain
- Not re-run after the last scss edit: s-coin, s-map, s-camp, s-battle, s-garden, s-hp-mixed (the first full 1600 run was all PASS; the last edit only moved the bell, so s-idle + s-menu were re-shot at both sizes). markup-camp/battle/garden matched baseline in the full run.
- Menu key labels come from DEFAULT_KEYS (not the player's rebinding); the bell move uses `:has(.adventure-ui.is-exploring)` (Chromium/Electron). The bell move stands in for U3's compact bell variant.
- Settings entry reuses the menu icon (ASSET_TODO line added).

## reviewer
ĐIỂM: 8.0 / 10 (ngưỡng 8, đạt sát ngưỡng). Chuyển động tối đa 1,5 (chỉ ảnh đơn); U3/U4/U5 chưa tới đơn vị, không trừ.
Kiểm: A1 thẻ kem ❌ (thẻ NPC "Hiệp Sĩ Heo Dũng Cảm" góc dưới trái và dải phím giữa dưới còn kem sáng ở diorama_s-idle.png; thuộc U3, ghi nhận) | A2 ✅ không cắt mép 1600 và 1024 | A3 ✅ 1600 (centerHits 0), 1024 đo riêng | A4 ✅ markup camp/battle/garden chỉ khác số KN trong title (dữ liệu), không đổi cấu trúc | A5/A6 ✅ | token kính ✅ (tối mờ, vàng chỉ ở BẬT). B2#1 ✅ cụm phải 262x172 ở 12/12, không còn nav, bản đồ mở được | #2 ✅ viền vàng + "BẬT" thấy được nhưng chữ rất nhỏ (~7 px) | #3 ✅ Menu 3 mục + phím, trong khung, không cắt (s-menu 1600/1024) | #4 ✅ shareTeamRight 4,62% | #5 ✅ decision có sẵn | (a) ✅ s-hp-mixed: xanh / cam / xám is-down | (b) ✅ lề 12 px ở 1024. Không còn 3 nút vuông tím; chuông không đè cụm (cạnh trái cụm phải).
Lỗi cần sửa (ưu tiên):
1. diorama_s-idle.png, 1024x640/diorama_s-idle.png: bản đồ nhỏ ~195x110 đọc được ở mức "có chỗ để biết", sương mù tối đồng màu nền kính nên khó phân biệt ô chưa khám phá với viền; chấm đội đỏ ~5 px và ô cổng tím nhỏ. Sửa: tăng chấm đội lên ≥ 7 px + viền sáng, ô sương mù sáng hơn nền kính một chút.
2. Cùng ảnh: nhãn "BẬT" ~7 px, khó đọc; tăng ≥ 9 px hoặc chuyển thành dấu rõ hơn.
3. diorama_s-menu.png: mục "Cài đặt / Lưu" dùng đúng icon hamburger của nút Menu (nhầm lẫn); đổi sang icon khác (hoặc bánh răng) khi có, tạm giữ nhưng ghi ASSET_TODO đã có.
4. Tên khu + "%": đọc được nhưng chữ ~11 px, "0%" nhỏ sát mép phải; nới cỡ chữ lên 12–13 px.
5. 1024x640: centerHits = 1 (cạnh trái cụm phải x750 và chuông x708 lấn khung giữa 205–819). Đánh giá: chấp nhận được (khung hẹp, cụm 262 px = 25% bề rộng; phần lấn chỉ ~69 px trên vùng y 12–184, không che nhân vật), nhưng hudShare 14% là nặng. Đề xuất để ghi nhận sau: dưới 1100 px bề rộng thu cụm phải còn ~0,8 (minimap ≤ 160 px) hoặc gộp chuông vào trong cụm. Không bắt buộc ở v1.
6. s-coin, s-camp, s-battle, s-garden, s-map, s-hp-mixed chưa chụp lại sau lần sửa scss cuối (coder tự ghi); v2 cần chạy lại toàn bộ.
Chưa tới đơn vị: dải gợi ý phím, thẻ NPC hướng dẫn, thẻ sự kiện (U3); bong bóng (U4); mờ/né/ẩn/cỡ (U5).

## checker
- typecheck: XANH
- lint: XANH
- guard: XANH (986 files)
- assets:check: XANH
- test: XANH — 231 file / 2859 test pass; simulation.test.ts:104 pass trong lần chạy này (không cần chạy lại riêng).
- e2e `npx playwright test tests/e2e/adventure.spec.ts`: XANH — 2 passed (50.5s)
- Lỗi mới: không. Đỏ sẵn: không gặp.
- FPS / ảnh: không áp dụng (brief không yêu cầu).
