# v6-r4 — Nâng animation V6 lên chuẩn đã duyệt: đủ 4 pha (tụ → thi triển → bùng nổ → giảm), có lực (lớp kịch bản), hình chủ đạo lớn, vẽ bằng bộ phần đã duyệt

Thước: `docs/SKILL_ANIMATION_STANDARD.md` §7 (5 tiêu chí × 0–2). Ngưỡng mỗi khóa = max(7; điểm thấp nhất của skill đã duyệt cùng hệ + loại đòn; R3 + 2 = 7):
043 ≥ 8 (`skill_ult_trident` 8, `skill_ult_ld` 8) · 126 ≥ 7,5 (`skill_tg_steel_slash`) · 005 ≥ 7 (`skill_hg_lava`) · 120 ≥ 7 (`skill_ult_hk` 7, `skill_ult_tg` 7,5) · 001 ≥ 7 (`skill_dm_ink_veil`) · 037 ≥ 7,5 (tuyệt kỹ; `skill_ult_qs` 7).
Chỉ xem khung tĩnh ⇒ tiêu chí 3 tối đa 1,5 (ghi rõ). Điểm chủ dự án là điểm cuối. Mốc TRƯỚC: `art_inbox/.codex/v6-review/r3/<fx>_sheet.jpg` (~5/10).
Nguồn: `docs/agent-loop/v6-r4/research.md`, `docs/animation/library/STANDARDS.md` §3–§6, chuẩn skill §3/§4/§6, hồ sơ `docs/animation/vfx3d/v6/v6_0xx.md`.

## A. Phần chung
- **Nhịp cố định (không đổi `V6_TRACKS`)** — release / impact / settle / end (ms):
  043 900/1810/2320/3470, trúng 1810·1930·2050 · 126 470/870/1070/1720 · 005 680/1170/1610/2280 ·
  120_tell 570/1020/1460/1980 · 120 & 120_plus 570/1320/1760/2940 · 001 470/870/1070/1720 · 001_proc 220/480/630/1270 · 037 850/1750/2260/3500.
- **Kiến trúc**
  - U1: `content/schemas/adventure/v6Stage.ts` (thuần, ≤ 300 dòng; bảng hệ/bậc tách `v6StageTables.ts` nếu dài). Lý do: cạnh `v6.ts`
    (đọc `V6Track`, `V6_CARDS`), dùng chung được cho `tools/admin/v6Lab.ts`, cho factory ở `src/` (lấy độ lệch mục tiêu) và sau này
    sinh act vào `battle_fx.json`; không import `src/`, Phaser, DOM, JSON. Kịch bản gốc (bản 123–133) **truyền vào** làm tham số.
  - API: `stageV6(track, ctx: { support: boolean; hits: number[]; original?: { timing: {release,impact,end}; script: Act[] } }): Act[]`
    và `v6Gap(track): number` (độ lệch giữa mục tiêu, ms). `previewMotion` = `[vfx3d (giữ nguyên), sound…, ...stageV6(...)]`.
  - Hàm vẽ mới: `src/areas/adventure/scene/battle/vfx3d/v6/r4/<tên>.ts` (vd `oceanStorm.ts`, `steelFire.ts`, `bellInk.ts`, `dawnIsle.ts`),
    mỗi file ≤ 300 dòng, chuẩn §5 (hàm thuần theo tuổi, mốc có tên lấy từ `V6_TRACKS.get(id)`, cỡ theo `env.tall`/span, hạt × `env.quality`,
    `disposeTree`), comment đầu file tiếng Anh. Đăng ký: `Object.assign(v6Effects, {...})` sau vòng `for` ở `v6/index.ts`.
    Chỉ ghép từ bộ phần đã duyệt (`stormParts`, `waterParts`, `steelParts`, `flameParts`, `stoneParts`, `shadeParts`, `boonParts`,
    `glowParts`, `riftParts`, `fxKit`, `quads`, `lines`, `effectParts`); KHÔNG dùng `v6/paint.ts`, `v6/materials.ts`, `v6/cue.ts` cho 6 skill này.
- **Bậc lực (U1, theo STANDARDS §4/§6)**: tell → "báo"; n 37–50 (không proc) → T4; aim self/ally/team hoặc hệ SUPPORT → T0;
  proc có đích `one` → T2; row/cycle → T3; one/pair → T2. Bảng đè nhỏ `TIER_OVERRIDE` (vd `v6_120_plus` → T2: chuông khàn).
- **Dữ liệu**: không sửa `content/` JSON. Chỉ thêm file `.ts` ở `content/schemas/adventure/` (code thuần, không phải dữ liệu gameplay).
- **Lệnh chụp (nguyên văn, mọi đơn vị)**:
  `npx tsx scripts/animation/shots.ts <id> --gpu --out art_inbox/agent-loop/v6-r4/<unit>/v<n>` (mặc định `--at -500,-250,-100,0,150,400,900,1400`
  quanh impact); mỗi khóa dưới đây thêm `--abs <mốc>` đã ghi trong đơn vị để thấy cả bốn pha. Ghép sheet bằng `reviewSheet.py`.
  So sánh TRƯỚC/SAU: đặt sheet R3 cạnh sheet R4 cùng mốc gần nhất khi báo chủ dự án.
- **Đo**: "% khung" = bề ngang vật / 1600 px trên ảnh chụp; "che mục tiêu" = số ảnh liên tiếp (theo mốc) thân đích bị che ≥ 50 %.
- **KHÔNG ĐƯỢC (mọi đơn vị)**:
  1. Khối tối / bóng tròn đen mép cứng không có nguồn.
  2. Vật chính bị cắt mép khung ở điểm duyệt.
  3. Che nhân vật / mục tiêu > 250 ms.
  4. Giống hệt đơn vị khác cùng nhóm (màu / hình chủ đạo).
  5. Tên, hình, mô tả gợi IP bên thứ ba (decision 048); mọi hình vẽ bằng code từ hình cơ bản.
  6. Chớp trắng toàn màn > 100 ms; > 2 chớp mạnh (alpha ≥ 0,25) trong bất kỳ cửa sổ 1000 ms nào.
  7. Vật trên trời trượt ngang vào chỗ: mây / chuông / đảo **hiện và tụ tại chỗ** (lớn dần, đậm dần, nhô từ dưới lên).
  8. Biểu tượng phẳng kiểu icon UI (vuông, tròn, dấu) làm hình chủ đạo; vũng mực / vòng phẳng làm hình chủ đạo.
  9. Pha "vội": hình chủ đạo bật ra trong < 100 ms (trừ tia sét / nhát chém xả 50–110 ms); không pha nào thiếu vật thấy được.
  10. Làm đỏ `tests/unit/v6Animation.test.ts` (script[0] = vfx3d dur = end; mây 043 có `uGrow` + `uFlash`, x ≈ giữa hàng địch, y > 1,15).
  11. Đổi `V6_TRACKS`, timing, gameplay, save.

## B. Đơn vị

### B1 (U1). Lớp dàn dựng chung — mọi khóa V6 có tư thế, tụ lực, lực đập và mục tiêu phản ứng
- Hình: không có hình mới; thêm act kịch bản cho 259 khóa. Khác biệt giữa khóa đến từ hệ (move tụ lực, màu tint) và bậc.
- PHẢI SINH (theo pha, `who` ghi trong ngoặc):
  1. Tụ (0 → release): `pose cast` (actor) dur = release; `move` tụ theo hệ (FIRE `cast_roar`, WATER/LIGHT `cast_raise`, LIGHTNING/SELF `cast_charge`,
     EARTH `cast_stomp`, NATURE `cast_sprout`, METAL/DARK `cast_coil`, VOID `cast_hover`, SUPPORT `cast_bow`); `glow $color` bright 1,2 tới release + 120;
     `tint` (field) từ 0 tới settle: LIGHTNING/DARK/VOID `#0c1030` (T4 0,45 · T3 0,2 · T2 0,12), FIRE `#ff7a2a` ≤ 0,15, khác `$color` ≤ 0,1.
  2. Thi triển (release): `pose attack` (đòn) / `pose cast` giữ (hỗ trợ); `move` `lunge` (one/pair, METAL/SELF) hoặc `recoil` (còn lại); hỗ trợ `float`.
  3. Bùng nổ (mỗi hit, field): T2 `stop medium` + `shake` 3 (hit cuối 4) + `flash` ≤ 0,2 chỉ hit cuối · T3 `stop medium` + `shake` 5 (cuối 6) + `flash` 0,3 + `punch` 1,04 ở hit cuối ·
     T4 `letterbox on` 0 → end − 200, `cutin` (`bars` phối hợp 43–50, `rise` tuyệt kỹ 37–42) ở release − 300, `vignette` 0,4, `stop heavy` các hit đầu,
     `stop ultimate` + `shake` 10 + `flash` ≤ 0,45 + `punch` 1,08 ở hit cuối (hit đầu shake 7) · T0 không `shake`/`stop`, `flash` ấm `$color` ≤ 0,12.
  4. Mục tiêu (`targets`, `stagger` = `v6Gap`): T2 `knock` x 14 · T3 `lift` y 24 + `knock` x 24 · T4 `lift` y 40 deg 30 + `knock` x 36 + `pose hurt` 300 ms ·
     T0 đồng đội `hop` y 12. 043 → gap 120; row/cycle/pair → 90; team/ally → 110; one/self → 0 (bảng có thể đè theo khóa R3, xem D).
  5. `_tell`: chỉ mục 1 + `vignette $color` 0,25 ở impact + `move shake` n 2 (actor); KHÔNG stop/shake màn/flash/move mục tiêu.
  6. Có `original`: lấy act không phải `vfx3d`/`sound` từ kịch bản gốc, đổi `at`/`dur` tuyến tính từng đoạn (0→release, release→impact, impact→end gốc → track);
     loại act (`do`) nào bản gốc đã có thì bỏ act sinh cùng loại; loại thiếu (vd move mục tiêu của steel_slash) thì thêm từ bảng.
- KHÔNG ĐƯỢC (riêng): > 60 act; act vượt `end`; hit sau mạnh kém hit trước (shake/flash).
- Duyệt mẫu (chưa dựng lại hình): `v6_002` (one DARK T2), `v6_125` (row, original call_thunder), `v6_008` (team T0), lệnh chụp mặc định.
  Đo: ở mốc +150 mục tiêu lệch ≥ 8 px so với mốc −500 (T2/T3); actor khác tư thế giữa −500 và +150; `v6_008` không rung (khung ở 0 và +150 cùng viền màn).

### B2 (U2, PILOT). v6_043 Bão Điện Đại Dương (+ _plus) — bầu trời giông tụ đặc trên hàng địch, ba cột nước rỗng bị sét thắp sáng từng cột
- Hình chủ đạo: 2–3 tấm `stormCloud` chồng lớp, tâm x = giữa hàng địch (test), đỉnh như `callThunder` (`min(4,1, 2,6 + tall×1,3)`), rộng ≥ span × 1,8.
  Mốc: `--abs 300,700,1200,1650,1810,1930,2050,2200,2600,3200` (+ chụp `v6_043_plus` cùng mốc).
- PHẢI THẤY:
  1. 300: mây đã hiện **tại vị trí cuối**, `uGrow` ≈ 0,3, rộng ≥ 25 % khung; tâm mây lệch ≤ 20 px so với ảnh 1650 (không trượt).
  2. 700: mây ≥ 40 % khung, ≥ 2 tia chớp nhỏ phân nhánh trong bụng mây (vẽ lại mỗi ~45 ms); ≥ 12 vệt mưa `F.drop` dưới mây; `pool` loang dưới mỗi đích.
  3. 1200 và 1650: mỗi đích có **hai vách nước** (`liquid`/`waveRing` cắt cung) hai bên, khe giữa ≥ 1,1 × bề ngang đích, cao ≤ 1,2 × tall, mào bọt;
     thân đích lộ ≥ 70 %. Mây ≥ 50 % khung (≥ 800 px), bụng tối, nền tối (`tint` T4).
  4. 1810 / 1930 / 2050: mỗi ảnh một tia `strike` (lõi trắng, quầng vàng, thân ≥ 8 px, ≥ 3 nhánh) từ mây xuống chân đúng đích thứ 1/2/3; vách nước của đích
     đó sáng lên (glow), vương miện nước (`waveRing` spikes 1), `shock` vòng xé trên đất ≥ 1,5 × bề ngang đích, `scorch`, tia lửa. Hit 2050 lớn nhất (vòng ≥ 1,25 × hit 1810).
  5. 2200: vách nước đã sụp ≥ 50 % chiều cao (mỗi vách che đích ≤ 250 ms tính từ hit của nó), bọt rơi; mây bùng sáng `uFlash`.
  6. 2600 / 3200: mây vỡ thành cụm **tại chỗ** (tâm lệch ≤ 30 px), mờ dần; gợn nước + điện bò trên đất ướt tắt so le; 3470 rỗng.
  7. Script (test): letterbox, cutin `bars`, vignette, tint `#0c1030`, `stop ultimate` ở 2050, shake 7 → 10, flash mạnh chỉ ở 2050, punch 1,08, mục tiêu lift + knock + hurt stagger 120.
  8. `_plus`: 1200–1650 vòng giọt Ướt xanh nhạt bao **chỉ** cột đích 1; 1810 giọt bị hút xuống; 1930 vành điện khép quanh chân đích 1, dày ≥ 2 × nét vòng xé thường; đích 2–3 giống cast.
- KHÔNG ĐƯỢC: mây nhiễu hạt dẹt; sét mảnh như sợi chỉ (< 4 px); cột nước kín trước mặt đích.

### B3 (U3). v6_126 Chém Thép (+_plus) — một cung thép bạc to, keng; v6_005 Thảm Lửa Cuộn (+_plus) — thảm lửa cam dày quét ngang hàng
**126** (T2, có `original` → act gốc steel_slash đổi mốc). Mốc: `--abs 200,420,780,870,940,1070,1400,1650`.
1. 200 / 420: lưỡi thép (`metal` STEEL, thanh dài ≥ 0,8 × tall) cạnh người tung, dải phản quang chạy dọc ≥ 2 lần; bụi kim loại `F.shard` hút về đầu lưỡi.
2. 780: cạnh sáng co mỏng, bụi dồn ở điểm đầu đường chém trước đích (phía người tung).
3. 870 / 940: `cut` quét 80 ms, cung rộng ≥ 1/6 khung (≥ 270 px), ≤ 1,3 × chiều cao đích; `clang` (power ≤ 0,75) + mảnh vụn + `shock` nhỏ trên đất; đích knock x 14.
4. 1070 / 1400: vệt lưu mờ dần 220–320 ms, mảnh rơi nảy trên đất, tia lửa tắt so le; 1650 gần rỗng.
5. `_plus`: từ 200 có rãnh tối (`cracks` glow thấp) trên ngực đích; ở 870 nét chém trùng rãnh, tia lửa tỏa ở **hai** mép rãnh (2 điểm `clang`).
**005** (T3 row). Mốc: `--abs 300,600,900,1170,1260,1350,1610,2100`.
1. 300 / 600: tàn lửa `F.ember` hút về điểm trước người tung, quầng `glow` lớn dần; actor `cast_roar`.
2. 900: luồng lửa lõi vàng (`HOT`) vỏ cam (`flame` nhiều thân nối thành dải) cuộn ra, mép trước đi về hàng địch, miệng quạt rộng dần.
3. 1170 / 1260 / 1350: thảm phủ cả hàng, dài ≥ 1/3 khung (≥ 530 px); mép lửa lướt qua đích 1/2/3 lệch 90 ms, mỗi điểm `fireBurst` + lõm rồi phồng; đích lift + knock.
   Lửa ở thân đích ≤ 0,6 × tall ngoài 120 ms quanh hit của nó.
4. 1610 / 2100: gốc tắt trước, phần tắt chạy về phía hàng; đuôi cuộn thành dải mỏng bay lên + `smokeUp`, than rơi so le.
5. `_plus`: cục than `hotIron` dưới chân mỗi đích đỏ lại → vàng ở hit, còn hồng tới 2100 (cast tắt ở 1610).
- KHÔNG ĐƯỢC (riêng): 005 trông như dung nham nằm (đó là v6_124); 126 mờ nhòe / có khói.

### B4 (U4). v6_120 Đại Hồng Chung Rạn Vỡ (_tell + cast + _plus) — chuông đồng nứt khổng lồ sau hàng; v6_001 Phân Thân Bóng Đêm (cast + _proc) — bản in mực tím đứng dậy
**120** chuông: tiện tròn (`LatheGeometry`) chất `metal` BRONZE, đặt xa phía sau (z âm) giữa hàng địch, cao ≥ 1/4 khung cao, rộng ≥ 1/6 khung; vết nứt sáng.
Hai chốt 3D: cọc thép đầu khối hộp (vật lý) và cọc đầu cầu (phép), mỗi chốt có dây sét `lines` gấp khúc nối qua vết nứt (vẽ lại ~45 ms). Không icon phẳng.
- `_tell` `--abs 200,500,800,1020,1200,1460,1800`: 200 chuông nhô **từ dưới đất lên** tại chỗ (bụi `rubble`); 500–800 hai chốt cắm vào kèm 2 tiếng keng (clang);
  1020 điện hàn quanh mép + vòng cảnh báo `shock` mờ dưới hàng; 1460–1800 chuông giữ mờ, tắt hết ở 1980. Script không có stop/shake/flash/move mục tiêu.
- cast `--abs 300,700,1100,1320,1410,1500,1760,2400`: 300–700 chuông ngả ra sau, điện tụ ở chốt; 1100 vung tới; 1320/1410/1500 vòng lực thép (vòng `metal` dày + `shock`)
  quét qua đích 1/2/3 lệch 90 ms, `clang` ở mỗi đích; 1760 chốt bật văng xoay rơi, vết nứt chạy; 2400 mảnh rơi, chuông tan.
- `_plus` (đã phá 2 chốt): không chốt, hai khe trống có tia điện thoát lên; vòng lực mỏng ≤ 1/2 bề dày cast (đo ở 1410), tia lửa ≤ 1/2 số lượng; bậc T2.
**001** cast (T0) `--abs 200,420,700,870,1000,1300,1650`: 200 mực tím rơi, `murk` nằm loang thành hai bầu dục; 420–700 bản in (`murk` đứng, viền tím, cao ≥ 0,8 × tall actor)
  nổi lên **bên cạnh actor phía địch** (không che actor), giữa có nét cong rỗng sáng nhạt PALE; 870 giọt mực nối hai bóng đứt (`blot` nhỏ), bản in chìm; 1300–1650 hai bóng lệch nửa ô, mờ dần.
**001_proc** (T2, đích = nguồn đòn) `--abs 100,220,400,480,560,700,1000,1250`: 100–220 đòn tới xuyên qua lỗ trong bản in (gợn); 400 mực vỡ; 480 nét bút mực (dải `quads`
  đầu dày đuôi thon, dài ≥ 1/3 khung) quét ngược tới nguồn đòn, `blot` trên đích + knock x 14; 1000–1250 hai bóng nhập làm một.
- KHÔNG ĐƯỢC (riêng): chuông che đích > 250 ms; 001 sáng chói / mép cứng; vũng phẳng là thứ duy nhất thấy được ở 700.

### B5 (U5). v6_037 Đảo Đón Bình Minh (tuyệt kỹ, + _plus) — đảo đá bậc thang nổi sau đội, mặt trời mọc sau đỉnh, vòm đá vàng trên từng đồng đội
- Hình chủ đạo: đảo 3 tầng đá mặt phẳng (`rock` + `boulder`, mặt cắt ba tông), xa phía sau đội (z âm), lệch vào giữa sân, rộng ≥ 1/3 khung (≥ 530 px), đỉnh dưới letterbox.
  Khác `skill_ult_qs` (núi gai): tầng phẳng bậc thang + quầng nắng, không gai nhọn. Mốc: `--abs 400,800,1300,1650,1750,1860,1970,2260,2900,3400`.
- PHẢI THẤY:
  1. 400 / 800: ≥ 3 đường đồng mức (vòng `cracks`/nét đá ánh vàng) xếp tầng dưới chân đội, lan dần; nền ấm (`tint #ff9a5a` ≤ 0,2).
  2. 1300: tầng đá nhô **từ dưới lên** tại chỗ, sạn rơi khỏi mép (`rubble`); 1650 quầng bình minh (`halo` rays, `glowParts`) ló sau đỉnh, tia nắng chéo; bóng bậc kéo dài.
  3. 1750 / 1860 / 1970: vòm (`dome` màu đá-vàng) khép trên đồng đội 1/2/3 trong 220 ms, lệch 110 ms; bụi vòng dưới chân; mũi tên thủ `signsUp` DEF 8–10 cái mỗi người; đồng đội hop.
  4. 2260 / 2900: đảo chìm từng tầng (tầng trên cùng chìm cuối), nắng rút qua khe; vòm tan sau 750–1000 ms; 3400 gần rỗng.
  5. Script: letterbox, cutin `rise`, tint ấm, punch 1,06, flash ấm ≤ 0,15, shake ≤ 5 (đá rền), không flash trắng.
  6. `_plus`: đồng đội 1 có viền vàng từ 400; ở 1750 tia nắng chạm viền → cỏ `F.leaf` xanh mọc ≥ 8 lá + dấu cộng HEAL; đồng đội 2–3 chỉ có vòm.
- KHÔNG ĐƯỢC (riêng): đảo trượt vào từ mép; vòm che đồng đội đặc (phải thấy thân qua tế bào lục giác).

## C. Nghiệm thu chung (reviewer kiểm)
1. Mỗi khóa đạt ngưỡng ở đầu file (ghi điểm 5 tiêu chí + lý do) và ≥ R3 + 2; so cạnh sheet R3.
2. Mỗi khóa đủ 4 pha: ở các mốc tụ / thi triển / bùng nổ / giảm đều có vật chính thấy được và khác hình nhau.
3. Hình chủ đạo đạt cỡ đã ghi (% khung) ở mốc đã ghi; T3+ ≥ 1/3 khung.
4. Mỗi đích có điểm trúng riêng, lệch đúng `v6Gap`; hit cuối lớn nhất.
5. Không vi phạm A.KHÔNG ĐƯỢC 1–11 ở mọi ảnh.
6. FPS ≥ 50 (RTX 3050) khi chạy 043 và 037; `quality 0,3` vẫn đọc được hình chủ đạo.
7. `npm run check` xanh; mỗi file mới ≤ 300 dòng.

## D. Test
- Giữ xanh nguyên văn `tests/unit/v6Animation.test.ts` (đỏ nếu script[0] đổi, mây 043 trượt / mất `uGrow`/`uFlash`, rò mesh).
- Mới `tests/unit/v6Stage.test.ts` (đỏ khi bỏ U1): với mọi khóa — schema hợp lệ, script[0] = vfx3d, ≤ 60 act, mọi `at + dur ≤ end`;
  T0 không có `shake`/`stop`, `flash` ≤ 0,15; T4 có `letterbox` + `cutin` + `punch` + `stop ultimate`; `_tell` không có stop/shake/flash/move `targets`;
  shake/flash hit cuối ≥ mọi hit trước; ≤ 2 flash alpha ≥ 0,25 trong cửa sổ 1000 ms; flash alpha > 0,5 không có; `stagger` của move `targets` = `v6Gap`;
  `v6_126` có act gốc steel_slash đổi mốc nằm trong [0, end] và có move `targets` thêm; mọi act tụ lực bắt đầu 0, kết thúc ≤ release + 150.
- Mới: `v6Gap` khớp độ lệch thật của factory: đo thời điểm vật đầu tiên ở đích 2 so với đích 1 (043 = 120, 005/120 = 90, 037 = 110 ± 10).
  Khóa R3 chưa dựng lại có độ lệch khác thì đè trong bảng `v6Gap` và test so cùng số; không sửa factory R3.
- Mới: 043 — tâm mây ở release × 0,48 và impact − 90 trùng nhau (± 0,01) và `uGrow` tăng dần; 120_tell / 037 — vật trên trời có x/z cố định qua mọi mốc (chỉ y và scale đổi).

## E. Ngoài phạm vi
127 skill V6 còn lại (dựng lại sau cổng G1; chỉ nhận lớp U1). Gắn V6 vào combat / `battle_fx.json` / content. Đổi `V6_TRACKS`, timing, gameplay, save.
Âm thanh mới. Art ảnh mới (mọi hình vẽ bằng code). Sửa `v6/paint.ts`, `materials.ts`, `cue.ts` (giữ cho khóa R3 khác).

## F. Cần chủ dự án quyết
- Không có mục bắt buộc trước khi dựng. Nếu sau R4 chủ dự án vẫn thấy "vội" ở đòn ngắn (126: tụ 470 ms, tổng 1720 ms; 001_proc tổng 1270 ms) thì
  cần quyết **kéo dài `V6_TRACKS`** (đổi nhịp, ảnh hưởng test pha) — không tự đổi.
- `v6_126` giữ `shake 5` của kịch bản gốc đã duyệt (cao hơn bảng T2 = 4): coi là ngoại lệ đã duyệt; chủ dự án muốn hạ thì báo.
