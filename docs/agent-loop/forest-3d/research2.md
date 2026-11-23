# forest-3d giai đoạn 2 — research R3 (Explore sonnet, 2026-11-23) + bảng màu đo (Chỉ đạo)

Gốc `D/` = `src/areas/adventure/scene/diorama/`.

## 1. Vật môi trường còn là thẻ ảnh / ảnh cuộn khi geo=1
| Vật | Nơi tạo | Ảnh | Map | Ghi chú |
|---|---|---|---|---|
| Vách cao nguyên (dải lặp + 2 đầu) | D/details.ts:35 `buildCliffs` (gọi dioramaView.ts:149, không theo geo) | adv_map_forest_edge_cliff(+_end_l/_r) | edge 133 ô cliff, deep 120, hollow 163, falls 348 | THẺ |
| Bậc đá | details.ts:131 `buildStairs` (crop edge_stairs) | adv_map_forest_edge_stairs | edge 1, hollow 1, falls 2 (deep có `s` nhưng 0) | THẺ |
| Thác | D/waterfall.ts ~120 (shader) | crop edge_waterfall cuộn 50 % (`uHas`) | falls (10 ô `w`) | gần như code; bụi nước, bọt, cầu vồng, cá = VFX giữ |
| Rào gai cổng nguyên tố gate_* | dressThings.ts:205 + barriers.ts `buildBarrier` (2 cụm thẻ/ô + gai nón 3D) | adv_gate_fire/nature/dark/water | edge 6 ô, hollow 3, marsh 2, heart 2, deep vines | THẺ |
| Rào lối ra khóa guardian | dressThings.ts:183–195 | adv_map_forest_exit_bramble | edge east, deep east, heart next | THẺ |
| Lối ra mở (vòm, hầm gỗ, bờ đá) | dressThings.ts:183–200 | exit_arch / _log_tunnel / coast_exit_stepping_stones | 14 lối (edge 2, deep 3, heart 3, hollow 2, falls 3, marsh 2) | THẺ; vầng vàng = VFX giữ |
| Cổng đá nứt / vinewall | dressThings.ts:205+, 218–232; vết nứt cracks.ts (canvas) | mountain_exit_boulder(+_broken), forest_exit_vinewall(+_open) | deep (gate_f2_boulder 6×1, gate_f2_vines 4×1), falls (gate_n2_boulder 3×1) | THẺ |
| Vật mốc prop_adv_lm_* | dressThings.ts:130–160 (+ LANDMARKS ~30) | f2 Vòng đá (11,4) 3×2 · f3 Cây khô (21,12) 4×4 · n1 Nấm (38,18) 3×3 · n2 Gốc cổ (26,31) 3×3 · n3 Chòi (51,39) 3×3 | 5 map (edge đã có grove) | THẺ; glow/lamp/bào tử = VFX giữ |
| Cây/bụi tha hóa (`Foot.bad`) | dressTrees.ts:116 corrupt_* | adv_map_forest_corrupt_* | heart 16/766 chân, marsh 313/1590 | **geo KHÔNG đọc `bad`, sick/treeTint/chill** → mất tha hóa |
| Sậy | dressThings.ts:127 reedCard | canvas | marsh nặng (reeds 2.4), falls/hollow ít | geo bỏ thẻ sậy nhưng kit KHÔNG có sậy → marsh mất sậy |
| Nốt tài nguyên, suối, bia lore, bàn thờ, cổng về, brazier, guồng | dressThings.ts:204 `thingArt` + `put` | adv_node_*, spring_forest, lore_stone, shrine, portal, puzzleArt | mọi map 3–6 cái | THẺ (NPC = nhân vật → sprite giữ) |
| Nấm nhỏ mép rừng | mushrooms.ts | prop_adv_forest_mushroom | hollow | geo đã thay bằng kit mushroom |
Đã code / đã 3D: cầu (decks), nước, đất, mái cover (canopyGeo), rương (chestObject), cỏ/hoa (kit). Decor `scenery` = 0 ở cả 6 map.

## 2. Từng map (ảnh master 64 px/ô đủ cả 6)
| Map | Ô | Terrain | Elev | Cover | Vật mốc | Cổng / lối ra | Tha hóa |
|---|---|---|---|---|---|---|---|
| edge | 64×36 | # ~ , . F ^ = | 101 ô | cover_f1_a 49,23 10×8 | Sồi f1 (46,6) 3×3 (khung A dùng grove) | gate_f1_bramble 4,6 6×1 FIRE; east (63,20) guardian, north (36,0) | 10 |
| deep | 64×36 | # F ~ ^ , . s c = | 66 | cover_f2_a 51,24 10×8 | Vòng đá f2 (11,4) 3×2 | gate_f2_vines 30,5 4×1, gate_f2_boulder 6,29 6×1; west, east guardian, south tunnel | 18 |
| heart | 48×27 | # , . | — | 28,3 9×6 | Cây khô f3 (21,12) 4×4 | gate_f3_shadow 9,18 DARK; shrine (23,5); west, north, next guardian | 30 (corrupt r12, ink r6) |
| hollow | 64×36 | # ~ F ^ . , = | 138 | cover_n1_a 6,17 14×9 | Nấm n1 (38,18) 3×3 | gate_n1_bramble 54,27 FIRE; brazier (47,28),(55,15); south, east | 15 |
| falls | 72×40 | # ~ F ^ . , = w s | 370 (rise 1,45) | 53,5 13×4 | Gốc cổ n2 (26,31) 3×3 | gate_n2_boulder 8,29; west, south shortcut, east | 20 |
| marsh | 80×45 | # . ~ , = | — | 28,8 8×7 | Chòi n3 (51,39) 3×3 | gate_n3_water 40,35; guồng (45,21); west, east shore | 35 (corrupt r40 share .24 rim) |
Số chân placeFeet: edge 944, deep 999, heart 766, hollow 978, falls 1286, marsh 1590.

## 3. Kit + contract geo hiện có
Kit (variants.ts KINDS): oak, pine, canopy, bush, fern, mushroom, rock, grass, flower, stump, log, lily, chest, grove. contracts.ts: `geoTrees`, `geoLandmark`, `geoGrove` CHỈ có ở map_forest_edge; 5 map kia dùng `trees` cũ. placeRules CEILING [∞,0.7,1.9,3.2], REACH 1.2.

## 4. Bật geo trong game
`ViewOpts.geo` (viewTypes.ts:13) cố định lúc tạo view; `DioramaRenderer.optsOf` (dioramaRenderer.ts:129) KHÔNG đặt geo → game luôn thẻ. rendererSwitch.ts:42 `wants()`: view=diorama + zone_forest + có CONTRACTS[id] + sessionLimit ≠ classic. Bật theo map: thêm `geo` vào optsOf + cờ trên contract (vd `geo?: true`) hoặc cài đặt.

## 5. Bảng màu đo toàn map (Chỉ đạo chạy scene_spec.py, `docs/maps/diorama/spec/map_forest_<id>_full.json`; ảnh `art_inbox/agent-loop/forest-3d/D2/ref_<id>_full.png`)
| Map | cỏ | đất | nước | tán tối / giữa / sáng | đá | mực |
|---|---|---|---|---|---|---|
| edge | #c4d05f | #f6d184 | #addad2 | #284026 / #314c2b / #557437 | #878c7e | #061806 |
| deep | #abc258 | #f4d18a | #59b1c4 | #183d2b / #285638 / #417547 | #606557 | #021606 |
| heart | #999f7a | #eec985 | — | #234432 / #2b5136 / #3e6b45 | #596452 | #031912 |
| hollow | #90bd3d | #f4ca79 | #44b8df | #245d3f / #2b7348 / #509240 | #5d6156 | #0c291e |
| falls | #8aac54 | #f2cc87 | #7ab6bd | #193b2a / #245038 / #3a6a42 | #8d9185 | #07231b |
| marsh | #a9c67b | #edce93 | #82ccdb | #34624e / #3a6f58 / #5b8b6e | #5a6760 | #092b28 |
(Bảng màu khung A edge cũ trong geo/palette.ts đo trên crop khung A; số toàn map khác — designer chọn cách dùng: palette theo map.)

## 6. Khoảng trống
Chưa có khối 3D: vách/bậc đá, thác không ảnh, gai bụi rào, vòm lối ra / hầm gỗ / bờ đá, cổng nứt / vinewall, 5 vật mốc, sậy, biến thể tha hóa (bad/sick/chill), nốt tài nguyên / suối / bia / bàn thờ / cổng về / brazier / guồng. Palette chỉ có 1 (edge khung A).
