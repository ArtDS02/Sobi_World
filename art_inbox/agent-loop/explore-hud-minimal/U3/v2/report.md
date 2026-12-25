# U3 v2 report (explore-hud-minimal) - coder

Files changed (v2, on top of v1)
- src/areas/adventure/ui/exploreHudFx.ts: the key strip's 8 s clock counts only while the map is seen. The page under the loading screen is `inert`, so the clock waits under it, and a strip already running when the cover falls (the first render beats the 140 ms travel delay) starts over in full when it lifts. A MutationObserver watches `inert`.
- src/styles/features/_adventure.scss: Space/E prompt on dark glass (class and 'Giao chiến' kept), "Đã hiểu" glass with a 2 px #f2c14e rim, bell at right 288 px (was 278).
- src/styles/core/_components.scss: folded `.c-devtools__fold` on dark glass (token A).
- scripts/maps/exploreHudShots.ts + exploreHudMeasure.ts: WATCH times the last showing; keys measured at 1 s; afterCover; bellGap; glass checks for prompt/fold/tipOk/keys.
- tests/unit/exploreHudDom.ts (fake inert/closest/MutationObserver), exploreHudFx.test.ts (+2 tests: clock waits under the cover; restarts in full).

Self-check: npm run typecheck OK, eslint (changed files) OK, vitest exploreHudFx/Vm, guideNpc, adventureUi 4 files OK (fx 12/12), guard OK.
Shots v2 (swiftshader/chrome): 61 checks, 0 FAIL, 0 page errors, 13 states. Ran as 2 batches merged into one report.json because the single full run went over 10 min (killed at s-battle while typecheck ran alongside). 1024x640 s-idle: 20 PASS.

| # | Bug | |
|---|---|---|
| 1 | Key strip at 1 s | ✅ rects.keys {x580.5,y859.3,w438.9,h28.7}; s-enter_1s.png shows it; at1 true, at9 false; life 8007 ms; starts 13 ms after the loading screen lifts (shows 2 = cut by the cover, then shown again in full) |
| 2 | Dev tab glass | ✅ fold bg rgba(28,22,36,0.58), lum 0.095, 40x28 at y0 |
| 3 | Space/E prompt glass | ✅ bg rgba(28,22,36,0.78) (s-battle_prompt), 'Giao chiến' found |
| 4 | "Đã hiểu" glass + gold | ✅ bg rgba(28,22,36,0.58), gold rim (s-tip_10s.png) |
| 5 | Bell gap | ✅ bellGap 10 px (bell x1274-1312); centerHits 0 at 1600x900 |
| 6 | e2e smoke red (checker) | ✅ green: 1 passed (22 s) after rebuilding dist. Cause: dist/ dated 2026-12-02 22:37, older than U1/U2/U3 (it had no U3 code), so smoke launched a stale build. Not caused by the U3 diff, and no code change was needed |

Numbers: hudShare 4.95 (s-idle), centerHits 0, coin chip 3018 ms, lore card 5998 ms, tip still there at 10 s and gone after "Đã hiểu".
Uncertain: rebuilding dist/ + dist-electron/ (vite build) replaced the stale bundle; the bell gap assumes the compass stays 266 px wide (right offset is a fixed px value). Dev server 5197 stopped.

## reviewer
ĐIỂM: 9,0 / 10 (đạt >= 8). C7, C8 chưa tới đơn vị; C10 chờ checker (không trừ).
Kiểm: 5 lỗi v1 đều hết. (1) s-enter_1s thấy dải phím kính tối dưới giữa (580x859, 439x29), sống 8007 ms, 9 s mất | (2) tab dev gập kính tối 40x28 | (3) viên Space/E kính tối ở s-lore_1s | (4) "Đã hiểu" kính + viền vàng, đọc rõ, mẹo còn ở 10 s | (5) chuông x1274, khe 10 px.
Không thụt lùi: hudShare idle 4,95 (<= 6,0), centerHits 0; chấm đội 15,4 px, chữ 13/13/10; NPC 64x64 "!" không đè nhân vật; thẻ sự kiện kính 5998 ms; chip 3018 ms (lượt này nằm trong dung sai); camp/battle/garden html chỉ khác số KN; 1024x640 không cắt mép.
Lỗi còn lại (nhỏ): 1. Dải phím chữ nhỏ trên nền kính trong vùng cỏ sáng, hơi mờ (s-enter_1s). 2. Huy hiệu hệ kem trên đầu quái (s-lore_1s) là phần thế giới, thuộc U4, không trừ. 3. Hộp dev gập trượt khỏi layout (fixed) chỉ ở ?dev.

## checker
- KẾT QUẢ: XANH (không có lỗi mới)
- typecheck: xanh (exit 0)
- lint: xanh
- guard: xanh
- assets:check: xanh
- test: xanh — 232 file, 2870 test pass (kể cả simulation.test.ts và breedingSim.test.ts)
- e2e adventure.spec.ts: 2/2 pass
- Build trước smoke: `npm run build` (typecheck && vite build && vite build --config vite.electron.config.ts), exit 0. Smoke chạy build production (dist-electron/main.cjs + dist/), không dùng dev server.
- e2e smoke.spec.ts: 1/1 pass
- Đỏ sẵn: không có trong lượt này.
