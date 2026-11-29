# Research U5 — ghép trọn Rừng Sâu (Explore sonnet, 2026-11-29) — Chỉ đạo ghi từ câu trả lời, rút gọn
Chưa mở ảnh, chưa chạy test.

## 1. Đối tượng `map_forest_deep` (64×36, ô 40, corruption 18)
12 nhóm quái (`g_f2_elite` có gift, `g_f2_a`…`g_f2_j`, `g_f2_sleep`); 8 loài trong pool (wolf_alpha chỉ ở elite,
forest_wolf, thorn_sprout, bramble_boar, ember_fox, gale_sparrow, mossling, dew_frog). Rương 3 (`chest_f2_hidden`,
`_vines` bạc, `_boulder` gỗ). Cổng 2 (`gate_f2_vines` 30,5 4×1 NATURE; `gate_f2_boulder` 6,29 6×1 EARTH, tường nứt).
Lối ra 3 (`exit_f2_west`, `_east` khóa guardian, `_south` tunnel). Spawn mặc định (2,21) + 3 spawn_from_*.
Mỗi loại 1: portal (3,23), `cover_f2_a` (10×8), `spring_f2`, `npc_f2_shrine`, `lore_f2_pond`, prop `prop_adv_lm_f2`.

## 2. Art (gốc `art_inbox/.codex/map-2d/`)
- Nền `nen-rung-sau/chon/nen-4096.png`: chủ dự án đã nhận. Đường bắc 3,4–3,9 ô, nhánh nam 3,9, cổ khu ẩn chìm; phóng 2,46×.
- Quái: đủ ảnh 8 loài. forest_wolf, bramble_boar ở `quai-map/chon/` (boar quay trái); `quai-map-2/chon/quai/` lượt 1
  (wolf_alpha, thorn_sprout, mossling hơi sáng; chủ dự án coi như nhận 22:00 hôm 28), lượt 2 (ember_fox, gale_sparrow,
  dew_frog; Codex tự chấm đạt) **chưa được soát / chưa được nhận**.
- Vật: `chang-2/asset/` (cây, bụi, đá, hoa, sỏi, lau, sen, bờ đất, cầu 3 mảnh, cổng vòm, vách, phong ấn, phủ khu ẩn).
  Bộ cầu vẽ cho góc thử, chưa kiểm vừa 2 chỗ vượt (bắc ~5×3,4 ô; chính ~6×4 ô). `phu_khu_an` 11,2×7,2 so cover 10×8.
- Thiếu dáng map 2D: rương mở + 3 hạng; cổng NATURE và tường nứt EARTH (đóng / mở); 3 lối ra + khóa; suối; NPC; bia lore;
  portal tắt / bật; landmark. Tạm dùng được ảnh game cũ (`adv_map_*`, `forest_exit_*`, `adv_portal_*`, `adv_gate_*`…),
  chưa qua tông 2D.

## 3. Chỗ nối kỹ thuật
- Gói cần: `mapId`, liên kết piece ↔ {loại, id}, ảnh theo trạng thái, nhiều cổng + lối ra khóa (hiện chỉ một `brokenSeal`,
  `walk/walkOpen`, `walk.seal`, `hiddenArea`); sửa cùng export.py, profiles.py, walk.py, hồ sơ cảnh. zod bỏ khóa lạ.
- Quái trong game động (seed + pool, defeated, sleep, nhãn, biến thể, cỡ, tầm chạm) → không nướng vào gói / lưới.
- Renderer: bọc PackView thành `MapRenderer` (enter/ready bất đồng bộ, frame, chestHint, warp, screenOf, overlayScale = null,
  snapCamera, hide, suspend, leave, dispose); thêm trạng thái vật, nhãn, sparkle; nhánh mới trong `RendererSwitch`.
  Camera game chừa HUD → gói phải vẽ dư viền.
- Va chạm 100 % từ maps.json theo ô 40 px (`logic/maps.ts`), dùng ở AdventureScene.ground, trip.placeAt,
  simulate.settleWalker, mapProblems, ui/exploreVm (bản đồ nhỏ). Lưới 10 px của gói luật game không biết.
- `forest_deep_blockout.py` giữ vị trí maps.json trên sơ đồ có đất / suối / cầu **mới**; chưa có phép kiểm đối chiếu
  terrain hay vị trí với tranh đã vẽ. Gói tỷ lệ 40 px/ô, map trọn 2560×1440.
- Save phụ thuộc bố cục: run.x/y; explored[mapId] (khối 4×4 ô); arriveX/Y phải khớp spawn. Theo id: openedChests/Gates/Exits,
  foundSecrets, litPuzzles, loreFound, activePortals, defeated/beaten. settleWalker chỉ kiểm đứng được, không kiểm tới được.

## 4. Ràng buộc
094 (giữ id / số lượng / hành vi; classic + 2.5D vẫn chạy; test bản sao save); 093 chưa vào; 046; 048. LESSONS: mọi asset
qua tone.py, chụp mọi trạng thái, soát bóng từng loại. Gần 300 dòng: start.ts 299, mapView.ts 295, AdventureScene.ts 292,
maps.ts 290. Gói ngoài git (34 MB cho góc thử); bản build không được chứa art_inbox. Test ghim dữ liệu:
adventureMapScene (save cũ ô 40,11), adventureBuilderSaves, adventureMaps, adventureArt, fixtures/adventure-saved-ids.json.
`diorama/contracts.ts` (2.5D) có tọa độ cứng.

## 5. Cần chủ dự án quyết (trước design)
1. maps.json theo tranh mới, hay 2D có lưới + vị trí riêng. 2. Ô 40 px hay lưới 10 px. 3. Art thiếu: vẽ mới hay tạm ảnh
cũ; quái lượt 2; quái quay trái / phải; phong cách heo + Sobi. 4. Bật 2D bằng gì; U5 có vào bản đóng gói không.
5. Save cũ: explored; vị trí rơi vào túi kín. 6. Đường bắc hẹp / độ mềm nền; tha hóa.

## Gợi ý tách (chưa phải thiết kế)
a) soát art; b) schema gói mang id + nhiều trạng thái; c) hồ sơ cảnh 64×36, xem ở trang thử; d) vùng đi + vị trí + test
save bản sao (sau câu 1); e) MapRenderer 2D; f) quái động + trạng thái rương / cổng / lối ra / portal; g) đóng gói, FPS Electron.
