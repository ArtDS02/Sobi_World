# v6-r4 L2 — Dựng lại 7 skill phối hợp V6 (044–050) trên bộ phần đã duyệt: đủ 4 pha, có lực, hình chủ đạo lớn, đọc rõ HAI hệ hòa vào nhau

Thước: `docs/SKILL_ANIMATION_STANDARD.md` §7 (5 tiêu chí: Đúng mô tả · Đọc được ở cỡ nhỏ · Chuyển động · Chất liệu & màu · Hiệu năng & an toàn).
Ngưỡng mỗi khóa (cast, _plus, _proc chấm riêng): **≥ 7,5** (phối hợp) và **≥ điểm R3 + 2** (R3 ≈ 5, sheet `art_inbox/.codex/v6-review/r3/<id>_sheet.jpg`).
Riêng tiêu chí 1 (Đúng mô tả) chỉ cho 2 điểm khi **cả hai hệ** đọc được ở mốc "Hai hệ" ghi trong đơn vị; thiếu một hệ ⇒ tối đa 1.
Chỉ xem khung tĩnh ⇒ tiêu chí 3 tối đa 1,5. Mốc chuẩn: `r4/oceanStorm.ts` (043 phối hợp Nước+Sấm, 8,0 — mẫu chính), `dawnIsle.ts` (037 T4s), `fireCarpet.ts`, `crackedBell.ts`, `steelSlash.ts`, `inkTwin.ts`.
Nguồn: `research.md`, decision 094, hồ sơ `docs/animation/vfx3d/v6/v6_044.md` … `v6_050.md`, chuẩn skill §3 (hình), §4 (chất liệu hệ), §6 (cỡ/nhịp).

## A. Phần chung
- **Dẫn chiếu**: kiến trúc, đăng ký `Object.assign(v6Effects, …)` ở `v6/index.ts`, chuẩn code, cách đo, KHÔNG ĐƯỢC 1–11 = `design.md` §A; nghiệm thu chung = `design.md` §C (bỏ C6 FPS 043/037, thay bằng FPS ≥ 50 cho khóa nặng nhất của nhóm). Không chép lại.
- **Nhóm coder và cổng** (tối đa 3 coder opus cùng lúc; chụp cổng riêng, đo FPS cổng +1):
  - L2a = 044 + 047 + 048 (044/047 cùng dựng cây sống `plantParts` — hoa, dây; 044/048 cùng lửa) — chụp **5301**, FPS **5302**.
  - L2b = 045 + 049 (hai hỗ trợ đội T4s hệ Đất, đều có _proc T0) — chụp **5311**, FPS **5312**.
  - L2c = 046 + 050 (Ánh sáng + hệ đêm, hàng, tint đêm) — chụp **5321**, FPS **5322**.
- **Nhịp (tính từ `pace()` của `V6_TRACKS`, không đổi)** — release / impact / settle / end (ms); cú trúng theo đích, gap = `v6Gap`; bậc = `v6Tier` (v6Lab: aim self/ally/team ⇒ support):
  - 044 & 044_plus: 830 / 1640 / 2150 / 3290 · trúng 1640·1740·1840 (gap 100) · **T4**, tint lửa `#ff7a2a` 0,15, stop ultimate 1840.
  - 045: 830 / 1640 / 2150 / 3150 · đồng đội 1640·1750·1860 (gap 110) · **T4s** (tint thường 0,14, không vignette, shake ≤ 5, flash ≤ 0,15, stop light 1860).
  - 045_proc: 220 / 480 / 630 / 1170 · trúng 480 (một đồng đội = `mine[1]`, v6Lab đổi aim proc 45 → `ally`) · **T0** (không shake/stop).
  - 046 & 046_plus: 840 / 1650 / 2160 / 3360 · trúng 1650·1750·1850 (gap 100) · **T4**, tint đêm `#0c1030` 0,45 (hệ phụ DARK), stop ultimate 1850.
  - 047 & 047_plus: 830 / 1640 / 2150 / 3290 · đồng đội 1640·1750·1860 (gap 110) · **T4s**, tint thường 0,14.
  - 048: 830 / 1640 / 2330 / 3330 · 3 nhịp một đích 1640·1850·2060 (gap 0) · **T4**, tint đêm 0,45 (hệ phụ LIGHTNING), stop ultimate 2060.
  - 049 & 049_plus: 830 / 1640 / 2150 / 3260 · đồng đội 1640·1731·1822 (gap 91) · **T4s**, tint thường 0,14. 049_proc: 220 / 480 / 630 / 1170 · trúng 480 (`mine[1]`) · **T0**.
  - 050: 830 / 1650 / 2160 / 3400 · trúng 1650·1750·1850 (gap 100) · **T4**, tint đêm 0,45 (hệ phụ VOID). **050_plus**: cùng nhịp, v6Lab đổi aim → `ally` (`mine[1]`), trúng 1650 · **T4s**, tint đêm 0,2 (VOID ∈ `NIGHT_SUPPORT`), cutin `rise`.
  - Cutin: T4 phối hợp = `bars`, T4s = `rise`. Hằng `GAP` trong mỗi file = đúng số trên.
- **Lệnh chụp (nguyên văn; `<n>` = vòng)**:
  - `npx tsx scripts/animation/shots.ts v6_044 --gpu --port 5301 --abs 500,830,1200,1500,1640,1740,1840,2150,2600,3100 --out art_inbox/agent-loop/v6-r4/L2a/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_044_plus --gpu --port 5301 --abs 500,830,1200,1500,1640,1740,1840,2150,2600,3100 --out art_inbox/agent-loop/v6-r4/L2a/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_047 --gpu --port 5301 --abs 500,830,1200,1500,1640,1750,1860,2150,2600,3100 --out art_inbox/agent-loop/v6-r4/L2a/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_047_plus --gpu --port 5301 --abs 500,830,1200,1500,1640,1750,1860,2150,2600,3100 --out art_inbox/agent-loop/v6-r4/L2a/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_048 --gpu --port 5301 --abs 500,830,1200,1500,1640,1850,2060,2330,2800,3200 --out art_inbox/agent-loop/v6-r4/L2a/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_045 --gpu --port 5311 --abs 500,830,1200,1500,1640,1750,1860,2150,2500,3000 --out art_inbox/agent-loop/v6-r4/L2b/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_045_proc --gpu --port 5311 --abs 100,220,350,480,560,630,800,1000,1150 --out art_inbox/agent-loop/v6-r4/L2b/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_049 --gpu --port 5311 --abs 500,830,1200,1500,1640,1731,1822,2150,2600,3100 --out art_inbox/agent-loop/v6-r4/L2b/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_049_plus --gpu --port 5311 --abs 500,830,1200,1500,1640,1731,1822,2150,2600,3100 --out art_inbox/agent-loop/v6-r4/L2b/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_049_proc --gpu --port 5311 --abs 100,220,350,480,560,630,800,1000,1150 --out art_inbox/agent-loop/v6-r4/L2b/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_046 --gpu --port 5321 --abs 500,840,1200,1500,1650,1750,1850,2160,2700,3200 --out art_inbox/agent-loop/v6-r4/L2c/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_046_plus --gpu --port 5321 --abs 500,840,1200,1500,1650,1750,1850,2160,2700,3200 --out art_inbox/agent-loop/v6-r4/L2c/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_050 --gpu --port 5321 --abs 500,830,1200,1500,1650,1750,1850,2160,2700,3300 --out art_inbox/agent-loop/v6-r4/L2c/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_050_plus --gpu --port 5321 --abs 500,830,1200,1500,1650,1750,1850,2160,2700,3300 --out art_inbox/agent-loop/v6-r4/L2c/v<n>`
  - Khóa T4/T4s chụp từ 500 ms (cutin che 0–400 ms); _proc (T0, không cutin) chụp từ 100. FPS: `npx tsx scripts/animation/fps.ts <khóa nặng nhất> --port <cổng+1>`. Ghép sheet `reviewSheet.py`, đặt cạnh sheet R3.
- **Nguồn hệ phụ** (hồ sơ: "từ ô thứ hai") — diễn giải: điểm xuất phát của hệ phụ = đồng đội thứ hai (`env.friends`, khác actor); không có thì điểm cạnh actor lệch 0,8 ô về phía sau. Hệ chính xuất phát từ actor.
- **Bài học pilot (bắt buộc, mọi khóa)**: (P1) khối lớn không có cạnh thẳng, không bị khung cắt ở mọi mốc; (P2) quầng ở cú trúng cuối nhỏ (≤ 1,2 × bề ngang đích) và tắt ≤ 100 ms vì hit-stop 220 ms giữ khung; (P3) hình của các đích không chồng nhau; (P4) vật cạnh/sau đội lùi ra sau (z âm) và lên cao, vì lớp 3D luôn đè sprite; (P5) không che đích > 250 ms (hồ sơ: ≤ 200 ms); (P6) vật trên trời hiện và tụ **tại chỗ** (tâm x/z cố định, chỉ y/scale/alpha đổi); (P7) hình xấu thì đổi kỹ thuật, không chỉ chỉnh số.
- **Phân biệt 7 skill (KHÔNG ĐƯỢC 4)** — hình chủ đạo / màu chủ:
  044 luống cây hoa mọc từ đất cạnh từng địch, xanh lá → cam lửa · 045 cổng vòm đá-đồng trên từng đồng đội, xám đá + đồng · 046 đĩa nhật thực hai nửa tách rời, vàng ấm + đen mực ·
  047 vòi suối phun rót vào đài hoa hình chén, ngọc lam + trắng hồng · 048 giọt lửa vỏ nứt bị sét chia ba, cam đỏ + trắng điện trên nền tối · 049 đại thụ trên mô đất + vòng rễ, nâu gỗ + xanh lá ·
  050 sao vàng xuyên khe trời hóa tím lam + quỹ đạo sao chổi quanh địch. Không giống 6 mẫu (mây giông, cung thép, thảm lửa, chuông, bản in mực, đảo đá) và 5 hình L1 (dải trời đêm có sao, cung sáng dệt từ giọt, ba cung mực + trăng khuyết, đóa lụa lửa treo, bóng nước trong lăn).
- **KHÔNG ĐƯỢC (thêm cho lô)**: hiện số, thanh máu, hay tự sinh trạng thái (Bỏng, Độc, khiên, huy hiệu — hồ sơ §7); dùng `v6/paint.ts`, `materials.ts`, `cue.ts`, `silkParts.ts`; icon phẳng (vòng tròn tô đặc, sao 5 cánh phẳng) làm hình chủ đạo; skill chỉ đọc ra một hệ.

## B. Đơn vị

### B1. v6_044 Rừng Hoa Rực Cháy (+_plus) — L2a, file `r4/emberBed.ts` (+ `emberBedParts.ts` nếu cần), T4, ngưỡng ≥ 7,5
- Hình chủ đạo: **luống hoa sống** — mỗi địch một cây mọc từ đất cạnh đích phía người tung (lệch ≥ 0,6 bề ngang đích), thân `stem` (LEAF/BARK) cao ≥ 1,1 tall, nụ `flower` đóng ở ngọn, lá độc `POISON` (`F.leaf`) quanh nụ; rễ `stem` mảnh bò trên đất từ chân actor tới gốc từng cây (mạng rễ ≥ 50 % khung). Lửa: đốm `hotIron` + `flame` ngắn chạy dọc rễ; hoa nở = cánh lật sang FIRE/HOT, viền `flame`, `fireBurst`, `F.ember`, `smokeUp`.
- Hai hệ (đo ở 1500): rễ/thân xanh sơn không phát sáng **và** 3 đốm lửa cam đang chạy trên rễ cùng thấy trong một ảnh.
1. 500 / 830: rễ bò từ chân actor, đầu rễ ≥ 2/3 đường tới hàng địch ở 830; đốm cam (≥ 0,25 tall, có quầng) từ nguồn hệ phụ đậu ở gốc mạng rễ; cây nhú tại chỗ cạnh mỗi địch, cao ≥ 0,4 tall ở 830.
2. 1200 / 1500: cây ≥ 1,1 tall, nụ ≥ 0,45 tall, lá tím theo khóa; 3 vệt lửa chạy trên 3 rễ lệch nhau; lá nghiêng về tâm nụ ≥ 30°; 1500 lửa cách nụ ≤ 0,3 tall.
3. 1640 / 1740 / 1840: lửa chạm nụ đích 1/2/3 (lệch 100 ms): lá tím cuộn vào và mất, nụ lật xanh → cam, bung một lần thành hoa lửa ≥ 0,8 tall + vành lửa + `fireBurst` ở ngực đích; hoa 1840 ≥ 1,25 × hoa 1640; lửa trên thân đích ≤ 150 ms; quầng tắt ≤ 100 ms (P2).
4. 2150 / 2600: cành rũ (ngọn hạ ≥ 30 % chiều cao), cánh rụng thành tàn bay lên so le + khói nhạt; rễ thành đường than tắt dần từ actor về phía hàng.
5. 3100: chỉ còn tro và vài tàn, độ đậm ≤ 30 %; 3290 rỗng. Không vẽ huy hiệu Bỏng.
- Cast vs _plus (**diễn giải**, hồ sơ không nói): cast = mỗi nụ 1 lá tím → vành lửa mảnh; _plus = mỗi nụ 3 lá → ở 1500 thấy 3 lá/nụ, vành dày ≥ 1,5 × cast, hoa ≥ 1,3 × cast, tàn ≥ 2 ×. Ba lá vẫn một cú trúng mỗi đích.
- KHÔNG ĐƯỢC riêng: hoa treo trên trời (041); thảm lửa nằm (005); cả cây cháy ngay từ đầu.

### B2. v6_048 Thiên Lôi Hỏa Vũ — L2a, file `r4/splitEmber.ts`, T4 một đích 3 nhịp, ngưỡng ≥ 7,5
- Hình chủ đạo: **giọt lửa lớn vỏ nứt** treo trên đích (đường kính ≈ 1,05 + tall × 0,5 — cỡ trên của đòn một đích; tâm y ≈ tall × 1,5): vỏ `lava` nứt, lõi `HOT`, lưỡi `flame` liếm quanh; sấm = tia `forked`/`strike` (`BOLT`, vẽ lại ~45 ms) cắt giọt thành 3 phần (2 nhỏ ≈ 0,45 ×, 1 nặng ≈ 0,7 ×); quạt lửa cuối trên đất + `scorch` + `shock`.
- Hai hệ (đo ở 1200): tia gấp khúc trắng-vàng (nét ≥ 4 px, ≥ 3 nhánh) đang cắt ngang giọt lửa cam — cả hai trong một ảnh.
1. 500 / 830: giọt bay cung từ actor lên trên đích rồi nở tại chỗ (tâm x lệch ≤ 20 px giữa 830 và 1500); tia điện ngang từ nguồn hệ phụ dừng cách vỏ ≤ 0,3 tall, đầu tia lóe nhỏ; nền tối dần.
2. 1200 / 1500: tia bẻ thành 2 nhát cắt ngang, giọt tách 3 phần xếp dọc đường rơi (2 nhỏ dưới, nặng trên cùng), điện bò trên mặt cắt; 1500 khe giữa các phần ≥ 0,2 tall.
3. 1640 / 1850: giọt nhỏ rơi (vệt ≥ 0,6 tall, 70–110 ms) chạm đích: `fireBurst` ≤ 0,5 tall + tia lửa + `shock` nhỏ; hai cú cỡ đều nhau; lửa che thân ≤ 150 ms.
4. 2060: giọt nặng rơi, dàn thành quạt lửa trên đất rộng ≥ 2,2 × bề ngang đích (≥ 1/6 khung), vòng `shock` ≥ 1,5 × bề ngang đích, burst ≥ 1,6 × cú 1640; quầng tắt ≤ 100 ms.
5. 2330 / 2800: ba vệt mưa lửa đứng mờ dần, ≥ 12 tàn bay lên qua khe giữa; điện rút ngược về nguồn hệ phụ (đầu tia đi ngược ≥ 1/3 khung); 3200 ≤ 30 % độ sáng; 3330 rỗng.
- Một khóa (không _plus). Vành than "đã Bỏng" là trạng thái — không vẽ.
- KHÔNG ĐƯỢC riêng: giọt trong suốt kiểu bóng nước (042); mây giông (043); nhịp thứ tư.

### B3. v6_047 Suối Nguồn Sự Sống (+_plus) — L2a, file `r4/springCup.ts`, T4s, ngưỡng ≥ 7,5
- Hình chủ đạo: **vòi suối phun** từ đất cạnh actor (cột `liquid` cao ≥ 1,4 tall, viền trắng, dải sáng chạy lên, mào bọt) tách 3 dòng cong rót vào **3 đài hoa hình chén** sau-trên mỗi đồng đội (P4: z âm, đáy chén cao hơn đỉnh đầu ≥ 0,15 tall); chén = dây leo `stem` + `flower` cánh trắng-hồng nhạt khép chén, lòng có mặt nước `pool` nhỏ. Cả cụm ≥ 45 % khung. Dấu `plus` HEAL.
- Hai hệ (đo ở 1200): dây leo xanh + chén hoa **và** cột nước/dòng rót trong suốt viền trắng.
1. 500 / 830: dây leo vươn từ chân actor tới sau từng đồng đội, ngọn nở thành chén (≥ 0,5 tall ở 830); gợn `ripple` cạnh actor, mạch nước sủi (≥ 10 giọt `F.drop` bắn lên); nền sáng.
2. 1200 / 1500: cột ≥ 1,4 tall, đỉnh tách 3 dòng liền (dày ≥ 0,08 tall) rót đúng miệng chén; chén cong xuống ≥ 10°; mặt nước trong chén ở 1500 cao hơn ở 1200.
3. 1640 / 1750 / 1860: chén đồng đội 1/2/3 đầy (lệch 110 ms): vương miện nhỏ (`waveRing` spikes) ở miệng chén, HEAL 8–10 mỗi người; ở chén tràn, nước tràn qua cánh thành **màn nước hình chuông** rủ quanh đồng đội, khép trong 220 ms (chỉ viền trắng + dải sáng, thân lộ ≥ 75 %).
4. 2150 / 2600: cột hạ về đất, nước thành `pool` loang rồi thấm; hoa khép thành chồi xanh ≈ 0,25 tall trên vai mỗi người; màn tan sau 750–1000 ms thành giọt; giọt cuối gợn chỉ ở người có màn.
5. 3100: chồi ≤ 40 % độ đậm; 3290 rỗng.
- Cast vs _plus (**diễn giải**): cast = chỉ chén đồng đội 1 tràn → 1 màn nước; _plus = cả 3 chén tràn → 3 màn, cột dày ≥ 1,3 × cast (đo ở 1500).
- KHÔNG ĐƯỢC riêng: vòm lục giác (037); quả bóng nước (042); vách nước (043); hoa cháy/cam (044).

### B4. v6_045 Thành Đồng Bất Diệt (+_proc) — L2b, file `r4/bronzeGate.ts`, cast T4s / _proc T0, ngưỡng ≥ 7,5
- Hình chủ đạo: **cổng vòm đá-đồng** trên từng đồng đội: hai trụ đá (`rock`/`boulder`, mặt cắt ba tông) hai bên thân (khe ≥ 1,1 × bề ngang thân), phiến đồng (`metal` BRONZE, dải phản chiếu, `plates`) cài vào khe trụ và khép thành vòm nhọn trên đầu (đỉnh ≈ 1,3 tall); ba cổng trải ≥ 1/3 khung. Đất: `cracks`, `rubble`; kim: `clang`; dấu `signsUp` DEF.
- Hai hệ (đo ở 1500): trụ đá đã trồi **và** phiến đồng sáng đang lướt tới khe.
1. 500 / 830: rãnh nứt `cracks` mở quanh chân từng đồng đội (≥ 1,3 × bề ngang thân), bụi; ở nguồn hệ phụ dải đồng phân đốt (≥ 6 đốt, điểm sáng cứng chạy dọc) cuộn tròn chờ.
2. 1200 / 1500: trụ nhô từ dưới lên tại chỗ (sạn rơi), cao ≥ 0,9 tall; dải đồng tháo cuộn, phiến bay cung tới — 1500 phiến đầu cách trụ ≤ 0,3 tall.
3. 1640 / 1750 / 1860: vòm đồng đội 1/2/3 khóa trong 220 ms (lệch 110 ms): phiến cài khe, đỉnh khép, `clang` (power ≤ 0,75) ở đường ghép + bụi vòng chân; DEF 8–10 mỗi người nhô trên đường ghép; giữa cổng hở, thân lộ ≥ 75 %.
4. 2150 / 2500: trụ chìm vào nền, đường ghép thu thành viền khiên đồng mảnh (≤ 0,08 tall) ôm thân; dưới viền một vân lam nhỏ (≈ 0,3 tall).
5. 3000: viền ≤ 40 % độ đậm; 3150 rỗng.
- _proc (khiên vỡ, hồ sơ §4): viền đồng quanh `mine[1]` từ 100; 220–480 vết nứt chạy trên viền, 480 vỡ thành mảnh đồng; 480–760 mảnh lật mặt trong (280 ms) lộ mặt lam; 560–1000 vân lam hóa mũi tên thủ phép (lam-tím, màu tra `rgbOf`) 8–10 cái; không rung, 1150 gần rỗng.
- KHÔNG ĐƯỢC riêng: vòm lục giác kín (037); vật trên trời; chuông (120); mặt đồng đặc che thân.

### B5. v6_049 Đại Thụ Hộ Mệnh (+_plus +_proc) — L2b, file `r4/guardTree.ts` (+ `guardTreeParts.ts`), cast/_plus T4s, _proc T0, ngưỡng ≥ 7,5
- Hình chủ đạo: **đại thụ trên mô đất** sau đội (mô `rock` + `cracks`, z âm ≥ 1,5 ô, lệch vào giữa sân, mọc từ đất — không nổi): thân `stem` BARK (gốc ≥ 0,35 tall) vươn cong, tán lá sơn 2–3 tông xanh (`F.leaf` dày + `flower` nhỏ) rộng ≥ 40 % khung, đỉnh ≤ tall × 1,6; ba rễ `stem` bò dưới đất vào **vòng rễ** gỗ ôm chân cả đội (không phải vòng phẳng).
- Hai hệ (đo ở 830): mô đất nứt có sạn **và** hạt mầm nâu đang rơi vào khe mô.
1. 500 / 830: mô nhô từ dưới lên tại chỗ (rộng ≥ 0,6 tall), `rubble`; hạt mầm (≈ 0,15 tall) từ nguồn hệ phụ bay cung rơi đúng khe mô.
2. 1200 / 1500: mô tách đôi (hai nửa ngả ra), thân vươn cong ≥ 1,2 tall; ba rễ trượt dưới đất (đất gợn theo rễ), vòng rễ khép ≥ 60 %.
3. 1640 / 1731 / 1822: tán mở ở hậu cảnh (≥ 40 % khung ở 1822; tâm x lệch ≤ 30 px giữa 1640 và 2150, P6); mỗi mốc một rễ bám vòng tại chân đồng đội 1/2/3 (đầu rễ cắm, mảnh gỗ + bụi, đồng đội hop); không dấu cộng.
4. 2150 / 2600: tán thu nhỏ ≥ 40 % và lùi về rìa sau, mờ dần; vòng nổi 3 cung rễ tách biệt (khe ≥ 0,2 tall), mỗi cung dưới một đồng đội.
5. 3100: cung ≤ 50 % độ đậm; 3260 rỗng.
- _plus (cây hết hạn, theo hồ sơ §6): từ 500 cây đã đứng (tán ≥ 35 % khung, lá úa vàng-xanh) với 3 cung; 830–1500 rễ rút, lá ngả vàng; 1640/1731/1822 mưa ≥ 20 lá bay tới đồng đội 1/2/3 (≤ 500 ms), HEAL 8–10 mỗi người một lần; 2150 thân chìm vào đất.
- _proc (một rễ đỡ rồi gãy): vòng 3 cung từ 100; 220–480 vệt đòn mờ tới `mine[1]`; cung dưới chân người đó dựng lên chắn phía địch (≤ 0,6 tall, che ≤ 200 ms), gãy ở 480 (mảnh gỗ, `rubble`); 800–1150 còn 2 cung.
- KHÔNG ĐƯỢC riêng: đảo nổi + mặt trời + vòm (037); cây thẳng tắp đốt dày; lá phát sáng.

### B6. v6_046 Nhật Nguyệt Giao Hòa (+_plus) — L2c, file `r4/twinEclipse.ts`, T4, ngưỡng ≥ 7,5
- Hình chủ đạo: **đĩa nhật thực hai nửa** treo giữa sân (tâm y ≈ tall × 1,45, z âm), đường kính ≥ 30 % khung: nửa sáng = `halo` có tia + vành dày `GOLD`/`SUN`, vệt chạy dọc vành; nửa tối = `murk` đen mực viền `VIOLET`, mép nhiễu chậm; đường giáp uốn mềm (không cạnh thẳng). Tách ra để lộ lõi tròn rỗng viền bạc mảnh; hạt sáng vẽ `lines`.
- Hai hệ (đo ở 1200): hai nửa rời nhau — vàng phát sáng phía đội, mực sơn không sáng (chỉ viền tím) phía địch.
1. 500 / 840: nửa vàng nổi tại chỗ phía actor (≥ 15 % → ≥ 25 % khung), nửa mực trải dưới nó từ nguồn hệ phụ; khớp thành đĩa ở 840.
2. 1200 / 1500: nửa sáng quay về đội, nửa tối trườn về hàng địch (tâm hai nửa cách ≥ 30 % khung), giữa sân còn vòng rỗng; mực nhỏ giọt.
3. 1650 / 1750 / 1850: mép tối quét địch 1/2/3 (lệch 100 ms) thành lưỡi mực cong ngang ngực (≤ 110 ms, mảnh mực văng, che ≤ 150 ms); mỗi cú gửi một hạt sáng (≈ 0,15 tall) bay về lõi; cú 1850 ≥ 1,25 × 1650; quầng tắt ≤ 100 ms.
4. 2160 / 2700: hai nửa trôi về khép tại vị trí đầu; hạt tích lại rồi tỏa một làn sáng ấm quét qua đội + HEAL 8–10 mỗi người (một lần); còn vành nhật thực mảnh mờ dần.
5. 3200: vành ≤ 30 % độ sáng; 3360 rỗng.
- Cast vs _plus (**diễn giải**): cast = 3 hạt (mỗi địch 1 tăng ích), đồng đội không có dấu xấu; _plus = thêm mép sáng nhấc 1 vảy mực tím khỏi đồng đội 1/2/3 ở 1650/1750/1850 → 6 hạt: 5 lấp kín lõi, hạt thứ 6 tan ở viền (trần 15 %); làn hồi rộng ≥ 1,4 × cast.
- KHÔNG ĐƯỢC riêng: trăng khuyết (040); dải sao (038); đĩa tô phẳng mép cứng; biểu tượng âm dương hai chấm.

### B7. v6_050 Ngân Hà Thức Giấc (+_plus) — L2c, file `r4/cometOrbit.ts`, cast T4 / _plus T4s, ngưỡng ≥ 7,5
- Hình chủ đạo: **sao vàng lớn** (lõi trắng, `halo` tia vàng, ≥ 0,6 tall) xuyên **khe trời** (`rift` xiên dài ≥ 1,3 tall giữa sân, z âm, đêm có sao, viền lam/hồng) và ra tím lam (`VOID`, `voidCore`); nhánh công = sợi sao thành **quỹ đạo sao chổi** elip nghiêng (≥ 20°) quanh từng địch (vệt `lines` + đầu `starSprite`, rộng ≥ 1,4 × bề ngang đích); siết thành `shatter`; giọt `MP`.
- Hai hệ (đo ở 1200): sao ở miệng khe — nửa vàng, nửa đã tím lam; khe có viền tách màu.
1. 500 / 830: khe mở tại chỗ (0,4 → ≥ 1,3 tall, tâm lệch ≤ 20 px); sao bay cung từ actor tới mép khe ở 830; 3 nét chấm mờ báo đường tới 3 địch.
2. 1200 / 1500: sao xuyên khe đổi màu; tách 3 sợi, mỗi sợi quấn một quỹ đạo quanh một địch — 1500 đủ 3 quỹ đạo, không chồng (P3).
3. 1650 / 1750 / 1850: quỹ đạo địch 1/2/3 siết (bán kính giảm ≥ 40 % trong ≤ 110 ms) thành vòng `shatter` khựng–treo, đầu sao lao vào ngực; cú 1850 ≥ 1,25 × 1650; quầng tắt ≤ 100 ms.
4. 2160 / 2700: khe khép tại chỗ; giọt MP lam bay từ điểm trúng về sau-trên từng đồng đội (P4); sao vàng nhỏ cuối tắt ở ô actor.
5. 3300: ≤ 30 % độ sáng; 3400 rỗng.
- _plus = nhánh cứu (theo hồ sơ §3; bản xem trước dùng `mine[1]` đang đứng): không quỹ đạo, không điểm trúng địch; 830–1500 một sợi sao liền (dày ≥ 2 × sợi quỹ đạo) từ khe tới ô đó; 1650 cột sao tím-vàng tại ô (cao ≥ 1,3 tall, trong suốt, thân lộ ≥ 70 %), ≥ 15 đốm đi lên; 2160 một giọt MP ở ô đó. Không vẽ thanh máu.
- KHÔNG ĐƯỢC riêng: dải trời đêm ngang + chòm sao nối nét (038); mây; khe dựng đứng trên đầu địch.

## C. Nghiệm thu (reviewer kiểm, cộng với `design.md` §C)
1. Mỗi khóa (044, 044_plus, 045, 045_proc, 046, 046_plus, 047, 047_plus, 048, 049, 049_plus, 049_proc, 050, 050_plus) ghi điểm 5 tiêu chí + lý do, ≥ 7,5 và ≥ R3 + 2, sheet đặt cạnh sheet R3.
2. Mọi mục PHẢI THẤY đo được ở đúng mốc; ảnh 500 (T4/T4s) hoặc 100 (_proc) đã có vật chính; mục "Hai hệ" của từng skill thấy được ở mốc ghi.
3. Bảy hình chủ đạo khác nhau rõ (bảng A); reviewer xếp 7 ảnh ở mốc trúng đầu cạnh nhau và cạnh 11 hình mẫu/L1, không cặp nào cùng hình hay cùng màu chủ.
4. Không vi phạm P1–P6 ở mọi ảnh (ghi ảnh vi phạm); _plus khác cast ở cùng mốc (test `v6Animation` 120–157 xanh); không ảnh nào hiện số.
5. FPS ≥ 50 (RTX 3050) cho 044_plus, 049_plus, 050; `quality 0,3` vẫn đọc được hình chủ đạo; mỗi file mới ≤ 300 dòng; `npm run check` + `npm run guard` xanh.

## D. Test
- Giữ xanh `tests/unit/v6Animation.test.ts` và `tests/unit/v6Stage.test.ts` (không khóa L2 nào trong danh sách thời tiết).
- Độ lệch thật của factory khớp `v6Gap` (044/046/050 = 100, 045/047 = 110, 049 = 91) ± 10 ms; không thêm khóa vào `GAP_REBUILT`.

## E. Ngoài phạm vi
Âm thanh (tiếng gỗ gõ, tiếng rót, hợp âm theo hồ sơ), đổi `V6_TRACKS` / timing / gameplay / save / content JSON / `v6Stage*` / v6Lab, gắn V6 vào combat, art ảnh mới, vẽ trạng thái (Bỏng, Độc, khiên, hồi sinh), 115 skill các lô sau.

## F. Cần Chỉ đạo quyết
- Không có mục chặn. Ghi nhận: _proc 045/049 là T0 (v6Lab đổi aim → `ally` ⇒ support) nên không rung khi khiên/rễ vỡ — chấp nhận, hình vỡ tự mang lực. 050_plus thành T4s một đích theo v6Lab — khớp nhánh cứu.

## G. Cần chủ dự án quyết
- Không chặn dựng. Khi xem tấm so R3/R4 sau L2 (STATE): xác nhận các diễn giải _plus — 044 (3 lá độc mỗi nụ), 046 (thêm gỡ dấu xấu đồng đội, 6 hạt), 047 (cả 3 chén tràn), và cách lấy "ô thứ hai" = đồng đội thứ hai làm nguồn hệ phụ.

## Phụ lục G. KỸ THUẬT VẼ (bắt buộc; L1 vòng 1 trượt 6,0–7,2 vì kỹ thuật, không vì số đo)
Phần đạt đã có (đã grep): `oceanStormParts.thunderhead` (tấm shader `fbm` mép ăn mòn, 043 8,0) · `steelSlashParts.steelArc`/`groove` (dải sơn thép có dải phản chiếu, 126 8,0) · `fireCarpet.ts` (lưỡi `flame` đứng sau thân thảm sơn che chân lưỡi) + `fireCarpetParts.wisps`/`coalHeap`/`foeGuard` (005 9,0) · `dawnIsleParts.terrace`/`lip`/`contours`/`guardArrows`/`rimmedPlus` + `dawnIsleLight.dawnLight` (037 8,0) · `crackedBellParts.bronzeBell`/`crackPath`/`stake` + `crackedBellRing.hoop`/`bellShards` (120 8,5) · `inkTwinParts.inkPrint` (bóng SDF + noise, 001) · `steelFireKit.bounce`/`bounceShadows` · `glsl` `NOISE`/`UV_VERT`.
- **Cấm chung (mọi khóa L2)**: nét bút / nguệch ngoạc (`lines` gấp làm thân vật); đĩa phẳng kiểu icon; vệt kem mờ (quads mềm chồng làm thân); khối dẹt nhìn từ cạnh (plane quay nghiêng > 45° so với camera); cạnh thẳng / hình thoi; ngọn lửa rời cắm trên hình (chân lửa không bị thân sơn che).
- **044 luống hoa**: thân/rễ = `plantParts.stem` (ruy băng quay camera, đổ bóng tròn, `set()` lại mỗi khung, rộng gốc ≥ 0,06 tall, cong 3 điểm điều khiển); nụ/hoa = cánh là mesh cánh hoa cong (2 tam giác bo bằng shader SDF bầu dục + `fbm` mép, nghiêng 15–30° về camera, mặt trong/ngoài 2 tông) theo bố cục `flower`; lửa = lưỡi `flame` mọc từ **trong** cánh, chân bị cánh sơn che (như `fireCarpet`); tàn `wisps`. Cấm: cánh là quad `F.leaf` phẳng to; lửa đứng riêng trên ngọn; rễ vẽ bằng `lines`.
- **048 giọt lửa**: giọt = `SphereGeometry` (≥ 32 đoạn) biến dạng theo `fbm` + kéo giọt theo vận tốc, shader vỏ `lava` (vỏ tối nứt, khe phát sáng `HOT`) + rim sáng cam; lưỡi `flame` mọc từ vỏ, chân chìm trong khối; mặt cắt khi tách = nắp sáng nóng + điện bò `forked`; quạt lửa cuối = dải sơn kiểu thân thảm `fireCarpet` (mép noise) + `bounce` tàn. Cấm: hình tròn sprite phẳng; giọt trong suốt; tia sét mảnh < 4 px hay cộng sáng trên nền sáng.
- **047 vòi suối + chén**: cột = `waterParts.liquid` (thân lỏng viền trắng, dải sáng chạy) trên đường cong 3D, mào `shedFoam`; dòng rót = `liquid` mảnh dọc đường parabol (không quad kéo dài); chén = 5–6 cánh mesh cong lõm (lathe nửa chén như `bronzeBell` nhưng mỏng, sơn trắng-hồng 2 tông, viền sáng mảnh), nghiêng 20–30° cho thấy lòng chén + mặt nước `pool`; màn nước = lathe hình chuông mỏng, shader chỉ viền + dải sáng (giữa trong ≥ 75 %). Cấm: nón/phễu đục cạnh cứng (lỗi 042); chén là đĩa phẳng nhìn cạnh; nước là vệt kem.
- **045 cổng đá-đồng**: trụ = `rock`/`boulder` mặt cắt ba tông (khối 3D, xoay ngẫu nhiên từ seed); phiến đồng = `steelArc` tô BRONZE (dải phản chiếu + rim cứng) uốn thành nửa vòm nhọn, hoặc lathe/extrude dày ≥ 0,05 tall; khóa vòm = `clang` + `bounce` mảnh; mặt trong lam (_proc) = lật phiến bằng xoay 3D thật (thấy độ dày), mảnh vỡ theo `bellShards`. Cấm: vòm là vòng `lines`; phiến là quad phẳng dán; viền khiên là elip nét vẽ.
- **049 đại thụ**: mô đất = `rock` ghép + `cracks`, tách đôi bằng xoay hai nửa (bắt chước `terrace` nếu cần mặt cắt); thân/rễ = `stem` dày (gốc ≥ 0,35 tall, vằn `rings`), rễ ôm vòng = `stem` theo `onContour` (elip 3D, bóng gỗ); tán = 3–5 tấm shader kiểu `thunderhead` (khối `fbm` mép ăn mòn, tông xanh tối dưới / sáng trên, không phát sáng) + lá `F.leaf` rơi; mầm = cầu nhỏ sơn nâu. Cấm: tán là đám quad lá rời rạc; thân thẳng; vòng rễ là vòng phẳng/nét.
- **046 đĩa nhật thực**: mỗi nửa = plane quay camera, shader SDF nửa đĩa có độ dày (rim sáng một phía, bóng phía kia như đĩa nghiêng 20°), đường giáp `fbm` uốn; nửa sáng = sơn vàng 2 tông + `halo` tia phía sau + vệt chạy dọc vành; nửa tối = sơn mực kiểu `inkPrint` (noise chậm, rim tím mảnh); lưỡi mực quét = dải sơn `steelArc` tô mực/viền tím (đầu dày đuôi thon), không phải nét bút; hạt sáng = `starSprite` + đuôi ngắn. Cấm: đĩa tô đặc mép cứng; trăng khuyết; lưỡi mực là `lines` nguệch ngoạc.
- **050 sao + khe + quỹ đạo**: sao = `starSprite` lõi trắng + `halo` tia vàng xoay (không sao 5 cánh); khe = `riftParts.rift` (đêm có sao, viền lam/hồng) nghiêng 25–35°, mép noise; quỹ đạo = dải sơn sáng kiểu `steelArc` (ruy băng nghiêng ≥ 20°, thon hai đầu, đầu sáng → đuôi tím mờ) quanh từng địch, phần sau lưng đích mờ ≤ 30 %; siết = `shatter`; cột sao (_plus) = lathe mỏng shader dải sáng đi lên, giữa trong. Cấm: quỹ đạo là vòng `lines` đều nét; hốc/mảnh ngũ giác phẳng; dải hình thoi cạnh thẳng (lỗi 038).
