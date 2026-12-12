# Brief C — U6 v1 (sơ đồ vẽ được)

Đọc: docs/agent-loop/new-map-layouts/design.md §A, §C, **§G** (việc chính); docs/maps/atlas/README.md; công cụ
scripts/art/map2d/{atlas.py, atlas_carve.py, newmaps*.py, atomic_io.py, blockout.py, blockout_compose.py}; số đo hiện tại:
`py art_inbox/agent-loop/new-map-layouts/paintable_probe.py .` (từ gốc dự án). Lệnh, ràng buộc chung: brief U4 v1
(art_inbox/agent-loop/new-map-layouts/U4/v1/brief.md). Không đọc PROGRESS.md. R = art_inbox/agent-loop/new-map-layouts/U6/v1.

Việc: đạt G1–G3 cho mọi map trừ Rừng Sâu (16 map cũ trong maps_draft gồm 3 map dưới đất, 23 map mới), thêm kiểm C12–C14 (G5)
vào newmaps_metrics.py (tách file nếu vượt 300 dòng), chạy lệnh A (thêm bước mới vào chuỗi nếu có, ghi vào docs/maps/atlas/README.md).
- Map cũ: bước nở tất định (G4). Giữ dáng chính: không lấp sông / hồ / dung nham, không phá cao nguyên + vách, lối ra giữ ô
  lưới chung, đối tượng không dời > 2 ô; `mapIssues` không lỗi mới (atlasCheck).
- Map mới: chỉnh plan (lối ra 5 ô qua công cụ: rect 4, miệng 5, phễu 5×3; ngõ / kệ / lối phụ 3 ô → 4).
- G3: sửa phía không khóa (Rừng Sâu khóa). Cặp khác loại nước (vd. biển mây Đỉnh Giông ↔ Rừng): bịt khối chặn ≥ 2 ô ở mép.
- Map mới không được mất PHẢI THẤY của §B1–§B5; C9 Jaccard < 0,5 vẫn giữ.

Tự kiểm: atlasCheck "no new problems"; metrics "all checks ok" (gồm C12–C14); probe in mọi lối ≥ 5 (lối trong lòng: báo riêng),
thin4 ≤ 10 % mọi map trừ Rừng Sâu, "no edge water mismatch"; lệnh A 2 lần md5 y hệt; content/ rỗng; mọi file ≤ 300 dòng.
Mở sheet.png + atlas.png + so-do-kiem của mine, tunnels, crypt, hall, falls, edge xem PHẢI THẤY 1–4 §G. Không commit, không
npm run check. Báo cáo ≤ 18 dòng: file đổi (số dòng), self-check (bảng probe tóm tắt: lối nhỏ nhất, thin4 lớn nhất, mép lệch),
PHẢI THẤY 1–4, lệch kèm lý do.

Tùy chọn (chỉ khi rẻ, sau khi G1–G3 xong; không được làm vỡ kiểm nào): các ⚠ của reviewer U5b
(art_inbox/agent-loop/new-map-layouts/U5b/v1/report.md cuối file): eyrie bo khối ngoài, rods lệch đê, hill cửa bậc theo cung,
fountain đĩa tròn hơn, workshop vùng chặn có nét, sunken sân khác cỡ, reef lối E thấy rõ.
