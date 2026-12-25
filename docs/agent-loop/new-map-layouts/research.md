# research — new-map-layouts (Chỉ đạo tự soạn từ số liệu đã đo, không gọi agent R)

## 1. Mẫu tốt nhất
- Rừng Sâu `map_forest_deep` (64 × 36, đã duyệt bản 2D): bố cục chuẩn. Sơ đồ: `art_inbox/.codex/tron-bo-adventure/tham-chieu/so-do-rung-sau.png`.
- Định dạng map: `content/adventure/maps.json`, schema `content/schemas/adventure/maps.ts` (`mapsFileSchema`). Trường: id, zoneId, nameVi, corruption, tile, cols, rows, terrain[], spawn, spawns[], portal, exits[], props[], groups[], chests[], nodes[], gates[], covers[], puzzles[], springs[], npcs[], lore[], scene.
- Ví dụ đối tượng (map_forest_edge): exit `{id,x,y,w,h,to,arriveX,arriveY,lock:"guardian",facing,kind:"trail",arrive}`; chest `{id,x,y,table,type}`; cover `{id,x,y,w,h,look:"canopy|rock|roof"}`; gate `{id,x,y,w,h,element}`; spawns `{id,nameVi,x,y,facing}`; node `{id,x,y,kind:"herb|ore",table}`; spring `{id,x,y}`; lore `{id,x,y,textVi}`; npc `{id,x,y,event}`; group `{id,x,y,kind,pool:[{weight,enemies[]}],gift?}`.
- Ký tự terrain: đi được `.,=^sc` (`,` đường, `.` đất, `c` rêu, `^` cao, `s` bậc, `=` cầu); chặn `F` vách, `#` khối, `~` nước (dung nham ở Núi), `w` thác.

## 2. Số liệu map hiện có (đếm từ maps.json)
| Loại map | Cỡ | Nhóm quái | Rương | Khác |
|---|---|---|---|---|
| Chính (vào khu, giữa) | 64 × 36 | elite 1 + normal 10–21 | 4–5 | cover 1, gate 1–2, spring 1, npc 0–1, lore 1, node 0–2, portal |
| Trùm khu | 48 × 27 (cove 64 × 36) | boss 1 + normal 8–9 | 3–4 | cover 1, gate 0–1, spring 1, lore 1 |
| Khu phụ (bí mật / thử thách) | 72 × 40 (marsh 80 × 45) | subboss 1, elite 1, special 1–2, normal 11–14, mutant 1 | 4–5 | puzzle 0–2, node 1–2 |
- Lối ra rộng 1 ô × 2 hoặc 2 × 1 (cạnh đông/tây h=2, bắc/nam w=2), kind: trail, tunnel, shore, stairs; lock "guardian" ở lối sau trùm / tinh anh.

## 3. Ràng buộc
- `mapIssues` (`src/areas/adventure/logic/maps.ts:176`): lối ra tới được; lối khóa guardian xa spawn hơn tinh anh / trùm (khoảng cách thẳng); điểm đến không bị chặn / không trên nhóm quái; spawn đi được; khu che không che guardian; exit, portal, guardian không nằm sau cổng nguyên tố. Không kiểm id quái.
- Đại bản đồ: `docs/maps/atlas/world_atlas.json`, `scripts/art/map2d/atlas.py` (POS, OVERRIDE), `atlas_carve.py` (carve A*, usable), `scripts/maps/atlasCheck.ts`, `scripts/art/map2d/blockout.py --draft --atlas`. `MAP_2D_STANDARD.md` luật 12: map kề chung cạnh, lối ra trùng ô lưới chung.
- Rừng Sâu khóa (không thêm lối ra). Map dưới đất (mine, tunnels, crypt) là tầng riêng.
- Đường chính rộng ≥ 4,5 ô (CHUAN-CHUNG §3.6, sơ đồ cũ dùng đường 5 ô).

## 4. Đại bản đồ hiện tại (x, y, cột × hàng)
- Rừng: hollow (0,9,64×36), falls (64,5,72×40), marsh (136,0,80×45), edge (0,45,64×36), deep (64,45,64×36, khóa), heart (128,45,48×27).
- Biển: beach (216,0,72×40), reef (288,0,72×40), cove (252,40,64×36).
- Núi: foot (176,45,64×36), pass (176,81,72×40), peak (248,94,48×27).
- Tàn Tích: gate (232,121,64×36), hall (296,121,64×36), sanctum (360,125,48×27).
- Chỗ trống: đông của reef (x ≥ 360, y 0–40); đông của cove (x ≥ 316, y 40–94); nam rừng (y ≥ 81, x 0–176); nam Tàn Tích (y ≥ 157); đông sanctum (x ≥ 408).

## 5. Khu mới (docs/ADVENTURE_STORY_MAP_PROPOSAL.md §4)
- Đảo Mai Rùa (Đất, bậc 4, trùm Cự Thạch Mọc Rễ): khu bí mật Hốc Hóa Thạch, thử thách Vực Sạt Lở.
- Đỉnh Giông Trôi (Sấm, bậc 4, Chim Bão Mù): Tổ Mây, Cột Thu Lôi.
- Thung Lũng Không Ngủ (Bóng tối, bậc 5, Bướm Đêm Mất Ngủ): Làng Mộng, Rừng Bóng.
- Thành Đèn Tắt (Ánh sáng, bậc 5, Kẻ Nuốt Đèn): Thư Viện Chìm, Tháp Hải Đăng.
- Khu cũ: Thành Chìm (Biển, bí mật, vào khi triều rút), Hang Xoáy Nước (Biển, thử thách), Xưởng Tượng (Tàn Tích, thử thách).
- Quái theo khu: `art_inbox/.codex/tron-bo-adventure/C-quai/quai.csv` (key `enemy_<key>` trong nhóm nháp; quái mới chưa có trong enemies.json).
- Vật mốc đề xuất từng map: `art_inbox/.codex/tron-bo-adventure/D-khu-moi/KHU-MOI.md` §2. Vibe khu: §1 cùng file.

## 6. Khoảng trống
- Chưa có công cụ sinh terrain cho map mới (atlas.py chỉ nắn map cũ). Chưa có zone id cho 4 khu mới. atlasCheck chỉ đọc maps_draft.json của map cũ.
