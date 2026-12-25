# U1 v2 coder opus (Chỉ đạo dán từ hand-back)
Files: blockout.py (298 dòng; so-do: vật mốc = đất, `=` = nước, không nhãn; sheet/atlas/so-do-kiem: cầu màu gỗ, vật mốc khối hồng + nhãn), newmaps_paint.py (plateau `regs`), plans/zone_turtle.json (vẽ lại T1, T2, T5), README, file sinh.
Self-check: lệnh A 2 lần y hệt; atlasCheck "no new problems"; tsc 0 lỗi (main + scripts); content/ rỗng; file ≤ 300 dòng.
§C: walk T1 .439 T2 .45 T3 .347 T4 .378 T5 .394; C9 max .474; all ✅. Mục 1–6 ✅ dựng (đã mở sheet, atlas); 7 ⏳ (U4).
Lưu ý: C4 của newmaps_metrics cho qua node bị vây (herb_t1_a) mà atlasCheck bắt; đã dời node, chưa sửa script. T5 vực chéo dần (trên gần dọc, dưới ~45°).

## checker
- Bước 1 atlas/newmaps/atlasCheck: no new problems (exit 0).
- Bước 2 newmaps_metrics --report: exit 0, all checks ok; C9 max .474 (map_turtle_crown / map_forest_heart).
- Bước 3 git diff --stat content/: rỗng. Status docs/maps/atlas + scripts/art/map2d: có thay đổi (đã liệt kê).
- Bước 4 npm run check: typecheck, lint, guard, assets:check xanh. Test: 2 fail trong simulation.test.ts (đỏ sẵn, timing "under 3 s"); chạy lại 4 file đỏ sẵn: 4/4 file, 40/40 test pass.
- Kết quả: XANH (sau rerun đỏ sẵn). Tổng test full run: 2885/2887 pass.

## reviewer
ĐIỂM tham khảo: 8.0/10. Ngưỡng (mọi kiểm ✅): ĐẠT (xét từ sheet.png + atlas.png; §C theo metrics.json checker).
Kiểm: V1 ✅ (cầu gỗ nâu nối liền đường T1 x≈17-21 và x≈40-44, T5 (40,24)) | V2 ✅ (khối hồng + nhãn ở cả 5 map, trên atlas) | V3 ✅ (T1 3 mảng viền F, T2 sống lưng bầu dục, T3 sân tròn, T4 viền tròn + hầm, T5 vực + thềm) | V4 ✅ | V5 ✅
PHẢI THẤY 1-4 ✅ (nước T1/T2 thấy rõ, cao nguyên T2, vòng F T4, 5 dấu vàng trên atlas, Đảo đông cove).
Lỗi nhỏ, không chặn:
1. T5 (Vực Sạt Lở): 4 thềm vẫn xếp thành dải dọc phía tây, vùng đông (60,10-30) là một mảng lớn trống; thêm 1-2 mảng nhỏ/ngõ ở đông để bớt đơn điệu.
2. T1: túi nam đường chính vẫn là hành lang chữ Z; có thể thêm đường vòng phụ qua mảng giữa nối túi nam (lỗi 4 vòng 1 chỉ giải quyết một phần nhờ kênh uốn).
3. T2: dải cao nguyên chạy dọc suốt map, hai hồ nhỏ; chấp nhận được, nên thêm hốc/nhánh khi vẽ tranh.
Hình đã tự nhiên (không còn mảng chữ nhật), T3 và T4 vẫn đẹp nhất.
