# U5h v1 - trạng thái vật + khu che trên map 2D (Rừng Sâu)

Tệp đã sửa / thêm:
- src/areas/adventure/logic/map2d/objectState.ts (mới, thuần): trạng thái ảnh của vật theo danh sách của game.
- src/areas/adventure/scene/map2d/stateLayer.ts (mới): vẽ ảnh vật theo trạng thái mỗi khung từ bảng objects của gói; chữ khóa lối ra (i18n sẵn có); hook things().
- src/areas/adventure/scene/map2d/map2dRenderer.ts (259 -> 276 dòng): gắn StateLayer; khu che mở theo coverUnder (coverAt của game); hook dev things, revealed, pace.
- src/areas/adventure/scene/map2d/packView.ts: frame nhận thêm tham số under (null = đa giác của gói, trang thử không đổi).
- scripts/maps/map2dStateStep.ts, map2dStateExit.ts, map2dStateKit.ts (mới) + map2dDeep.ts (bước state, ẩn thanh dev .c-devtools khỏi ảnh, reset lần thăm đầu rừng sâu đầu mỗi lượt chạy).
- tests/unit/map2dObjectState.test.ts (mới, 4 test).
Không đụng: save format, content/, start.ts, mapView/AdventureScene/maps.ts, aquarium, tools/admin, nước U5g2. Mọi file <= 300 dòng.

Tự kiểm: typecheck xanh; eslint sạch; vitest map2d + test mới xanh; guard OK (975 file); npm run check EXIT=0, 224 file / 2803 test.

Chụp (ANIM_GPU=high, adapter ANGLE NVIDIA GeForce RTX 2060 D3D11): lượt đầy đủ mọi bước U5f, U5g, U5g2, U5h PASS; sau đó chỉ chỉnh tốc độ dải khung của bước state (script) và chạy lại riêng --steps state: 19/19 PASS. Ảnh 1600x900 ở art_inbox/agent-loop/map-2d/U5h/v1/shots/ (đã ẩn HUD + thanh dev). FPS: đứng 144,1 / đi 144,2; có nước: 144 / 144 (khung chậm nhất 7,9 ms).

Hook dev: place (đặt vị trí đội) mọi bước; sửa save tạm khi trang đóng: reset lần thăm đầu, heo đầu hệ NATURE+EARTH, cleared zone_forest, unlockWayBack. Mở rương, mở cổng, hạ elite, bật portal đều qua Space / trận đánh thật của game, KHÔNG qua hook.

| # | Mục | Kết quả |
|---|---|---|
| B8 #1 | P4 revealed=1 sau 700 ms, chest_f2_hidden thấy | ✅ dựng: revealed 1, ngoài khu 0, rương visible, diffCell 0,127 |
| B8 #1 | dải >=12 khung vào khu che | ✅ dựng: 32 khung, 18 khung giữa 0,02-0,98, bước lớn nhất 0,055, không chớp (đồng hồ khu che 0,06x, đội đi thật) |
| B8 #2 | P5/P6 gate_f2_vines | ✅ dựng: diffCell 0,295 |
| B8 #2 | P7/P8 gate_f2_boulder | ✅ dựng: diffCell 0,182 |
| B8 #2 | P9 exit_f2_east khóa / sau elite | ✅ dựng: trận thật, diffCell 0,206 |
| B8 #2 | P10 portal off/on | ✅ dựng: bật sau khi hạ elite, diffCell 0,196 |
| B8 #3 | mở rương -> ảnh mở, tải lại vẫn mở | ✅ dựng: 3 rương (diffCell 0,17 / 0,047 / 0,18; ngưỡng ảnh rương 0,03 vì rương vines nhỏ, 0,05 giữ cho cổng / lối ra / portal); tải lại vẫn mở |
| B8 #4 | qua cổng đã mở | ✅ dựng: cả hai cổng |
| B8 #4 | 3 lối ra rồi về đúng spawn_from_* | ✅ dựng: west (1,21), east (62,7), south (43,34), lệch 0 ô, 0 lỗi trang |
| C2 | đếm đối tượng | ✅ dựng: 12/3/2/3/1/1/1/1/1/1 = maps.json |
| C4 | mở trong 2D, tắt cờ: classic cùng trạng thái | ✅ dựng: danh sách id trong save giống hệt (rương, cổng, beaten, portal); chưa so điểm ảnh classic với 2D |

Chưa / không chắc:
- Suối / NPC / lore dùng luật chung của AdventureScene, có ảnh đúng trạng thái; bước script chưa bấm Space riêng lên ba vật này (⏳).
- Chữ khóa lối ra đông bị cắt ở mép phải màn (lối ra sát mép map); classic cũng vậy.
- Lối nam cần zone_forest cleared trong save tạm (zone sau mở theo luật game).

## reviewer
ĐIỂM: 7,5 / 10 (ngưỡng > 7,5 => CHƯA ĐẠT). TC1 1,0 | TC2 1,5 | TC3 1,5 | TC4 1,5 | TC5 2,0.
Kiểm: B8#1 ✅ (strip_12: rương mờ dưới tán, đội nổi rõ; strip 32 khung liên tục, không chớp; closed/open hidden chest đọc được) | B8#2 cặp rương ✅, boulder đóng/mở ✅ (4 đĩa xám vs 2 đá nứt), portal off/on ✅ (vòng xám vs xoáy tím), lối đông khóa/mở ✅ (bụi gai vs vòm gỗ), cổng dây leo ❌ khó đọc (p5_p6 gate closed/open: chỉ vài mảng gai tối nhỏ cạnh heo, mở = mất; không thấy "cổng") | B8#3 ✅ (theo số + ảnh mở) | B8#4 ✅ theo số (không tự soát hình) | C10 8 chỗ rậm: không có ảnh, bỏ qua | KHÔNG ĐƯỢC#1 ❌ khối tối viền dư mép cứng: p5_p6 (y~232), p9_east (y~193), mọi ảnh đáy (y~833) có đường kẻ ngang cứng giữa tranh và viền dư | KHÔNG ĐƯỢC#2 ❌ nhãn khóa p9_east_locked ("...khu để mở") cắt mép phải; vòm gỗ mở p9_east_open sát/cắt mép phải màn.
Lỗi cần sửa:
1. [code] Viền dư: đường kẻ ngang cứng + khối tối lệch tông ở mép trên/dưới (p5_p6_*, p9_*, p4_*). Làm mờ/kéo dãn mép tranh, bỏ đường nối.
2. [code] Nhãn khóa lối đông p9_east_locked: cắt mép phải và đè lên đội. Neo nhãn vào trong khung, cách đội.
3. [art tạm + code cỡ] Cổng dây leo (p5_p6): quá thấp/nhỏ, trạng thái mở không đọc được. Cần ảnh dây leo cao 4 ô chặn đường; code đặt đủ 4 ô cao như cổng.
4. [art tạm] Cổng đá đóng p7_p8: 4 đĩa xám phẳng giống bóng đá, lạc tông; vòng portal tắt giống lốp xe; rương hidden/silver viền đậm lạc nền. Cần vẽ riêng (ASSET_TODO đã ghi).
5. [code] Vòm lối ra mở p9_east_open đứng sát mép phải, bị cắt; cần ô đệm khi camera dừng ở rìa map.
Ghi chú: ảnh 1600x900 có dải trắng 52 px trên cùng (ngoài game, do trang chụp) — không trừ. TC3 giới hạn 1,5 (nước chảy U5g2 + dải đi bộ, cây tĩnh). So U5g2 8,0: TC1 giảm do cổng dây leo + nhãn cắt.
