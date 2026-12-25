# endgame-seal U1 (pilot, logic) - report v1

Files changed (why)
- content/shared/items.json, content/schemas/vocab.ts, content/schemas/ids.generated.ts: 5 ess_* items, category ESSENCE (npm run content:ids).
- content/shared/essence.json, content/schemas/shared/essence.ts, src/core/config/{essence,content}.ts: rules (threshold 4, points per action), loaded.
- src/core/essence/{state,pulse,settle,events}.ts: bars, point rules, advanceEssence (week pay), ESSENCE_GAINED -> essence.gained.
- src/core/seal/state.ts: empty seal block + schema only (no Altar logic).
- src/core/save/{world,migrate}.ts: v14, step 13 (essence + seal defaults). src/core/events.ts + docs/ARCHITECTURE.md §7: 10 new world events + payload fields.
- src/core/goals/{settle,api,events}.ts: advanceEssence in settleWorld; Codex discovery skips ESSENCE; GoalsEvent += EssenceEvent.
- src/app/goals.ts: Codex item kind skips ESSENCE. src/systems/valuation/market.ts: ESSENCE -> null. inventoryScreen.ts: category art for ESSENCE.
- areas garden/cloud/aquarium/farm (events, plants, worldEvents, sellPig, petPig): payload only (fertilized, hybrid, perfect, record, hearts, isPet, batches, show.placed).
- src/ui/goals/feedback.ts + src/i18n (vi, en partC/partD/new partE): toast and 5 item names/desc, category label.
- scripts/admin/contentCatalog.ts: group "Tinh chất & Phong ấn" + essence.json def.
- tests: new essence.test.ts (10), essenceItems.test.ts (3); saveVersions +2 (v13->v14, real v10->v14); updated worldEvents (31->41), garden/liveWorld (13->14), cloud (batches), bond (hearts), phase11 (ESSENCE exempt from "2 uses" until U2/U4), e2e live/species schemaVersion 11->14 (not run).

Self-check: tsc (npm run typecheck, all 4 projects) clean; eslint on changed files clean; npm run guard OK; assets:check OK; full vitest 184 files / 2206 tests pass (before/after fixes of 9 stale tests).

Contract (§B1)
#1 carry remainder ✅ dựng (essence.test carries remainder)
#2 garden 3 plots = 3 life ✅ dựng
#3 rhythm perfect ✅ dựng (event level; the action sets perfect = score >= perfectAt, not run in an e2e)
#4 cloud flowers + potion batches ✅ dựng
#5 aquarium 1 / 2 / 3-4 / tank +1 ✅ dựng
#6 bond sold / show ✅ dựng
#7 pet week ✅ dựng
#8 simulate / 30 days offline ✅ dựng (events + GOALS.settle +30d; saveVersions AREAS.advance 30d keeps points)
#9 save v13->v14 + real v10 -> v14 ✅ dựng
#10 essence.gained kind/amount/source + WORLD_EVENT_TYPES totality ✅ dựng

Regression: removing the Codex filter in settle.ts -> essence.test "through settleWorld" red (tried). Removing the advanceEssence call -> same test red (tried). Not tried: other mutations.

Uncertain / notes
- potion.brewed gains `batches` (first output only, others 0) so multi-output recipes do not double count.
- Bond essence (sold/show/petWeek) goes straight into the bag; only life/tide/sky have bars.
- PIG_SOLD only carries `hearts` when > 0 (keeps old event shapes). Aquarium fish sale has no hearts (0 essence).
- Missing icons ui_item_ess_* are not in the manifest (assets:check passes); add to docs/ASSET_TODO.md in the UI units. e2e specs not run.
- package-lock.json was already modified before this unit; untouched by me.

## checker

- Kết quả: XANH (bước 1–5 không lỗi mới; không có đỏ sẵn cần bỏ qua).
- typecheck: exit 0.
- lint: exit 0.
- guard: exit 0 — architecture OK, 869 files checked.
- assets:check: exit 0 — OK.
- test: exit 0 — 184/184 files, 2206/2206 tests passed (nằm trong 12 phút).
- content:fmt --check: không có cờ check (scripts/content/fmt.ts bỏ qua tham số, luôn ghi lại file tại chỗ khi khác định dạng). Chạy kết quả: exit 0, không in dòng "formatted" nào nên không file nào bị ghi lại.
- Không sửa file mã nguồn.
