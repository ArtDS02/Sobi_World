# U5g v1 — quái động + nhãn + gợi ý (map-2d, Rừng Sâu)

File đã sửa:
- src/areas/adventure/scene/map2d/objectLayer.ts (MỚI): vẽ nhóm từ trạng thái game mỗi khung (vị trí, quái đã chọn, defeated ẩn, Zzz, nhãn, cỡ theo hạng, bóng, tint, aura) + sparkle rương.
- map2d/map2dRenderer.ts: dùng ObjectLayer, chestHint thật, hook `objects()`; PackView.ts: tham số `monsters=false` ẩn quái nướng sẵn.
- logic/map2d/foes.ts (MỚI, thuần) + pack.ts: `species` tùy chọn ở `pack.monsters`; mảnh gói dùng khi quái chọn đúng loài nướng tại chỗ, còn lại dùng ảnh map của game (manifest).
- scene/foeMarks.ts (+`chestSparkle`), scene/mapView.ts (dùng `chestSparkle`, export `CORRUPTION_TINT`; 295 dòng, không thêm; classic y nguyên hành vi).
- scripts/art/map2d/export.py (xuất `species`; scene.json của gói được vá tay thêm `species`, ảnh không đổi).
- scripts/maps/map2dFoeStep.ts (MỚI) + map2dDeep.ts (bước `foes`); tests/unit/map2dFoes.test.ts (MỚI).

Tự kiểm: npm run typecheck sạch; eslint file đã sửa sạch; vitest tests/unit/map2d* xanh; npm run guard OK; mọi file <= 300 dòng.
Script (ANIM_GPU=high, đủ 12 bước, PASS hết, 0 lỗi trang): P1/P2/P3/P13, edge x3, battle_and_back, leave, back, noflag (U5f vẫn PASS) + 5 bước U5g.

Hợp đồng §B7:
- #1 ✅ dựng: 12 nhóm lệch 0,0 ô so groupPosition (in từng nhóm); đánh g_f2_a -> `fighting`=defeated=map_forest_deep/g_f2_a, nhóm ẩn sau khi về, 11 nhóm còn.
- #2 ✅ dựng: g_f2_sleep zzz=true; g_f2_elite nhãn hiện, ribbon "Tinh Anh" (đứng cách 2,5 ô).
- #3 ✅ dựng: chạm + Space -> engage g_f2_a, cùng luật/ id với classic (foeInReach dùng chung, run.fighting = khóa g_f2_a).
- #4 ✅ dựng: cách rương chest_f2_hidden 1,2 ô alpha tối đa 1 (gần), 0 (xa, ở spawn).

Số đo: fps idle 143,7 / đi 142 — adapter ANGLE NVIDIA GeForce RTX 2060 (ANIM_GPU=high). Ảnh: art_inbox/agent-loop/map-2d/U5g/v1/shots (u5g_sleep, u5g_elite, u5g_chest_hint, u5g_after_battle).

Chưa chắc / bỏ qua: chưa xem ảnh bằng mắt (chỉ số liệu); ảnh quái game (không phải mảnh gói) chưa qua tone.py nên có thể lệch tông với tranh (loài ngẫu nhiên theo pool; 8/12 nhóm lần chạy này dùng mảnh gói, 4 nhóm dùng ảnh manifest `enemy_forest_wolf`) — nên ghi docs/ASSET_TODO.md nếu duyệt thấy lệch. Không bật LOD fps thấp (--fpsOnly ANIM_GPU=low) trong lượt này.

## checker (Chỉ đạo ghi; checker haiku kẹt chờ nền, đã dừng)
- npm run check XANH: 222 file / 2786 test (157 s), EXIT=0.
- export.py xuất lại gói (thay bản vá tay): mã 0, walk check 30 chỗ / 0 hỏng, 163 s; scene.json 12 quái / 12 có species.
- vitest tests/unit/map2d sau khi xuất: 6 file / 83 test xanh. File dài nhất: mapView.ts 295, map2dDeep.ts 275.
