# U5a v2 — báo cáo coder (Chỉ đạo dán từ hand-back)
- Sửa (scripts/art/map2d/): dress.py (mới), export.py, tone.py (retouch, --scene), profiles.py, light.py (bleed_edges), shadows.py, shade.py, assets/forest.json, scenes/forest_deep.json, README.md; docs/ASSET_TODO.md. Không đụng src/, content/, tools/admin/.
- Tự kiểm: tsc 0 (cả scripts), eslint 0, vitest map2d 52/52, parsePack ok (2560×1440, 709 mảnh, 12 quái), góc thử U2 xuất lại 161 PNG khác 0.
- Lỗi 1 ✅ 23 cụm tán/cây/bụi quanh khu ẩn, tông ấm (nhìn ở trạng thái đóng) · 2 ✅ viền mềm, rêu nhạt, 12 khối đổ bóng riêng, ghi TODO (ở 960 vẫn nhỏ, hơi tối) · 3 ✅ khớp góc, che đầu cụt, có dải bóng · 4 ✅ gợi ý lớp 1, ép dẹt (hơi mờ ở trial-vom-nam) · 5 ✅ quái nhận 1/3 lớp phủ + viền sáng/tối; độ lệch xám tăng 12/12 (sparrow 32,0 → 50,0). Cách nướng chỉ đúng khi quái đứng yên, U5g phải làm khác · 6 ✅ nắng lọt lá, bóng tán, giảm sương, +18 vật thấp (nắng hơi loang đốm) · 7 ✅ bóng cầu + 9 đá/cỏ · 8 ✅ lá sen · 9 ✅ do vật tràn khung nướng đen.
- §B1 (RTX 2060, ANGLE D3D11): #1 ✅ tone 0, 33 file · #2 ✅ export 0 (cảnh báo no walk.checks) · #3 ✅ place 0, 12/12 chạm 0,0 % (không tính lớp 4) · #4 ✅ 326/326, 280/280 · #5 ✅ 42 ảnh · #6 ✅ · vật mốc 178 px = 19,8 % · 2 KHÔNG ĐƯỢC ✅.
- Lệnh: như v1 với --out .../v2; thêm tone.py ... --scene scripts/art/map2d/scenes/forest_deep.json
- Chưa kiểm: khu ẩn đã mở, FPS chính thức / iGPU, đi bằng phím, npm run check.
- Đề xuất bài học: vật tràn khung làm tối mép gói; trang thử xếp lớp 4 theo y, bỏ qua thu_tu.

## checker
- npm run check mã 0 (217 file / 2738 test); tone 0 (33 file); place 0 (touching 0%); export 0 (709 mảnh, 12 quái, cảnh báo no walk.checks); góc thử U2: 161 PNG khác 0. XANH.

## reviewer (Chỉ đạo dán từ hand-back)
ĐIỂM 6,5 / 10 KHÔNG ĐẠT. TC1 1,5 (vật mốc ở 960 đọc như cụm cây non) · TC2 1,5 (chưa có test khớp ô, 8 chỗ rậm) · TC3 1 (chỉ ảnh đơn; không có dải ≥ 12 khung nên không lên 1,5) · TC4 1 (khá hơn v1; đất loang đốm, vật mốc và cầu lạc chất liệu) · TC5 1,5. PHẢI THẤY #1–#6, vật mốc, KHÔNG ĐƯỢC: PASS.
Lỗi cũ: 4, 8, 9 hết; 5 hết ở mức chặn; 1, 3 đỡ phần lớn; 2, 6, 7 đỡ một phần (6 sinh lỗi mới A1).
Lỗi còn lại (tọa độ theo tong-1920):
1. (A1, mới) Nắng loang đốm trên đường: x 0–620 y 570–710, quanh (900–1060, 250–340) và (1330–1560, 200–330); rõ ở trial-cau-chinh, trial-dong, ảnh xám. Mảng cam mờ kiểu mây, không có hình bóng lá, nằm cả giữa bãi trống, đọc như vết bẩn / sương, che vân đất; trái MAP_2D_LESSONS §4 (đốm nắng chỉ trong bóng tán). Bỏ đốm ngoài bóng tán; dùng dải sáng/tối rộng biên độ thấp theo hướng nắng + bóng tán có nguồn từ cây; giữ vân đường như U3b/v4/m2d_p1_open.
2. (cũ 6) Bãi trống phẳng, thưa: (150–340, 720–1000), (730–940, 740–900), (40–420, 500–560). Sỏi / hoa thêm quá nhỏ, mất ở 960. Thêm vài cụm sát đất cỡ vừa ở mép bãi + bóng tán từ cây kề đổ vào bãi, không lấn đường.
3. (cũ 2) Vật mốc: trial-p11 (385–535, 66–240), tong-1920 (290–400, 50–182). Đá xếp đối xứng như bộ icon, hai miếu nhỏ cửa gỗ giống đồ chơi, chân đá viền cỏ xám nhạt phẳng như đế dán; tong-960 (145–200, 25–95) đọc như cây thông non, chìm. Xóa / hòa đế nhạt vào đất, tăng tách mặt sáng trên-trái / tối dưới-phải để nổi ở 960; retouch được thì phá đối xứng. Giữ ghi chú ASSET_TODO.
4. (cũ 7, ưu tiên thấp, art cầu đã nhận) cau-0, cau-1; (637–870, 530–722), (1070–1250, 170–335). Bóng cạnh phải là dải mờ đều suốt chiều cao như drop shadow tấm thẻ, trên đất và nước như nhau; hai đầu ván cắt thẳng trên đường, đá thêm quá nhỏ chỉ ở góc. Bóng trên đất hẹp, đậm sát mép; trên nước lệch xuống; đất/cỏ/đá phủ chờm hai đầu ván, không chặn lối.
5. (A2, mới) Khu ẩn: quanh (1655–1725, 840–925), soat-bong/phu_khu_an: một cây đủ thân rễ nằm trên thảm tán, rễ xòe trên lá, như dán chồng. (1710–1800, 800–900) vẫn là mảng lá liền lặp; mép trên x 1545–1790 y ~765 khá thẳng. Che gốc cây bằng tán / bụi phía trước (hoặc bỏ), chèn tán khác cỡ vào giữa-phải, phá mép trên, vẫn che kín khu ẩn.
6. (cũ 3, nhẹ) Tường túi bắc (785–1100, 5–150; trial-cau-bac 395–825, 5–200): chân tường trái hầu như không có bóng đổ sang phải; vùng tối dưới tường sau là dải gần chữ nhật không bám chân tường bên. Bóng liền theo cả chữ U, đúng nắng trên-trái.
7. (A3, mới, nhẹ) Viền quái: soat-bong quai-gale_sparrow, quai-wolf_alpha cột phải: mép đen răng cưa dưới-phải + viền sáng trên-trái như sticker khi phóng to. Làm mềm, giảm đậm mép đen, giữ độ đọc ở 960; ghi lại cho U5g.
Còn thiếu bằng chứng: dải ≥ 12 khung đi bộ (cần để TC3 = 1,5), 8 chỗ rậm, khu ẩn đã mở, FPS chính thức / iGPU.
