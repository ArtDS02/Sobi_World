# Brief F — U4 v2 (coder opus, vòng 2)

Đọc: brief vòng 1 art_inbox/agent-loop/new-map-layouts/U4/v1/brief.md (lệnh, ràng buộc, bài học) và kết quả reviewer ở
art_inbox/agent-loop/new-map-layouts/U4/v1/report.md; design.md §B4. Plan: docs/maps/atlas/plans/zone_darklamp.json.
R = art_inbox/agent-loop/new-map-layouts/U4/v2.

Sửa (theo thứ tự):
1. map_darklamp_fountain: quảng trường là ĐĨA TRÒN tâm (32,18) r≈12 vẽ bằng `,` (màu đường, sáng) để đọc ngay trên sheet;
   6 đại lộ `,` rộng 5 tỏa từ đĩa ra (2 trong số đó tới lối S x40 và E y14); nhà `#` lấp các góc giữa đại lộ thành khối
   chữ nhật rõ (sân sau `.` giữa các khối được); kênh cung góc TB giữ nhưng gần quảng trường hơn. Đài phun (vật mốc 5×5) giữa đĩa.
2. map_darklamp_citadel: tường `F` dày 2 (x30–31) chạy SUỐT chiều cao y0→y26 (viền), chỉ một cửa 5 ô (y8–12, thẳng cầu
   qua hào x24–27). Hai tháp kẹp cửa: vật mốc 4×4 phía trên cửa và một khối `#` 3×4 phía dưới cửa (đối xứng qua cửa).
   Sân trước (tây) không để mảng chặn trống lớn: (4–12,8–16), (0–4,24–27) → thành khối nhà/trại lính chữ nhật, ụ đá,
   hoặc ao nhỏ; giữ lối vòng nhưng không được giống sleepless_gate (hai nửa ngăn bởi sông) — tường thành + tháp + sân
   trùm phía đông phải là dáng chính. Nếu C9 Jaccard với coast_beach / turtle_slide / sleepless_gate vượt 0,5 thì đổi
   dáng sân trước (không hạ ngưỡng).
3. Lỗi nhẹ nếu không tốn: L1 quanh tháp đồng hồ để vành `,` sáng 1–2 ô cho tháp nổi; L1 thêm 1 chỗ phá nhịp bàn cờ (sân nhỏ
   hoặc một phố chéo ngắn); L5 tầng giữa rộng hơn 2 ô ở ít nhất một đoạn.

Tự kiểm như vòng 1 (atlasCheck "no new problems", metrics all ok, lệnh A 2 lần y hệt, content/ rỗng), MỞ sheet.png xem
từng mục 1–2 có đọc được bằng mắt không. Không commit, không npm run check. Báo cáo ≤ 15 dòng: file đổi, self-check, mục 1–3 ✅/⏳, lệch.
