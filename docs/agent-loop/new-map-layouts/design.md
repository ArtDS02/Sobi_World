# new-map-layouts — bố cục nháp 23 map mới của Adventure trên đại bản đồ chung, sơ đồ và mô tả cho Codex vẽ

Thước: không chấm điểm hình. **Ngưỡng = mọi kiểm §C ✅** (đơn vị nào có ❌ thì chưa xong). Reviewer xem sơ đồ, contact
sheet, atlas.png theo các kiểm "nhìn" (V1–V5) và đọc `metrics.json`. Mốc chuẩn: `tham-chieu/so-do-rung-sau.png`, `A-map/atlas.png`.
Nguồn: research.md; MAP_2D_STANDARD §1 luật 12, §3; ADVENTURE_STORY_MAP_PROPOSAL §4; KHU-MOI §1–§2; `C-quai/quai.csv`.

## A. Phần chung
- **Không đổi** `content/` (kể cả enemies.json, props.json). Kết quả chỉ ở `docs/maps/atlas/`: `plans/<zone>.json` (đầu vào,
  viết tay), `maps_new.json` (`{"maps":[…]}` đủ trường `mapSchema`), `landmarks_new.json` (vật mốc: map, nameVi, x, y, w, h),
  `world_atlas.json` (thêm rect + link + underground), `maps_draft.json` (map cũ được thêm lối ra, xem bảng A2).
- Công cụ (Python, `scripts/art/map2d/`, mỗi file ≤ 300 dòng, comment tiếng Anh, không ngẫu nhiên → chạy lại ra y hệt):
  `newmaps.py` (đọc plans + maps_draft + world_atlas, ghi 4 file trên), `newmaps_paint.py` (vẽ terrain từ hình),
  `newmaps_place.py` (lối ra, spawn, đối tượng), `newmaps_metrics.py` (in số §C). Dùng lại `atlas_carve.carve/component`.
- **Định dạng plan** (mỗi map): `id, nameVi, kind (enter|mid|boss|secret|challenge), pos [x,y] | layer:"under", size [c,r],
  corruption, base "#", shapes[], exits[{to, side, at, lock?, kind}], spawn, portal, landmark{nameVi,x,y,w,h}, objects{…}`.
  `shapes` vẽ theo thứ tự lên nền `#`: `rect`, `ellipse`, `road` (đường gấp khúc, `width` ≥ 5, ký tự `,`), `river`
  (gấp khúc, ký tự `~`, rộng 2–6), `plateau` (vùng `^` + viền `F` tự sinh + `steps` ô `s` ≥ 3 rộng), `bridge` (`=` ≥ 5 rộng
  trên đường chính). Đối tượng có ô tay; công cụ dời về ô đi được gần nhất và **báo** mọi lần dời > 2 ô.
- Luật công cụ: viền ngoài luôn chặn trừ ô lối ra; lối ra rộng 3 ô (như Rừng Sâu), `at` = ô giữa, phễu `,` sâu 3 ô; lối
  ra hai map của một link đặt **cùng ô lưới chung** (bên kia tự sinh); điểm đến `spawn_from_<map nguồn>` cách mép 1 ô, hướng
  vào trong; còn rời thì `carve` nối vào vùng đi được lớn nhất. Vật mốc = khối `#` đúng footprint, không có trong props.
  Id: `exit_/chest_/g_/gate_/cover_/puzzle_/spring_/npc_/lore_/herb_|ore_<map ngắn>_<x>`; npc dùng `event_draft_<map ngắn>`.
- Quái: `enemy_<key>` của `quai.csv` (nháp, chưa có trong enemies.json). Elite = con "mạnh" + 1–2 thường; subboss = 2 con
  mạnh, corruption 4; boss = trùm khu + 2 thường; special = chimera khu (`when`); mutant = 1 thường + `element2`.

| A1. Số đối tượng theo loại (research §2) | Cỡ | Nhóm quái | Rương | Khác |
|---|---|---|---|---|
| enter / mid | 64 × 36 | elite 1 + normal 12–15 | 4–5 | cover 1–2, gate 1, spring 1, lore 1, npc 0–1, node 1–2, portal |
| boss | 48 × 27 | boss 1 + normal 8 | 3 | cover 1, spring 1, lore 1, gate 0–1, portal |
| secret / challenge | 72 × 40 | subboss 1, elite 1, special 1, mutant 1, normal 12 | 4–5 (1 gold sau subboss) | cover 1–3, puzzle 0–2, node 2, spring 1, lore 1–2, portal |

- Lối guardian: lối đi tiếp của map chính (enter→mid, mid→boss, boss→khu sau) khóa `guardian`; lối vào khu phụ không khóa.
- **A2. Lối ra thêm vào map CŨ** (trong maps_draft.json; Rừng Sâu không đụng): `map_coast_reef` E y20 → Thành Chìm (shore);
  `map_coast_cove` E y17 → T1 (guardian, trail) + miệng hang (cave, ô đi được sát vách, cách trùm ≥ 15 ô) → Hang Xoáy Nước;
  `map_mountain_pass` W y20 → S1 (guardian, trail); `map_ruins_hall` S x30 → Xưởng Tượng (stairs);
  `map_ruins_sanctum` E y14 → V1 (guardian, trail). Lối không qua `mapIssues` thì sửa `at` trong plan, ghi lý do.
- Zone id mới: `zone_turtle` (Đảo Mai Rùa), `zone_storm` (Đỉnh Giông Trôi), `zone_sleepless` (Thung Lũng Không Ngủ),
  `zone_darklamp` (Thành Đèn Tắt). Map khu cũ dùng `zone_coast`/`zone_ruins` hiện có (coder lấy đúng id từ maps.json).
- **Lệnh (nguyên văn, mọi đơn vị; `<U>` = U1…U5)**:
  `py scripts/art/map2d/atlas.py && py scripts/art/map2d/newmaps.py && npx tsx scripts/maps/atlasCheck.ts`
  `py scripts/art/map2d/newmaps_metrics.py --report docs/agent-loop/new-map-layouts/shots/<U>/metrics.json`
  `py scripts/art/map2d/blockout.py --out docs/agent-loop/new-map-layouts/shots/<U> --draft docs/maps/atlas/maps_draft.json --new docs/maps/atlas/maps_new.json --atlas docs/maps/atlas/world_atlas.json --sheet`
  `npm run check`
- `atlasCheck.ts` mở rộng: gộp maps.json ← maps_draft ← maps_new, chạy `mapsFileSchema` trên tập gộp, `mapIssues` mọi map
  (map mới: 0 lỗi, không có mốc so; map cũ: không lỗi mới), in `no new problems`. `blockout.py --new`: sơ đồ từng map mới
  (cùng bảng màu A-map, vật mốc khối có nhãn, dấu vàng ở lối nối) + thêm map mới vào atlas.png (màu viền riêng mỗi khu
  mới) + `--sheet` ghép contact sheet các map của đơn vị.
- KHÔNG ĐƯỢC (mọi đơn vị): 1. sửa `content/`; 2. hai map mới cùng một khuôn đổi màu (đo §C9); 3. tên / vật mốc / quái gợi
  IP bên thứ ba (decision 048); 4. hạ ngưỡng trong script để có PASS; 5. vẽ art.

## B. Đơn vị (ô = tọa độ trong map; vị trí = góc trên-trái trên lưới chung; cột "Quái" = normal / key chính)
### B1. U1 (pilot) — công cụ + Đảo Mai Rùa: các mảng mai đất đỏ tách nhau bởi biển nông xanh ngọc
| Map | Vị trí, cỡ | Lối ra | Đường chính + vùng nhấn | Vật mốc | Quái, riêng |
|---|---|---|---|---|---|
| `map_turtle_shore` Bờ Mai Nứt (enter) | 316,40 · 64×36 | W y17←cove · E y10→T2 🔒 · S x14→T4 | W→E chữ Z qua 2 kênh biển dọc (x≈20, x≈42, rộng 4) bằng 2 cầu 5 ô; khe nứt `F` quanh 3 mảng | mảng mai nứt (31,6) 4×5 | 12 / pebble_mole, shale_lizard, root_crawler; elite cliff_rhino (56,10); gate Nước ô túi nam |
| `map_turtle_ridge` Sống Lưng Rùa (mid) | 380,40 · 64×36 | W y10 · E y20→T3 🔒 · S x40→T5 | lên bậc vào cao nguyên sống lưng (x10–56, y12–22) chạy dọc map, xuống bậc ra E; biển nông dải bắc y1–5 | đầu rùa đá ngủ (52,2) 7×4 sát biển | 14 / fossil_snail, cairn_spirit; elite (56,20); cover canopy bách lùn (8,26) 8×6 |
| `map_turtle_crown` Ngọn Cây Mai (boss) | 444,44 · 48×27 | W y16 · E y8→L1 🔒 | sân tròn r7 trên vòm `^` (24,14), 4 bậc quanh; biển 4 góc; đất `c` rễ quanh sân | cây cổ trên mai (21,2) 6×5 | boss rooted_colossus (24,14); 8 normal |
| `map_turtle_fossil` Hốc Hóa Thạch (secret) | 316,76 · 72×40 | N x14←T1 | dốc bậc từ bắc xuống lòng miệng hố tròn (tâm 40,22, r15, viền `F`); hầm trong sau gate Đất + 2 puzzle Đất trên viền | bộ xương đá vảy (30,18) 12×4 | subboss (40,32); special chimera_quakeback (night); gold chest + lore trong hầm |
| `map_turtle_slide` Vực Sạt Lở (challenge) | 388,76 · 72×40 | N x32←T2 | vực chéo TB→ĐN (rộng 6–10) chẻ đôi map; đường gấp khúc xuống 4 bậc thềm phía tây, 1 cầu dài 5 ô (40,24) sang đông | cột mốc nghiêng (60,32) 3×5 | subboss 2× cliff_rhino (62,28); mutant |
- PHẢI THẤY: 1. so-do T1, T2 có biển xanh lam ≥ 8 % ô; 2. T2 cao nguyên + bậc ≥ 12 % ô; 3. T4 viền tròn `F` thấy rõ trong
  sơ đồ, hầm trong khác màu (sau cổng); 4. atlas.png: Đảo nằm đông cove, dấu vàng ở cove↔T1, T1↔T2, T2↔T3, T1↔T4, T2↔T5.
- Kiểm công cụ (pilot): chạy lệnh A hai lần → `maps_new.json` giống từng byte (`git diff --no-index` rỗng).

### B2. U2 — Đỉnh Giông Trôi: mảnh núi granit treo trên biển mây (`~` = biển mây, chặn)
| Map | Vị trí, cỡ | Lối ra | Đường chính + vùng nhấn | Vật mốc | Quái, riêng |
|---|---|---|---|---|---|
| `map_storm_landing` Bến Gió Lên (enter) | 112,81 · 64×36 | E y20←pass · S x34→S2 🔒 · W y8→S4 | đất hình chữ L (dải đông + dải bắc); biển mây phủ góc TN + vịnh giữa bắc; 2 cầu dây 5 ô ra đảo giữa nối lối S | cột thu lôi khổng lồ (30,4) 3×6 | 12 / spark_squirrel, kite_ray; elite storm_yak (34,30) |
| `map_storm_isles` Quần Đảo Neo Xích (mid) | 112,117 · 64×36 | N x34 · W y22→S3 🔒 · S x50→S5 | 6 đảo nổi (r4–7) nối hình chữ Y bằng cầu 5 ô; ô đi được thấp nhất khu | tảng núi trôi neo xích (30,16) 4×4 đảo giữa | 13 / cloud_puffer, floating_mantis, 1–2 nhóm mỗi đảo; elite (10,22) |
| `map_storm_eyrie` Đài Chim Gió (boss) | 64,121 · 48×27 | E y18 (cụt) | cao nguyên nửa tây, 3 đoạn bậc xoắn theo chiều kim đồng hồ lên sân r5 (12,12); biển mây dải bắc, nam | tượng chim đá gió (4,6) 4×5 | boss blind_stormbird (12,13); 8 normal dọc đường xoắn |
| `map_storm_nest` Tổ Mây (secret) | 40,81 · 72×40 | E y8←S1 | đồng cỏ gió rộng, 7 hồ mây tròn (r3–5) rải; tổ giữa trong vòng gate Sấm + 2 puzzle Sấm (cột thu lôi nhỏ) | tổ cỏ heo mây (30,22) 6×5 | npc chăn heo mây; subboss storm_yak ×2 (50,32); special chimera_tempest (rain) |
| `map_storm_rods` Cột Thu Lôi (challenge) | 112,153 · 72×40 | N x50←S2 | quảng trường tròn `^` (tâm 36,22, r14) giữa biển mây, 4 đê 5 ô theo 4 hướng; 8 cột 2×2 xếp vòng r9 | vòng cột đồng (vòng 8 cột) | subboss tại tâm; rod_crane, spark_squirrel |
- PHẢI THẤY: 1. biển mây ≥ 35 % ô ở S2, S5; 2. S2 có ≥ 6 mảng đất rời nối bằng cầu (đếm thành phần khi bỏ ô `=`); 3. S3
  bậc xoắn ≥ 3 đoạn `s`; 4. S5 vòng 8 khối cột thấy rõ, đối xứng; 5. atlas: pass↔S1, S1↔S2, S2↔S3, S1↔S4, S2↔S5.

### B3. U3 — Thung Lũng Không Ngủ: rừng tím chàm, suối đen lặng như gương, chiều tà kéo dài
| Map | Vị trí, cỡ | Lối ra | Đường chính + vùng nhấn | Vật mốc | Quái, riêng |
|---|---|---|---|---|---|
| `map_sleepless_gate` Cửa Thung Mộng (enter) | 408,121 · 64×36 | W y18←sanctum · S x30→V2 🔒 · E y8→V4 | rừng rậm; suối đen rộng 3 uốn B→N qua giữa (x28–36), 2 cầu gỗ 5 ô; nhánh lên E | gốc cây mộng rỗng (44,20) 5×5 trong trảng | 12 / insomnia_bat, thistle_hedgehog; elite nightmare_stag (30,31); cover canopy ×2 |
| `map_sleepless_loom` Bãi Khung Dệt (mid) | 408,157 · 64×36 | N x30 · E y26→V3 🔒 · S x16→V5 | trảng bầu dục lớn (x8–56, y6–30), hồ gương giữa (x24–40, y13–23), **đường vòng** 5 ô quanh hồ | khung dệt đêm đứt chỉ (30,9) 5×3 bờ bắc | 14 / web_weaver, yawn_toad; elite (54,26) |
| `map_sleepless_hill` Đồi Đồng Hồ Cát (boss) | 472,166 · 48×27 | W y17 (cụt) | đồi 3 vòng thềm đồng tâm (tâm 26,12), mỗi vòng 1 cửa bậc so le; suối đen dải nam y23–25 | đá đồng hồ cát (24,5) 4×4 đỉnh | boss sleepless_moth (26,13); 8 normal |
| `map_sleepless_village` Làng Mộng (secret) | 472,121 · 72×40 | W y8←V1 | hồ gương phủ giữa-nam (x14–60, y16–36), các đảo chòi nối bằng ván `=` 5 ô; bờ bắc rừng chòi treo (cover canopy ×3) | chòi ngủ treo (36,6) 5×4 | npc ×2, lore ×2 (ký ức); gate Bóng tối + 2 puzzle → đảo gold chest; subboss (60,30) |
| `map_sleepless_shade` Rừng Bóng (challenge) | 400,193 · 72×40 | N x24←V2 | mê cung rừng: đường chính 5 ô hình chữ S 3 khúc tới trảng ĐN (60,32); 5 nhánh 3 ô cụt có rương; cover canopy ×4 | vòm cành khép (56,26) 6×3 | subboss tại trảng; lantern_snail, web_weaver |
- PHẢI THẤY: 1. V1 suối liền một dải từ mép bắc tới mép nam; 2. V2 đường vòng khép kín quanh hồ (vòng có trong đồ thị ô
  đi được); 3. V3 ≥ 3 vòng thềm; 4. V4 nước ≥ 30 % ô; 5. V5 ≥ 5 ngõ cụt; 6. atlas: sanctum↔V1, V1↔V2, V2↔V3, V1↔V4, V2↔V5.

### B4. U4 — Thành Đèn Tắt: phố lát đá vàng xám, khối nhà mái ngói, kênh giữa phố, đèn tắt
| Map | Vị trí, cỡ | Lối ra | Đường chính + vùng nhấn | Vật mốc | Quái, riêng |
|---|---|---|---|---|---|
| `map_darklamp_clock` Phố Đồng Hồ Tắt (enter) | 492,40 · 64×36 | W y12←T3 · N x40→L2 🔒 · E y24→L4 · S x12→L5 | lưới phố vuông: 2 đại lộ ngang (y12, y24) + 3 phố dọc (x12, x30, x40) rộng 5; kênh ngang y18–20, 3 cầu đá | tháp đồng hồ tắt (30,9) 3×5 giữa quảng trường | 12 / wick_mouse, soot_cat; elite dark_lamp_knight (40,4); cover roof |
| `map_darklamp_fountain` Quảng Trường Đài Cạn (mid) | 492,4 · 64×36 | S x40 · E y14→L3 🔒 | một quảng trường tròn lớn (tâm 32,18, r12), 6 đại lộ tỏa; nhà lấp các góc; kênh cung góc TB | đài phun nước cạn (30,16) 5×5 | 14 / glass_moth, lamp_post_stork; elite (58,14) |
| `map_darklamp_citadel` Cổng Thành Lớn (boss) | 556,8 · 48×27 | W y10 (cụt) | tường thành `F` dày 2 dọc x30 suốt map; hào nước x24–27 + cầu 5 ô; qua cổng là sân trùm phía đông | cổng thành lớn: 2 tháp 3×4 kẹp lối 5 ô (29,10) | boss lamp_eater (38,13); 8 normal sân trước |
| `map_darklamp_library` Thư Viện Chìm (secret) | 556,40 · 72×40 | W y24←L1 | nửa tây: dãy kệ `#` dài song song (lối 3 ô); nửa đông ngập nước, lối ván `=` 5 ô hình chữ thập; phòng đọc sau gate Ánh sáng + 2 puzzle | cửa thư viện chạm khắc (66,4) 4×4 | lore ×2, gold chest; subboss bell_tortoise ×2 |
| `map_darklamp_lighthouse` Tháp Hải Đăng (challenge) | 480,76 · 72×40 | N x24←L1 | mũi đá chạy TB→ĐN, biển phủ đông + nam; đường xoắn quanh mũi lên 3 tầng (`.` → `^` → `^`, bậc giữa) | chân tháp đèn (56,30) 5×5 | subboss trên tầng 3; special chimera_blackout (night) |
- PHẢI THẤY: 1. L1 ≥ 6 khối nhà chữ nhật thấy rõ giữa phố; 2. L2 quảng trường tròn ≥ 15 % ô; 3. L3 tường chắn toàn chiều
  cao trừ 1 cửa 5 ô; 4. L5 biển ≥ 35 % ô, 3 tầng; 5. atlas: T3↔L1, L1↔L2, L2↔L3, L1↔L4, L1↔L5.

### B5. U5 — map mới khu cũ + tổng hợp 23 map
| Map | Vị trí, cỡ | Lối ra | Đường chính + vùng nhấn | Vật mốc | Quái, riêng |
|---|---|---|---|---|---|
| `map_coast_sunken` Thành Chìm (secret Biển) | 360,0 · 72×40 | W y20←reef | lưới sân thành 10×8 ngăn bởi tường `F`, nửa số sân là vũng triều `~`; phố 5 ô giữa sân; cover roof ×2 | cổng thành chìm (64,18) 5×5 đầu đông | bell_angler, coral_eel; special mimic_coast (disguise chest); subboss shell_knight ×2 |
| `map_coast_whirl` Hang Xoáy Nước (challenge, **tầng dưới đất**) | underground · 72×40 | W y20 ↔ miệng hang cove | vách hang; hồ xoáy tròn (tâm 36,20, r10) giữa, gờ vòng 5 ô quanh hồ, 3 hốc bên | vòm đá xoáy ốc (34,4) 5×4 | drift_jelly, brine_wraith; subboss (36,34) |
| `map_ruins_workshop` Xưởng Tượng (challenge Tàn Tích) | 296,157 · 72×40 | N x30←hall | chuỗi 4 sân xưởng chữ nhật nối dốc ngắn, chữ Z, mỗi sân một trận; kênh làm nguội y20 rộng 2, 2 cầu | tượng khổng lồ dang dở (60,30) 6×6 sân cuối | stone_sentinel, chain_censer; subboss stone_sentinel ×2 sân cuối; special chimera_idol_warden |
- Tổng hợp: atlas.png đủ 15 + 22 map mặt đất; so-do PNG 23 map; `A-map/<map>.md` cho 23 map bằng
  `art_inbox/.codex/tron-bo-adventure/cong-cu/tao_map_md.py` (coder đọc tham số trong file); README atlas thêm mục "Map mới".
- PHẢI THẤY: 1. sunken ≥ 6 sân tường; 2. whirl có trong `world_atlas.underground` kèm miệng ở cove; 3. workshop 4 sân rời
  nối 3 dốc; 4. contact sheet 23 map: không hai map cùng dáng (V5).

## C. Nghiệm thu chung (mọi map của đơn vị và mọi map đã làm trước; số trong `metrics.json`)
1. `atlasCheck.ts` in `no new problems`; `mapIssues` map mới = 0; `mapsFileSchema` trên tập gộp hợp lệ (0 issue).
2. Không chồng: rect mọi map mặt đất (cũ + mới) giao nhau 0 ô; mỗi link chung cạnh ≥ 8 ô.
3. Link: mọi cặp nối có lối ra hai bên dài 3 ô, cùng dải ô lưới chung (chênh 0), nằm đúng cạnh chung; điểm đến đi được.
4. Tới được (BFS từ spawn, cổng đóng): mọi lối ra, rương, npc, suối, lore, node, puzzle, nhóm quái, ô kề vật mốc; trừ thứ
   plan ghi `behind:<gate>` — thứ đó không tới được khi cổng đóng và tới được khi mở (cả hai chiều đều kiểm).
5. Đường chính ≥ 5 ô: có đường từ spawn tới mỗi lối ra map chính, tới elite / boss / subboss chỉ qua ô có hộp 5×5 toàn đi
   được (miễn 3 ô quanh lối ra và mép map).
6. Tỷ lệ ô đi được: map đất 0,30–0,55; map nhiều nước / mây (S1, S2, S5, L5, V4, sunken, whirl) 0,22–0,45. In thêm số của
   Rừng Sâu để so; nằm ngoài khoảng thì báo, không tự nới.
7. Địa hình nhấn: mỗi map có ≥ 2 loại trong {`~`, `^`+`s`, `F` trong lòng map, `=`}; ít nhất một loại ≥ 4 % ô.
8. Đếm đối tượng theo bảng A1 (in bảng đếm từng map); boss/elite/subboss đúng 1; mọi lần dời đối tượng > 2 ô = 0.
9. Khác nhau: mặt nạ đi được thu về 32 × 18 (đa số), Jaccard < 0,50 với **mọi cặp** trong các map mới và với mọi map cũ.
10. Chạy lại lệnh A ra file y hệt; `git diff --stat content/` rỗng; mỗi file mới ≤ 300 dòng; `npm run check` xanh.
11. Vật mốc: footprint toàn `#`, ≥ 3×3 (boss map ≥ 4×4), cách đường chính ≤ 4 ô (thấy từ đường).
- **Reviewer nhìn** (so-do + sheet + atlas.png): V1 đường (vàng nhạt) liền từ lối vào tới mọi lối ra; V2 vật mốc có nhãn, thấy
  ngay; V3 vùng nhấn riêng của map (cột "Đường chính + vùng nhấn") nhận ra được; V4 atlas: map mới không chồng, dấu vàng
  ở mọi link của đơn vị, khu mới viền màu riêng; V5 che tên map trên sheet vẫn nói được map nào là map nào theo bảng B.

## D. Test
- Chính các kiểm §C chạy bằng `newmaps_metrics.py` + `atlasCheck.ts`, exit 1 khi một kiểm hỏng. Hồi quy: thử cố ý dời một lối
  ra lệch 1 ô / bỏ một cầu trong plan tạm → C3 / C4 đỏ (ghi kết quả vào STATE, rồi hoàn lại).

## E. Ngoài phạm vi
Sửa `content/` (maps, enemies, props, events, zones); quái mới; art, tranh nền, prompt vẽ ngoài A-map md; cơ chế riêng
(triều rút, xoáy đổi vị trí, đường sập, né sét, tầm nhìn hẹp, thắp đèn); Khoảng Lặng, The Hollow; dựng 2D trong game.

## F. Cần chủ dự án quyết
1. Zone id và tên 12 map chính đề xuất ở bảng B (đề xuất chỉ chốt tên khu phụ).
2. Điều kiện mở khu: hình học nối Đảo từ Vịnh Đắm Tàu, Đỉnh Giông từ Đèo Gió, Thung Lũng từ Điện Phong Ấn, Thành Đèn từ
   trùm Đảo; mở khu thật theo bậc 4/5 là đổi gameplay. Đỉnh Giông nối qua Đèo Gió (khu thử thách) có ổn không.
3. Thành Chìm "vào khi triều rút": nháp là lối thường; Hang Xoáy Nước đặt tầng dưới đất (miệng ở cove).
4. Đỉnh Giông, Thung Lũng, Thành Đèn: map trùm là đường cụt (không nối khu sau) — đồng ý không.
5. Lối ra rộng 3 ô như Rừng Sâu (research ghi 2 ô ở map cũ).

## G. U6 — sơ đồ vẽ được (thêm 2026-12-06, Chỉ đạo viết)
Lý do: Codex chạy giai đoạn 1 (`art_inbox/.codex/tron-bo-adventure/TIEN-DO.md`) bị chặn ở 20/22 map cũ: chuẩn vẽ
(`CHUAN-CHUNG.md` §6, MAP_2D_STANDARD) đòi đường chính ≥ 4,5 ô, đường phụ ≥ 4 ô, tranh lệch sơ đồ ≤ 1 ô, trong khi sơ đồ có
lối ra 2 ô (map cũ) / 3 ô (map mới), hầm hẹp 1–2 ô, nước ở mép chung hai map lệch nhau (Thác Rêu ↔ Rừng Sâu). Đo bằng
`art_inbox/agent-loop/new-map-layouts/paintable_probe.py` (đọc maps.json ← maps_draft ← maps_new + world_atlas).
Áp cho **mọi map trừ Rừng Sâu** (map cũ trong `maps_draft.json`, kể cả 3 map dưới đất; map mới trong plans). `content/` không đổi.
- G1 Lối ra: lối ở mép (trail, shore) có **miệng đi được ≥ 5 ô** liền nhau trên cạnh mép (ô giữa = `at`), phễu `,` rộng 5 sâu
  ≥ 3; rect lối ra rộng 4 (như Rừng Sâu). Lối trong lòng map (tunnel, stairs): nền đi được trước miệng ≥ 4 × 4. Hai bên một
  link vẫn cùng ô lưới chung.
- G2 Đường: (a) từ spawn tới mọi lối ra và mọi nhóm boss / subboss / elite có đường qua hộp 5 × 5 toàn đi được (C5 hiện tại,
  nay áp cả map cũ); (b) ô đi được "mỏng" (không nằm trong hộp 4 × 4 toàn đi được nào) ≤ 10 % số ô đi được của map (Rừng Sâu 7 %);
  ngõ cụt có rương, lối vào khu ẩn rộng ≥ 4; (c) mỗi dải `=` (cầu) rộng ≥ 4 theo chiều ngang đường, hai đầu cầu nối ô đi được.
- G3 Mép chung: mọi cặp map mặt đất kề nhau trên lưới chung (có link hay không): cùng loại nước (nước/biển cùng nhau; mây;
  dung nham) thì ô nước hai bên mép trùng nhau từng ô; khác loại thì không có ô nước nào chạm cạnh chung ở cả hai bên (bịt
  bằng khối chặn ≥ 2 ô vào trong). Rừng Sâu khóa: map kề sửa theo nó.
- G4 Cách làm map cũ (gợi ý, coder quyết): bước "nở" tất định sau `atlas.py` (ví dụ `scripts/art/map2d/widen.py`): nở ô đi
  được vào `#` (không ăn `~ w F`, không đè ô đối tượng / vật mốc / cover) tới khi đạt G1–G2; giữ dáng chính của map (sông,
  cao nguyên, vị trí lối ra, chỗ trùm). Map mới: sửa plan. Không dời đối tượng > 2 ô (C8).
- G5 Kiểm: thêm vào `newmaps_metrics.py` các kiểm C12 (G1), C13 (G2b, G2c), C14 (G3) cho mọi map trừ Rừng Sâu; C5 áp cả map
  cũ; atlasCheck vẫn "no new problems"; các kiểm C1–C11 cũ vẫn ✅ (C6 tỷ lệ đi được map cũ: báo, không chặn nếu vượt 0,55 do nở).
- PHẢI THẤY (reviewer, so-do-kiem + atlas.png + sheet): 1. mọi lối ra thấy miệng đường rộng (≈ 5 ô); 2. hầm Mỏ Quặng, Đường
  Hầm Cổ, Hầm Mộ Rune, Hành Lang Rune thành hành lang rộng, không còn khe 1–2 ô; 3. dáng chính map cũ còn nhận ra so với
  `A-map/so-do/` cũ (sông, cao nguyên, hồ dung nham ở đúng chỗ); 4. atlas: nước liền qua mép chung, Thác Rêu ↔ Rừng Sâu khớp.
- Sau U6: Chỉ đạo sinh lại `A-map/so-do/`, `A-map/so-do-kiem/`, `A-map/atlas.png`, `A-map/<map>.md` cho 39 map (16 cũ + 23 mới) và
  báo Codex làm lại các ảnh BỊ CHẶN.

## H. U7 — cổ đường trên sơ đồ (thêm 2026-12-13, Chỉ đạo viết)
Lý do: Codex vẽ lại 14 map cũ theo sơ đồ U6 (`TIEN-DO.md`, lượt 08/12): ĐẠT 3 (Bìa Rừng, Đầm Sương, Cổng Tàn Tích), BỊ CHẶN 14;
9 map chặn vì cổ đường trên sơ đồ hẹp hơn chuẩn vẽ (CHUAN-CHUNG §3.6: đường chính ≥ 4,5 ô, phụ ≥ 4 ô, tranh lệch sơ đồ ≤ 1 ô).
U6 cho phép tới 10 % ô "mảnh" (thin4) và nhiều hành lang 4 ô; Codex đo mọi cổ, không biết đâu là chính, đâu là phụ.
Khóa (không sửa, như Rừng Sâu): `map_forest_deep` + 3 map tranh đã ĐẠT `map_forest_edge`, `map_forest_marsh`, `map_ruins_gate`.
Map kề sửa theo map khóa. Áp cho mọi map còn lại (13 map cũ gồm 3 map dưới đất, 23 map mới). `content/` không đổi.
Định nghĩa: Core5 / Core4 = hợp mọi hộp 5×5 / 4×4 toàn ô đi được (`. , = ^ s c`).
- H1 Không ô mảnh: mọi ô đi được nằm trong Core4 (thin4 = 0). Dải mảnh cụt không dẫn đi đâu → khối chặn `#`; dải mảnh nối hai
  nơi → nở tới ≥ 5 (hoặc ≥ 4 nếu là túi phụ theo H2).
- H2 Đường chính ≥ 5: ô đi được ngoài Core5 chỉ được nằm trong **túi phụ**: một thành phần liền (4 hướng) của các ô ngoài Core5
  mà (a) chạm Core5 ở đúng một đoạn biên liền (ngõ cụt, không phải lối tắt/vòng nối hai chỗ), và (b) sâu ≤ 8 ô tính từ Core5,
  hoặc chứa rương / lối vào khu ẩn / lối ra bí mật (khi đó không giới hạn sâu). Số ô vi phạm (thin5_main) = 0 mọi map.
  C5 (spawn → mọi lối ra, portal, nhóm boss / subboss / elite qua Core5) giữ nguyên.
- H3 Cầu: dải `=` trên đường chính (thuộc Core5) rộng ≥ 5 theo chiều ngang đường; ở túi phụ ≥ 4; dài ≤ 6 (luật U6). Hai đầu cầu
  là đất đi được ≥ 5×5 (chính) / 4×4 (phụ).
- H4 Mép chung: mọi cặp map mặt đất kề nhau: tập ô đi được ở hai hàng/cột mép chung **trùng từng ô** (như nước ở C14). Miệng lối
  ra mép: ≥ 5 ô liền, mọi ô miệng là đất (không `= ~ w`), hộp 5×5 sát miệng phía trong toàn đất đi được (không nằm trong biển).
  Lối trong lòng map (hầm, cầu thang): nền trước miệng ≥ 5×5 đất đi được.
- H5 Giữ luật U6: mỗi khối nước ≥ 60 % ô nước gốc; cầu mới ≤ 6 ô; mỗi sông còn quãng ≥ 6 ô không cầu; nước khớp qua mép (C14);
  không dời đối tượng > 2 ô (C8); vật mốc, cover, `F` (vách), `^` cao nguyên giữ dáng; C1–C14 vẫn ✅; C9 Jaccard map mới < 0,5.
- H6 Sửa riêng (đo trong tọa độ map): Thác Rêu nước mép nam đúng ô của mép bắc Rừng Sâu (cột 38–40; không ô nước nào ở cột ≥ 41
  hay ≤ 37 sát mép, kể cả hàng trong mép 2 hàng); Thung Nấm lối nam nằm trọn trong miệng lối của Bìa Rừng (H4, Bìa Rừng khóa);
  Rạn San Hô lối tây và nam: miệng đất ≥ 5 ô, không nằm trong biển (H4); Điện Phong Ấn miệng tây ≥ 5 ô và trùng từng ô với mép
  đông Hành Lang Rune (H4). Các cổ Codex đã đo hẹp (phải hết sau U7): Lõi Rừng nhánh tây nam hàng 18; Chân Núi cổ bắc vũng dung
  nham cột 23 + chỗ nối lưỡi dung nham (38–41, 8–11); Đèo Gió nhánh đông bắc cột 58; Đỉnh Dung Nham đường vòng cột 25 + lối nam;
  Vịnh Đắm Tàu nền trước miệng hầm hàng 29; Hành Lang Rune hành lang chính cột 16, nhánh tây nam hàng 26; Điện Phong Ấn vòng
  đông hàng 15; Đường Hầm Cổ nhánh tây nam hàng 21–22; Hầm Mộ Rune nhánh tây nam hàng 27, nhánh giữa hàng 28; Thác Rêu nhánh tây
  nam hàng 29; Thung Nấm đầu cầu cột 27.
- H7 Ảnh kiểm: `so-do-kiem` (không phải `so-do` sạch) tô túi phụ bằng lớp sọc mảnh + nhãn "phụ" để người vẽ biết đâu là đường
  phụ 4 ô; `so-do` giữ sạch như cũ.
- H8 Kiểm (thêm vào `newmaps_metrics.py` hoặc file tách, mọi map trừ 4 map khóa): C15 thin4 = 0 (H1); C16 thin5_main = 0 (H2);
  C17 cầu chính ≥ 5 / phụ ≥ 4 (H3); C18 mép chung ô đi được trùng + miệng đất 5×5 (H4); C19 Thác Rêu cột 38–40 (H6). In số theo
  map. atlasCheck vẫn "no new problems"; chuỗi lệnh chạy 2 lần md5 y hệt; 4 map khóa md5 terrain không đổi so với HEAD.
- PHẢI THẤY (reviewer, `so-do-kiem` + `atlas.png` + `sheet.png`): 1. không còn khe/eo 1–3 ô nào trên đường đi ở 36 map; 2. dáng chính
  map cũ còn nhận ra so với sơ đồ U6 (sông, hồ dung nham, cao nguyên, hầm ở đúng chỗ); 3. túi phụ có sọc trên so-do-kiem, ít và là
  ngõ cụt; 4. atlas: đường và nước liền qua mép chung, Thác Rêu ↔ Rừng Sâu, Thung Nấm ↔ Bìa Rừng, Điện Phong Ấn ↔ Hành Lang Rune
  khớp; Rạn San Hô lối tây/nam là bãi đất.
- Ngưỡng: mọi kiểm H8 ✅ + reviewer ≥ 7,5 (như U6), không PHẢI SỬA.
- Sau U7: Chỉ đạo sinh lại `A-map/` (so-do, so-do-kiem, atlas, md: thêm dòng ô nước/ô đường ở mép chung và ghi chú "đường chính
  ≥ 5 ô, sọc = phụ 4 ô"), ghi mục "Cập nhật 2026-12-13" vào PROMPT.md (map có sơ đồ đổi, mỗi map BỊ CHẶN được 3 lần thử mới).
