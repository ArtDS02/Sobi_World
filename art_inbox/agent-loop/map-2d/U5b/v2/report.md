# U5b v2 — báo cáo coder (Chỉ đạo dán từ hand-back)
- Sửa (scripts/art/map2d/): walk.py, terrain.py, terrain_grid.py (mới), terrain_report.py, terrain_views.py, scenes/forest_deep.json, assets/forest.json, README.md. maps.json thật không đổi.
- Mục 1 ✅ (23..28,23) chặn, bờ nam tới từ đông, 0 ô mồ côi · 2 ✅ · 3 ✅ (7,25) chặn, spring_f2 6,25 → 6,26 (8 % bị che, cũ 34 %) · 4 ✅ chặn theo chân đá, còn lối nam + đông · 5 ✅ prop 11,4 → 10,3 · 6 ✅ doi-chieu-luoi.png + doi-chieu-cat-{vong-da,cau-chinh,cau-bac,suoi}.png · 7 ✅ · 8 một phần (giữ (8,16), (12,32), (9,25): chân đá dưới ngưỡng) · 9, 10, 11 ✅ · 12 chấp nhận · 13 giữ chặn · 14 không đổi luật.
- Luật chung: chân thân / đá rx ≥ 10 (đá đứng ≥ 9) chặn ô chứa phần lớn nhất + ô chứa ≥ 20 %; ô còn < 2 ô kề thì chặn. Ghim 18 ô, ô thò 11 (gồm (47,16), (10,33)). Tâm chân trên ô đi được 20/503 → 17/511.
- #1 đi 98,9 % đất, chặn 6,2 % · #2 bắc 3,25 ô, nam 4,10; khối 3×3 suốt · #3 walk.py 0 (30 nơi) · #5 --check thật mã 1, 399 ô; bản sao --write rồi --check 0, 33 hàng. Chặn→đi 217, đi→chặn 164.
- Dời 2/32: spring_f2 → 6,26; prop_adv_lm_f2 → 10,3. Bản sao: chưa dời mapIssues 4, dời cả hai 0. U5c phải dời cả hai cùng lúc với --write.
- Không đổi hình: scene.json chỉ khác walk / walkOpen. Góc thử 161 PNG khác 0.
- G2: 2 chỗ dời; ký tự cũ còn 3 '=' ngoài cầu, 13 '~' không phải nước, 19 ô nước không '~'.

## reviewer (Chỉ đạo dán từ hand-back)
ĐỦ ĐỂ TRÌNH G2, không còn chỗ chặn. Mục 1–11 hết ((8,16), (9,25), (12,32) giữ chấp nhận được); túi khóa đúng với BFS 4 / 8 hướng, 0 ô mồ côi; hai chỗ dời hợp lý. Nhỏ: (9,26) chặn hơi dư; a. ô prop (10..12, 3..4) tô như đi được nhưng game prop chặn cả 6 ô; b. (11,5), (13,3) thành ô một lối vào; c. nhãn NEW / OLD chồng ở doi-chieu-cat-suoi.png; d. U5c phải dời cả hai cùng lúc với --write; chưa thấy hình suối ở chỗ mới.
