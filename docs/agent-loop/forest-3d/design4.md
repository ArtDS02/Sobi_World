# forest-3d giai đoạn 2b — tán súp lơ bằng ô lá thủ tục, DANH MỤC vật duyệt trước khi đặt, bóng chồng đọc ra trước/sau, bố cục thoáng

Thước tờ danh mục (C1a…C4c): ĐẠT khi đủ mọi PHẢI THẤY của tờ **và** Khối (K1, K2, K4 trên bảng xoay + K3 ở ô phối hợp) ≥ 1,5/2 **và** "Giống vật tranh" ≥ 1,5/2 (4 ý × 0,5: hình bao · chi tiết bề mặt · màu ΔE · cỡ/tỉ lệ) **và** "Bóng chồng" ≥ 1,5/2 (4 ý × 0,5: tiếp đất · bóng đổ/AO · viền sáng · chênh ở đường giao). Sau đó **cổng chủ dự án** (GC1…GC4c) — điểm chủ dự án là điểm cuối.
Thước U5: MAP_SCENE_STANDARD v1.1 §8 > 7,5, tiêu chí 2 ≥ 1,5, Khối ≥ 1,5 **và** "Bố cục" ≥ 1,5/2 (D-B1…B4 × 0,5) → cổng G2 (design2 §F' 6).
Mốc: tranh `art_inbox/agent-loop/forest-3d/D/ref_A.png`, `D2/ref_{edge,deep,hollow}_full.png`, crop `D3/`; mốc cần vượt `U3c/v3/{trees_compare.jpg,compare.jpg}` (6,5) và `pilot/v2/compare.jpg` (8,0). R = `art_inbox/agent-loop/forest-3d/<đơn vị>/v<n>`, D = `src/areas/adventure/scene/diorama/geo/`.
Nguồn: design3-trees.md (THAY phần kỹ thuật tán A2 và kiểm 2 "nét trong ≤ 2 %"; GIỮ thước màu/tỉ lệ A1, A3 toon soft, viền, ngân sách, lệnh A4), design2.md §A3 (hợp đồng vật — giữ tam giác/LOD/hình), §A6, §A7, §F'; research2.md; decision 065; MAP_SCENE_STANDARD v1.1; review U3c v3.

## A. Phần chung
### A1. Vì sao đổi (từ ảnh)
- Tranh: một tán = MỘT khối, trên bề mặt là **12–22 cụm lá VỪA** (mỗi cụm ≈ 1/5–1/7 rộng tán), mỗi cụm tự có mặt sáng (đỉnh phía nắng, đốm vàng) và mặt tối, cách nhau bằng khe tối mảnh; mép bao gợn theo đúng các cụm đó. Khung tranh A: ~60 % là đất/cỏ trống, 5 cây tách rời có thân, 1 nhóm 4 cây là điểm nhấn.
- Game v3: 3–4 elip lớn mang toàn bộ bóng toon (đọc ra "bóng bay"), răng mép li ti không có cụm bên trong; khung A gần 50 % là mái tán liền (pilot v2 còn tệ hơn về mật độ). Kết luận: chi tiết phải ở cấp CỤM VỪA, và mật độ phải giảm.
### A2. Kỹ thuật tán mới — "ô lá" (cùng một hàm ô ở CPU và shader; không ảnh, không tấm phẳng — 065)
1. `kit/cells.ts` (MỚI, thuần, ≤ 200 dòng): Worley 3D trong không gian vật của tán (chuẩn hóa theo rộng tán W, lệch theo seed instance), hash số nguyên, trả F1, F2, tâm ô, id ô; cùng file xuất chuỗi `CELLS_GLSL` dùng đúng hằng/hash (WebGL2 `uint`). Cỡ ô s = 0,20–0,26 W (coder chỉnh trong dải để đạt số cụm), jitter 0,8, tìm 2×2×2 ô (8 hash / fragment).
2. Hình học (`kit/crown.ts`): bỏ lưới tâm cục/răng; giữ icosphere welded + 2–4 khối lớn smoothmax (k = 0,35 R, rộng hơn ⇒ khối lớn chỉ còn là dáng bao). Bán kính `r(u) = env(u)·(1 + a·dome(F1/s))`, a = 0,06–0,10, dome = 1 − (F1/0,5s)² kẹp ≥ 0 ⇒ mép gợn đúng các cụm (vỏ viền đi theo). LOD0 detail 7 (≥ 4 đỉnh trên đường kính cụm), LOD1/2 như cũ.
3. Shader (`toon.ts` vật liệu `soft` + cờ `cells`): pháp tuyến cụm `n = normalize(n_bao + 1,1·tiếp tuyến((p − tâm ô)/s))` ⇒ mỗi cụm một vòm, toon soft chia sáng/tối THEO CỤM; khe: màu × mix(0,55, 1, smoothstep(0, 0,12 s, F2 − F1)) ⇒ khe tối rộng 1,5–3 px ở 64 px/ô; đốm: cụm có n·nắng > 0,6 và hash(id) < 0,35 ⇒ chấm `crownLight[2]` bán kính 0,1–0,2 ô ở đỉnh cụm. Màu nền vẫn dải cao→tông của `crownTones.ts` (giữ thước ΔE design3). Vị trí ô lấy TRƯỚC gió (ô dính lá khi lay).
4. Nhẹ / LOD ≥ 1: không tính Worley trong shader; khe + đốm nướng vào màu đỉnh từ cùng hàm `cells.ts`. Chi phí Đẹp: khung A + ≤ 0,5 ms/khung so v3 (`dioramaProfile`), tam giác ≤ v3 (683k).
5. Bóng loang: `customDepthMaterial` của tán bỏ fragment ở khe (F2 − F1 < 0,08 s) của 35 % ô theo hash ⇒ đốm nắng lọt dưới tán.
6. Thân (`kit/tree.ts`): ống 12 cạnh, 6 hàng; vỏ dời ±0,04 ô theo nhiễu dọc; 3–5 rễ loe uốn chìm xuống đất (không bậc), bề rộng chân / thân giữa 1,8–2,6 (tranh edge 2,7). Bụi (`kit/bush.ts`): `bush` rộng 1,0–1,8 ô, cao 0,55–0,7, 4–8 cụm ô lá; `bushL` (mới) cao 0,9–1,3 chỉ ở d ≥ 2. `sapling` (cây non, mới, chỉ cảnh): tán 1,6–2,4 ô, cao 2,2–3,0 — bậc "nhỏ" của phân cấp cỡ (D). Cỡ bụi/cây non so crop bụi mới (A4 lệnh 2), không dùng `edge_small` (là cây nhỏ).
7. Đêm: tán phía trăng / khuất ≥ 1,25× L*; viền L* ≤ L* bóng tán − 6; ≥ 3 mảng đọc được.
### A3. Hợp đồng BÓNG CHỒNG (`D/overlap.ts` MỚI ≤ 300 dòng + `toon.ts`, `instances.ts`; mọi vật kit, mọi tờ, mọi map)
| # | Hiệu ứng | Cách làm | Số đo |
|---|---|---|---|
| O1 | Bóng tiếp đất | đĩa thủ tục trên đất (instanced, nhân màu, falloff bán kính, không ảnh) | bán kính = 1,1 × tầm chân + 0,1 ô; tâm tối 25–35 % L*, mép ≤ 5 %; không bước > 6 L* giữa 2 pixel kề |
| O2 | AO vật–vật / vật–đất | đáy 15 % tối (đã có, foot 0,62) + vật có chân trong 0,8 ô của vật lớn hơn hoặc dưới tán: 30 % thấp tối thêm | tối 15–25 % so cùng vật ở chỗ trống |
| O3 | Bóng đổ vật trước lên vật sau | castShadow + receiveShadow mọi vật kit ở Đẹp (Nhẹ: cây, bụi, đá) | vùng nhận bóng tối ≥ 18 % L* |
| O4 | Bóng lá loang dưới tán | A2.5 | đốm sáng 5–15 % diện tích bóng tán, cỡ 0,1–0,3 ô |
| O5 | Tầng dưới tối hơn | O2 + O3 cộng lại | vật dưới tán L* ≤ 0,85 × cùng vật ở trống |
| O6 | Viền sáng mép trên | toon: `0,25·pow(1 − |n·v|, 3)·max(0, n.y)` phía nắng | dải 1–2 px sáng hơn thân vật ≥ 8 L* khi đứng trước mảng tối |
| Chung | Đường giao 2 vật chồng (mặt nạ id) | — | L* dải 4 px vật trước − 4 px vật sau ≥ 15 % (vật sau tối hơn) |
### A4. Tờ danh mục — công cụ và lệnh (nguyên văn; lab `npm run admin` cổng 5175, ANIM_GPU=high, in adapter)
- Mẫu tờ: mỗi vật × mọi biến thể trên ô đất trung tính phẳng #b4b98c (lưới ô mảnh 1 px để đọc cỡ), camera nghiêng như game (PITCH), 64 px/ô, yaw 0; nhãn dưới mỗi ô: `id v<n> · rộng×cao (ô) · tam giác`; bên trái hàng = crop tranh cùng 64 px/ô nếu có ("—" nếu tranh không vẽ vật đó). Cuối tờ: ô **phối hợp** ≥ 6 cặp (dựng như cảnh thật, nắng game).
1. Lab: `tools/admin/diorama/kitSheet.ts` (+ `kitSheetCombos.ts`) dùng `turntableScale.scaleShot`, thêm pass mặt nạ **id vật** (màu theo chỉ số) cho đo đường giao.
2. Crop tranh: `python scripts/art/forest3d/kit_crops.py --refs docs/agent-loop/forest-3d/kit_refs.json --out art_inbox/agent-loop/forest-3d/D4` (`kit_refs.json` MỚI: id vật → ảnh + hộp px; coder tìm hộp trong ref_A / ref_*_full, ghi hộp cuối; giữ 10 crop D3).
3. Chụp tờ: `npx tsx scripts/maps/kitSheet.ts --base http://localhost:5175 --gpu --sheet <C1|C2|C3|C4a|C4b|C4c> --times day,golden --ppt 64 --palette edge --out <R>/sheet` → `sheet_<id>_<giờ>.png`, `sheet_<id>.json` (mỗi ô: id, v, cỡ, tam giác, hộp, mặt nạ). C1 thêm `--times night`; C3 thêm `--palette all` (6 dải màu map).
4. So tranh + đo: `python scripts/art/forest3d/kit_compare.py --sheet <R>/sheet/sheet_<id>.json --refs art_inbox/agent-loop/forest-3d/D4 --out <R>/compare_<id>.jpg --json <R>/compare_<id>.json` (số cụm, cỡ cụm/rộng, % khe, % đốm, ΔE2000 3 tông, cỡ ô, IoU biến thể, bước L*).
5. Bóng chồng: `python scripts/art/forest3d/junction.py --sheet <R>/sheet/sheet_<id>.json --out <R>/junction_<id>.json` (O1–O6 + đường giao từng cặp).
6. Bảng xoay: `npx tsx scripts/maps/geoTurntable.ts --base http://localhost:5175 --gpu --kinds <vật của tờ> --out <R>/turntable` (8 yaw × 3 giờ, IoU yaw 0↔90 theo design2 §A3).
7. Chi phí: `ANIM_GPU=high npx tsx scripts/maps/dioramaProfile.ts --base http://localhost:5175 --map map_forest_edge --geo --quality full --stage 1600 --gpu --spots "46,24"` (+ `ANIM_GPU=low … --quality light`).
### A5. KHÔNG ĐƯỢC (mọi đơn vị)
design2 §A7 1–8 · design3 A4 9–12 · (13) tán đọc thành ≤ 5 mảng sáng/tối lớn, hay một mảng sáng/tối > 15 % diện tích tán · (14) khe/đốm đều như lưới (cùng khoảng cách ± 10 % trên ≥ 5 cụm liền) · (15) bóng tiếp đất tròn đen mép cứng (O1) · (16) ảnh PNG / tấm phẳng mang ảnh cho vật (065) · (17) tên/hình gợi IP bên thứ ba, kể cả của tham khảo bố cục chủ dự án nêu (048).

## B. Đơn vị (thứ tự C1a → C1b → GC1 → C2 → GC2 → C3 → GC3 → C4a → C4b → C4c → GC4 → U5 → G2; mỗi đơn vị ≤ 1 lượt coder opus ~250k). Các tờ THAY U4a–U4d của design2 (hợp đồng vật design2 §A3 vẫn giữ); vị trí trong map chuyển sang U5–U10.
### C1a. Công cụ tờ + bóng chồng chung (trên cây v3 hiện có)
- Sửa: lab/script A4 1–5, `D/overlap.ts`, `toon.ts` (rim), `instances.ts` (bóng), `dressGeo.ts` (gọi O1/O2).
- PHẢI THẤY: 1 `sheet_C1_day.png` đúng mẫu A4 (nhãn đủ 3 số, crop tranh bên trái, lưới ô) · 2 `junction_C1.json` có O1–O6 cho ≥ 6 cặp · 3 O1: mọi vật tờ có đĩa tiếp đất đạt số A3 · 4 O3/O5 đạt ở ≥ 5/6 cặp · 5 khung A edge (46,24) geo=0 không đổi (`shotDiff` ≤ 0,1 %).
- Test `tests/unit/geoOverlap.test.ts`: bán kính/độ tối đĩa theo tầm chân; AO thêm chỉ khi chân trong 0,8 ô vật lớn hơn; mọi KINDS castShadow ở Đẹp.
### C1b. Cây + bụi — tán ô lá súp lơ (tờ C1)
- Sửa: `kit/cells.ts` (mới), `kit/crown.ts`, `toon.ts`, `kit/tree.ts`, `kit/bush.ts`, `kit/variants.ts` (+ `bushL`, `sapling`), `placeRules.ts` (chỉ `SHAPE` số mới), `instances.ts` (depth loang).
- Tờ C1: oak, grove, canopy, pine, sapling, bush, bushL × 4 biến thể · ngày/hoàng hôn/đêm · phối hợp: 2 sồi chồng trước/sau · bụi ở gốc cây · canopy trùm bụi · thông sau sồi · grove + dương xỉ + đá ở gốc · cây trước khối đá to.
- PHẢI THẤY (`compare_C1.json`, yaw 0 ngày):
  1. Số cụm thấy được / tán: oak, grove 12–22 · canopy 15–30 · sapling 6–12 · bush 4–8 · bushL 6–10 · pine 5–7 tầng, 6–10 gợn/tầng; crop tranh đo cùng script nằm trong ±30 %.
  2. Cỡ cụm: trung vị đường kính cụm / rộng tán 0,15–0,28; tranh ±30 %.
  3. Không bóng bay: mảng cùng bậc toon lớn nhất ≤ 15 % diện tích tán; khe tối 6–14 % tán; đốm sáng 8–18 % (design3 kiểm 6).
  4. Mép: gợn bao ăn khớp cụm — số gợn trên bóng hình = số cụm chạm mép ± 25 %; viền ≤ 1,5 px, L* 12–30, chroma ≥ 10.
  5. Màu ΔE2000 3 tông ≤ 10 (thông ≤ 12); hue khuất 70–130°; bước L* > 12 giữa 2 pixel kề chỉ ở khe/viền.
  6. Cỡ (ô): design3 U3c kiểm 7 + A2.6 (thân chân/giữa 1,8–2,6; bụi; bushL; sapling); thân: không đoạn thẳng mép > 0,35 ô (approxPolyDP ε 1 px).
  7. Đêm: A2.7. Bảng xoay IoU yaw 0↔90 ≤ 0,85; nắng/khuất ≥ 1,3×.
  8. Bóng chồng 6 cặp đạt A3 (đường giao ≥ 15 %); bóng loang O4 thấy dưới grove/canopy.
  9. Chi phí A2.4; khung A Đẹp ≤ 683k, Nhẹ ≤ 270k; che khuất cả edge ≥ 85 %.
- Test `tests/unit/geoCrownCells.test.ts`: `cells.ts` tất định, F1 ≤ F2, id ổn định; `CELLS_GLSL` chứa đúng hằng hash TS (so chuỗi số); tán liên thông 1 thành phần; gợn mép ↔ tâm ô (đỉnh lồi nhất trong 0,3 s một tâm ô); ngân sách theo LOD; sửa `geoTrees.test.ts` (bỏ kiểm 60–90 tâm cục).
- Điểm duyệt: `sheet_C1_{day,golden,night}.png`, `compare_C1.jpg`, `spots` khung A (46,24) cạnh `U3c/v3/compare.jpg`.
### C2. Đá, nấm, dương xỉ, cỏ, hoa, gốc, khúc gỗ, sen, rương, mặt nước / bờ hồ
- Sửa: `kit/rock.ts`, `kit/small.ts`, `kit/bush.ts` (fern), `kit/chest.ts`, lab tờ thêm ô nước 4×3 + bờ (shader nước hiện có).
- Vật: rock (nhỏ / vừa / tảng 1,2–1,6 ô), mushroom (cụm 3–5), fern, grass, flower (≥ 3 màu), stump, log, lily, chest, ao + bờ. Phối hợp: đá trong nước · nấm dưới tán · khúc gỗ chồng cỏ · dương xỉ cạnh đá · sen sát bờ · rương dưới tán · gốc cây có nấm.
- PHẢI THẤY: 1 mỗi vật có crop tranh: ΔE ≤ 10 / tông, cỡ ±20 % · 2 đá ≥ 3 mặt phẳng tông khác (nắng/giữa/khuất ≥ 1,4×), IoU yaw ≤ 0,92 · 3 hoa: 3 màu khác hue ≥ 40° · 4 bờ hồ: dải bọt/bờ đất 0,15–0,3 ô, nước sâu dần (L* giảm ≥ 10 từ bờ ra 2 ô) · 5 bóng chồng 7 cặp đạt A3; đá trong nước có vệt tối mép nước ≥ 15 % · 6 ngân sách design2 §A3 / variants.
- Test `geoKit.test.ts` mở rộng: ngân sách, tất định, chân y = 0 mọi vật C2.
### C3. Vách, bậc, thác + bảng màu theo map (thay U4a)
- Sửa/ mới: `palette_ts.py` → `D/palettes.ts`, `kit/cliff.ts`, `cliffRuns.ts`, `kit/stairs.ts`, `waterfall.ts` (`uHas = 0`) theo design2 §A1–A3.
- Tờ: vách mẫu 6 ô × 2 cấp (rise 1 và 1,45) + 2 đầu dải, bậc, thác + đá chân; `--palette all`: dải 6 map. Phối hợp: cây trước vách · bụi chân vách · đá trên mép vách · cây trên đỉnh vách · thác + đá chân · bậc giữa vách có cỏ.
- PHẢI THẤY: 1 design2 U4a 1, 4, 5 trên tờ · 2 vách ≥ 3 tông nâu + rêu mỗi bảng màu, 6 dải khác nhau (ΔE cliff giữa 2 map bất kỳ ≥ 6, trừ cặp tranh giống nhau ghi rõ) · 3 không mẫu phiến lặp ≥ 4 lần liền · 4 chân vách tối O1/O2, cây trước vách đường giao ≥ 15 % · 5 thác vệt dịch ≥ 6 px / 0,25 s.
- Test `geoPalettes.test.ts`, `geoCliffs.test.ts` (design2 §D).
### C4a. Cổng, lối ra, rào (thay U4b) · C4b. 6 vật mốc + nấm to (thay U4c) · C4c. Sậy, tha hóa, vật tương tác (thay U4d)
- Vật + hình + ngân sách: design2 §A3 nguyên văn. Tờ C4a: rào gai 4 nguyên tố, vòm/hầm gỗ/bờ đá/hang, rào guardian, cổng đá đóng/mở, vinewall đóng/mở. C4b: f1, f2, f3, n1, n2, n3, toadstool (1–2 biến thể, ô 448 px rộng hơn). C4c: reed, snag, bụi/đá/gỗ tha hóa, herb/ore chưa/đã dùng, suối đầy/cạn, bia, bàn thờ, cổng về, brazier, guồng (2 khung 0,5 s).
- Phối hợp (mỗi tờ ≥ 6): rào trước rừng · vòm có cây 2 bên · vật mốc + bụi chân · sậy trong nước · snag cạnh sồi lành · herb cạnh đá · brazier dưới tán · hầm gỗ trên đất có cỏ.
- PHẢI THẤY: 1 PHẢI THẤY design2 U4b 1–5 / U4c 1–5 / U4d 1–3 kiểm trên tờ (trạng thái đóng/mở, đã dùng/chưa — khác ≥ 30 % pixel hộp) · 2 hai vật mốc khác hình chủ đạo (IoU ≤ 0,6) · 3 bóng chồng đạt A3 · 4 không vật phát sáng ngoài §3 "Sáng".
- Test: `geoThings.test.ts`, `geoCorrupt.test.ts` phần kit (design2 §D).
### U5. Bìa Rừng — đặt vật đã duyệt theo bố cục thoáng (thay "rừng dày" của placeRules/dressGeo, áp U5 trở đi)
- Sửa: `D/layout.ts` (MỚI, thuần ≤ 300 dòng: chọn chỗ đặt từ `blockerPlan`), `placeRules.ts` (bỏ "ô sâu nào cũng là cây"), `dressGeo.ts`, `contracts.ts` (`geoLayout` theo map: trần % tán). Giữ design2 U5 (vật mốc, điểm duyệt, PHẢI THẤY 1–6).
- Nguyên tắc (lời của dự án): (1) giữa khung là đất chơi trống; (2) khối lớn ôm mép khung làm khung tranh; (3) mỗi khung 1 điểm nhấn chính + 2–3 phụ, cách xa nhau; (4) phân cấp cỡ 1 lớn : 2–4 vừa : vài nhỏ; (5) cây đứng lẻ hoặc cụm 2–5, không thảm đều; (6) chừa khoảng trống có chủ đích; (7) ba lớp: tiền cảnh mép dưới, trung cảnh nơi đội đi, hậu cảnh khối rừng/vách phía bắc; (8) ô chặn đọc ra bằng ÍT vật to (cây lớn + đá + bụi, vách) ở RANH ô chặn/đi được, lòng khối chặn là nền rừng tối.
- PHẢI THẤY (đo mặt nạ id ở 6 điểm duyệt, ngày, 1600×900):
  1. Đất/cỏ/nền rừng nhìn thấy ≥ 45 % khung (tranh khung A ≈ 60 %).
  2. Tán che ≤ 40 % khung (deep/heart/falls ≤ 50 %, marsh ≤ 35 % — số `geoLayout`); hình chữ nhật giữa 60 % × 60 % khung tán ≤ 20 %.
  3. Cây (có tán ≥ 1,6 ô) có gốc trong khung ≤ 25; ≥ 6 thân thấy rõ; 3–6 cụm (cụm = tán chạm nhau), mỗi cụm 1–5 cây, ≥ 2 cây đứng lẻ.
  4. Phân cấp: mỗi khung đúng 1 vật tán ≥ 4,5 ô hoặc vật mốc, 2–4 vật 3–4,5 ô, ≥ 4 vật ≤ 2,5 ô (bụi, cây non).
  5. Điểm nhấn: chính ↔ phụ ≥ 8 ô, phụ ↔ phụ ≥ 5 ô (danh sách trong `layout.json`); ≥ 1 vùng trống liền ≥ 6 × 4 ô.
  6. Ô chặn đọc là chặn: mọi cạnh ranh đi được↔chặn có vật chặn trong 0,6 ô, khe dọc ranh ≤ 1,5 ô; ảnh xám tách đi được / chặn (§8 tiêu chí 2); lòng khối chặn (≥ 2 ô từ ranh) là nền rừng L* ≤ cỏ − 15 hoặc tán.
  7. Lặp: không 3 vật cùng loại + biến thể liền nhau; vùng ẩn A đặc 100 %; che khuất cả map ≥ 85 % (lệnh 7 design2).
  8. Bóng chồng A3 thấy ở khung (46,24) và (24,24): ≥ 4 đường giao đạt ≥ 15 %.
- Thước "Bố cục" (reviewer): B1 = 1 + 2 · B2 = 3 + 4 · B3 = 5 · B4 = 6 + 7, mỗi ý 0,5.
- Test `tests/unit/geoLayout.test.ts`: tất định; ranh chặn có vật (kiểm 6); không chân vật chặn trên ô đi được; trần % tán theo map trên lưới chiếu; sửa `geoBlockers`/`geoPlacement` theo quyết định F1.
- Đo: design2 §A4 lệnh 1–11 + `npx tsx scripts/maps/layoutStats.ts --base http://localhost:5175 --map map_forest_edge --geo --gpu --spots "<6 điểm>" --out <R>/layout.json` (MỚI).

## C. Nghiệm thu chung
1. Mỗi tờ: mọi PHẢI THẤY ✅ kèm số trong `compare_<id>.json` / `junction_<id>.json`; 3 thước (Khối, Giống tranh, Bóng chồng) ≥ 1,5; chủ dự án duyệt ở cổng.
2. Không thẻ/ảnh môi trường (guard `geo/`), `npm run check` + `npm run guard` xanh; geo=0 không đổi (≤ 0,1 %).
3. Hiệu năng design2 §A6 ở khung duyệt mỗi đơn vị; chi phí shader ô lá A2.4.
4. U5: §8 > 7,5, Khối ≥ 1,5, Bố cục ≥ 1,5, U5 ≥ pilot v2 (8,0).

## D. Ngoài phạm vi
Đổi luật / save / content (vị trí ô chặn, covers, things), xóa asset cũ, NPC / quái / đội / VFX (sprite giữ theo 065), map U6–U10 (theo design2 sau G2, dùng luật D).

## E. Cần chủ dự án quyết
1. MAP_SCENE_STANDARD §1.2 "mỗi ô chặn có vật chặn": luật thoáng (U5 kiểm 6) cho lòng khối chặn là nền rừng tối, vật chỉ dày ở ranh — cần sửa chuẩn thành v1.2 (không đổi content/ô). Không đồng ý ⇒ U5 giữ mỗi ô chặn một vật, mật độ chỉ giảm bằng vật to phủ nhiều ô.
2. Tranh Gemini vẽ dày ở deep/falls: xác nhận "tranh quyết HÌNH từng vật + bảng màu; luật thoáng quyết MẬT ĐỘ / bố cục" và trần % tán theo map ở kiểm U5-2.
3. Thêm 2 loại chỉ-cảnh `bushL`, `sapling` (không gameplay) — đồng ý?
4. Đề xuất F nào làm (dưới).

## F. Đề xuất làm map đẹp hơn (≤ 6; chi phí theo lượt coder)
1. Độ sâu không khí: khối rừng hậu cảnh pha +6–10 % màu trời theo khoảng cách tới tâm khung, nền rừng xa nhạt dần — 0,3 lượt; tự quyết được (§5 sương xa 0–0,6).
2. Mảng màu đất + lối mòn viền đá: nền rừng rêu tối dưới tán, cỏ đậm/nhạt theo vệt, đá nhỏ dọc mép lối mỗi 1,5–3 ô ở khúc quanh — 0,5 lượt; tự quyết.
3. Vật tiền cảnh mờ mép khung: vài chùm lá/cành tối ở 8 % đáy khung (chỉ lề ngoài map), mờ nhẹ — 0,5 lượt; **cần chủ dự án** (nguy cơ che đội, đổi camera feel).
4. Điểm màu hoa nhấn: mỗi map 1 màu nhấn riêng, cụm 5–12 hoa ở điểm nhấn phụ — 0,3 lượt; tự quyết.
5. Bóng mây trôi trên đất (tối 10 %, 0,05 ô/s, tắt khi giảm chuyển động) — 0,3 lượt; **cần chủ dự án** (thêm chuyển động toàn cảnh).
6. Vệt nắng xiên qua tán (khối sáng thể tích ở 2–3 khoảng trống) — 0,5 lượt; **cần chủ dự án** (đang là VFX ngoài phạm vi, §3 "Sáng").

### Chủ dự án quyết (2026-11-23)
- E1 ĐỒNG Ý: MAP_SCENE_STANDARD §1.2 lên v1.2 — vật chặn dày ở RANH ô chặn / đi được (U5 kiểm 6), lòng khối chặn ≥ 2 ô từ ranh là nền rừng tối; không đổi content / ô. Sửa chuẩn + changelog trong đơn vị U5.
- E2 ĐỒNG Ý theo đề xuất: tranh quyết HÌNH + MÀU từng vật, luật thoáng quyết MẬT ĐỘ; trần tán 40 % chung, deep/heart/falls 50 %, marsh 35 %, giữa khung ≤ 20 %, đất thấy ≥ 45 %.
- E3 (Chỉ đạo quyết, chỉ-cảnh): thêm `bushL`, `sapling`.
- F: làm CẢ 6 (F1, F2, F4 Chỉ đạo cho làm; F3 tiền cảnh mờ mép khung, F5 bóng mây trôi, F6 vệt nắng xiên qua tán chủ dự án chọn làm). Gom vào đơn vị U5d "trang trí cảnh" ngay sau U5, trước G2 (≤ 1 lượt coder; quá thì tách U5d1 F1/F2/F4 + U5d2 F3/F5/F6). F3 không được che đội / quái / vật tương tác (kiểm: mặt nạ tiền cảnh ∩ hộp đội = 0 ở mọi điểm duyệt); F5 tắt khi bật giảm chuyển động; F6 hình học thủ tục, không ảnh.
