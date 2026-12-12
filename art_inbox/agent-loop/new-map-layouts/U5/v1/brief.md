# Brief C — U5 v1 (3 map mới của khu cũ + tầng dưới đất + ghi file chắc chắn)

Đọc: docs/agent-loop/new-map-layouts/design.md §A (cả A2), §B5, §C, §E (KHÔNG đọc PROGRESS.md). Plan đã đạt để tham khảo:
docs/maps/atlas/plans/zone_darklamp.json (U4), zone_sleepless.json; công cụ scripts/art/map2d/newmaps*.py, atlas.py.
Lệnh, ràng buộc, bài học: giống brief U4 v1 (art_inbox/agent-loop/new-map-layouts/U4/v1/brief.md) — đọc file đó.
R = art_inbox/agent-loop/new-map-layouts/U5/v1.

Việc:
1. docs/maps/atlas/plans/zone_oldnew.json (tên tùy, một file) với 3 map §B5: map_coast_sunken (zone_coast, secret),
   map_coast_whirl (zone_coast, challenge, TẦNG DƯỚI ĐẤT), map_ruins_workshop (zone_ruins, challenge). Đúng vị trí/cỡ/lối ra/
   vật mốc/quái của bảng; zone id lấy đúng từ content/adventure/maps.json.
2. Lối ra thêm vào map CŨ (A2, trong maps_draft.json qua cơ chế newmaps đã có): map_coast_reef E y20 → sunken (shore);
   map_ruins_hall S x30 → workshop (stairs); map_coast_cove: miệng hang → whirl. Miệng hang là lối ra NẰM TRONG lòng map
   (như map_ruins_sanctum exit_r3_south stairs ở (24,26)): ô đi được sát vách, kind "tunnel" (schema chỉ nhận trail/tunnel/
   stairs/shore), cách nhóm boss cove ≥ 15 ô; bên whirl là lối W y20 kind tunnel. Lối không qua mapIssues thì sửa `at`, ghi lý do.
3. Hỗ trợ map dưới đất trong newmaps.py: plan `"layer":"under"` (không pos) → không đặt lên lưới chung, thêm id vào
   world_atlas.json `underground`, link tới map mặt đất bằng lối trong lòng map (mục 2) chứ không qua cạnh chung; các kiểm
   §C2/C3 bỏ qua cặp dưới đất – mặt đất nhưng vẫn kiểm điểm đến đi được và tới được (C4). blockout.py: so-do/sheet có whirl;
   atlas.png không vẽ whirl (map dưới đất) nhưng đánh dấu miệng hang ở cove.
4. Ghi file chắc chắn: mọi chỗ ghi json trong atlas.py, newmaps.py (và metrics) ghi qua một helper: ghi file tạm cùng thư mục
   rồi os.replace, thử lại tối đa 5 lần cách 0,3 s khi gặp OSError (Windows khóa file tạm → Errno 22). Không đổi nội dung ghi.
   Mỗi file ≤ 300 dòng (blockout.py đang 298: nếu cần thêm thì tách hàm ra file mới).

Tự kiểm như U4 (atlasCheck "no new problems", metrics all ok, lệnh A 2 lần md5 y hệt, content/ rỗng), MỞ sheet.png xem PHẢI
THẤY 1–3 của §B5 (mục 4 làm ở vòng sau). Không commit, không npm run check. Báo cáo ≤ 15 dòng: file đổi (số dòng), self-check,
PHẢI THẤY 1–3, lệch kèm lý do.
