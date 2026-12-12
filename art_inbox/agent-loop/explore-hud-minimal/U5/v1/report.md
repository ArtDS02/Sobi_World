# U5 v1 — HUD nhường đường khi đội đi (explore-hud-minimal)

GPU: chụp bằng `--gpu` với `ANIM_GPU=high` (adapter `gpu/chrome`, ghi trong report.json). Swiftshader quá chậm (~10 fps) để đo mốc 0,3 / 1,0 s, nên số dưới đây là máy GPU thật.

## File đã sửa
- src/areas/adventure/ui/exploreHudVm.ts: hàm thuần mờ / né (walkSample, walkFaded, walkHurt, teamHp, touches, leaderBox, dodgedClusters).
- src/areas/adventure/ui/exploreHudMotion.ts (mới): class `is-walking` trên host, né đội từ `marks.leader`, nghe phím đi.
- exploreHudFx.ts, exploreView.ts, exploreHudRight.ts, viewKit.ts: nối motion, `is-dodged` trong markup cụm, nhãn phím Menu theo phím đã đổi (a).
- adventureUi.ts (+ adventureHud.ts mới, tách renderHud cho ≤ 300 dòng): phím control `dock` ẩn/hiện, `is-hud-hidden`, `is-reduce`, `guideShape()`.
- src/core/settings/settings.ts: `DisplayPrefs.hudScale` 80|100|120, zod `.default(100).catch(100)`; không đổi keys.ts / save.
- src/app/display.ts (dataset hudScale), areaOverlays.ts, start.ts (nối dock, controlKey, hudKeyTaken), devMap2d.ts (KeyH dev gộp vào control dock, `pilotIsOpen` nhường).
- src/ui/components/displaySettings.ts + i18n vi/en (hàng Cỡ HUD); src/styles/features/_adventure.scss (khối B5); README adventure.
- scripts/maps/exploreHudShots.ts, exploreHudMeasure.ts, exploreHudWalk.ts (mới): trạng thái U5, đo thẻ lore trong trang, narrow-mini-160.
- tests: exploreHudVm, exploreHudRight, settings, displaySettings (mới).

## Tự kiểm
typecheck (4 project) xanh; eslint file đã sửa sạch; vitest 9 file / 103 test xanh; `npm run guard` xanh. Server 5197 đã tắt.
Báo trước: `foe-marks-30s` (U4) = 33,6 > 31 ở lượt GPU thật (kênh marks của U4, không đổi; cửa sổ 1 s có thêm lần gửi ép khi đổi mục tiêu). Mọi kiểm khác PASS.

## Hợp đồng B5
| # | Trạng thái | Ghi chú |
|---|---|---|
| B5#1 mờ khi đi | ✅ dựng (máu giảm: ⏳ chỉ unit) | diorama + classic: 0,3 s opacity 1; 1,0 s 0,45 (`is-walking` bật ở 602 ms); dừng → 1 sau 119 ms (diorama) / 122 ms (classic); rê chuột lên cụm → 1. "Đi" = đang giữ phím di chuyển (camera giữ đội trưởng đứng yên trên màn nên khung đội trưởng không phản ánh việc đi). Máu giảm: `walkHurt` có unit test, chưa gây máu giảm trong game. |
| B5#2 né | ✅ dựng ở classic cụm đội; ⏳ cụm phải trong game; diorama không xảy ra | classic, cửa sổ 1600×240: khung đội trưởng chạm cụm đội → `is-dodged`, opacity 0,2, pointer-events none; cụm phải giữ 1 / auto. Cụm phải chưa bị chạm trong game (chỉ unit hàm thuần). Diorama: camera giữ đội trưởng quá xa góc, hình học khớp (INFO). Ở 1600×900 đội trưởng luôn ở giữa chiều cao nên né không xảy ra tự nhiên. |
| B5#3 ẩn H | ✅ dựng (dev KeyH ⏳) | H ẩn cụm + chip + NPC (rect null), bấm lại hiện lại, settings localStorage không đổi. NPC ẩn bằng CSS `is-hud-hidden`, KHÔNG qua compact='hidden': guide chỉ vẽ lại khi store đổi, đứng yên bấm lại H thì NPC mất; `guideShape()` vẫn 'compact'. KeyH dev gộp vào control `dock`, `hudKeyTaken` nhường: một lần bấm một việc; chưa chạy pilot map2d mở để thấy. |
| B5#4 cỡ HUD | ✅ dựng | scale80: rộng cụm đội 195,2 (= 0,8 × 244), hudShare 3,38% ≤ 4,0; scale120: 292,8 (= 1,2 × 244), hudShare 6,99% ≤ 8,7; 1024×640 scale120 không cắt mép. settings.json cũ không có hudScale → 100 (unit). |
| B5#5 reduce | ✅ dựng | transition-duration = 0s trên cụm đội, la bàn, chip, thẻ sự kiện, bong bóng; host có `is-reduce`. |
| (a) nhãn phím Menu | ✅ unit; chạy thật chỉ nhãn mặc định I / Esc | chưa đổi phím trong game rồi chụp. |
| (b) khung hẹp | ✅ dựng | 1024×640 s-idle: la bàn 212,8×136,2 (x 799,2; y 12; cách phải 12), bản đồ nhỏ 156,8 ≤ 160, hudShare 8,49%, centerHits 1 (chỉ ghi: ngưỡng là của khung 1600). scale120 ở 1024: hudShare 11,61%. |
| (c) đời thẻ lore trong trang | ✅ dựng | MutationObserver + performance.now trong trang: diorama 6000,2 ms, classic 6003,5 ms (≤ 6300, ±150 PASS). Không cần sửa hẹn giờ; công cụ đo siết ±150 + kiểm ≤ 6300. |

## Số đo khác
s-idle diorama: hudShare 4,95%, centerHits 0 (không thấp hơn U3). s-hidden hudShare 4,35 -> 0,11 -> 4,35.

## Bỏ qua / chưa chắc
- Cụm phải chưa chứng minh né trong game; dev KeyH chưa chạy với pilot mở; máu giảm chỉ unit.
- e2e `tests/e2e/adventure.spec.ts` chưa chạy (checker chạy `npm run check`).

## reviewer
ĐIỂM: 7.5 / 10 (ngưỡng 8 -> CHƯA đạt; C10 đỏ, C8/C9 thiếu bằng chứng)
Kiểm C: 1 ✅ (s-idle hudShare 4,95%, centerHits 0) | 2 ✅ (3 góc, lề 12 px, 1024x640 không cắt, menu trong khung) | 3 ✅ (kính 0,58, lum 0,095, vàng chỉ ở BẬT) | 4 ✅ (viền xanh/đỏ đọc được ở diorama_s-idle) | 5 ✅ (thẻ lore 6000,2 / 6003,5 ms; chip/dải phím giữ từ U1/U3) | 6 ✅ (3 mục, Esc/ngoài/chọn, aria) | 7 ✅ (bong bóng + viên 'Giao chiến' ở s-focus-foe) | 8 ~0,5 | 9 ~0,5 (không có outerHTML Trại/trận/Garden so baseline trong thư mục này) | 10 ❌ (foe-marks-30s đỏ -> script không exit 0; e2e chưa chạy)
B5: #1 ✅ (0,3 s = 1; 1,0 s = 0,45; dừng 119/122 ms; hover = 1; ảnh diorama_s-walk: HUD mờ nhưng nhận ra) | #2 ⚠ chỉ classic cụm đội (opacity 0,2, pe none, cụm phải giữ 1); cụm phải + diorama không chứng minh được | #3 ✅ ẩn/hiện, settings không đổi (diorama_s-hidden sạch; còn chuông 9+) | #4 ✅ 80: 195,2 / 3,38%; 120: 292,8 / 6,99% (≤ 8,7) | #5 ✅ 0s ở 5 phần tử
Việc mở: (a) ⚠ chỉ unit, chưa chụp sau khi đổi phím | (b) ✅ bản đồ nhỏ 156,8 ≤ 160 ở 1024 | (c) ✅ ±150.
Lỗi cần sửa (ưu tiên):
1. foe-marks-30s = 33,6 lần/s > 31 (diorama GPU thật): lần gửi ép khi đổi mục tiêu làm vượt trần B4 (≤ 30/s). Sửa: giới hạn tổng ≤ 30/s kể cả lần ép (gộp vào cùng cửa sổ), chạy lại script tới exit 0. Đây là lỗi thật, không nên nới ngưỡng.
2. diorama_s-scale120 (1600x900): centerHits = 1 — cụm phải rộng tới x 1268,8 < 1280, chen 11 px vào khung giữa 60% (vi phạm KHÔNG ĐƯỢC #3 ở cỡ 120). Sửa: thu bản đồ nhỏ/bề rộng cụm phải ở 120% (hoặc đặt trần rộng) để mép trái >= 1280.
3. s-dodge: cụm phải chưa có bằng chứng trong game (dodge_right chỉ cho thấy đội trưởng xa cụm phải, không né); diorama không bao giờ né. Sửa: thêm ca chụp ép đội trưởng chạm cụm phải (cửa sổ hẹp / teleport sát góc phải) cho classic, ghi cặp is-dodged + opacity 0,2; nếu diorama không thể xảy ra thì ghi rõ trong design là N/A.
4. s-hidden: chuông thông báo "9+" vẫn còn ở góc phải trên (diorama_s-hidden). B5#3 nói ẩn mọi cụm + NPC; chuông là HUD cố định -> ẩn cùng (hoặc ghi chủ đích giữ) và đo lại hudShare (hiện 0,11%).
5. Chưa có bằng chứng: máu giảm -> rõ lại (chỉ unit), nhãn phím Menu sau khi đổi phím (chỉ unit), baseline outerHTML Trại/trận/Garden + e2e adventure.spec.ts. Chạy ở vòng sau trước khi chốt C9/C10.
Ghi chú: s-dodge classic dùng cửa sổ giả 1600x240 (đội trưởng sát cụm) nên chỉ chứng minh logic, chấp nhận. Né mờ 0,2 vẫn còn thấy mờ (nhận ra), đúng thiết kế.

## checker

KẾT QUẢ: ĐỎ (bước e2e 1 — tests/e2e/adventure.spec.ts). Các bước 1–5 của check xanh.

- typecheck: xanh. lint: xanh. guard: xanh (991 file). assets:check: xanh.
- test: xanh, 235 file / 2899 test (kể cả 2 test thời gian của simulation và mutation rate của breedingSim, không cần chạy lại riêng).
- e2e `npx playwright test tests/e2e/adventure.spec.ts`: 1 pass, 1 FAIL.
  - Lỗi mới: `adventure.spec.ts:86` "technologies: the Menu has them, the field kitchen lets the party carry a ration into a run". `expect(locator('.plazabar')).toBeVisible()` timeout 30 s, locator luôn "hidden" (dòng 91).
  - Chạy lại riêng test này: vẫn đỏ, nên không phải flake.
  - Không nằm trong đỏ sẵn của AGENT_LOOP §6. Nguồn `.plazabar`: `src/areas/farm/ui/components/plazaBar.ts`, `src/styles/features/_world.scss` (cả hai không nằm trong danh sách file bẩn; chưa xác định nguyên nhân).
- Chưa chạy: `npm run build` + smoke, và e2e dock/settings/display (dừng ở lỗi mới theo brief).
