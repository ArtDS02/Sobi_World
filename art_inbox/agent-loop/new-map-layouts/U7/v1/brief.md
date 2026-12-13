# Brief C — U7 v1 (cổ đường trên sơ đồ)

Đọc: docs/agent-loop/new-map-layouts/design.md §A, §C, §G, **§H** (việc chính); docs/maps/atlas/README.md; công cụ
scripts/art/map2d/{widen.py, widen_water.py, seams.py, newmaps*.py, atlas.py, atlas_carve.py, atomic_io.py, blockout.py,
blockout_compose.py}; số đo hiện tại: `py art_inbox/agent-loop/new-map-layouts/paintable_probe.py .` (gốc dự án).
Báo cáo U6 (bối cảnh): art_inbox/agent-loop/new-map-layouts/U6/v2/report.md. Không đọc PROGRESS.md.
R = art_inbox/agent-loop/new-map-layouts/U7/v1.

Việc: đạt H1–H7 cho mọi map trừ 4 map khóa (map_forest_deep, map_forest_edge, map_forest_marsh, map_ruins_gate: terrain không
đổi một ô; mở rộng LOCKED ở widen.py / seams.py); thêm kiểm C15–C19 (H8) vào newmaps_metrics.py (tách file nếu vượt 300 dòng).
- Map cũ: mở rộng bước nở tất định (widen.py / widen_water.py hoặc bước mới sau nó, ví dụ `necks.py`): nở cổ hẹp vào `#`; dải mảnh
  cụt → `#`; túi phụ theo H2. Giữ dáng chính (sông, hồ, dung nham, cao nguyên + vách, hầm, vị trí lối ra); không dời đối tượng > 2 ô.
- Map mới: sửa plan (docs/maps/atlas/plans/*.json) hoặc bước hậu xử lý dùng chung, miễn là chạy lại ra y hệt.
- H6 Thác Rêu: Rừng Sâu có `#` ở hàng 0 nhưng TRANH Rừng Sâu đã chốt có nước chạm mép bắc ở cột 38–40; nên mép nam Thác Rêu phải có
  nước đúng cột 38–40 ở hàng cuối (và hàng trong nó chỉ trong 38–40). C14 cho phép ngoại lệ đúng ô này (ghi rõ trong code).
- Có map không thể đạt một kiểm mà không phá H5 → dừng map đó, ghi lý do + ô cụ thể, không nới ngưỡng.

Lệnh A (chạy từ gốc; thêm bước mới vào chuỗi và ghi vào docs/maps/atlas/README.md):
  py scripts/art/map2d/atlas.py && py scripts/art/map2d/newmaps.py && py scripts/art/map2d/widen.py   (+ bước mới nếu có)
  py scripts/art/map2d/newmaps_metrics.py --report <R>/metrics.json
  py scripts/art/map2d/blockout.py --out <R> --draft docs/maps/atlas/maps_draft.json --new docs/maps/atlas/maps_new.json --atlas docs/maps/atlas/world_atlas.json --sheet
  (Kiểm đúng chuỗi hiện tại trong docs/maps/atlas/README.md trước — nếu khác dòng trên thì theo README.)
**Máy này chưa có Node.js**: bỏ qua `npx tsx scripts/maps/atlasCheck.ts`, ghi "atlasCheck chưa chạy (không có node)"; checker chạy sau.
Chạy lệnh A 2 lần, md5 các file sinh y hệt. Không chạy npm run check. Nếu OSError 22 khi ghi json: chạy lại, ghi vào báo cáo.

Tự kiểm: metrics "all checks ok" (C1–C19); probe: mọi lối ≥ 5, thin4 = 0 mọi map trừ 4 map khóa, "no edge water mismatch";
md5 terrain 4 map khóa = HEAD (`git stash`-free: so với `git show HEAD:docs/maps/atlas/maps_draft.json` / content/adventure/maps.json);
git diff --stat content/ rỗng; mọi file ≤ 300 dòng; comment tiếng Anh; LF.
Mở sheet.png + atlas.png + so-do-kiem của falls, heart, foot, pass, peak, cove, hall, sanctum, tunnels, crypt, hollow, reef xem
PHẢI THẤY 1–4 §H.

Báo cáo ≤ 20 dòng VÀ ghi <R>/report.md: file đổi (số dòng); self-check (bảng tóm: thin4 lớn nhất, thin5_main, túi phụ / map lớn
nhất, cầu chính hẹp nhất, mép lệch); số ô terrain đổi mỗi map so với HEAD (để Chỉ đạo biết map nào Codex phải vẽ lại); PHẢI THẤY
1–4 từng mục ✅ dựng / ⏳ chưa; lệch kèm lý do. Không commit, không đổi nhánh.
