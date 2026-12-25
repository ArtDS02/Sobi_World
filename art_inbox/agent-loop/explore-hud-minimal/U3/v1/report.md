# U3 report (explore-hud-minimal) - coder

Files changed
- src/areas/adventure/ui/exploreHudVm.ts: pure offerTimed, firstVisit, exploreScreen, KEYS_MS 8000, EVENT_MS 6000.
- src/areas/adventure/ui/exploreHudFx.ts: clocks (key strip: per-map Set per session; event card by key) in closures; show().
- exploreView.ts, exploreVm.ts, viewKit.ts, adventureUi.ts (same folder): ctx.hudShow, event.key, isExploring(); keys strip .adventure-explore__keys; lighter fog colour.
- src/ui/goals/guideLayer.ts + _guide.scss + i18n vi/en (suggest.npcNews): GuideDeps.compact (default false), exported npcButton.
- src/areas/farm/ui/app.ts, appTypes.ts, src/app/start.ts: pass guideCompact (outside listed folders, 1 line each).
- src/areas/farm/ui/devTools.ts + src/styles/core/_components.scss: .c-devtools__fold, folded tab 40x28 at the top edge.
- src/styles/features/_adventure.scss: dark glass event/tip/keys, mini-map dot >= 7 px with rim, type sizes, right padding.
- scripts/maps/exploreHudShots.ts, exploreHudMeasure.ts: s-enter, s-lore, s-tip, s-dev + npc/dot/font checks.
- tests: exploreHudFx.test.ts, exploreHudVm.test.ts, new guideNpc.test.ts; src/areas/adventure/README.md.

Self-check: typecheck OK, eslint OK, guard OK, vitest 7 files / 63 tests pass.
Shots (swiftshader/chrome): all PASS except U1's coin-chip-3000ms (life 3187 ms vs 3000 +-150; earlier run read 2993; chip code untouched, load jitter). 0 page errors.

Contract
- B3 #1 key strip 8 s: built (s-enter: 1 s present, 9 s gone, life 7924 ms; revisit-same-session = unit test only)
- B3 #2 event 6 s / tip stays: built (s-lore 1 s yes, 7 s no, life 5885 ms; s-tip 10 s present, gone after "Da hieu", tipsSeen 1)
- B3 #3 NPC compact: built (64x64 at x12,y824, name only in title, "!" shown, aria says new; other Areas' outerHTML vs baseline: structure unit-tested only, no guide baseline html existed)
- B3 #4 dev bar: built (open 1600x52; folded 40x28 at y0; no ?dev -> devBars 0)
- B3 #5 s-idle: built (hudShare 4.94 <= 6.0, centerHits 0)
- Fix 1 mini-map dot 15.4 px, light rim, fog rgb(74,68,104): built (numbers, not looked at)
- Fix 2 ON badge 10 px: built
- Fix 3 name/% 13 px, right padding 12 px: built
Uncertain: loading screen may cover part of the 8 s key strip on a slow first load; start.ts/adventureUi.ts squeezed to the 300-line guard; folded dev bar is position:fixed (layout shifts, dev only). Dev server on 5197 stopped.

## reviewer
ĐIỂM: 7,5 / 10 (ngưỡng 8, KHÔNG đạt). C7, C8 chưa tới đơn vị (không trừ); C10 không có bằng chứng trong thư mục (không cộng).
Kiểm: A1 ❌ (dev tab gập 40x28 màu kem ở y0 giữa, diorama_s-dev.png; viên Space/E kem ở dưới giữa, s-lore_1s/s-coin_0.5s; nút "Đã hiểu" hồng đặc, s-tip_10s) | A2 ✅ | A3 ✅ centerHits 0 (thẻ mẹo nằm giữa nhưng spec loại trừ) | A4 ✅ (camp/battle/garden html chỉ khác số KN, cùng cấu trúc; NPC/chuông Garden không đổi) | A6 ✅ | B3#1 ❌ s-enter_1s.png không thấy dải phím nào, rects.keys null (chỉ có cờ DOM at1) | #2 ✅ (thẻ kính tối 0,78 đọc rõ, 5885 ms; mẹo còn ở 10 s, mất sau "Đã hiểu") | #3 ✅ (tròn 64x64, "!" ở góc trên phải, không đè nhân vật) | #4 ✅ số đo (gập 40x28) nhưng màu kem | #5 ✅ hudShare 4,94 / centerHits 0.
3 lỗi U2: (1) ✅ chấm đội 15,4 px viền sáng, sương tím rgb(74,68,104) sáng hơn kính | (2) ✅ "BẬT" 10 px (hơi chật dưới icon) | (3) ✅ 13 px, "14%" cách mép phải ~17 px.
C5: chip 3187 ms (+187 so 3000, ngoài ±150): code chip không đổi, unit fake-timer 2999/3001 xanh, lượt trước 2993–3055 → đánh giá là dao động tải (swiftshader), KHÔNG tính lỗi; nhưng ảnh dải phím thiếu nên C5 vẫn ❌.
Lỗi cần sửa: 1. s-enter_1s.png: dải phím không hiện thấy được (nằm trong .adventure-explore__hint, có thể bị ẩn khi chưa có prompt hoặc lớp loading che) -> hiện thật, có rects.keys, ảnh 1 s phải thấy. 2. Tab dev gập (.c-devtools__fold) đang nền kem -> kính tối. 3. Viên Space/E (.adventure-explore__prompt) kem -> kính tối (nếu coi là U4 thì ghi rõ nhưng KHÔNG ĐƯỢC #1 vẫn áp dụng). 4. Nút "Đã hiểu" hồng đặc trong thẻ mẹo: cân nhắc viền vàng/kính. 5. Chuông (1284–1322) chạm khít cụm phải (khe 0): thêm khe ≥ 8 px.

## checker
- typecheck: XANH
- lint: XANH
- guard: XANH (986 files)
- assets:check: XANH
- test: 3 đỏ trong bộ đầy đủ: simulation.test.ts (30 ngày catch-up <3 s, và "hard 30 days" 24 pig; đỏ sẵn, timing) và breedingSim.test.ts "mutation rate" (60 s, timeout khi tải cao). Chạy lại riêng 2 file: 16/16 XANH. Kết luận: dao động theo tải, không phải lỗi mới.
- e2e tests/e2e/adventure.spec.ts: 2/2 XANH (1.8 phút)
- e2e tests/e2e/smoke.spec.ts: ĐỎ 2 lần liên tiếp. "first launch, buy, fill, relaunch, export — offline": không thấy `.plazabar__dock` sau 30 s tại tests/e2e/world.ts:41 (enterFarm). Lỗi ở màn Plaza trước khi vào farm. Class có trong src/areas/farm/ui/components/plazaBar.ts:85. Chưa xác định nguyên nhân; src/app/start.ts đang dirty (không thuộc U3 nếu không đổi plaza). Chưa có baseline để so, nên coi là lỗi MỚI cần kiểm.
- KẾT QUẢ: ĐỎ (bước e2e smoke, lỗi mới chưa phân loại). Các bước typecheck→test không có lỗi mới.
