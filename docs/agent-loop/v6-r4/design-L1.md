# v6-r4 L1 — Dựng lại 5 tuyệt kỹ V6 (038, 039, 040, 041, 042) trên bộ phần đã duyệt, đủ 4 pha, có lực, hình chủ đạo lớn

Thước: `docs/SKILL_ANIMATION_STANDARD.md` §7 (5 tiêu chí: Đúng mô tả · Đọc được ở cỡ nhỏ · Chuyển động · Chất liệu & màu · Hiệu năng & an toàn).
Ngưỡng mỗi khóa (cast và _plus chấm riêng): **≥ 7,5** và **≥ điểm R3 + 2** (R3 ≈ 5, sheet `art_inbox/.codex/v6-review/r3/<id>_sheet.jpg`).
Chỉ xem khung tĩnh ⇒ tiêu chí 3 tối đa 1,5. Mốc chuẩn: mẫu R4 đã duyệt `r4/dawnIsle.ts` (037, T4s), `oceanStorm.ts` (043, hàng), `inkTwin.ts` (DARK), `fireCarpet.ts` (FIRE).
Nguồn: `research.md`, decision 094, hồ sơ `docs/animation/vfx3d/v6/v6_038.md` … `v6_042.md`, chuẩn skill §4 (chất liệu hệ), §6 (cỡ/nhịp).

## A. Phần chung
- **Dẫn chiếu**: kiến trúc, đăng ký `Object.assign(v6Effects, …)` ở `v6/index.ts`, chuẩn code, cách đo, KHÔNG ĐƯỢC 1–11 = `design.md` §A; nghiệm thu chung = `design.md` §C (bỏ C6 FPS 043/037, thay bằng FPS ≥ 50 cho khóa của nhóm mình). Không chép lại.
- **Nhóm coder và cổng chụp** (mỗi nhóm cổng riêng; tối đa 3 coder opus cùng lúc):
  - L1a = 038 + 039 (cả hai là vật trên trời lớn, VOID/LIGHT) — cổng **5301**.
  - L1b = 040 + 042 (đòn một đích nhiều nhịp + hàng nước) — cổng **5311**.
  - L1c = 041 (cần dựng phần mới: dải lụa) — cổng **5321**.
- **Nhịp (tính từ `V6_TRACKS`, không đổi)** — release / impact / settle / end (ms), cú trúng theo đích (gap = `v6Gap`):
  - 038 & 038_plus: 890 / 1720 / 2230 / 3500 · trúng 1720·1820·1920 (gap 100) · bậc T4, tint đêm `#0c1030` 0,45.
  - 039: 830 / 1680 / 2190 / 3500 · đồng đội 1680·1790·1900 (gap 110) · bậc **T4s** (không vignette, shake ≤ 5, flash ấm ≤ 0,15).
  - 040: 850 / 1660 / 2560 / 3500 · 4 nhịp một đích 1660·1870·2080·2290 (gap 0) · T4, tint đêm 0,45; stop ultimate ở 2290.
  - 041 & 041_plus: 860 / 1740 / 2250 / 3500 · trúng 1740·1840·1940 (gap 100) · T4, tint lửa 0,15.
  - 042: 830 / 1740 / 2250 / 3500 · trúng 1740·1848·1956 (gap 108) · T4, tint thường 0,1.
  - Hằng `GAP` trong mỗi file = đúng số trên (bảng `GAP_BY_N`), để test độ lệch factory không phải đè bảng.
- **Lệnh chụp (nguyên văn; `<x>` = a/b/c, `<cổng>` theo nhóm, `<n>` = vòng)**:
  - `npx tsx scripts/animation/shots.ts v6_038 --gpu --port 5301 --abs 500,800,1200,1600,1720,1820,1920,2230,2700,3200 --out art_inbox/agent-loop/v6-r4/L1a/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_038_plus --gpu --port 5301 --abs 500,800,1200,1600,1720,1820,1920,2230,2700,3200 --out art_inbox/agent-loop/v6-r4/L1a/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_039 --gpu --port 5301 --abs 500,800,1200,1550,1680,1790,1900,2070,2350,2900 --out art_inbox/agent-loop/v6-r4/L1a/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_040 --gpu --port 5311 --abs 500,850,1300,1660,1870,2080,2290,2450,2800,3300 --out art_inbox/agent-loop/v6-r4/L1b/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_042 --gpu --port 5311 --abs 500,830,1200,1550,1740,1848,1956,2250,2700,3200 --out art_inbox/agent-loop/v6-r4/L1b/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_041 --gpu --port 5321 --abs 500,860,1300,1650,1740,1840,1940,2250,2700,3200 --out art_inbox/agent-loop/v6-r4/L1c/v<n>`
  - `npx tsx scripts/animation/shots.ts v6_041_plus --gpu --port 5321 --abs 500,860,1300,1650,1740,1840,1940,2250,2700,3200 --out art_inbox/agent-loop/v6-r4/L1c/v<n>`
  - Pha tụ chụp từ 500 ms (cutin T4 che 0–400 ms). Ghép sheet bằng `reviewSheet.py`, đặt cạnh sheet R3 khi chấm.
- **Bài học pilot (bắt buộc, mọi khóa)**: (P1) khối lớn không có cạnh thẳng, không bị khung cắt ở mọi mốc; (P2) quầng ở cú trúng cuối nhỏ (≤ 1,2 × bề ngang đích) và tắt ≤ 100 ms vì hit-stop 220 ms giữ khung; (P3) hình của các đích không chồng nhau; (P4) vật cạnh/sau đội lùi ra sau (z âm) và lên cao, vì lớp 3D luôn đè sprite; (P5) không che đích > 250 ms; (P6) vật trên trời hiện và tụ **tại chỗ** (tâm x/z cố định, chỉ y/scale/alpha đổi); (P7) hình xấu thì đổi kỹ thuật, không chỉ chỉnh số.
- **Phân biệt 5 skill (KHÔNG ĐƯỢC 4)** — hình chủ đạo / màu chủ:
  038 dải trời đêm có sao, chàm + viền lam/hồng · 039 cung sáng dệt từ giọt, trắng ấm + viền phấn · 040 ba cung mực + ấn trăng khuyết, đen mực + tím + bạc ·
  041 đóa lụa lửa treo, cam đỏ + vàng · 042 bóng nước trong lăn trên sóng, ngọc lam + trắng bọt. Không giống 6 mẫu đã duyệt (mây giông, cung thép, thảm lửa, chuông, bản in mực, đảo đá).
- **KHÔNG ĐƯỢC (thêm cho lô)**: hiện số hay tự sinh trạng thái (hồ sơ §7); dùng `v6/paint.ts`, `materials.ts`, `cue.ts`, `silkParts.ts` (bản R3); hình icon phẳng (sao 5 cánh phẳng, dấu tròn) làm hình chủ đạo.

## B. Đơn vị

### B1. v6_038 Chòm Sao Lạc Nhịp (+_plus) — L1a, file `r4/starDrift.ts` (+ `starDriftParts.ts` nếu cần), ngưỡng ≥ 7,5
- Hình chủ đạo: **dải trời đêm** treo ngang giữa hai đội — băng mép mềm uốn sóng, lòng đêm có sao như `riftParts.rift` (viền tách màu lam/hồng), tâm y ≈ tall × 1,5, lùi z âm; sao rỗng = đốm `starSprite` + vòng sáng mảnh, nối bằng `lines` (chòm sao); giọt MP lam (`voidCore`/quads, màu `MP`) ở đầu dải phía đội, cao hơn đầu đồng đội.
1. 500 / 800: dải hiện tại chỗ, rộng ≥ 35 % khung (500) → ≥ 55 % (800); tâm x lệch ≤ 20 px giữa 500 và 1600; giọt lam đường kính ≥ 0,5 tall, đáy cao hơn đỉnh đầu đồng đội.
2. 1200 / 1600: 6 hốc sao xếp trong dải; bóng sáng từ đầu mỗi địch hắt lên dải thắp sao; ≥ 3 nét chòm sao vẽ lại (~45 ms); nền tối.
3. 1720 / 1820 / 1920: dải thắt thành phễu đêm trên đích 1/2/3 (lệch 100 ms), mũi phễu dừng cao hơn đỉnh đầu đích ≥ 0,2 tall (thân lộ ≥ 80 %); mỗi cú vòng mảnh không gian `shatter` khựng–treo quanh đích rộng ≥ 1,3 × bề ngang đích, các vòng không chồng nhau; vòng 1920 ≥ 1,25 × vòng 1720; quầng tắt ≤ 100 ms.
4. 2230 / 2700: sao tách khỏi dải, bay theo quỹ đạo cong ngược về giọt lam (≥ 3 vệt thấy được); giọt phồng; dải chia 3 nhánh, mỗi nhánh tới phía sau-trên một đồng đội, đầu nhánh tỏa quầng lam nhỏ.
5. 3200: dải tan thành bụi sao tại chỗ (tâm lệch ≤ 30 px), còn ≤ 40 % độ sáng; 3500 rỗng.
- Cast vs _plus: cast = mỗi địch 1 dấu lợi → **3/6** hốc sáng, 3 hốc mờ rỗng; _plus = 2 dấu mỗi địch → **6/6** sao sáng, giọt ở 2700 ≥ 1,4 × đường kính cast, nhánh dày ≥ 1,5 ×.

### B2. v6_039 Cầu Vồng Qua Mưa — L1a, file `r4/rainBridge.ts`, tuyệt kỹ hỗ trợ T4s, ngưỡng ≥ 7,5
- Hình chủ đạo: **cung sáng dệt từ giọt** sau-trên đội (z âm), hai chân ngoài hai mép đội, đỉnh ≈ tall × 1,6 (dưới letterbox), rộng ≥ 50 % khung; lõi trắng ấm dày (`glowParts` ray/vệt chạy dọc), hai viền tách màu mảnh (lam trong, hồng-cam ngoài, mỗi viền ≤ 1/4 bề dày lõi); giọt trong viền ngũ sắc (`bubbleSkin` nhỏ) dọc cung. Dấu: `boonParts` `plus` HEAL, `signsUp` SPD.
1. 500 / 800: hàng ≥ 9 giọt trong treo cao tall × 1,4 sau-trên đội, hiện và lớn dần tại chỗ; dưới mỗi giọt bóng cung nhỏ mờ trên đất; nền sáng (không tint tối).
2. 1200 / 1550: giọt nối thành cung liền (không đứt, không cạnh thẳng), ≥ 50 % khung; 3 chân cầu nhỏ cong xuống sau từng đồng đội; ≥ 12 vệt mưa sáng `F.drop` rơi qua cung.
3. 1680 / 1790 / 1900: chân cầu quét từ chân lên đầu đồng đội 1/2/3 (lệch 110 ms), dải cao ≥ 1,2 tall, trong suốt (thấy thân ≥ 70 %); mỗi người 2 mảnh dấu xấu (vảy mực tím nhỏ) bị nhấc lên tan ở đỉnh; đồng đội hop.
4. 2070: dấu cộng HEAL 8–10 cái mỗi người (lớp 2, +280 ms); 2350: mũi tên SPD vàng 8–10 cái mỗi người (lớp 3, +560 ms) — hai lớp không trùng ảnh.
5. 2900: cung rút thành mưa sáng bay ngược lên (≥ 20 đốm đi lên), độ sáng cung ≤ 50 % so với 1550; 3500 rỗng.
- IP / KHÔNG ĐƯỢC riêng: không 7 sọc màu đặc kiểu biểu tượng, không mây trắng hai đầu cung, không nhân vật/biểu trưng; khác 037: không đá, không vòm.

### B3. v6_040 Ấn Mực Đêm — L1b, file `r4/crescentSeal.ts`, đòn một đích 4 nhịp, ngưỡng ≥ 7,5
- Hình chủ đạo: **ba cung mực** (dải sơn `quads` đầu dày đuôi thon, cong như trăng khuyết, dài ≥ 1,2 tall) đứng ở sau-trái, trên, sau-phải đích (z âm), chất `murk` đen mực viền `VIOLET`; giữa là khoảng trống hình trăng khuyết; ấn cuối = **trăng khuyết mực viền bạc `PALE`** dựng sau lưng đích rồi nằm xuống sân. Mực vẽ "sơn" không phát sáng; chỉ viền tím và bạc sáng (nền tối 0,45 + vignette ⇒ viền phải đọc được).
1. 500 / 850: vệt mực chảy từ ô nguồn qua khe nền (`lines` gấp theo khe) tới chân đích, dài ≥ 1/3 khung, mép nhiễu chậm; ≥ 12 đốm sáng nhạt quanh đích bị hút vào vệt.
2. 1300: vệt tách thành 3 cung mực quanh đích, khoảng trống trăng khuyết rõ; thân đích lộ ≥ 80 %.
3. 1660 / 1870 / 2080: mỗi mốc **một** cung quật vào cùng một điểm (ngực đích), quét ≤ 110 ms; `blot` ≤ 0,4 tall + 6–10 mảnh mực văng; cung đã quật co còn ≤ 50 % chiều dài. Ba cú cỡ đều nhau.
4. 2290: mực từ cả ba phía hút về; ấn trăng khuyết bừng sau lưng đích, cao ≥ 1,2 tall, rộng ≥ 200 px; vòng sóng mực trên đất ≥ 2 × bề ngang đích; blot ≥ 2 × cú 1660; quầng tắt ≤ 100 ms (P2).
5. 2450 / 2800: mực thừa rút ngược theo đường cũ về ô nguồn; ấn nằm xuống sân thành dấu khắc trăng khuyết, là vật cuối còn thấy ở 2800; 3300 chỉ còn ≤ 30 % độ đậm; 3500 rỗng.
- KHÔNG ĐƯỢC riêng: hình bóng con vật / dáng người (khác 001); sao hay lấp lánh (khác 038); cung che ngực đích > 150 ms mỗi cú.

### B4. v6_041 Lụa Lửa Khai Hoa (+_plus) — L1c, file `r4/silkBloom.ts` + `r4/silkBloomParts.ts`, ngưỡng ≥ 7,5
- Hình chủ đạo: **đóa lụa lửa** treo trên giữa hàng địch (y ≈ tall × 1,4, lùi sau hàng): dải lụa = mesh ruy băng mới (dải chia đoạn, uốn theo đường cong tính lại mỗi khung; mặt phải cam-vàng, mặt trái đỏ thẫm, dải phản quang chạy dọc, mép bị nhiễu ăn); mép ngoài bén lửa bằng `flameParts.flame` thân ngắn (lõi `HOT`, mép `RED`); cú trúng `fireBurst`, tàn `F.ember`, `smokeUp` nhẹ; than `hotIron`.
1. 500 / 860: nếp lụa hiện tại chỗ, cuộn ≥ 1,5 vòng quanh tâm rỗng, lớn dần ≥ 20 % → ≥ 30 % khung; tàn lửa quanh nếp.
2. 1300 / 1650: lụa mở thành quạt ≥ 5 cánh, mép ngoài bén lửa; bóng cánh (vệt tối mềm) trên sân chỉ vào từng đích; đóa ≥ 40 % khung ở 1650.
3. 1740 / 1840 / 1940: hoa bung từ tâm (≥ 55 % khung); tại mỗi đích một cánh lật mặt (thấy đổi cam → đỏ thẫm) đáp cạnh đích + `fireBurst` (lệch 100 ms); cánh phủ thân ≤ 120 ms; burst 1940 ≥ 1,25 × 1740.
4. 2250 / 2700: cánh thường tan lên thành dải lụa cháy mảnh + khói nhạt, tàn rơi so le; tâm hoa tắt sau cùng; 3200 gần rỗng.
- Cast vs _plus: cast = không đích nào Bỏng, mọi cánh tan lên. _plus = đích 1 và 2 có đốm than đỏ dưới chân từ 500; cánh của chúng giữ hạt than ở gốc ở 1740/1840; 2250–2700 hai cánh đó bay ngược về ô nguồn, gập thành nụ xanh lá cao ≥ 0,4 tall trên vai actor rồi nở + dấu cộng HEAL 8–10 (không hiện số); đích 3 như cast.
- KHÔNG ĐƯỢC riêng: thảm lửa nằm trên đất (khác 005); hoa thực vật / lá (dành cho 044); dải lụa phẳng đứng yên.

### B5. v6_042 Rạp Xiếc Thủy Triều — L1b, file `r4/tideBall.ts`, ngưỡng ≥ 7,5
- Hình chủ đạo: **quả bóng nước trong** (đường kính ≥ 0,9 tall, ≥ 1/8 khung; `liquid` thân lỏng + `bubbleSkin` viền ngũ sắc) lăn trên **mào sóng** `surge` (dài ≥ 50 % khung, mào bọt trắng) qua 3 **vòng bọt** `waveRing` dựng đứng ở 3 độ cao giữa sân; mái nước đổ, vương miện, `pool`; thấu kính trên đồng đội; dấu `signsUp` ACC, giọt `MP`.
1. 500 / 830: gợn nước (`ripple`/`pool`) trước actor, bóng bật khỏi gợn (nảy ≥ 1 lần, có bóng đổ dự báo đường bay); phản quang chạy quanh vỏ; 3 vòng bọt hiện tại chỗ ở 3 độ cao khác nhau.
2. 1200 / 1550: mào sóng chở bóng về hàng địch, bóng đi xuyên vòng (vòng gợn khi bóng qua); 1550 bóng ở trên đầu đích 1, đáy cao hơn đỉnh đầu ≥ 0,5 tall.
3. 1740 / 1848 / 1956: vỏ tách ở đỉnh; mỗi mốc một mái nước dày viền trắng đổ đúng một đích + vương miện + `pool` (lệch 108 ms); nước phủ thân ≤ 150 ms mỗi đích; mái 1956 lớn nhất (≥ 1,25 × 1740); quầng tắt ≤ 100 ms.
4. 2250 / 2700: nước rút; trên mỗi đồng đội (sau-trên, P4) một thấu kính tròn ≈ 0,6 tall chỉ có viền + phản quang (không mặt đục); giọt MP lam xuyên tâm kính; viền kính thu thành mũi tên ACC vàng-trắng 8–10 cái mỗi người.
5. 3200: kính tan thành giọt, `pool` khô dần; 3500 rỗng.
- IP / KHÔNG ĐƯỢC riêng: không lều, sọc rạp, sân khấu, bục, nhân vật, mũ hay trang phục biểu diễn; vòng là vòng nước (không vòng lửa / sọc); khác 043: sáng, trong, không mây, không sét, không vách nước quanh đích.

## C. Nghiệm thu (reviewer kiểm, cộng với `design.md` §C)
1. Mỗi khóa (038, 038_plus, 039, 040, 041, 041_plus, 042) ghi điểm 5 tiêu chí + lý do, đạt ≥ 7,5 và ≥ R3 + 2, sheet đặt cạnh sheet R3.
2. Mọi mục PHẢI THẤY của khóa đo được ở đúng mốc đã ghi; ảnh 500 đã có hình chủ đạo (không pha trống).
3. Năm hình chủ đạo khác nhau rõ (bảng phân biệt ở A); reviewer xếp 5 ảnh ở mốc trúng đầu cạnh nhau, không cặp nào cùng hình hay cùng màu chủ.
4. Không vi phạm P1–P6 ở mọi ảnh (ghi rõ ảnh vi phạm nếu có); _plus khác cast ở cùng mốc (test `v6Animation` 120–157 xanh).
5. FPS ≥ 50 (RTX 3050) cho 038, 041, 042; `quality 0,3` vẫn đọc được hình chủ đạo; mỗi file mới ≤ 300 dòng; `npm run check` + `npm run guard` xanh.

## D. Test
- Giữ xanh `tests/unit/v6Animation.test.ts` và `tests/unit/v6Stage.test.ts` (không khóa L1 nào trong danh sách thời tiết).
- Độ lệch thật của factory khớp `v6Gap` (100 / 110 / 108 / 100) ± 10 ms; không thêm khóa vào `GAP_REBUILT`.

## E. Ngoài phạm vi
Âm thanh (chuông, tiếng trầm theo hồ sơ), đổi `V6_TRACKS` / timing / gameplay / save / content JSON / `v6Stage*`, gắn V6 vào combat, art ảnh mới, 122 skill các lô sau.

## F. Cần Chỉ đạo quyết
- Không có. (Lớp dàn dựng T4 không cho đồng đội phản ứng ở 038/042 dù có hồi MP / Tăng chính xác cho đội — chấp nhận, hình vẽ đã thể hiện.)

## G. Cần chủ dự án quyết
- (trống)
