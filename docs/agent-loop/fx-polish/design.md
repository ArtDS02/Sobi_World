# fx-polish — nâng thẩm mỹ mọi hiệu ứng môi trường / phản hồi (không phải skill trận) theo nguyên tắc hình của chuẩn VFX

Thước: **thước ambient 5×2** (§A.1), ngưỡng mỗi đơn vị **≥ 7 VÀ ≥ điểm TRƯỚC + 2** (reviewer chấm bộ TRƯỚC và SAU cùng cảnh, cùng seed).
Mốc chuẩn: pilot U1 sau khi duyệt (`art_inbox/fx_polish/after/F*`); nguyên tắc gốc `docs/SKILL_ANIMATION_STANDARD.md` §3 (2, 8, 9, 11), §5, §7.
Nguồn: research.md, decision 057 (B8 mức hiệu ứng, nhấp nháy ≤ 3/giây), 056 (cảnh theo bậc), 034 (Aquarium mưa/tuyết/đêm), 045 (AreaVfx, reduceMotion = hiện rồi mờ), MU-2 (Farm: không đổi layout/collision/camera).

## A. Phần chung
**A.1 Thước ambient 5×2** (mỗi tiêu chí 0 / 1 / 2; 2 điểm khi):
1. Đúng ý & chất liệu — nhìn một khung là gọi đúng tên (cánh hoa, tuyết, bọt nước, xu…); hạt có hình (không chấm tròn/vuông làm hình chính); mỗi loại có hình/màu chủ đạo riêng.
2. Đọc được ở cỡ nhỏ & không che — ảnh thu còn 800 px vẫn nhận ra; không hạt nào che HUD, heo/cây/cá/nút > 250 ms; hạt lớn nhất ≤ cỡ ghi ở đơn vị.
3. Chuyển động — một lần: đủ pha tụ → xả → trúng → dư âm tan so le; môi trường: lớp xa/gần có thang cỡ/tốc/alpha, biến thiên cỡ/góc/tốc/xoay, không đồng loạt. Chỉ khung tĩnh rời ⇒ tối đa 1,5; dải ≥ 4 khung thấy pha khác nhau ⇒ được 2.
4. Màu & sơn/sáng — sơn trước sáng sau (thân 2–3 tông, ADD chỉ cho vật phát sáng thật: đom đóm, sao, lóe); tông cozy hợp Sobi Farm; không vùng cháy trắng (pixel 255,255,255 liền ≥ 8×8 px ngoài lõi lóe < 120 ms).
5. Hiệu năng & an toàn — số hạt theo `effects` (off 0 / light ≈ 0,5 / full 1); reduceMotion đúng hợp đồng; nhấp nháy ≤ 3 lần/giây (twinkle chỉ ở full); ≥ 50 FPS trung bình 5 s.

**A.2 Kiến trúc / file** (mỗi file ≤ 300 dòng, guard xanh):
- `src/ui/world/fxTextures.ts` (mới): vẽ canvas một lần, trắng để tint. Khóa: `FX_PUFF` (khối mây mềm mép gợn, 64), `FX_SPARK4` (sao 4 cánh có lõi, 64), `FX_RING` (vòng mảnh mép mềm, 128), `FX_STREAK` (vệt thon hai đầu 64×8), `FX_FLAKE` (bông 6 nhánh, 32), `FX_DROP` (giọt có điểm sáng, 24×32), `FX_LEAF` (lá có gân, 32), `FX_BUBBLE` (bóng viền + vệt sáng, 32), `FX_MOTE` (đốm mềm 16 — chỉ làm lớp phụ, không bao giờ là hình chính). `ensureFxTextures(scene)` idempotent.
- `src/ui/world/fxLevel.ts` (mới): `fxScale(mode, still)` = `effectsWith` (rankAtmosphere.ts:97); `fxCount(n, scale)` = `Math.round(n × particles)`; `fxRng(seed)` = `mulberry32` (core/rng). Mọi chỗ đơn vị đụng tới thay `Math.random`/`Phaser.Math.Between` bằng `fxRng`.
- Hook dev `src/app/devFx.ts` (mới, chỉ nạp khi `import.meta.env.DEV` + `?dev=1`; bản build không chứa): URL `?season= ?phase= ?weather=sunny|rainy|foggy|snowy|rainbow ?effects=off|light|full ?still=1 ?fxseed=<n>` áp cho **mọi Area** (chỉ trong bộ nhớ, **không ghi save**); `window.__sobiFx = { freeze(), step(ms), resume(), stats(), play(kind, i?) }`. `step` = ngủ vòng Phaser rồi `game.step` bước cố định 1000/60 ms + đặt `currentTime` cho CSS animation (cách của adventureShots `frozen`). `stats()` trả `{ area, live: {<emitter>: {far, mid, near, avgPx}}, total }`. `play` chỉ dùng cho thứ không bấm ổn định được (nâng bậc, chuyển tầng Cloud, quà mở, bí mật bản đồ): đẩy GameEvent/AreaVfx giả qua đúng FeedbackDirector, không đổi store.
- Dữ liệu: không đổi số `content/`. `content/farm/season-fx.json` giữ nguyên (chỉ là tuning admin); thang độ sâu nằm trong code `seasonFxTable.ts`/`seasonFxRules.ts`. Trần `SEASON_FX_LIMITS.maxActiveCap` 60 → 90 **chỉ khi** stats F1–F5 cho FPS ≥ 55; ghi số đo vào STATE.

**A.3 Lệnh chụp / đo** (dùng lại cho mọi đơn vị): `npm run dev:sandbox` rồi
`npx tsx scripts/capture/fxShots.ts --save <save rich> --url http://localhost:5181 --out art_inbox/fx_polish --tag before|after [--only U1]`
- Tạo `scripts/capture/fxShots.ts` dựa adventureShots.ts (Electron + Playwright, copy save tạm, `lastExportAt` = bây giờ, 1600×900). Save: bản `npm run dev:rich-save` (Farm có heo, Garden/Cloud có ô, Aquarium có cá); coder ghi đường dẫn vào STATE.
- Mỗi cảnh: mở URL với `?dev=1&fxseed=7&effects=full&…`, `freeze()`, `step(6000)` (khởi động cho đủ hạt), rồi chụp **dải 4 khung cách 250 ms** (môi trường) hoặc **6 khung 0/100/250/450/800/1200 ms** sau khi kích (một lần). Ra `<out>/<tag>/<shot>_<ms>.png`, tấm ghép ngang `sheet_<shot>.png`, `stats.json` (stats + FPS: chạy thật 5 s, đếm rAF: trung bình và khung chậm p95).
- Biến thể an toàn (mỗi đơn vị 1 cảnh đại diện): `effects=light`, `effects=off`, `still=1`.
- Bộ **TRƯỚC** chụp ngay sau U0, trước khi đơn vị nào sửa hình; chạy lại hai lần cùng seed ⇒ `stats.total` trùng nhau (kiểm C2).

**A.4 KHÔNG ĐƯỢC** (mọi đơn vị):
1. Khối tối / bóng tròn đen mép cứng không có nguồn.
2. Vật chính bị cắt mép khung ở khung duyệt (trừ hạt rơi đi vào/ra mép).
3. Che heo/cây/cá/HUD/nút quá 250 ms; hạt lớp gần đè lên khuôn mặt nhân vật.
4. Giống hệt đơn vị/loại khác cùng nhóm (cùng texture + cùng màu chủ đạo).
5. Tên, hình, mô tả gợi IP bên thứ ba (decision 048) — mọi hình vẽ code từ hình cơ bản.
6. Đổi gameplay, save, layout, collision, camera, số content; đụng `src/areas/adventure/scene/battle/**` hoặc `content/adventure/battle_fx.json`.

## B. Đơn vị (U0 nền, U1 pilot)
### B0. U0 Nền — công cụ, bộ TRƯỚC, texture, mức hiệu ứng (không đổi hình đang chạy)
- PHẢI THẤY: 1. `fxShots.ts` chạy đủ cảnh B1–B7 (danh sách id ở từng đơn vị), cảnh nào kẹt ghi `blocked` có lý do — đo: `stats.json` ≥ 90 % cảnh `captured`. 2. Bộ `before/` đủ dải + sheet. 3. Hai lần chạy cùng seed: `stats.total` từng cảnh trùng. 4. `fxTextures` có đủ 9 khóa; tấm `before/sheet_textures.png` (dev hook vẽ 9 texture trên nền xám và nền tối) cho thấy hình đúng tên. 5. Ảnh `before/*` chụp lại sau khi thêm U0 trùng pixel ≥ 99 % với bản chụp trước khi thêm hook (hook không đổi hình).
- KHÔNG ĐƯỢC: hook ghi vào save; hook có trong bản build (`npm run build` rồi grep `__sobiFx` trong `dist/` = 0).

### B1. U1 (pilot) Farm hiệu ứng mùa — "không khí có chiều sâu, mỗi mùa một chất"
- File: `SeasonFxLayer.ts`, `seasonFxRules.ts` (thuần, giữ rng inject), `seasonFxTable.ts`, `seasonFx.ts`. Art `fx_env_*` giữ; thêm hạt texture code cho lớp xa / lớp phụ.
- Hình chủ đạo: xuân cánh hoa hồng–trắng lật cánh + bướm; hạ bụi nắng vàng + tia nắng (ngày), đom đóm lục–vàng (đêm); thu lá cam–đỏ lộn vòng, rơi nặng hơn; đông tuyết 3 lớp + xoáy gió.
- PHẢI THẤY:
  1. Ba dải độ sâu xa/giữa/gần, tỉ lệ số hạt ≈ 50/35/15 %; cỡ ×0,5/×0,75/×1, tốc ×0,5/×0,75/×1, alpha ×0,6/×0,8/×1; lớp xa ngả 25 % về màu trời — đo: `stats.live` mỗi mùa có cả 3 dải, `avgPx` xa : gần ≤ 1 : 1,8.
  2. Mật độ ở full (khung 500 ms): xuân ≥ 14 hạt, hạ ngày ≥ 10, hạ đêm ≥ 8 đom đóm, thu ≥ 12, đông ≥ 30; light = 45–60 % số đó; off = 0 — đo: `stats.total` F1–F5 và biến thể.
  3. Cánh hoa / lá lật: scaleX dao động |cos| tối thiểu 0,25, chu kỳ 0,8–2 s khác nhau từng hạt — đo: trong dải 4 khung ≥ 3 hạt cùng loại có bề rộng khác nhau rõ.
  4. Fade vào/ra dạng smoothstep, tuổi lệch nhau (không hạt nào cùng sinh cùng mất) — đo: dải 4 khung có hạt đang hiện dần và hạt đang tan cùng lúc.
  5. Gió (thu, đông): mỗi 6–10 s một cơn 1,2 s đẩy hạt ngang, lớp gần đi trước lớp xa 150–300 ms — đo: chụp thêm `F5_gust` 4 khung lúc có cơn.
  6. Đom đóm: thân sơn + quầng `SOFT_GLOW` ADD alpha ≤ 0,35, nhịp sáng 0,25–0,7 Hz lệch pha; phấn hoa/bụi nắng là `FX_SPARK4` nhỏ, twinkle chỉ ở full.
- KHÔNG ĐƯỢC: hạt lớp gần > 28 px thiết kế hoặc alpha > 0,85; tia nắng che heo (giữ lớp `air` dưới tint, alpha ≤ 0,25).
- Mốc chụp: F1 xuân ngày, F2 hạ ngày, F3 hạ đêm, F4 thu chiều, F5 đông ngày, F5_gust; biến thể trên F1.

### B2. U2 Ngày đêm + thời tiết — "trời có lớp, mưa tuyết có hình"
- Quyết định: **giữ một lớp thời tiết toàn cục DOM** (`skyLayer.ts` + `_sky.scss`) và nâng nó; **không** thêm lớp Phaser cho Farm (tránh vẽ trùng, mọi Area đổi cùng lúc, không tốn vòng Phaser). Aquarium giữ gợn mặt nước Phaser (phản ứng mặt nước, không phải lớp mưa thứ hai).
- Thời tiết: mỗi kiểu 2–3 lớp nền lặp bằng SVG data-URI (giọt thon nghiêng 100–110°, bông 6 nhánh, dải sương mép mềm) ở cỡ/tốc khác nhau (xa : gần cỡ 1 : 2, tốc 1 : 2,5); `.sky[data-effects]`: off = chỉ tông màu, light = 1 lớp xa + 1 gần, full = 3 lớp; `is-still` = đứng yên. Cầu vồng mép mềm, alpha ≤ 0,28. `update()` nhận thêm `effects`.
- Ngày đêm (`DayNightLayer.ts`): sao = `FX_SPARK4`/`FX_MOTE` 3 cỡ, twinkle 0,2–0,6 Hz lệch pha chỉ ở full; trăng sơn 3 tông (thân, bóng rìa, 3 vết) + quầng `SOFT_GLOW` thở 6 s; chuyển pha giữ tween nhưng sao hiện so le (40 ms/sao).
- PHẢI THẤY: 1. W1 mưa: ≥ 2 cỡ vệt, không chấm tròn — đo: sheet W1. 2. W2 tuyết: bông có nhánh ở lớp gần ≥ 8 px. 3. D1 đêm: ≥ 3 cỡ sao, 4 khung khác độ sáng ở ≥ 30 % sao (full), 0 % ở light. 4. Trăng có ≥ 3 tông nhìn được ở ảnh 800 px. 5. W4/W5 cùng kiểu mưa như W1 (một lớp chung).
- KHÔNG ĐƯỢC: tông thời tiết làm tối khung > 20 %; lớp thời tiết che chữ HUD (alpha vệt ≤ 0,4).
- Mốc chụp: D1 Farm đêm quang, D2 Farm bình minh (dải 4 khung khi đổi pha), W1 Farm mưa, W2 Farm tuyết, W3 Farm sương, W4 Plaza mưa, W5 Aquarium mưa.

### B3. U3 Phản hồi thao tác Farm — "mỗi loại phản hồi một nhịp riêng"
- File: `SceneEffects.ts` (burst theo công thức), mới `farm/scene/fx/burstRecipes.ts` (bảng công thức theo `FxId`), `config/feedback.ts` nếu cần. Art `fx_*` giữ là hình chính.
- Công thức (số hạt ở full): crumb 6–9 rơi có trọng lực, xoay nhỏ, 450 ms + 1 puff bụi; bubble 5–8 bay lên lắc, cỡ ×0,6–1,3, cuối đời vỡ thành vòng `FX_RING` nhỏ, đời 700–1100 ms so le; coin 5–7 vọt lên rồi rơi, lật scaleX, 2 xu có lóe `FX_SPARK4`; heart 3–5 bay lên đung đưa, nảy 0→1,15→1 trong 140 ms; sparkle: lóe lõi `SOFT_GLOW` ADD ≤ 0,5 trong 120 ms + 1 vòng + 6–10 sao 4 cánh xoay; smoke 4–6 puff nở và trôi lên. Cỡ/góc/tốc/xoay biến thiên ±25 % theo `fxRng`.
- PHẢI THẤY: 1. R1–R6 có pha: khung 0–100 ms lóe/nảy, 250–450 ms hạt bung rộng nhất, 800–1200 ms còn dư âm thưa (≥ 2 hạt) — đo: sheet. 2. Sáu sheet đặt cạnh nhau phân biệt được bằng chuyển động (rơi / bay lên / vòng cung / nổ tỏa). 3. light ≈ ½ số hạt, off = chỉ tween của vật (không hạt); reduceMotion giữ hành vi hiện có.
- KHÔNG ĐƯỢC: hạt che mặt heo > 250 ms; lóe trắng > 1 lần/thao tác.
- Mốc chụp: R1 cho heo ăn, R2 tắm, R3 bán, R4 mở quà, R5 vuốt ve, R6 lên cấp (6 khung một lần).

### B4. U4 Garden + Cloud + nâng bậc — "nước có giọt, bậc lên có nhịp"
- File: `gardenFx.ts`, `cloudFx.ts`, `ui/world/upgradeBurst.ts`, `ui/world/rankScenery.ts` (motion), `systems/animation/upgradeFx.ts` (chỉ số trình diễn). Thay `Math.random` ở gardenLife/cloudBird bằng `fxRng` nếu đụng.
- Tưới / splash: giọt `FX_DROP` kéo dài theo vận tốc, đi vòng cung, chạm đất → vòng dẹt (0,35) + 2–3 giọt con; sương `FX_PUFF`. Thu hoạch: biểu tượng bay vòng cung, vệt 3–5 sao tan so le, đáp có nảy. Chín: 2–3 sao 4 cánh lệch 150 ms. Bong bóng Cloud: `FX_BUBBLE` cỡ ×0,5–1,2, lắc. Mây trôi: 2 dải sâu, tốc xa : gần 1 : 2.
- Nâng bậc: tụ (0–200 ms sao hút về giữa ruộng) → xả (vòng thứ 1, 110 ms) → trúng (ô sáng lần lượt) → dư âm (cánh hoa lật, sao tan so le 300–900 ms); vòng 2 lệch 160 ms, mảnh dần; góc tia ±0,12 theo seed.
- PHẢI THẤY: 1. G1/C1 thấy giọt thon (không chấm) và vòng chạm. 2. UP1/UP2 6 khung đủ 4 pha (khung 100 tụ, 250 vòng, 450 ô sáng, 1200 dư âm). 3. Ánh ô sáng không gộp thành mảng (từng ô ≤ 1,2 × cỡ ô). 4. upgrade theo `effectsWith`: light = bản ngắn, off/still = không chạy.
- Mốc chụp: G1 tưới, G2 thu hoạch, G3 chín, C1 splash, C2 bong bóng, C3 chuyển tầng, UP1 Garden, UP2 Cloud.

### B5. U5 Aquarium — "mặt nước gợn nhiều vòng, bọt có viền"
- File: tách `aquariumFx.ts` (298 dòng) → `aquariumFx.ts` (hành vi) + `aquariumFxTextures.ts` (canvas), mỗi file ≤ 220 dòng, trước khi sửa hình (bước đầu không đổi pixel). `aquariumAmbience.ts`.
- Gợn: 2–3 vòng đồng tâm dẹt lệch 120 ms, mảnh dần, ra ngoài nhạt dần. Cho ăn: viên rơi, chạm nước có vòng + 3 giọt bắn, chìm lắc. Thay nước: vệt `FX_STREAK` lấp lánh quét + bọt 2 kiểu (`FX_BUBBLE` lớn, đốm nhỏ). Đêm: ánh trăng = cột phản chiếu `FX_STREAK` + 3–5 sao nhỏ lấp lánh trên mép nước (full), thay ellipse ADD dẹt.
- PHẢI THẤY: 1. A1 sheet có ≥ 2 vòng cùng lúc ở khung 250 ms. 2. A2 có 2 cỡ bọt rõ (tỉ lệ ≥ 1 : 2). 3. A3 đêm: không còn ellipse ADD đơn; đom đóm theo hợp đồng U1.6. 4. `wc -l` hai file ≤ 220.
- Mốc chụp: A1 cho cá ăn, A2 thay nước, A3 đêm, W5 (chung U2) mưa gợn.

### B6. U6 Plaza — "quảng trường thở, không còn chấm vuông"
- File: `PlazaAmbient.ts`, `ambientConfig.ts`, `ambientLife.ts`, `ambientSky.ts`. Thay mọi `DOT` làm hình chính: bụi = `FX_MOTE` lớp phụ + `FX_SPARK4` thưa; nước phun = `FX_DROP` + vòng chạm; bọt bờ = `FX_PUFF` 2 hàng sâu; cổng = sao 4 cánh xoáy lên + quầng thở 4–6 s; đèn thở, không chập chờn dưới full.
- PHẢI THẤY: 1. P1: 0 hạt vuông 4×4 (zoom 200 % sheet). 2. Mây 2–3 dải, tốc xa : gần ≥ 1 : 2 — đo: dịch chuyển giữa khung 0 và 750 ms. 3. P2 hover cổng: số sao tăng ≥ 2× so với P1 và tắt dần so le khi rời. 4. Bướm/thú giữ nguyên hành vi.
- Mốc chụp: P1 Plaza ngày, P2 hover cổng Farm, P3 Plaza đêm.

### B7. U7 Adventure nền trận + fx bản đồ — "không khí trận có hình, bí mật có pha"
- File: chỉ `adventure/scene/battleAmbient.ts`, `adventure/scene/mapVfx.ts` + helper chung (fxTextures/fxLevel).
- Nền trận: dùng `FX_LEAF`/`FX_FLAKE`/`FX_BUBBLE`/`FX_SPARK4` thay texture 16×16 hình tròn; mỗi style ≥ 2 hình; 2 dải sâu (cỡ ×0,55/×1, alpha ×0,6/×1); số theo `effects`.
- `fx_secret_found`: tụ (0–180 ms, 6 sao hút vào) → xả (ảnh 0,4→1,05, 110 ms) → trúng (1 vòng + 8 sao tỏa, góc/tốc biến thiên) → dư âm (sao tan so le 400–900 ms); tổng ≤ 1300 ms; still = hiện rồi mờ như cũ.
- PHẢI THẤY: 1. B1–B4 bốn style phân biệt ở ảnh 800 px. 2. Hạt nền không vượt qua thân đơn vị (giữ depth −900). 3. M1 6 khung đủ 4 pha.
- Mốc chụp: B1 rừng, B2 núi, B3 tàn tích, B4 bờ biển, M1 bí mật bản đồ.

## C. Nghiệm thu chung (reviewer kiểm)
1. Mỗi đơn vị ≥ 7/10 và ≥ TRƯỚC + 2 theo A.1; bảng điểm TRƯỚC/SAU từng tiêu chí ghi vào `review.md`.
2. Cùng `fxseed` chạy hai lần: `stats.total` từng cảnh trùng.
3. `stats.json`: FPS trung bình ≥ 50 và p95 khung ≤ 33 ms ở mọi Area, full.
4. Biến thể off: tổng hạt môi trường = 0; light: 45–60 % full; still: không cảnh nào có hạt chuyển động giữa 4 khung (Farm mùa ẩn hẳn).
5. Không đếm được > 3 lần sáng vọt/giây ở bất kỳ dải nào (twinkle tắt ở light).
6. Grep: 0 `Math.random`/`Phaser.Math.Between` trong các file đơn vị đã đụng; `src/core` không đổi; 0 file > 300 dòng.
7. `git diff --stat` không chạm `scene/battle/**`, `battle_fx.json`, `content/` (trừ ghi rõ), save schema.
8. `npm run check` xanh.

## D. Test
- `tests/unit/fxLevel.test.ts`: `fxCount` 0 / ½ / 1 theo mode; still tắt twinkle.
- `tests/unit/seasonFxRules.test.ts` (thêm): seed cố định → tỉ lệ dải ~50/35/15 (±8 %), cỡ/tốc/alpha theo thang; light ≈ ½ maxActive. Đỏ khi bỏ thang.
- `tests/unit/burstRecipes.test.ts`: mỗi `FxId` dùng trong feedbackTable có công thức; số hạt × `particles`.
- `tests/unit/fxNoRandom.test.ts`: đọc danh sách file đơn vị, không chứa `Math.random`.
- Test sẵn có của skyLayer / aquarium / upgradeFx vẫn xanh (hồi quy).

## E. Ngoài phạm vi
Skill trận (134 skill, `scene/battle/**`, `battle_fx.json`); art mới bằng AI (`SKY_ART` vẫn rỗng); âm thanh; chữ nổi `float`; gameplay, save, layout, camera, số content.

## F. Cần chủ dự án quyết
- Không có mục chặn. Nếu muốn trời vẽ tay (`SKY_ART`) hoặc texture hạt vẽ tay thay hình code → cần art mới, quyết sau khi xem bộ SAU.

## G. Phản hồi chủ dự án 2026-11-27 (thắng mọi mục trên khi mâu thuẫn)
Chủ dự án xem U1–U3: "về cơ bản tạm ổn", nhưng:
1. **Mưa quá dày, cảm giác mưa lớn, lộn xộn khó nhìn → mưa nhẹ nhàng.**
2. **Aquarium: thời tiết phải theo cấp bể.** Nơi cảnh thiên nhiên có mặt nước (`place.surface`): mưa / tuyết / sương / cầu vồng **chỉ ở phần trời trên mặt nước** (không rơi xuống dưới nước); dưới nước chỉ có phản ứng mặt nước (gợn khi mưa). Nơi đáy vực / biển sâu (không có mặt nước): **không có hiệu ứng thời tiết nào** (kể cả tông màu thời tiết).
3. **Mọi hiệu ứng thời tiết phải nhẹ nhàng**; cân nhắc lại cả tuyết, sương, cầu vồng, tông màu. Tiêu chí chung cho mọi đơn vị còn lại: **nhẹ nhàng, cozy, không lộn xộn**.

**G.1 Trần "nhẹ nhàng" (đo được)** — áp cho U2b và mọi đơn vị sau:
- Mưa: ở ảnh 1600×900 đếm được ≤ ~40 vệt nhìn rõ cùng lúc (cả 3 lớp, mức full); alpha vệt lớp gần ≤ 0,28, lớp xa ≤ 0,15; light ≈ ½ số vệt. Vẫn phải nhận ra là mưa ở ảnh 800 px (ít mà rõ, không dày mà mờ).
- Tuyết thời tiết: ≤ ~45 bông thấy rõ cùng lúc; alpha ≤ 0,6. Mùa đông + trời tuyết **không chồng hai lớp tuyết dày**: khi thời tiết đang tuyết, tuyết mùa Farm giảm còn ≤ ½.
- Sương: ≤ 2 dải, độ phủ ≤ 0,18; không làm mờ heo/cá/HUD.
- Tông màu thời tiết làm tối/đổi màu khung ≤ 6 %.
- Hạt môi trường / không khí khu (U4–U7): không quá dày; một khung không có hơn ~30 hạt chuyển động thấy rõ ở mức full (trừ hiệu ứng một lần trong ≤ 1,2 s).
- Hiệu ứng một lần (U4, U7): ngắn gọn, ≤ 1 lóe, không phủ quá ~15 % khung.

**G.2 Đơn vị bổ sung**
- **U2b Thời tiết nhẹ + vùng thời tiết** (trước U5): làm nhẹ lớp thời tiết DOM theo G.1; thêm API cho lớp thời tiết nhận **vùng hiển thị** (cắt dưới theo một đường y trên màn hình) và **tắt hẳn** theo cảnh; Farm giảm tuyết mùa khi trời tuyết. Mốc chụp: W1–W4 + W2 với F5 (đông + tuyết).
- **U5** thêm: Aquarium báo cho lớp thời tiết đường mặt nước (cắt dưới) ở nơi có mặt nước, tắt thời tiết ở nơi sâu; gợn mưa chỉ ở nơi có mặt nước. Mốc chụp thêm: W5 ở một nơi có mặt nước và một nơi sâu.
- Reviewer từ đây chấm thêm tiêu chí "nhẹ nhàng" trong tiêu chí 2 (đọc được & không che): dày / lộn xộn ⇒ tối đa 1.
