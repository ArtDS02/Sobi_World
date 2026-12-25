# U2 v1 — coder report (Chỉ đạo chép từ hand-back; Write tool của coder bị từ chối)
Files: src/core/essence/table.ts (startRefine/collectRefine/tradeEssence/redeemOffer/tableLimits/missingAreas), core/goals/{api,events}.ts, app/goals.ts, config/errors.ts (AREA_LOCKED, TRADE_LOCKED), essence.json + schema (table/trade/counter 6 offers), recipes.json recipe_resonance_sobi, content/i18n/en.json, plaza layout + schema (station table), plaza portals stationViews(infos) (dim + lock until Garden), app/start.ts, ui/essence/{tableVm,tablePanel}.ts, styles/features/_table.scss, popup.ts, farm/ui/panels.ts, ui/goals/{panels,feedback}.ts, i18n vi + en partA/B/E, tests/unit/essenceTable.test.ts (10), tests/e2e/endgame.spec.ts (3 + S_garden/S_mid/S_lit2), docs/ASSET_TODO.md.
Self-check: tsc, eslint, guard (872), assets:check clean; vitest 189 pass (subset); build + playwright endgame.spec 3 passed 2.2 min.
Contract §B2: #1 ✅ plaza_garden · #2 ✅ table_garden · #3 ✅ table_refine + table_collected (sobi 3→4 asserted) · #4 ✅ table_trade_locked + table_trade · #5 ✅ essenceTable.test · #6 ✅ schema test (Admin UI not clicked by hand).
Shots: u2/v1/{plaza_garden,table_garden,table_trade_locked,table_refine,table_collected,table_trade}.png, 1600×900 (Windows scale; inner 1280×720).
Deviations: S_mid/S_lit2 from dev:max-save (WL 100, all zones cleared) — U4 patch adventure.cleared; Table prop borrows prop_shop_stall art (reads "Cửa Hàng"), ASSET_TODO updated; tableLimits in core/essence/table.ts reads table.boost.

## checker
- KẾT QUẢ: XANH
- typecheck, lint, guard, assets:check: exit 0
- npm run test: Test Files 185 passed (185), Tests 2216 passed (2216)
- Lỗi mới: không
- Đỏ sẵn: không

## reviewer (U2 v1)
Verdict: CHUA DAT (UI threshold 100%). Checks: #1 FAIL | #2 PASS | #3 PASS | #4 PASS | #5 PASS (test names present) | #6 PASS (test 'Admin can save a new threshold (4 -> 5)' present; adminModules/content not re-checked).
Defects:
1. plaza_garden.png, Table prop at (880-990, 290-400): it is the shop-stall art with a "Cua Hang" sign, so the player reads it as the Shop. Fix: cover or replace the sign (own art or tint plus a star/resonance emblem, no text) or draw a different placeholder prop (stone table + star). Add ASSET_TODO line.
2. plaza_garden.png, proximity prompt "Xem Ban Cong Huong" at (820-1030, 240-290) overlaps the "Sobi Cloud" sign label, both texts unreadable. Fix: place the prompt above the prop clear of other labels or offset/clamp it, or move the Table so its prompt does not collide with the Cloud sign.
3. (minor) table_trade*.png: "Nhan" row offers the same kind as "Dua" (Sinh Khi in both). Fix: hide or disable the kind chosen in "Dua" within "Nhan".
