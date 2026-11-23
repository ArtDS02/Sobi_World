# forest-3d U3c — làm lại cây 3D (sồi, tán lớn, grove, bụi, thông) cho giống cây tranh Gemini: tán là MỘT khối lá súp lơ liền, toon mềm, viền lục mảnh, màu chuyển lục → vàng

Thước: ĐẠT khi đủ mọi kiểm C1–C14 **và** Khối (K1, K2, K4 trên bảng xoay + K3 ở khung A) ≥ 1,5 / 2 **và** "Giống cây tranh" ≥ 1,5 / 2 (4 ý × 0,5: G1 tán một khối mép răng cưa · G2 toon mềm + viền lục mảnh · G3 dải màu + đốm sáng, ΔE đạt · G4 thân/cỡ/dáng đạt số). Điểm cuối = chủ dự án xem `trees_compare.jpg` + `compare.jpg`.
Mốc: ảnh tranh (ô 64 px): `art_inbox/agent-loop/forest-3d/D/ref_A.png`, `D2/ref_{edge,deep,hollow}_full.png`. Mốc cũ cần vượt: `pilot/v2/{compare.jpg,landmark_2x.png}`, `U2/v2/turntable/{oak,canopy,bush}.png`. R = `art_inbox/agent-loop/forest-3d/U3c/v1`. D = `src/areas/adventure/scene/diorama/geo/`.
Nguồn: design.md §A (toon/viền/gió/lệnh 1–9), design2.md §A3, §A6, §F'; review pilot v2 + U2 v2.

## A. Phần chung
### A1. Chẩn đoán (đọc từ ảnh, designer không chạy được python — mọi số tranh dưới đây là ƯỚC bằng mắt ±15 %, coder đo lại ở C1 và ghi số thật vào `<R>/tree_ref.json`)
- Game: tán = 13–20 cầu thấp riêng (`blob` + `radial`), mỗi cục một viền mực trong ⇒ "chùm bóng bay"; dốc toon 3 bậc NearestFilter, bậc tối 0,45 ⇒ nhựa, tối; viền `HEAVY` 3,4 px pha `ink` ⇒ đen dày góc cạnh; thân thon dài, 3 rễ là ống rời chĩa ra; tán grove ~2,3 ô so tranh ~4,7 ô (review pilot).
- Tranh (ref_A, cây đơn phía đông T1; cây trước cụm T2; edge cây đơn tây bắc; deep thông): tán = 3–5 khối lớn dính liền, mép mỗi khối có 20–32 răng cưa cục nhỏ (bán kính ≈ 1/12 rộng tán), nét tối bên trong CHỈ là 2–4 vệt cong ngắn giữa các khối lớn; đốm sáng tròn nhỏ (0,1–0,2 ô) dày ở nửa trên phía nắng; dải đáy tán lục sẫm ấm; viền lục rất sẫm ~2 px / 64 px ô, không đen tuyền.
- Số đo màn hình tranh (ô): T1 tán rộng 3,8 × cao 3,75, thân lộ 0,5, thân dày 0,95 (thân/tán 0,25), gốc loe 1,4 · T2 tán 4,2, thân lộ ~1,0, thân 0,85 → gốc 1,7 · edge cây đơn tán 5,5 × 4,1, thân lộ 2,0, thân 1,1, rễ tỏa 3,0 · deep thông rộng 4,7 × cao 7,7 (W/H 0,61), 5–6 tầng rủ mép răng mềm, thân lộ ≤ 0,3, lục lam · hollow tán sáng gồm nhiều chùm lá kiểu cỏ ba lá (chỉ tham khảo dáng mép).
### A2. Kỹ thuật tán một khối (`kit/crown.ts` mới, ≤ 300 dòng, THUẦN hình học, dùng chung oak/canopy/grove/bush)
1. Lưới: một icosphere welded (detail 3 = 1 280 tam giác; LOD1 detail 2 = 320; LOD2 detail 1 = 80). Không ghép nhiều cầu.
2. Bao: 3–5 elip "khối lớn" theo seed (mỗi khối 40–65 % rộng tán); bán kính theo hướng u: `env(u) = smoothmax_k(support_i(u))`, k = 0,25 R ⇒ các khối dính liền, có rãnh nông giữa khối.
3. Răng cưa súp lơ: 60–90 tâm cục rải Fibonacci trên cầu (dịch ±0,2 khoảng cách theo seed); `r(u) = env(u) · (1 + 0,07 · (1 − (d1/ρ)²)₊)` (d1 = góc tới tâm gần nhất, ρ = khoảng cách tâm) ⇒ mép lồi tròn đều, khe giữa cục nông. Đáy tán ép phẳng dưới −0,7 R.
4. Pháp tuyến pha: `n = normalize(mix(n_lưới, n_bao, 0,65))` (n_bao = gradient của `env`, không có cục) ⇒ bóng toon chia theo 3–5 khối lớn, cục nhỏ chỉ hiện ở mép và đốm màu.
5. Màu đỉnh (gán ở `finish`): s = chiều cao trong tán: s < 0,3 `crownDark`→`crownMid`; 0,3–0,75 `crownMid`→`crownLight[0]`; > 0,75 `crownLight[0]`→`crownLight[1]`. Đốm sáng: tâm cục có pháp tuyến bao hướng (mặt trời `light.ts` + lên) > 0,55 ⇒ vùng d1 < 0,45 ρ tô `crownLight[2]` (vàng nhất). Rãnh giữa khối lớn (env < 0,93 max) nhân 0,8 ⇒ 2–4 vệt tối trong. Màu lấy qua một hàm `crownTones()` (U4a đổi sang bảng theo map).
6. Biến thể theo instance: `instanceColor` sáng ±8 %, hue ±6° (lục vàng ↔ lục lam), yaw ngẫu nhiên.
### A3. Toon, viền, thân (`toon.ts`, `outline.ts`, `kit/tree.ts`, `kit/bush.ts`, `kit/variants.ts`)
- Toon cây: 3 bậc 0,62 / 0,82 / 1,0; chuyển bậc smoothstep rộng 0,12 theo cos (dốc 64 texel LinearFilter hoặc tính trong shader); điểm bị bóng = bậc tối **mềm** (pha 0,6 theo `toonShadow`, không cắt cứng). Bậc tối nhân `(0,66, 0,70, 0,56)` ⇒ lục ấm, không ngả đen/lam. Vật khác (đá, gỗ…) giữ dốc cũ (tham số `soft` trong `ToonOpts`).
- Viền cây/bụi: 1,2 px ở 1 600 rộng (≤ 1,5), màu = `crownDark[0]` × 0,55 (không pha `ink`); vỏ đảo mặt trên lưới tán duy nhất ⇒ chỉ đường bao ngoài. Thân: viền 1,0 px màu `trunk[1]` × 0,5.
- Thân: một trụ welded 8 cạnh 4 hàng; 25 % dưới loe `r = rTop·(1 + 0,9·(1 − s/0,25)²)` + 3–5 gờ rễ là chỗ phồng hướng tâm (cos thùy, biên 0,5 rTop, cao ≤ 0,35 ô) — bỏ ống rễ `limb` rời. Đỉnh thân cắm vào tán ở 25–35 % chiều cao tán. Vỏ 2 tông `trunk` + rãnh dọc tối 0,85.
- Dải tỉ lệ: luật "không trùng dải" chỉ áp trong nhóm cây (≥ 2,5 ô: oak, pine, canopy, grove); test U2 sửa theo. Bán kính tán được tới 2,0 ô ở ô có d ≥ 4 (placeRules §F) và grove; d ≤ 3 giữ ≤ 1,2 ô. Che khuất (lệnh 8 design.md) vẫn ≥ 85 %.
- Ngân sách tam giác thân (chưa vỏ): oak ≤ 1 450 (LOD1 ≤ 420, LOD2 ≤ 140) · grove ≤ 1 500 · canopy ≤ 1 500 (LOD1 ≤ 420) · pine ≤ 900 · bush ≤ 360. Khung A × 3 giờ: tổng ≤ 1,15 × pilot v2 và trong design2 §A6 (Đẹp ≤ 700 k, Nhẹ ≤ 270 k).
### A4. Lệnh chụp / đo (nguyên văn; lab `npm run admin` cổng 5175, ANIM_GPU=high, in adapter). B = `npx tsx scripts/maps/dioramaShots.ts --base http://localhost:5175 --map map_forest_edge --geo --gpu`
1. Crop tranh (script MỚI): `python scripts/art/forest3d/tree_crops.py --out art_inbox/agent-loop/forest-3d/D3 --json <R>/tree_ref.json` cắt 4× (NEAREST) các hộp x,y,w,h (px ảnh gốc, ƯỚC — chỉnh cho tán nằm trọn, ghi hộp cuối): `ref_A.png` T1 `995,455,265,285` · T2 `595,640,285,320` · cụm `405,265,630,695`; `ref_edge_full.png` đơn `715,397,366,398` · nhỏ `1185,1542,262,278` · thân rừng bắc `1463,0,652,445`; `ref_deep_full.png` thông `2957,1185,342,508` · rễ bò `3307,350,334,143` · lá rộng `2647,612,294,501`; `ref_hollow_full.png` `572,787,398,421`. JSON mỗi crop: mặt nạ tán (hue 60–170°, S > 0,25), rộng/cao tán (ô), thân lộ, thân dày, 3 tông k-means (sáng/giữa/tối), số răng mép, số khía sâu, % đốm sáng, % dải tối.
2. Bảng xoay: `npx tsx scripts/maps/geoTurntable.ts --base http://localhost:5175 --gpu --kinds oak,canopy,grove,bush,pine --out <R>/turntable`
3. Cỡ thật (cờ mới `--ppt`/`--cell`/`--yaws`/`--variants`): `npx tsx scripts/maps/geoTurntable.ts --base http://localhost:5175 --gpu --kinds oak,canopy,grove,bush,pine --ppt 64 --cell 448 --yaws 0 --times day --variants 0,1,2,3 --out <R>/scale` (camera nghiêng như game, 64 px/ô như tranh).
4. Cạnh nhau (script MỚI): `python scripts/art/forest3d/tree_side_by_side.py --game <R>/scale --ref art_inbox/agent-loop/forest-3d/D3 --pairs "oak:A_T1,oak:edge_solo,grove:A_T2,pine:deep_pine,bush:edge_small,canopy:A_cluster" --out <R>/trees_compare.jpg --json <R>/trees_compare.json` (mỗi cặp cùng 64 px/ô, cùng nền; JSON cùng các số của lệnh 1 cho ảnh game + ΔE2000 từng tông).
5. Khung A: `B --spots "38,20;46,24;53,21;54,26;35,26;54,20" --times day,golden,night --out <R>/spots` · so tranh: `B --spots "46,24" --times day --out <R>/cmp` rồi `python scripts/art/forest3d/side_by_side.py --game <R>/cmp/<ảnh> --ref art_inbox/agent-loop/forest-3d/D/ref_A.png --out <R>/compare.jpg` · gió grove: `B --spots "46,24" --landmark-box --wind-pair --out <R>/lm` · thị sai `B --spots "46,24" --pan 4 --out <R>/pan` · che khuất + FPS: lệnh 8, 9 design.md §A.
- KHÔNG ĐƯỢC: design2 §A7 1–8, thêm: (9) viền đen tuyền (L* < 12) hay viền quanh từng cục trong tán; (10) tán gồm nhiều mesh/cầu rời nhìn thấy; (11) thân là que mảnh dài kiểu kẹo mút (thân lộ > 1,2 ô ở oak/grove); (12) rễ ống chĩa ra khỏi đất.

## B. Đơn vị
### U3c. Cây tranh — khối lá súp lơ liền, sáng ấm, mỗi cây một dáng
- Hình chủ đạo: oak = vòm tròn đầy gần chạm đất, thân ngắn loe; grove = như T2, tán lớn hơn, thân lộ rõ dưới tán; canopy = mái thấp rộng 4–6 khối lớn, đáy phẳng; pine = 5–7 tầng rủ, lục lam, thon; bush = gò thấp 2–3 khối, lục vàng sáng.
- PHẢI THẤY (đo ở `trees_compare.json` / `scale` yaw 0 ngày, trừ khi ghi khác):
  1. Một khối: mỗi tán 2–5 khía sâu (> 6 % rộng tán) và 20–32 răng mép (oak/grove/canopy; bush 10–18; thông 8–14 răng/tầng); tranh trong cùng dải ±25 %.
  2. Nét trong tán: pixel tối (L* ≤ viền + 8) trong mặt nạ tán co 3 px ≤ 2 % diện tích tán.
  3. Toon mềm: trên đường dọc giữa tán không có bước nhảy L* > 12 giữa 2 pixel kề (trừ viền); ≥ 3 mảng sáng–tối lớn (khối lớn), không phải 13+ mảng.
  4. Bậc tối ấm: pixel tán vùng khuất có hue 70–115°, S ≥ 0,30; pixel V < 0,15 ≤ 3 % tán.
  5. Viền: rộng đo ≤ 1,5 px ở 1 600 rộng; màu L* 12–30, chroma ≥ 10 (lục).
  6. Màu: ΔE2000 ba tông tán (sáng / giữa / tối) với tông tranh tương ứng ≤ 10 mỗi tông (oak↔A_T1, grove↔A_T2, bush↔edge_small; thông ↔ deep_pine ≤ 12); đốm sáng 8–18 % tán; dải tối đáy 15–30 % tán; L* trung bình tán ≥ L* tranh − 5.
  7. Cỡ / tỉ lệ (ô, màn hình): oak tán rộng 3,6–5,5, cao/rộng tán 0,85–1,05, thân lộ 0,3–1,2, thân/tán 0,20–0,28, gốc loe 1,5–2,2 × thân · grove tán 4,0–4,8, thân lộ 0,8–1,4 · canopy rộng/cao tổng ≥ 1,6 · pine W/H 0,52–0,65, cao 6,5–8 · bush cao 0,5–0,7, rộng/cao ≥ 1,8.
  8. Đa dạng: mỗi loài trong 4 biến thể có ≥ 3 cái IoU bóng hình từng cặp ≤ 0,80 (chuẩn hóa cùng chiều cao, gióng tâm đáy, yaw 0); khung A ngày: độ lệch chuẩn L* trung bình tán của ≥ 8 cây ≥ 4.
  9. Bảng xoay (lệnh 2): IoU yaw 0↔90 ≤ 0,85 mỗi loại; mặt nắng / khuất ≥ 1,3× (mềm hơn 1,4 cũ vì bậc tối 0,62); đêm vẫn thấy viền và 3 mảng.
- KHÔNG ĐƯỢC (riêng): A4 9–12; bụi và cây non trông như nhau (bush khác oak: IoU ≤ 0,6, cao ≤ 0,7).
- Điểm duyệt: `trees_compare.jpg`, `scale/`, `turntable/`, `spots` (46,24 ngày) + `compare.jpg`, `lm/landmark.json`.

## C. Nghiệm thu chung (reviewer kiểm, đánh số)
1. `tree_ref.json` có đủ 10 crop + hộp cuối; số tranh A1 được thay bằng số đo (lệch > 15 % thì kiểm U3c dùng số đo).
2–10. PHẢI THẤY 1–9 của U3c, mỗi cái ✅ kèm số trong `trees_compare.json` / `silhouettes.json`.
11. Khung A (46,24) ngày: grove chiếm ≥ 11 % khung (pilot 9,2 %) và tách 4 cây có thân; gió p90 hộp ≥ 2 px (`lm/landmark.json`).
12. Khối: K3 — mọi thân trong khung A chạm đất (không khe sáng dưới gốc trong 3 px ở crop 4×); K4 lệch đỉnh–gốc khi pan ghi số trong `pan.json`.
13. Hiệu năng: tam giác + FPS khung A Đẹp/Nhẹ theo A3; che khuất ≥ 85 %; geo=0 không đổi (diff ≤ 0,1 %).
14. Không vi phạm KHÔNG ĐƯỢC; thiết kế gốc (048); `npm run guard` xanh.

## D. Test (đỏ khi bỏ phần sửa) — `tests/unit/geoTrees.test.ts` (mới hoặc mở rộng)
- Tán là một thành phần liên thông (mergeVertices rồi đếm thành phần = 1) cho oak/grove/canopy/bush; bỏ crown.ts ⇒ đỏ.
- Góc trung bình giữa pháp tuyến đỉnh và pháp tuyến bao ≤ 25°; số tâm cục 60–90; tất định (cùng seed ⇒ cùng đỉnh).
- Ngân sách tam giác A3 theo loại × LOD; dải tỉ lệ nhóm cây không trùng; pine W/H 0,52–0,65.
- `toonRamp('soft')`: bậc tối ≥ 0,6, mỗi chuyển bậc có ≥ 3 giá trị trung gian; dốc cũ không đổi cho vật khác.
- `outlineMaterial` cây: px ≤ 1,5, màu L* ≥ 12 và chroma ≥ 10.
- IoU bóng hình (raster chiếu trực giao thuần JS) giữa biến thể ≤ 0,80 cho ≥ 3/4 mỗi loài.

## E. Ngoài phạm vi
Map khác (palette theo map là U4a), vật khác (đá, dương xỉ, nấm, cỏ, hoa, vật mốc U4c, tha hóa U4d), `canopyGeo` vùng ẩn (chỉ đổi do dùng chung kit), luật/save/content, asset ảnh.

## F. Cần chủ dự án quyết
Không có quyết định gameplay/save/art mới. Chỉ đạo xác nhận (thuộc cảnh, không phải gameplay): nới bán kính tán tới 2,0 ô ở d ≥ 4 (A3) — nếu che khuất < 85 % thì giữ 1,2 ô và chấp nhận tán nhỏ hơn tranh ở rừng sát lối.

### Chỉ đạo xác nhận (2026-11-23)
(a) Đồng ý: bán kính tán tới 2,0 ô ở chỗ d ≥ 4; nếu che khuất < 85 % ở ô nào thì cây gây che về 1,2 ô. (b) Đồng ý: luật "không trùng dải tỉ lệ" chỉ trong nhóm cây cao (oak, pine, canopy, grove); sửa test U2 theo. (c) Đồng ý: oak ≤ 1 450, pine ≤ 900 tam giác — miễn tổng khung A ≤ 1,15 × pilot và trong design2 §A6 (Đẹp ≤ 700k, Nhẹ ≤ 270k).
