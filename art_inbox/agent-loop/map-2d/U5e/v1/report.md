# U5e v1 — báo cáo coder (Chỉ đạo dán từ hand-back)
- logic/map2d/pack.ts (mapId, objects; brokenSeal tùy chọn), bind.ts mới; test map2dBind.test.ts mới + map2dPack thêm ca. PackView / pilot chưa vẽ objects.
- scripts/art/map2d: objects.py, objects_report.py, copy_objects.py mới (chép qua manifest; bỏ đế / quầng, vá nắp rương bạc); export.py, profiles.py, forest_deep.json, styles + assets/forest.json, README. tools/map2d: trial.ts (phím B mở / đóng vật), trialObjects.ts mới. docs/ASSET_TODO.md.
- #1 ✅ vitest map2d + adventure + forestDeep 267/267 · #2 ✅ 13 đối tượng, 22 ảnh, thiếu 0, 776 file · #3 ✅.
- Đỏ: bỏ kiểm mapId → 1 fail; id lạ → 1; thiếu trạng thái → 8; objectProblem → 3.
- Rừng Sâu: 756 PNG cũ khác 0, thêm 21 vat/obj-*; terrain --check 0. Góc thử 161 khác 0. Pilot U3: 24 PASS / 0 FAIL, RTX 2060 144 FPS (không chạy low, gameForest classic).
- Cả 22 ảnh là art game tạm; suy ra từ một ảnh: gate_vines open, gate_boulder closed / open, exit_south locked; gate_vines closed lặp ×3; spring / npc / lore / mốc một trạng thái.
- Yếu về hình (chấm ở U5h): cổng đá đóng như 4 quả bóng; dây leo mở gần như không thấy; cổng vòm nhìn thẳng trên lối ngang; rương viền đậm; hầm gỗ làm mờ cạnh cắt; portal bật hạ sáng 0,65.
- Hở: bind không so chan với vị trí maps.json (gói cũ sau khi dời vật không bị phát hiện).
- Chạy lại: copy_objects.py --scene S → tone.py ... --scene S → export.py --scene S --out G → objects_report.py --scene S --pack G --out R
