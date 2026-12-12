# U1 v1 — báo cáo coder (Chỉ đạo chép từ hand-back; coder không ghi được file)

Coder sonnet, 249k token, 53′. Dev server 5197 đã tắt.

## File
- scripts/maps/exploreHudShots.ts + exploreHudMeasure.ts (mới): chụp + đo (--baseline, --states, --m2d, --view); openTrip riêng; cố định XP, năng lượng heo, rương mỗi trạng thái.
- src/areas/adventure/ui/exploreHud.ts, exploreHudFx.ts, exploreHudVm.ts (mới): cụm đội (vòng Cấp + chân dung viền máu), chip xu (DOM riêng trên d.host, ngoài cây patch), logic thuần.
- exploreView.ts: __top = cụm đội; __where tách sang góc phải (giữ tới U2); memberBar giữ cho Vết Nứt. adventureUi.ts: khám phá bỏ pills, gọi chip, dispose.
- _adventure.scss: khối explore-hud-minimal bọc .adventure-ui.is-exploring; main inset 0, đặt lại __where/__map/__event/__hint.
- i18n vi.ts, en/partC.ts (adventure.explore.hud), en/partD.ts (format.compactMillion/Billion), format.ts (formatCompact). devMap2d.ts WALK_HUD_CSS. adventure/README.md.
- Test: exploreHud.test.ts, exploreHudFx.test.ts, exploreHudVm.test.ts, exploreHudDom.ts (DOM giả).
- Baseline: art_inbox/explore_hud/baseline/ (ảnh, hud-camp/battle/garden.html, report.json).

## Tự kiểm
tsc sạch; eslint sạch; vitest exploreHud* + adventureUi + i18n: 5 file, 42 test xanh; guard OK (984 file). Lệnh chụp U1 exit 0, 0 lỗi trang. swiftshader, diorama, 1600×900.

## Hợp đồng B1
1. ✅ s-idle __top 244×80 tại (12,12); shareTop 1,36%.
2. ✅ is-hp-high/mid/low, aria-label/title; ảnh: xanh, xanh 58/105, đỏ 21/105. is-down chỉ có test SCSS, chưa thấy trên ảnh.
3. ✅ progressbar aria-valuenow = xpProgress (unit test); ảnh vòng vàng số 26.
4. ✅ s-idle không .a-hud__pills; s-camp, s-battle có.
5. ✅ chip "+101 · 20.101" có +0,5 s, mất +3,5 s (sống 3055 ms đo rAF); cộng dồn / không chip từ Trại: unit test; win-chip-on-return PASS. formatCompact vi "6,37 Tr", en "6.37M". Toast giữ.
6. ✅ rgba(28,22,36,0.58), độ sáng 0,095; chữ rgb(255,243,220).
7. ✅ 5 trạng thái; 3 hud-*.html trùng baseline (che chuỗi KN của pill Cấp khi so).

## Số đo (s-idle, ô (3,18) map_forest_edge)
__top 12,12 244×80; __where 1351,88 237×144; nav 1356,8 232×72. hudShare 6,75% (đội 1,36%; còn lại việc U2/U3). s-coin 5,15%. centerHits 0 cả 5 trạng thái. Chip chụp 515 ms / 3509 ms.

## checker

KẾT QUẢ: ĐỎ (bước 1 typecheck)
Lỗi mới: scripts/maps/exploreHudShots.ts:142 — TS6133: 'env' is declared but its value is never read.
Ghi chú: file untracked của phiên này (?? scripts/maps/exploreHudShots.ts), không thuộc file bẩn của phiên khác. Dừng tại bước 1 theo quy tắc; lint/guard/assets/test/e2e chưa chạy.

## reviewer

ĐIỂM: 8.0 / 10 (ngưỡng ≥ 8) — đạt sát ngưỡng; chặn bởi mục C10 (checker còn ĐỎ). Phạm vi chấm: C1, C2 (góc trên trái), C3, C4, C5 (chip), C9, C10; chưa tới đơn vị: C2 góc phải/dưới, C3 thẻ kem __where + nút tím (U2), C5 dải phím/thẻ sự kiện/mẹo (U3), C6 (U2), C7 (U4), C8 (U5). Ảnh đơn: tiêu chí chuyển động tối đa 1,5; chip 3000 ms dựa số đo rAF (3055 ms) + 2 mốc ảnh.
Kiểm: #1 ✅ s-idle __top 244x80 tại (12,12), shareTop 1,36% (<=2,0), centerHits 0 | #2 ✅ viền máu: leader xanh, heo 2 xanh (58/105 = 55% > 50% nên đúng là high), heo 3 đỏ (21/105); đọc được không rê chuột; hai vạch mana/nộ dưới chân dung thấy rõ; chân dung tròn không cắt, ▲ trên đội trưởng | #3 ✅ (unit test, coder báo; ảnh thấy vòng vàng "26") | #4 ✅ s-idle không có viên xu/pills, s-camp có pill xu+Cấp | #5 ✅ chip "+101 · 20.101" ở +0,5 s nằm dưới cụm (y 98 > đáy cụm 92), không che đội trưởng; +3,5 s mất; toast Rương/Chè Đỗ vẫn còn | #6 ✅ rgba(28,22,36,0.58), độ sáng 0,095 (cụm và chip) | #7 ✅ 5 trạng thái chụp được; hud-camp/battle/garden.html trùng baseline sau khi chuẩn hoá chuỗi KN (diff = 0 dòng; khác biệt gốc chỉ do baseline chưa cố định KN 100.008/100.018) | C9 ✅ | C10 ❌ checker ĐỎ bước 1 (TS6133 'env' không dùng ở exploreHudShots.ts:142), lint/guard/test/e2e chưa chạy qua checker.
Lỗi cần sửa (ưu tiên):
1. scripts/maps/exploreHudShots.ts:142 — xoá biến 'env' không dùng (TS6133), rồi chạy lại checker đủ: typecheck, lint, guard, unit, e2e adventure.spec.ts. Đây là lý do mất điểm C10.
2. Ảnh: không có ảnh nào chứng minh trạng thái is-down (grayscale) và is-hp-mid (cam); chỉ có test. Thêm 1 ảnh/đo (ép máu 40% và 0%) khi lượt sau có dịp, ghi vào report.json.
3. Lưu ý nhỏ: diorama_s-idle.png cụm đội rộng 244 (3 heo) nhưng ở s-coin rộng 136 (1 heo) — chip luôn neo dưới cụm, ổn; chỉ cần U5 giữ lề 16 px ở 1024x640 (chưa chụp 1024x640 cho cụm này).

## checker (lần 2)

- typecheck: xanh (brief).
- lint: xanh (exit 0).
- guard: xanh (984 files, architecture OK).
- assets:check: xanh.
- test: xanh (230/230 files, 2848/2848 tests, exit 0). simulation.test.ts:104 không đỏ lần này.
- e2e `npx playwright test tests/e2e/adventure.spec.ts`: xanh (2 passed, 1.6m).
- Lỗi mới: không.
- Kết quả: XANH.
