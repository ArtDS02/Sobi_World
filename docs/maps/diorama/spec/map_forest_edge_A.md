# map_forest_edge — khung A (x34..58, y17..31): hình dáng đọc từ `ref_A.png` (crop master 64 px/ô, sinh bởi `scripts/art/forest3d/scene_spec.py`)

1. Tán cây: cụm 4–5 cây tán tròn "súp lơ" ở giữa-nam (khoảng x40–50, y21–31), mỗi tán là nhiều cục tròn nhỏ chồng nhau, 3 tông lục (tối ở dưới/khuất, sáng phía trên-trái), viền mực đậm liền quanh bóng hình; 1 cây đứng riêng nhỏ hơn ở phía đông (x50–53, y24–28).
2. Thân và gốc: thân nâu ngắn, chỉ lộ 0,5–1 ô dưới tán, loe 2–3 rễ chạm đất; dưới mỗi tán có bóng lục tối mềm mép (không đen, không elip cứng), lệch nhẹ về phía nam-đông.
3. Nước: hồ nhánh ở mép tây (x34–40) màu lam ngọc sáng, mép trắng bọt mảnh, bờ đất nâu dốc có cỏ rủ; dải nông vàng-lục bên trong; 6–8 lá sen tròn có khía ở nửa bắc hồ.
4. Lối đất: dải đất vàng nâu sáng rộng 3–4 ô chạy ngang mép bắc khung (y17–20) rồi rẽ nam thành nhánh hẹp 1,5–2 ô ở x53–55 tới y29; mép lối có viền cỏ răng cưa, vài viên sỏi xám nhỏ trên lối.
5. Bãi cỏ và rìa: cỏ lục-vàng sáng phẳng, rải hoa nhỏ đỏ/hồng/trắng/vàng và vài nhúm cỏ, 2–3 đá xám dẹt lẻ; rìa đông (x56–58) là tường dương xỉ lá lông chim tối dày, phía bắc-đông lấp ló bụi lục đậm.

## Tỉ lệ loại vật đọc từ ref_A (forest-3d U3a v2, dùng cho geo=1)
- Cây: chỉ tán tròn — sồi : tán lớn = 0,55 : 0,45 (`contracts.ts` `geoTrees` [0,55, 0, 0,45, 0]); **không có thông** (tranh không có cây nón). Vật mốc 4 tán lớn (`geoLandmark` 45,25.5 · 43.5,27.5 · 47,27 · 45.5,29.5).
- Lõi rừng (ô `#` không có ô đi được trong 3 hàng phía bắc): mọi chân là cây, tán chồng nhau thành một khối; hàng gần lối (d ≤ 3) theo luật trần.
- Tầng thấp: dương xỉ là chính (tường dương xỉ rìa đông x56–58 = vùng keepLow), bụi tròn sáng chỉ ở mép rừng; đá xám dẹt lẻ trên bãi; ≈ dương xỉ : bụi : đá : gốc = 5 : 1 : 1 : 1 (đếm ở khung A sau đặt: 58 : 12 : 14 : 12).
