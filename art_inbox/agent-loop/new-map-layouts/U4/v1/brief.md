# Brief C — U4 v1 (Thành Đèn Tắt, 5 map)

Đọc: docs/agent-loop/new-map-layouts/design.md §A, §B4, §C, §E (KHÔNG đọc PROGRESS.md). Tham khảo plan đã đạt:
docs/maps/atlas/plans/zone_sleepless.json (U3, 8,0), zone_turtle.json, zone_storm.json; công cụ scripts/art/map2d/newmaps*.py.

Việc: viết docs/maps/atlas/plans/zone_darklamp.json (5 map của §B4, zone_darklamp, đúng vị trí/cỡ/lối ra/vật mốc/quái của bảng),
chạy lệnh A để sinh lại 4 file. Lối map_turtle_crown (T3) E → map_darklamp_clock (L1) W y12 phải nối (plan zone_turtle đã có exit
tới L1 thì tự nối; chưa có thì thêm vào zone_turtle.json, không đổi gì khác của T3).

R = art_inbox/agent-loop/new-map-layouts/U4/v1 (thay cho docs/agent-loop/.../shots/<U> trong lệnh của design §A):
  py scripts/art/map2d/atlas.py && py scripts/art/map2d/newmaps.py && npx tsx scripts/maps/atlasCheck.ts
  py scripts/art/map2d/newmaps_metrics.py --report <R>/metrics.json
  py scripts/art/map2d/blockout.py --out <R> --draft docs/maps/atlas/maps_draft.json --new docs/maps/atlas/maps_new.json --atlas docs/maps/atlas/world_atlas.json --sheet
Không chạy npm run check (checker làm). Chạy lệnh A 2 lần, so hash 4 file sinh phải y hệt.

Bài học U1–U3 (reviewer đã đánh trượt vì những lỗi này — tránh từ vòng 1):
1. Hình phải đọc được ngay trên sheet.png: khối nhà là chữ nhật rõ (L1 ≥ 6 khối giữa phố), quảng trường tròn thật (L2 ≥ 15 % ô).
   Đừng để mọi thứ thành hành lang thẳng hay thang ngang đều nhau.
2. Màu nước darklamp (84,156,214) đã có trong blockout.py; kênh/hào/biển phải tách rõ khỏi khối chặn trên sheet.
3. Năm map phải khác dáng nhau (C9 Jaccard < 0,5) VÀ khác dáng các map khu khác; tường thành L3 phải chắn toàn chiều cao trừ 1 cửa 5 ô.
4. L5: biển ≥ 35 % ô, 3 tầng cao thật (plateau lồng nhau, rim8 có sẵn), đường xoắn lên bằng bậc `s` ≥ 3 rộng, tầng không thành vòng đồng tâm cân đối tuyệt đối.
5. Vật mốc ≥ 3×3 (≥ 4×4 ở map boss), ≤ 4 ô từ đường chính; so-do sạch (vật mốc vẽ là đất, cầu vẽ là nước) — công cụ đã làm, đừng đổi.
6. Tránh góc chặn trống lớn không lý do: lấp nhà, sân sau, ngõ có rương.
7. Không sửa newmaps_metrics.py ngưỡng; mỗi file ≤ 300 dòng; comment tiếng Anh; LF.
8. Nếu OSError 22 khi ghi json (khóa file tạm trên Windows): chạy lại lệnh, ghi vào báo cáo.

Tự kiểm: atlasCheck "no new problems"; metrics "all checks ok"; PHẢI THẤY 1–5 của §B4 (tự mở sheet.png + atlas.png xem);
git diff --stat content/ rỗng. Không commit.

Báo cáo ≤ 15 dòng: file đổi (số dòng), self-check, PHẢI THẤY 1–5 từng mục, lệch so với §B4 kèm lý do.
