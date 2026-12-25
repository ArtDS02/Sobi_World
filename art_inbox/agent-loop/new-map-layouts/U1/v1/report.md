# U1 v1 coder (Chỉ đạo dán từ hand-back)
Files: newmaps.py, newmaps_paint.py, newmaps_place.py, newmaps_checks.py, newmaps_metrics.py (new); blockout.py (--new, --sheet, zone borders); atlasCheck.ts (merge maps.json <- maps_draft <- maps_new, schema + mapIssues); plans/zone_turtle.json; maps_new.json, landmarks_new.json, world_atlas.json, maps_draft.json (cove E y17 -> T1); README. atlas.py unchanged. content/ diff empty.
Self-check: atlasCheck "no new problems"; tsc clean (main + scripts); eslint clean; command A twice byte-identical. Time A 126–152 s (blockout 117–140 s).
§C T1..T5 all ✅: walk .410/.472/.347/.378/.416 (Deep .497); C9 worst .474 (crown~forest_heart).
§B1 1–5 ✅. Not built: T1 F cracks around 3 plates (only south pocket wall); T3 E exit to Thành Đèn Tắt deferred until U4.
Schema: 2 pre-existing issues in old draft for forest_deep spawns (not new).
Chest tables reuse mountain; events event_draft_* not in content (draft).

## checker
- Bước 1 (atlas.py, newmaps.py, atlasCheck.ts): XANH, dòng cuối "no new problems"
- Bước 2 (newmaps_metrics.py --report .../metrics-checker.json): XANH, mã thoát 0, "all checks ok"
- Bước 3 (git diff --stat content/): rỗng, XANH
- Bước 4 (npm run check): XANH, exit 0; test 234/234 files, 2886/2886 tests passed

## reviewer
ĐIỂM tham khảo: 6.5/10. Ngưỡng (mọi kiểm ✅): CHƯA ĐẠT.
Kiểm: §C 1-11 theo metrics.json (checker xác nhận) ✅ | PHẢI THẤY 1-4 ✅ (T1 nước 15.7%, T2 nước 15.4% + cao nguyên/vách 18.7%, T4 vòng F + hầm xanh, atlas đủ 5 dấu vàng, Đảo ở đông cove) | V1 ❌ | V2 ❌ | V3 ❌ (T1) | V4 ✅ | V5 ✅ (T2 và T5 hơi cùng kiểu "khối chữ nhật xếp")
Lỗi:
1. V2: ở so-do/*.png và sheet.png vật mốc KHÔNG thấy (khối # cùng màu nền, không nhãn); chỉ thấy ở so-do-kiem. Sửa blockout.py: vẽ vật mốc màu riêng + nhãn nameVi trong so-do/sheet/atlas.
2. V1: T1 hai cầu (x≈17-21,y15-19 và x≈40-44,y8-12) không thấy ở so-do/sheet: kênh nước liền, đường đứt. Tương tự T5 cầu chỉ là ô xanh. Sửa blockout.py: vẽ ô `=` màu gỗ/nâu nhạt.
3. V3 T1: "khe nứt F quanh 3 mảng" chưa làm (chỉ 2 vệt F nhỏ ở túi nam) nên vùng nhấn mảng mai nứt không nhận ra. Sửa plan zone_turtle T1: thêm shape rect/ellipse viền F quanh 3 mảng (≈(8,12),(28,12),(54,24)), có khe hở.
4. T1 chỉ một hành lang chữ Z, hai kênh thẳng đứng song song như sọc; không vòng/nhánh. Sửa: kênh uốn (river 3+ điểm gấp), thêm 1 đường vòng phụ qua mảng giữa nối túi nam.
5. T5 Vực Sạt Lở: 4 thềm là 4 hình chữ nhật xếp tầng (quá vuông, vi phạm CHUAN-CHUNG §3); vực chạy gần dọc, không chéo TB→ĐN như B1. Sửa: thềm dạng ellipse/plateau lệch, so le, bậc bẻ theo vực chéo.
6. T2 Sống Lưng Rùa: cao nguyên là một hình chữ nhật dài viền F thẳng; sửa: đường viền gấp khúc/ellipse nối, thêm nhánh/hốc.
7. T3 lối E→L1 chưa có (hoãn tới U4): ghi rõ ở STATE, đảm bảo U4 thêm. Vùng nhấn T2 đầu rùa đá (52,2) 7×4 không thấy riêng (cùng lỗi 1).
Đọc độ hấp dẫn: T3, T4 tốt (vòng tròn rõ, nhấn mạnh); T1, T5, T2 còn đơn điệu/vuông.
