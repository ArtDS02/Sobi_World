# Brief C — U5b v1 (chỉnh lỗi nhỏ reviewer đã ghi ở U1–U4; không chặn, nhưng làm cho đẹp trước khi giao Codex vẽ)

Đọc: docs/agent-loop/new-map-layouts/design.md §A, §B1–§B4 (dáng gốc mỗi map), §C. Lệnh, ràng buộc, bài học: brief U4 v1
(art_inbox/agent-loop/new-map-layouts/U4/v1/brief.md). Chỉ sửa plans/zone_turtle.json, zone_storm.json, zone_sleepless.json,
zone_darklamp.json, zone_oldnew.json (và file sinh; mục 17 sửa blockout_compose.py). R = art_inbox/agent-loop/new-map-layouts/U5b/v1. KHÔNG làm vỡ dáng chính đã đạt (PHẢI THẤY
của §B1–§B4 vẫn phải đúng) và không để C9 Jaccard ≥ 0,5.

Danh sách (mỗi mục là một chỉnh nhỏ; mục nào làm vỡ kiểm §C sau 2 lần thử thì bỏ và ghi lý do):
Đảo Mai Rùa
1. map_turtle_slide (T5): vùng phía đông vực còn trống — thêm một thềm / vũng / ụ đá và một nhánh đường ngắn có rương.
2. map_turtle_shore (T1): thêm một vòng phụ đi qua mảng giữa (đường vòng nhỏ, không chỉ một trục Z).
3. map_turtle_ridge (T2): cao nguyên sống lưng thêm 1–2 hốc (vết lõm ở mép), bớt mép trơn.
Đỉnh Giông Trôi
4. map_storm_eyrie (S3): bo các góc đường vòng (không còn gần chữ nhật).
5. map_storm_landing (S1): tách 2 cầu ra xa nhau hơn; thêm mỏm đá / đảo nhỏ ở góc biển mây trống.
6. map_storm_rods (S5): lệch nhẹ 4 đê (độ dài / chỗ nối khác nhau) để bớt đối xứng tuyệt đối; giữ vòng 8 cột.
Thung Lũng Không Ngủ
7. map_sleepless_village (V4): nước 0,305 sát ngưỡng → mở rộng hồ về phía nam để nước ≥ 0,33.
8. map_sleepless_hill (V3): vòng thềm lệch tâm nhẹ / không đều, cửa bậc theo cung thay vì khối chữ nhật.
9. map_sleepless_shade (V5): túi chặn lớn trống trong vòng S → thêm trảng nhỏ / hồ / ngõ.
Thành Đèn Tắt
10. map_darklamp_fountain (L2): đại lộ tách khỏi đĩa — chừa khối nhà góc (36–44,6–12), (36–42,26–32); cắt rìa bắc đĩa
    (x24–36, y0–6) cho đĩa tròn đều.
11. map_darklamp_clock (L1): vành quanh tháp đồng hồ sáng hơn (vẽ `,`), phố chéo rộng 5 thấy rõ; phá thêm nhịp bàn cờ
    (một phố dọc lệch / gãy khúc).
12. map_darklamp_lighthouse (L5): tầng giữa rộng ≥ 3 ô ở ít nhất một đoạn dài.
Map mới khu cũ (U5)
13. map_ruins_workshop: vùng chặn lớn (4–36,14–22), (40–52,14–30) thêm nét (khối đá thô chưa đẽo `F`, gờ, ụ); sân NW vào qua
    một dốc ngắn để chuỗi chữ Z đúng "4 sân nối 3 dốc" tính từ lối vào.
14. map_coast_whirl: walk .449 sát trần .45 → thu nhỏ một trong hai vịnh chặn trái (4–20,14–31) thành hốc có rương / vũng
    để walk ≤ .43 và bớt trống.
15. map_coast_sunken: đổi cỡ vài sân (không đều tất cả), bớt vài gờ F thẳng tuyệt đối; vẫn ≥ 6 sân tường.
16. map_coast_reef (draft, qua plan oldnew/A2): đường từ trục chính tới lối E (63,19–21) rõ hơn (dải `,` rộng ≥ 4).
17. atlas.png: dấu miệng hang lớn hơn, nhãn đọc được.

Tự kiểm: atlasCheck "no new problems", metrics all ok, lệnh A 2 lần md5 y hệt, content/ rỗng; mở sheet.png so với ảnh trước
(U1/v2, U2/v2, U3/v2, U4/v2, U5/v1 trong art_inbox/agent-loop/new-map-layouts/) để chắc dáng chính còn nguyên. Không commit, không
npm run check. Báo cáo ≤ 18 dòng: file đổi, self-check, 17 mục ✅/bỏ (lý do), lệch.
