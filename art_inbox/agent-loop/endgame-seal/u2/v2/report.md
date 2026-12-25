# endgame-seal U2 v2 (vong 2)
Sua: (1) prop Ban doi sang `prop_crate_wood` (khong chu) thay `prop_shop_stall`; ASSET_TODO ghi lai. (2) doi vi tri sang x0.515 y0.665 (giua hai cot den, san da trong): loi nhac "Xem Ban Cong Huong" khong de nhan nao (da xem anh). (3) hang "Nhan" an loai dang chon o "Dua" (7 nut thay vi 8).
File: content/plaza/layout.json, content/i18n/en.json, docs/ASSET_TODO.md, src/ui/essence/tablePanel.ts, tests/e2e/endgame.spec.ts (anh ra v2, hover moi).
Tu kiem: tsc sach; eslint file sua sach; vitest essenceTable + adminModules + i18n + content = 126 pass; guard OK; assets:check OK; build + `npx playwright test tests/e2e/endgame.spec.ts` = 3 pass (2.1 phut).
Anh: art_inbox/agent-loop/endgame-seal/u2/v2/{plaza_garden,table_garden,table_trade_locked,table_refine,table_collected,table_trade}.png
Hop dong: #1 dung (plaza_garden v2: prop khong chu, loi nhac khong de nhan) | #2-#6 dung nhu v1 (chay lai, xanh).
Luu y: anh 1600x900 (ty le 16:9, do scale man hinh Windows); Altar thuoc U4.

## checker
- typecheck: XANH (exit 0)
- lint: XANH (exit 0)
- guard: XANH (872 files, architecture OK)
- assets:check: XANH
- test: XANH — 185/185 file, 2216/2216 test (105.6s)
- Lỗi mới: không. Đỏ sẵn: không.

## reviewer v2
Verdict: DAT. #1 PASS | #2 PASS | #3 PASS | #4 PASS | #5 PASS (test names checked in v1, unchanged) | #6 PASS (same).
Fix 1 (prop without text): plaza_garden.png shows a plain wooden crate with no text, no Dai. PASS.
Fix 2 (prompt overlap): "Xem Ban Cong Huong" sits on the plaza stones, clear of the Sobi Cloud sign. PASS.
Fix 3 (Nhan row hides the Dua kind): in table_trade.png Dua=Sinh Khi, Nhan lists only Thuy Trieu / Bau Troi / Gan Bo. PASS. Trade 7->4 life, 6->7 tide still correct.
Other checks unchanged: garden lock line + 6 counter rows + dimmed rows; refine 1/3 with bright Thu, Sobi 3->4; trade lock icon + "Thap An Mam de mo". Panel in frame, no cut text.
Remaining (minor, no effect on score): the crate reads as a plain crate rather than a table; replace with real art in GD14 (ASSET_TODO).
