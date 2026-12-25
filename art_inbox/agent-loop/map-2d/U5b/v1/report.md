# U5b v1 — báo cáo coder (Chỉ đạo dán từ hand-back)
- File (scripts/art/map2d/): terrain.py, terrain_report.py, terrain_views.py (mới); walk.py (bridges, gates); scenes/forest_deep.json (khối walk theo màu tranh, 30 checks); README.md. Không sửa content/, src/ (sha1 maps.json không đổi).
- #1 ✅ trong vùng đi 98,9 % đất; vùng chặn ngoài nước 5,7 % (đo bỏ mặt cầu); 0/19295 ô 10 px đi được nằm trong nước ngoài cầu.
- #2 ✅ đường bắc hẹp nhất 3,50 ô, nam 4,10 (lưới 10 px); khối 3×3 ô 40 px đi suốt cả hai (đường bắc nới 2 đỉnh 16 px quanh ô 23,8).
- #3 ✅ walk.py mã 0, 30 nơi, 0 sai; hai túi khóa đúng (dời điểm kiểm pig_meadow khỏi chân một bụi).
- #4 ✅ doi-chieu.png, di-duoc-xem.png, doi-chieu.txt. Chặn→đi 226, đi→chặn 140, tổng ô đổi ký tự 384.
- #5 ✅ --check trên maps.json hiện tại mã 1, 384 ô khác; trên bản sao --write rồi --check mã 0, chỉ 34 hàng terrain đổi.
- Phải dời 1/32: prop_adv_lm_f2 11,4 → 11,3. mapIssues trên bản sao: 1 trước khi dời, 0 sau; hai cổng đúng; 32 đối tượng tới được.
- Không đổi hình: scene.json chỉ khác walk / walkOpen; PNG chỉ khác di-duoc-xem.png (+ doi-chieu.png). Góc thử: 161 PNG khác 0.
- G2 (a): ảnh vòng đá lệch trái ~1 ô so với prop, đá trái đi xuyên được; dời 11,3 không hết lệch. Chọn dời, hay giữ 11,4 và cho terrain.py coi ô dưới prop là đi được.
- G2 (b): 20/503 chân vật có tâm trên ô 40 px đi được (luật 10/16) nên có thể đi xuyên.
- G2 (c): luật giữ ký tự cũ để lại 4 '=' ngoài cầu, 13 '~' không phải nước, 19 ô nước không mang '~' (classic / 2.5D vẽ lệch).
- Chạy lại: export.py (--scene forest_deep --out rung-sau-goi); walk.py (--pack, --scene); terrain.py --scene ... --map map_forest_deep --out art_inbox/.codex/map-2d/rung-sau-goi/doi-chieu --check
- Chưa kiểm: đi thử trên trang thử; npm run check.

## reviewer (Chỉ đạo dán từ hand-back)
PHẢI THẤY #1–#5 PASS. Hai túi khóa PASS (BFS 4 và 8 hướng, không lách chéo); không có ô đi được mồ côi. Tọa độ là ô 40 px. Ảnh lưới của reviewer: scratchpad rv/grid.png.
Chỗ sai:
1. CHẶN. Cầu chính: (26..28,23) đi được trên lan can nam, thông xuống (26..28,24). Chặn; bờ nam vẫn phải tới được từ phía đông (29,23 trở đi), chạy lại kiểm tới được.
2. CHẶN. Cầu bắc: (40,10) ô thò đơn lẻ trên lan can nam. Chặn.
3. CHẶN. spring_f2 (6,25) nằm dưới tán sát thân cây nhỏ (6..7,24..25). Dời suối sang ô trống bên (đưa vào danh sách dời); chặn ô thân (7,25).
4. CHẶN. Vòng đá: chân đá trên ô đi được (9,2..5), (10,2), (10,5), (12,1..2), (12,5), (13,2..5) (ước từ ảnh). Chặn ô có chân đá, chừa lối vào đông / nam.
5. CHẶN. prop_adv_lm_f2: vòng đá trải x 9,4..13,6, y 1..6 (tâm ~11,5; 3,5). 11,3 còn lệch phải ~1 ô; đề xuất 10,3, chạy lại mapIssues + tới được.
6. CHẶN. doi-chieu.png vẽ trên nền không cây / đá / cầu; di-duoc-xem.png là lưới 10 px. Cần ảnh lưới 40 px trên bản ghép đủ vật; vòng đá + prop vẽ ở vị trí đề xuất.
7. Nên sửa. (29..30,23..24) cây nhỏ đầu đông nam cầu chính đi xuyên: chặn thân, giữ đường xuống bờ nam.
8. Nên sửa. Đá lớn đi xuyên: (8,16); (9..10,25..26); (10,32), (12,32). Chặn theo chân đá.
9. Nhỏ. (8,4) đi lên rễ cây lớn: chặn.
10. Nhỏ. (11,5) bị chặn nhưng là đất trống: mở nếu không có chân đá.
11. Nhỏ. Ô thò đơn lẻ (12,1), (15,1), (58,4): chặn.
12. Nhỏ, chấp nhận được: bụi thấp (16,16..17), (30,25..26).
13. Nhỏ. Vòm nam: cột mờ khi che đội (U5f / U5i); (46,28..30) mở được nếu không chạm cột phải.
14. Nhỏ: 4 '=' ngoài cầu, 13 '~' không phải nước, 19 ô nước không '~' (chỉ classic / 2.5D).
