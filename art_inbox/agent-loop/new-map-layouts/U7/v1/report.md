# U7 · 2026-12-13 · 8,0/10 · so với 8b45fa40
41 sơ đồ có sẵn, 37 đổi 3.829 ô, 4 khóa. Không thêm map, không sửa content/. Hai lượt cuối trùng MD5 89 file.
C1–C19 đạt, probe không lệch nước, atlasCheck không lỗi mới, npm run check đạt 2.899 test. Không gặp OSError 22.
37 map mở có thin4 / thin5_main tối đa 0 / 0, 168 túi phụ (tối đa 12/map), 48 cầu chính ≥5, 1 cầu phụ 4. Mép lệch 0.
1 ✅ Không có eo 1–3 ô trên 37 map mở. Lối ≥5. Bản khóa giữ nguyên kể cả lối 4 ở Rừng Sâu.
2 ✅ Sông, hồ dung nham, hầm và cao nguyên còn đúng vị trí. Rạn San Hô mở rộng bãi tây và nam.
3 ✅ Túi 4 ô có sọc, là nhánh cụt. Sọc nhỏ khó đọc ở ảnh thu gọn, xem so-do-kiem riêng.
4 ✅ Đường, nước nối ở Thung Nấm – Bìa Rừng và Điện – Hành Lang. Thác Rêu nam 38–40 nối tranh Rừng Sâu theo H6 (terrain khóa vẫn là #).
MD5 terrain khóa (LF, không LF cuối) map_forest_edge f97af9a34ce2712fae8332ec05753011, map_forest_deep 0bdecfb18e034a944ad3ae742e711247, map_ruins_gate 8a964f372d8deb84cfc01581e1e51964, map_forest_marsh 716a63c97e44759121d6e66950f03802
- forest · edge 0, deep 0, heart 33, hollow 109, falls 144, marsh 0
- mountain · foot 135, mine 83, peak 79, pass 172, tunnels 73
- ruins · gate 0, hall 103, sanctum 69, crypt 101, workshop 43
- coast · beach 143, reef 338, cove 47, sunken 28, whirl 44
- darklamp · clock 164, fountain 123, citadel 124, library 371, lighthouse 50
- turtle · shore 81, ridge 77, crown 25, fossil 90, slide 100
- storm · landing 7, isles 125, eyrie 14, nest 134, rods 99
- sleepless · gate 103, loom 96, hill 2, village 218, shade 82
Số dòng công cụ · newmaps.py 219, newmaps_checks.py 178, newmaps_finish.py 147, newmaps_metrics.py 266, newmaps_necks.py 259, newmaps_paint.py 115, newmaps_paintable.py 146, newmaps_place.py 150, atlasCheck.ts 41, blockout.py 291, blockout_compose.py 81, atomic_io.py 35, widen.py 297, widen_water.py 158, seams.py 123, atlas.py 252, necks.py 293, paintable_probe.py 69, tao_map_md.py 241
Dữ liệu đổi · landmarks_new.json 188, locked_terrain.json 128, maps_draft.json 1974, maps_new.json 12310, world_atlas.json 734. Đã làm lại 37 cặp ảnh, atlas và 40 brief.
Bổ sung U7 · Khi làm mềm sơ đồ, ba ô cầu (39,6–8) của Chân Núi và (24,17) của Đỉnh Dung Nham bị đất lấp. Kiểm tâm ô trên cả hai bản xuất. Nếu thiếu cầu hoặc nước chạm mép, giảm bán kính làm mềm lớp nước và cầu, kiểm lại rồi mới giao. Đổi 4 sơ đồ sạch và 7 ảnh kiểm, không đổi ô terrain nào so với efcea017.
