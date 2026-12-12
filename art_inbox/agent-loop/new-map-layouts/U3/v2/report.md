# U3 v2 coder opus (Chỉ đạo dán từ hand-back)
Files: plans/zone_sleepless.json (202: hill, gate, village, shade vẽ lại), blockout.py (298: nước sleepless (112,120,228), darklamp (84,156,214)), newmaps_paint.py (115: plateau rim8), 4 file sinh.
Self-check: atlasCheck "no new problems"; metrics all ok, C9 max gate–hill .48; walk .442/.436/.508/.397/.403; lệnh A 2 lần y hệt; tsc sạch; content/ rỗng.
Mục 0–5 ✅ (đã xem sheet). Lệch: hill vật mốc (23,14) boss (30,16), suối nam y24–26; shade 4 ngõ có rương + 2 ngõ có node (A1 tối đa 5 rương), 3 cover.

## reviewer (U3 v2)
ĐIỂM: 8,0 / 10. Đạt: V1–V5 và PHẢI THẤY 1–6 đều ✅ (khung ngưỡng = mọi kiểm ✅). §C 1–11 ✅ theo metrics.json (C9 max 0,48 gate-hill).
Lỗi nhẹ (không chặn): 1. village nước 0,305, sát ngưỡng 0,30. 2. hill: vòng bầu dục đồng tâm khá cân, cầu/cửa bậc là khối chữ nhật bo góc. 3. shade: vài túi chặn lớn trong vòng S nhìn trống.

## checker
- Bước 1 ĐỎ: `py scripts/art/map2d/atlas.py` lỗi OSError [Errno 22] Invalid argument khi ghi docs/maps/atlas/world_atlas.json (atlas.py dòng 184). Chưa chạy newmaps.py / atlasCheck.ts.
- Bước 2 XANH: newmaps_metrics.py exit 0, "all checks ok", đã ghi metrics-checker.json.
- Bước 3 XANH: git diff --stat content/ rỗng.
- Bước 4 chưa chạy (dừng ở lỗi bước 1).
