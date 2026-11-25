# forest-3d C1b vòng 3 — tán "cục chồng" theo bộ ảnh mẫu 3D (lookdev L1–L5, L7): nhiều cục cầu nhỏ chồng nhau, viền trong từng cục, toon nhám 5 tông đo, thân rễ loe, bóng đất gợn có đốm nắng

Thước (tờ C1 v3): ĐẠT khi đủ mọi PHẢI THẤY của đơn vị **và** Khối ≥ 1,5/2 (K1, K2, K4 bảng xoay + K3 ô phối hợp) **và** "Giống ảnh mẫu" ≥ 1,5/2 (4 ý × 0,5: G1 hình bao + số/cỡ cục · G2 bề mặt: viền trong, toon nhám, đốm chỉ cục đỉnh · G3 màu ΔE + tỉ lệ diện tích 5 tông · G4 cỡ/tỉ lệ/thân rễ) **và** "Bóng chồng" ≥ 1,5/2 (design4 A3) **và** không còn lỗi nào trong 4 lỗi chủ dự án chê: bóng bay · vảy/đá cuội · bóng nhựa/thạch · thân cụt. Sau đó cổng GC1 (chủ dự án chấm cuối).
Mốc: MẪU CHÍNH `art_inbox/agent-loop/forest-3d/lookdev/` (L = thư mục này): `L2_oak_breakdown.png` (quan trọng nhất), `L1_oak.png`, `L3.png`, `L4.png`, `L5.png`, `L7.png` (giờ vàng/đêm); `L6.png` chỉ là mốc bố cục cho U5 (không chấm ở C1). Mốc cần vượt: `C1b/v2/{sheet/,compare_C1.jpg}` + `review_direction.md` (Khối 1,0 · Giống 0,75 · Bóng chồng 1,0). Màu: `L/measure/colors.txt` (k-means điểm lá, KHÔNG dùng mã hex ChatGPT ghi trong ảnh). R = `art_inbox/agent-loop/forest-3d/C1b/v3<a|b>`, D = `src/areas/adventure/scene/diorama/geo/`.
Nguồn / quan hệ: THAY design4 §A2 (ô lá Worley), thước "Giống vật tranh" và PHẢI THẤY 1–5, 7 của C1b design4; THAY design3 A4 cấm (9) "viền quanh từng cục" và (10) "nhiều cầu rời" cho tán cục (xem A6). GIỮ design4 A3 (O1–O6, trừ chỗ A5 dưới), A4 (lệnh tờ), A5 (13)→sửa ở A6, ngân sách, che khuất, C2–C4, U5; GIỮ design3 thước cỡ (U3c kiểm 7). Decision 065 (cục cầu là khối 3D thật, không ảnh/tấm phẳng), 048.

## A. Phần chung
### A1. Vì sao 2 kỹ thuật trước trượt, ảnh mẫu chỉ ra gì
- U3c: icosphere + vài thùy smoothmax ⇒ "bóng bay". C1b v2: một khối + ô Worley trong shader ⇒ "đá cuội/vảy", highlight thạch, ranh ô cứng; thân khối nâu thấp ⇒ "thân cụt".
- L2 bản đất sét (ô 2) + bản đồ 18 cụm (ô 3): tán = NHIỀU CỤC CẦU NHỎ CHỒNG NHAU, 2 tầng (thùy → cục); mỗi cục mép gợn nhỏ kiểu súp lơ; viền tối mảnh quanh TỪNG cục ở chỗ nó đè lên cục sau; 3 mảng toon nhám (sáng trên-trái, tối dưới-phải), cục dưới/trong tối hơn, đốm vàng chỉ ở cục đỉnh; bóng đất phẳng mép gợn theo cục + đốm nắng tròn; thân 2 tông, 3–5 rễ loe, lộ ~1/4 chiều cao.
### A2. Kỹ thuật tán "cục chồng" (`kit/puffs.ts` MỚI thuần ≤ 250 dòng + `kit/crown.ts` viết lại ≤ 300 dòng)
1. Bố trí 2 tầng (CPU, tất định theo seed): tầng 1 = 3–6 thùy từ `seededLobes`/`styled` hiện có (giữ để 4 biến thể khác bóng hình). Tầng 2 = mỗi thùy 3–6 cục đặt trên nửa trên/ngoài mặt thùy (Fibonacci + lệch ±0,2 khoảng cách), tâm lùi vào 0,35 r_cục ⇒ cục kề chồng nhau 30–50 % bán kính; bán kính r = cỡ × W × U(0,8; 1,25). Một lõi elipxoit tối (tông T5, 0,8 × bao) bên trong để khe giữa cục thấy lá tối, không thấy nền. Bỏ cục bị che hoàn toàn (tâm sâu > 0,6 r dưới mặt bao của cục khác) để tiết kiệm.
2. Số cục / cỡ cục theo loài (cỡ = đường kính cục / rộng tán W; số = cục THẤY được ở yaw 0). Số đầu theo ảnh, coder đo lại bằng `kit_compare.py` trên crop A7 và ghi `L/measure/puffs.json`; lệch > 15 % thì dùng số đo:
   | loài | mẫu | thùy × cục/thùy | cục thấy | cỡ |
   |---|---|---|---|---|
   | oak | L2 (L1 kiểm phụ) | 4–5 × 4–5 | 18 (L1 16–24) | 0,14–0,18 (L1 ~0,15–0,22) |
   | grove | L3 phải (từng cây) | 4–5 × 4–5 | 16–22 | 0,14–0,18 |
   | canopy | L3 trái | 5–6 × 5–6 | 26–34 | 0,10–0,14 |
   | sapling | L5 trên | 4–6 chùm tách rời × 3–6 | 15–25 | 0,12–0,18 (rộng cả tán) |
   | bush | L5 dưới | 1 × 6–9 | 6–9 | 0,25–0,35 |
   | bushL | L5 dưới phải | 2–3 tầng × 4–5 | 10–14 | 0,25–0,30 |
3. Hình học mỗi cục: icosahedron detail 1 (80 tam giác, 42 đỉnh) LOD0; dời đỉnh theo hướng tâm `r·(1 + 0,07·h(đỉnh, seed))` ⇒ mép cục 5–8 gợn tròn nhỏ. Thuộc tính đỉnh mới: `puffN` (vec3 = normalize(đỉnh − tâm cục), pháp tuyến cầu riêng từng cục), `puffInfo` (vec2: x = tông nền 0–2 của cục, y = 1 nếu cục đỉnh có đốm). Bỏ `cellP`, `cellBake`.
4. Tông nền cục (CPU): theo cao tâm cục trong tán s và độ sâu: s ≥ 0,7 → 0; 0,35–0,7 → 1; < 0,35 hoặc cục trong (tâm dưới mặt bao > 0,3 r) → 2. Cục đỉnh có đốm: s ≥ 0,7 và hướng tâm·nắng > 0,5, ≤ 40 % số cục đỉnh theo hash.
5. Toon nhám (`toon.ts` vật liệu MỚI `puff`, thay `cells`): n = normalize(mix(puffN, n_thùy, 0,25)); L = n·nắng + nhiễu giá trị 3D (tần số 6/W, biên ±0,12) ⇒ ranh bậc răng cưa mềm, không trơn; bậc b = 0 nếu L > 0,35, 1 nếu −0,1 < L ≤ 0,35, 2 nếu thấp hơn; trong bóng (shadow map) b += 1. Chỉ số tông k = clamp(tông nền + b, 0, 4) → màu = `tones[k]` (uniform 5 màu/loài, A4). Đốm: cục cờ y = 1, vùng L > 0,6, vết tròn 0,15–0,3 r_cục ⇒ ép k = 0. KHÔNG thành phần phản chiếu (specular), không gradient mượt giữa bậc (chuyển ≤ 2 px). Màu ra = tones[k] × (ánh sáng hiện tại / ánh sáng ngày) ⇒ ban ngày ra đúng bảng; đêm/giờ vàng theo A4.
6. VIỀN TRONG (chọn: viền theo pháp tuyến cầu từng cục, trong shader `puff`): ndv = |puffN_view·hướng nhìn|; mực khi ndv < INK·fwidth(ndv) (INK = 1,2, chuyển AA 1 px) ⇒ dải tối rộng hằng 1–1,5 px quanh phần THẤY của mỗi cục — đúng chỗ cục đè lên cục/lõi sau (phần mép bị che thì tự mất). Màu mực ≈ #263429 (L* 24); mép dưới-phải đậm đủ, mép trên-trái (phía nắng) pha 50 % về tông cục. Viền ngoài giữ vỏ lộn ngược hiện có (`outline.ts`, TREE_INK_PX). Vì sao: 0 pass thêm, 0 đỉnh thêm, ~12 lệnh ALU/fragment; loại (a) vỏ lộn ngược từng cục: vạch trong bị khuất độ sâu khi tâm cục trước nằm trong cục sau, đẩy độ sâu thì vạch cục sau xuyên lên cục trước; loại (b) cạnh màn hình theo id/độ sâu: thêm 1 pass toàn khung (MRT id + depth) ≈ 0,6–1,0 ms trên iGPU, vượt +0,5 ms.
7. O6 trên tán: viền sáng = nâng 1 bậc (k − 1), kẹp ≥ T1 ⇒ không pixel nào sáng hơn T1 + 5 L* (đo O6 trên tán: dải sáng hơn thân cạnh ≥ 8 L* khi thân là T3–T5).
8. Draw call: mọi cục + lõi + thân của một biến thể gộp một BufferGeometry (`finish`), InstancedMesh theo loài × biến thể × LOD như v2 ⇒ số draw call khung A = v2 ± 0.
9. LOD / Nhẹ: LOD1 (rừng trong, mọi cây ở Nhẹ trừ grove): cùng tâm cục, cục detail 0 (20 tam giác), shader `puff` không nhiễu; LOD2 (rừng mép xa): 6–8 cục lớn nhất (đỉnh + chạm mép bao) detail 0 + lõi. Vẫn đọc ra cục vì bóng hình gợn + viền trong theo puffN.
10. Ngân sách thân (chưa vỏ, LOD0 / LOD1 / LOD2): oak ≤ 2 100 / 520 / 200 · grove ≤ 2 300 · canopy ≤ 2 600 / 700 / 220 · sapling ≤ 1 600 · bush ≤ 750 / 240 · bushL ≤ 1 100 / 320 · pine ≤ 1 200. Khung A (46,24) × 3 giờ: Đẹp ≤ 700k, Nhẹ ≤ 270k; shader ≤ +0,5 ms/khung so v2 (lệnh A4.7).
11. `cells.ts` / `crown.ts`: BỎ trường Worley, `CELLS_GLSL`, `cellBake`, `cellDepthMaterial`, các hằng CELL_*/GAP_*/FLECK_* trong `toon.ts`; dời `mix32` sang `puffs.ts` (hash cục). XÓA `kit/cells.ts`, `tests/unit/geoCrownCells.test.ts` (đều chưa commit). GIỮ trong `crown.ts`: `Lod`, `seededLobes`, `styled`, `fitter`; `crownMesh` → `puffCrown` trả { geo, puffs (tâm, r, tông, cờ), lobes }.
### A3. Thân, cành (`kit/tree.ts`)
- 2 tông vỏ đo bằng k-means 2 trên điểm thân L2/L1 (mặt nạ hue 15–45°, S > 0,25), ghi `puffs.json`; ΔE ≤ 8. Rễ 3–5 gờ loe chìm vào đất, tầm rễ ở đất = 1,8–2,6 × bán kính thân giữa, rễ dài ra 0,4–0,6 ô. Thân lộ (gốc → mép dưới tán, màn hình yaw 0) = 0,22–0,32 tổng cao (oak, grove, canopy; L2 ≈ 0,27); sapling 0,35–0,5. 2–3 cành nâu tách từ đỉnh thân vào thùy (oak, grove, canopy thấy ≥ 1 cành ở khe tán L1 v1–v3, L3); sapling: mỗi chùm cục có 1 cành tới thân (L5).
### A4. Màu (`kit/crownTones.ts` viết lại: bảng LOOKDEV 5 tông + tỉ lệ diện tích/loài, đúng `colors.txt`)
| loài | mẫu | T1 · T2 · T3 · T4 · T5 (tỉ lệ %) |
|---|---|---|
| oak | L2 | #B6CB4B 19 · #89AF46 21 · #699644 16 · #4C7943 20 · #375C42 25 |
| oak (kiểm phụ) | L1 | #AFC349 12 · #85A544 17 · #678B3F 18 · #4D703E 25 · #39553C 28 |
| grove, canopy | L3 | #B3C950 10 · #8CB149 17 · #679047 22 · #4F7646 28 · #3B5E42 23 |
| pine | L4 | #A2BE5F 8 · #79A459 13 · #608E58 19 · #447951 26 · #35634C 34 |
| sapling, bush, bushL | L5 | #ACBD47 18 · #8AA742 21 · #698B3E 23 · #4C6B38 24 · #314A2D 14 |
- Viền ≈ #263429 · bóng đất #7E8467 (≈ 0,68 × L* đất #c5c69d) · đốm nắng trong bóng #A4A782. Biến thể instance: sáng ±5 %, hue ±4° (thay ±8 %/±6°, để giữ ΔE).
- Giờ vàng / đêm: coder đo k-means 5 tông trên crop cây L7 (A7) ⇒ bảng `tonesGolden`, `tonesNight`; đêm: ≥ 3 tông khác nhau ≥ 5 L*, mực L* ≤ L*(T5 đêm) − 6.
### A5. Bóng đất + đốm nắng (O1, O3, O4 — sửa cách làm O4)
- Bóng thật từ shadow map của chính các cục (bản LOD1 cùng tâm cục làm vật đổ bóng, thay `shadowProxy` trơn) ⇒ mép bóng gợn theo cục.
- O4 MỚI (thay lỗ Worley): vật liệu độ sâu của tán bỏ fragment khi điểm chiếu theo tia nắng xuống đất `g = p − nắng·(p.y / nắng.y)` rơi vào chấm tròn của lưới hash thế giới (đường kính 0,1–0,3 ô, phủ 8–12 %), trong chấm bỏ theo dither 2×2 một nửa ⇒ qua lọc PCF đốm sáng nửa chừng (≈ #A4A782), mọi lớp cục trên cùng tia cùng thủng. Hàm thuần `sunSpotAt(gx, gz)` trong `puffs.ts`, GLSL sinh từ cùng hằng.
- O1 đĩa tiếp đất giữ. Số đo: L*(bóng) / L*(đất trống kề) = 0,62–0,74; đốm 5–15 % diện tích bóng tán, cỡ 0,1–0,3 ô, độ tròn ≥ 0,7, L* đốm nằm giữa (bóng + 8) … (đất − 5).
### A6. KHÔNG ĐƯỢC (mọi đơn vị C1b-3)
design4 A5 (14)–(17) · design3 A4 (11)–(12) · design2 §A7 1–8 · thay (9)/(10)/(13): (9') mực đen tuyền L* < 15 hay viền trong dày > 2 px · (10') cục rời không chạm cục nào (mỗi cục phải chồng ≥ 1 cục khác hoặc lõi), trừ chùm sapling nối bằng cành · (13') mảng liền cùng tông lớn nhất > 1,3 × số đo cùng loài trên ảnh mẫu · (18) highlight trắng/phản chiếu: pixel tán L* > L*(T1) + 5 · (19) ranh bậc toon thẳng/trơn như thạch (đoạn ranh thẳng > 0,25 r_cục) · (20) crop ảnh mẫu lọt vào game/bundle (chỉ dùng ở tờ so).
### A7. Mẫu so sánh — `kit_refs.json` chuyển sang crop lookdev (hộp x,y,w,h ƯỚC theo ảnh xem 1672×941 cho L1–L4, L7 và 1448×1086 cho L5; kích thước thật khác thì nhân tỉ lệ; coder chỉnh cho khít, ghi hộp cuối)
- L2: `L2_render` 20,115,360,415 · `L2_clay` 375,115,345,415 · `L2_map` 695,115,345,415 (đếm 18 cục chuẩn) · `L2_tones` 1025,115,350,415 · `L2_shadow` 1400,405,255,125.
- L1: `L1_v0` 25,225,370,445 · `L1_v1` 425,205,380,470 · `L1_v2` 810,210,400,465 · `L1_v3` 1240,210,410,460.
- L3: `L3_canopy` 50,250,725,515 · `L3_grove` 830,100,810,715 · L4: `L4_v0` 50,180,355,540 · `L4_v1` 460,145,350,575 · `L4_v2` 850,160,365,560 · `L4_v3` 1255,100,370,620.
- L5: `L5_sap0` 120,130,280,360 · `L5_sap1` 430,120,290,370 · `L5_sap2` 765,135,290,355 · `L5_sap3` 1100,130,300,360 · `L5_bush0` 55,745,160,115 · `L5_bush1` 270,740,180,120 · `L5_bush2` 500,735,180,125 · `L5_bush3` 735,730,175,130 · `L5_bushL0` 960,645,195,220 · `L5_bushL1` 1205,665,185,200.
- L7: `L7_gold` 245,20,150,215 · `L7_night` 245,490,150,215 · `L7_gold_grp` 610,10,390,280 · `L7_night_grp` 610,480,390,280.
- `sheets.C1`: oak [L2_render, L1_v0…v3] · grove [L3_grove] · canopy [L3_canopy] · pine [L4_v0…v3] · sapling [L5_sap0…3] · bush [L5_bush0…3] · bushL [L5_bushL0, L5_bushL1]. Crop D3/D4 cũ giữ trong file (không còn trong sheets.C1).
- Ảnh mẫu không có lưới 64 px/ô: `kit_compare.py` co crop mẫu về CÙNG RỘNG TÁN với ô game (`"fit": "width"`), cạnh nhau, cùng nền. Cỡ tuyệt đối (ô) vẫn theo design3 U3c kiểm 7 + A3.
- Ảnh mẫu nhìn ngang hơn camera game 52°: tờ C1 thêm hàng chụp `--pitch 38` (chỉ để so). Số "giống ảnh mẫu" (số cục, cỡ cục, tỉ lệ tông, viền trong, gợn mép) đo trên hàng p38; ΔE và mọi kiểm khác đo trên cả hai; không chấm đúng góc.
- Chuẩn hóa đếm: `kit_compare.py` chỉnh PEAK_SIGMA sao cho L2_render đếm 18 ± 2 (đối chiếu L2_map); thêm số `innerInk` (điểm L* ≤ L*mực + 6 trong mặt nạ tán co 3 px, % tán), `ripples` (cực đại cục bộ bán kính đường bao ≥ 1 px), `toneShare` (k-means 5, ghép theo L*), `maxL`, `bigPatch`, `shadowRatio`, `spots`.
### A8. Lệnh (nguyên văn; lab `npm run admin` cổng 5175, ANIM_GPU=high, in adapter)
1. Crop: `python scripts/art/forest3d/kit_crops.py --refs docs/agent-loop/forest-3d/kit_refs.json --out art_inbox/agent-loop/forest-3d/lookdev/crops`
2. Tờ: `npx tsx scripts/maps/kitSheet.ts --base http://localhost:5175 --gpu --sheet C1 --times day,golden,night --ppt 64 --palette edge --out <R>/sheet` và hàng so `… --sheet C1 --times day --pitch 38 --out <R>/sheet_p38`
3. So: `python scripts/art/forest3d/kit_compare.py --sheet <R>/sheet_p38/sheet_C1.json --refs art_inbox/agent-loop/forest-3d/lookdev/crops --out <R>/compare_C1.jpg --json <R>/compare_C1.json` (+ cùng lệnh với `<R>/sheet/sheet_C1.json` → `compare_C1_52.{jpg,json}`; `--time night` → `compare_C1_night.*`)
4. Bóng chồng: `python scripts/art/forest3d/junction.py --sheet <R>/sheet/sheet_C1.json --out <R>/junction_C1.json`
5. Bảng xoay: `npx tsx scripts/maps/geoTurntable.ts --base http://localhost:5175 --gpu --kinds oak,grove,canopy,pine,sapling,bush,bushL --out <R>/turntable`
6. Chi phí: `ANIM_GPU=high npx tsx scripts/maps/dioramaProfile.ts --base http://localhost:5175 --map map_forest_edge --geo --quality full --stage 1600 --gpu --spots "46,24"` (+ `ANIM_GPU=low … --quality light`)
7. Khung A + che khuất + geo=0: design3 A4 lệnh 5 (`B --spots "46,24" --times day,golden,night --out <R>/spots`, `side_by_side.py` → `<R>/compare.jpg`), lệnh 8 design.md §A (che khuất), `shotDiff` geo=0 như C1a.

## B. Đơn vị (pilot trước; mỗi đơn vị ≤ 1 lượt coder opus ~250k)
### C1b-3a (pilot). Tán cục chồng: oak, grove, canopy, sapling, bush, bushL + viền trong + màu + O4 mới + kit_refs
- Sửa: `kit/puffs.ts` (mới), `kit/crown.ts`, `kit/crownTones.ts`, `kit/tree.ts` (trừ `pine`), `kit/bush.ts`, `kit/variants.ts` (ngân sách A2.10), `kit/shape.ts` (nếu `finish` cần giữ thuộc tính `puffN`/`puffInfo`), `toon.ts` (vật liệu `puff`, bỏ `cells`), `instances.ts` (thuộc tính, vật đổ bóng LOD1, depth O4), `dressGeo.ts` (LOD theo A2.9), `kit_refs.json`, `kit_compare.py`, `tools/admin/diorama/{kitSheet,kitSheetCombos}.ts` + `scripts/maps/kitSheet.ts` (`--pitch`); xóa `kit/cells.ts`.
- PHẢI THẤY (`compare_C1.json` p38 ngày, trừ khi ghi khác):
  1. Số cục thấy được / tán = số mẫu ± 30 % mỗi biến thể (bảng A2.2, số đo `puffs.json`); `L2_render` đếm 18 ± 2.
  2. Cỡ cục: trung vị đường kính cục / W = mẫu ± 30 %.
  3. 5 tông: k-means 5 trên điểm lá, mỗi tông ΔE2000 ≤ 8 so bảng A4 (cả p38 và 52°), tỉ lệ diện tích từng tông = bảng ± 8 điểm (p38).
  4. Viền trong: `innerInk` = giá trị L2_render (oak) / mẫu cùng loài ± 40 %; rộng 1–1,5 px; L* 18–30.
  5. Không bóng nhựa: `maxL` ≤ L*(T1) + 5 mọi ô (cả 52°); `bigPatch` ≤ 1,3 × mẫu.
  6. Gợn mép bao: `ripples` = mẫu ± 30 %.
  7. Thân (52°): thân lộ 0,22–0,32 tổng cao (sapling 0,35–0,5); rễ 3–5, tầm chân / thân giữa 1,8–2,6; ≥ 1 cành thấy ở oak, grove, canopy, mọi chùm sapling có cành; không đoạn mép thẳng > 0,35 ô (design4 C1b kiểm 6).
  8. Đốm vàng: điểm T1 dạng vết tròn chỉ trên cục s ≥ 0,7 (mặt nạ `puffInfo.y` ở pass id: 0 điểm đốm ngoài cục đỉnh).
  9. Bóng đất (52°, ô đơn): mép bóng có ≥ 0,6 × số cục chạm mép gợn; O4 đạt A5; O1–O6 trong `junction_C1.json` không tụt so v2 (từng số ≥ v2 hoặc trong ngưỡng A3).
  10. Đa dạng: ≥ 3/4 biến thể mỗi loài IoU bóng hình cặp ≤ 0,80; bảng xoay IoU yaw 0↔90 ≤ 0,85, nắng/khuất ≥ 1,3×.
  11. Chi phí: A2.10 theo loài × LOD; khung A Đẹp ≤ 700k, Nhẹ ≤ 270k; shader ≤ +0,5 ms so v2; draw call = v2 ± 0; che khuất cả edge ≥ 85 %; geo=0 `shotDiff` ≤ 0,1 %.
- Điểm duyệt: `sheet/sheet_C1_day.png`, `sheet_p38/sheet_C1_day.png`, `compare_C1.jpg` (cạnh `C1b/v2/compare_C1.jpg`), `spots` (46,24) + `compare.jpg`.
- Test: `tests/unit/geoCrownPuffs.test.ts` (A9 phần 3a) + sửa `geoTrees.test.ts`.
### C1b-3b. Thông + bóng đất tinh chỉnh + giờ vàng/đêm + phối hợp
- Sửa: `kit/tree.ts` (`pine`, `tier`), `kit/crownTones.ts` (`tonesGolden`, `tonesNight`), `toon.ts` (bảng theo giờ), `instances.ts`/`overlap.ts` (số bóng/đốm), `kitSheetCombos.ts` (ô phối hợp thêm "nhóm 4 cây chồng" như L3 phải).
- Thông (L4): 5–7 tầng váy; mép mỗi tầng = vòng gợn tròn (mỗi gợn 5 điểm vành, lồi 0,12 bán kính tầng), THẤY 6–10 gợn/tầng ở yaw 0; mỗi gợn là một "cục" của shader `puff` (puffN = pháp tuyến cầu tâm ở gốc gợn) ⇒ viền trong ở mép dưới mỗi gợn đè tầng dưới, tầng dưới tối hơn; ngọn T1, tầng thấp nhất tông nền 2; thân lộ ≤ 0,3 ô, rễ 3–5.
- PHẢI THẤY:
  1. Thông: tầng 5–7, gợn 6–10/tầng (đếm trên p38, L4 ± 30 %); ΔE ≤ 8 / tông bảng L4, tỉ lệ ± 8 điểm; ngọn: 15 % trên cùng có ≥ 50 % điểm T1–T2; W/H 0,52–0,65; `innerInk` = L4 ± 40 %.
  2. Đêm (`compare_C1_night.json`): mỗi tán ≥ 3 tông cách nhau ≥ 5 L*; mực L* ≤ T5 đêm − 6; ΔE ≤ 10 so `tonesNight` (đo trên L7_night/L7_night_grp). Giờ vàng: ΔE ≤ 10 so L7_gold.
  3. Bóng đất: tỉ lệ L* bóng / đất 0,62–0,74; đốm 5–15 %, 0,1–0,3 ô, độ tròn ≥ 0,7, L* giữa (bóng + 8)…(đất − 5); dưới grove/canopy và nhóm 4 cây thấy đốm.
  4. Phối hợp 7 ô (6 của design4 C1b + nhóm 4 cây): đường giao ≥ 15 % ở ≥ 6/7; cây sau tối hơn cây trước.
  5. Giữ toàn bộ PHẢI THẤY 3a (chạy lại lệnh 2–7); ngân sách pine ≤ 1 200, khung A như 3a.
- Test: `geoCrownPuffs.test.ts` phần 3b.

## C. Nghiệm thu chung (reviewer)
1. Mọi PHẢI THẤY của đơn vị ✅ kèm số trong `compare_C1*.json` / `junction_C1.json` / `puffs.json` / profile.
2. Thước đầu file: Khối ≥ 1,5 · Giống ảnh mẫu ≥ 1,5/2 · Bóng chồng ≥ 1,5/2; ghi rõ từng lỗi trong 4 lỗi chủ dự án đã hết (kèm ô tờ làm chứng).
3. `npm run check` + `npm run guard` xanh; không ảnh/tấm phẳng trong `geo/` (065); crop mẫu không vào bundle.
4. Thiết kế gốc (048): không tên/hình gợi IP; id crop chỉ là `L<n>_…`.

## D. Test (đỏ khi bỏ phần sửa)
- 3a `tests/unit/geoCrownPuffs.test.ts`: tất định (cùng seed ⇒ cùng tâm/r cục); số thùy 3–6, cục/thùy và tổng cục theo bảng A2.2; trung vị cỡ cục trong dải; đồ thị chồng liên thông (mỗi cục giao ≥ 1 cục/lõi; sapling: chùm nối cành); `puffN` dài 1 và = normalize(đỉnh − tâm) ± 1e-3 trước dời gợn; tông nền không giảm khi đi xuống (cục s < 0,35 ≥ cục s ≥ 0,7); cờ đốm chỉ ở cục s ≥ 0,7; không còn thuộc tính `cellP`; ngân sách loài × LOD (A2.10); LOD1 cùng tâm cục LOD0; `crownTones` LOOKDEV = đúng hex bảng A4 và L* giảm dần T1→T5; `sunSpotAt` trên lưới 20×20 ô: phủ 8–12 %, đường kính chấm 0,1–0,3 ô; thân: rễ 3–5, tầm chân/giữa 1,8–2,6, thân lộ trong dải A3.
- 3b: pine 5–7 tầng, gợn/tầng trên nửa trước 6–10, ngọn tông 0; `tonesNight` ≥ 3 tông cách ≥ 5 L*, mực ≤ T5 − 6.
- Sửa `geoTrees.test.ts`: bỏ kiểm "một thành phần liên thông" và tâm cục Worley, thay bằng các kiểm trên.

## E. Ngoài phạm vi
`content/`, save, `src/core/`, luật/vị trí ô chặn, vùng ẩn biến thể A, C2–C4, U5/U5d (L6 chỉ ghi làm mốc bố cục U5: nhóm cây chồng 3–5 làm điểm nhấn, đất trống giữa khung), đá/dương xỉ/nấm (C2), xóa asset cũ.

## F. Cần chủ dự án quyết
Không có quyết gameplay/save/content/art mới (mẫu chính do chủ dự án chọn 2026-11-25). Chỉ đạo xác nhận (kỹ thuật cảnh): (a) O6 trên tán kẹp ≤ T1 (A2.7) thay vì số tuyệt đối "+8 L*" ở mọi chỗ; (b) ngân sách loài tăng (canopy 2 600, grove 2 300, sapling 1 600, bushL 1 100, pine 1 200) miễn khung A ≤ 700k / 270k; (c) đo "giống ảnh mẫu" ở hàng p38, không chấm đúng góc.
Chỉ đạo xác nhận 2026-11-25: (a) đồng ý; (b) đồng ý, trần khung A 700k / 270k là cứng; (c) đồng ý cho các số "giống ảnh mẫu", NHƯNG reviewer vẫn chấm các hàng 52° (tờ `sheet/` + khung A) không còn 4 lỗi chủ dự án chê — 52° là cái người chơi thấy.
