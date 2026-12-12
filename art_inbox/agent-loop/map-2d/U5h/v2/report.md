# U5h v2 - sửa theo reviewer 7,5 (lỗi 1/2/3/5)

File đã sửa: scene/map2d/edgeFill.ts (viền dư = dải mép tranh ĐÃ VẼ (nền + mọi vật + sáng + viền tối) render 1 lần vào DynamicTexture, lật gương rồi kéo dãn 64 px mép ra cả dải; ramp 72 px thay 64 px, đáy 220); logic/map2d/edge.ts (+seamStats, +edgeBand); scene/map2d/stateLayer.ts (ảnh vật lùi vào trong mép tranh 40 px; nhãn khóa kẹp trong khung camera, đặt trên đầu đội); logic/map2d/objectState.ts (+objectLeft, SIDE_ROOM); scripts/maps/map2dEdgeStep.ts (mới: bước edges tách khỏi map2dDeep.ts, thêm mép trên + số đường nối); map2dDeep.ts (gọi bước mới; ẩn .c-devtools bằng display:none, hết dải trắng 52 px); map2dStateKit.ts (khung đo theo objectLeft); forest_deep.json (chỉ khối gate_vines) + xuất lại gói (walk check 30 chỗ, 0 hỏng); tests map2dEdge (+2), map2dObjectState (+2). Mọi file <= 300 dòng.

Nguyên nhân đường kẻ: ramp 64x1 là lũy thừa của 2 nên Phaser đặt wrap REPEAT; bộ lọc trộn đầu đậm của ramp vào đầu trong suốt, thành vạch tối ngay mép tranh (2 px trên, ~5 px bên phải). Khối tối: dải cũ chỉ lặp nền, thiếu cây / vật ở mép tranh.

Tự kiểm: typecheck xanh; eslint sạch; vitest map2d + assets 9 file xanh; guard OK; npm run check EXIT=0, 224 file / 2808 test.
Chụp (ANIM_GPU=high, ANGLE NVIDIA GeForce RTX 2060 D3D11), một lượt đầy đủ sau lần sửa cuối: 42/42 PASS, EXIT=0. FPS 144,1 khi đứng / 143,8 khi đi; có nước 143,9 / 143,7 (khung chậm nhất 13,9 ms).

| Lỗi | Kết quả | Ảnh |
|---|---|---|
| 1 viền dư | ✅ dựng: đường nối (nhảy giữa 2 hàng liền nhau qua mép / nền trong tranh) trên 0,004/0,002 · đáy 0,003/0,004 · trái 0,003/0,006 · phải 0,002/0,006 (trước khi sửa ramp: trên 0,066, phải 0,068); lệch điểm ảnh qua mép 0,034 · 0,018 · 0,053 · 0,027, đều < nền 0,070 · 0,031 · 0,066 · 0,037; tông dải 64 px so với mép tranh (trung vị) -0,027 · -0,028 · -0,006 · -0,013 (trung bình thường -0,026 · -0,062 · -0,011 · -0,009; đáy lệch vì đội + ảnh lối nam đứng trong 64 px mép tranh); nhảy trong dải U5f 0,042 · 0,055 · 0,069 · 0,032 (<= 0,25) | m2d_edge_top/bottom/left/right, m2d_p5_p6_*, m2d_p9_* |
| 2 nhãn khóa | ✅ dựng: "Hạ kẻ canh khu để mở cổng" nằm trọn trong khung, trên đầu đội | m2d_p9_east_locked |
| 3 cổng dây leo | ✅ dựng: đóng = 7 búi (4 trước phủ 4 ô + 3 sau cao hơn, ~2,5 ô); mở = 4 búi cụt ở hai đầu; diffCell 0,247 | m2d_p5_p6_gate_f2_vines_closed/open |
| 5 vòm lối đông | ✅ dựng: ảnh lùi 40 px vào trong mép tranh, không bị cắt; ô lối ra trong maps.json giữ nguyên | m2d_p9_east_open |

| # | Mục | Kết quả |
|---|---|---|
| B8 #1 | P4 revealed=1 sau 700 ms, rương thấy | ✅ dựng: diffCell 0,16; dải 32 khung |
| B8 #2 | P5/P6 · P7/P8 · P9 · P10 | ✅ dựng: 0,247 · 0,192 · 0,207 · 0,196 |
| B8 #3 | mở rương, tải lại vẫn mở | ✅ dựng: 3 rương |
| B8 #4 | qua cổng mở, 3 lối ra về đúng spawn | ✅ dựng: lệch 0 ô, 0 lỗi trang |
| C2 | đếm đối tượng | ✅ dựng: 12/3/2/3/1/1/1/1/1/1 |
| C4 | classic cùng trạng thái | ✅ dựng: danh sách id giống nhau |

Chưa chắc / ghi chú: dải viền giờ là mép tranh kéo dãn (vệt dọc như màn cây tối), không còn bản soi gương; cần reviewer nhìn. Cổng dây leo vẫn dùng art tạm adv_gate_nature (tối, hợp tông); trong ảnh cổng đóng, đội đứng che một phần cổng. Ẩn .c-devtools bằng display:none làm canvas cao 900 thay vì 848 trong ảnh chụp (game không đổi). Tông "trung vị" là phép đo mới, có in kèm số trung bình thường.

## reviewer (v2)
ĐIỂM: 8,0 / 10 (ngưỡng > 7,5 => ĐẠT, sát ngưỡng). TC1 1,5 | TC2 1,5 | TC3 1,5 (ảnh tĩnh + dải khung, trần 1,5) | TC4 1,5 | TC5 2,0.
Kiểm: lỗi v1 #1 viền dư: hết vạch ngang cứng và hết khối tối mép cứng (p5_p6, p9, edge_bottom) ✅; nhưng dải kéo dãn lộ vệt dọc/ngang rõ (đỉnh p5_p6: tán như rèm lem; edge_right siêu rộng 3200: dải phải là vệt ngang kéo dài, xấu) ⚠ chấp nhận được ở 16:9, xấu ở màn rộng.
- Nhãn khóa p9_east_locked ✅ trong khung, trên đầu đội, đọc trọn "Hạ kẻ canh khu để mở cổng". (Ở edge_right 3200 nhãn vẫn bị cắt "cổn" ở ranh mép map, ❌ nhỏ.)
- Cổng dây leo: đóng ✅ đọc được (búi gai phủ 4 ô, tông gần đất nhưng thấy); mở ⚠ 4 búi cụt gần như không thấy ở p5_p6_open (đội che một phần) - cặp đóng/mở đọc được nhưng yếu.
- Vòm đông mở p9_east_open ✅ không cắt, hơi sát mép phải. Boulder/portal/rương: art tạm như v1 (không sửa).
Lỗi cần sửa:
1. [code] Dải viền kéo dãn: vệt dọc/ngang lộ, nhất là mép phải/trên ở màn rộng; thêm làm mờ/blur nhẹ tăng dần ra ngoài.
2. [code] Nhãn khóa ở màn siêu rộng vẫn cắt tại ranh mép map; kẹp theo khung camera thay vì map.
3. [art tạm] Cổng dây leo mở quá nhạt; cần ảnh dây rẽ rõ.
4. [art tạm] Đĩa boulder xám phẳng, vòng portal tắt giống lốp, rương hidden viền đậm (ASSET_TODO).
