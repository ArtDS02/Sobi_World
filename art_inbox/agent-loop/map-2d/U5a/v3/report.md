# U5a v3 — báo cáo coder opus (Chỉ đạo dán từ hand-back)
- Sửa (scripts/art/map2d/): dress.py (bỏ mảng nắng khi không có `sun`; bóng cầu chỉ trên đất; blend_ends; viền quái edge_soft), tone.py (retouch bodies), shadows.py (tường fade + cast), trialShot.ts (--strip), profiles.py, export.py, assets/forest.json, scenes/forest_deep.json (726 vật), README.md; docs/ASSET_TODO.md. Không đụng src/, content/, tools/.
- Tự kiểm: tsc 0 (cả scripts), eslint 0, vitest map2d 52/52, góc thử U2 161 PNG khác 0.
- Lỗi 1–7: coder báo đều ✅. 1 gốc lỗi: 16 mảng ground_light.sun đặt tay + nhóm glows "warm pools", đã bỏ cả hai + contrast · 2 +22 cụm vừa, +3 cây non, bóng tán vào bãi · 3 bỏ đế nhạt, 2 miếu, 1 cột; dời / đổi cỡ 9 cột, ×1,2 (ở 960 vẫn đọc cụm cột nhỏ, mép cắt thô khi phóng to; ghi ASSET_TODO) · 4 bóng đất hẹp, bóng nước lệch, đầu ván nhạt vào đất · 5 bỏ 4 cây non, +6 tán, +5 cụm phá mép · 6 bóng liền chữ U · 7 viền mềm (U5g phải làm cách khác).
- Dải đi bộ: strip_walk/01–16.png, 1600×900, cách đều 125 ms giờ trang (đồng hồ giả Playwright), frames.txt. FPS trên HUD vòng này SAI do đồng hồ giả, đừng dùng (FPS đo ở v2: 87–139 trên RTX 2060).
- §B1: #1 ✅ tone 0, 33 file · #2 ✅ export 0, 738 mảnh, 12 quái · #3 ✅ 12/12 chạm 0,0 % · #4 ✅ 326/326, 280/280 · #5 ✅ 42 ảnh · #6 ✅ · vật mốc 213 px = 23,7 % · KHÔNG ĐƯỢC ✅.
- Lệnh chụp: ANIM_GPU=high npx tsx scripts/art/map2d/trialShot.ts --out art_inbox/agent-loop/map-2d/U5a/v3 --landmark adv_map_forest_landmark_stone_ring.png --at p11=780,160 --at cau-chinh=1180,860 --at cau-bac=1450,360 --at vom-nam=1750,1250 --at dong=2100,560 --strip walk=760,860,1,0 --frames 16 --frameMs 125
- Chưa kiểm: khu ẩn mở, 8 chỗ rậm, FPS iGPU, ảnh xám, npm run check.
- Đề xuất bài học: mảng nắng đặt tay trên đất trống đọc như vết bẩn.

## checker
- XANH: npm run check mã 0 (217 / 2738); tone 0; place 0; export 0 (738 mảnh, 12 quái); góc thử U2 161 PNG khác 0.

## reviewer (Chỉ đạo dán từ hand-back)
ĐIỂM 7,0 / 10 KHÔNG ĐẠT (cần > 7,5). TC1 1,5 · TC2 1,5 · TC3 1,5 (trần theo design §A; theo chữ thước §8 chỉ là 1) · TC4 1 · TC5 1,5. PHẢI THẤY #1–#6, vật mốc, KHÔNG ĐƯỢC: PASS. Dải đi bộ: không giật, không chớp; heo giữ một dáng chân, quái thở rất nhẹ; nước / cây đứng yên; dải không đi sau cây / vào khu ẩn.
Lỗi lượt trước: 1, 5, 7 hết; 2, 3, 4 đỡ một phần; 6 đỡ rất ít.
Còn lại:
1. (mới) Vật mốc cắt lỗi: trial-p11 (370–550, 30–243), tong-1920 (275–410, 25–180): mảnh vụn quanh chân đá, một mảnh sẫm hình lá lơ lửng dưới-phải, đá trên-trái khuyết; bóng đá trên-phải là elip tách chân, lệch xuống-trái.
2. Vật mốc yếu ở tong-960 và ảnh xám, mất tâm điểm sau khi bỏ miếu: tăng chênh sáng/tối, gom 2–3 đá lớn; art tạm không làm được thì giữ ASSET_TODO, chủ dự án quyết.
3. Hai cầu: đầu ván nhòe lượn sóng, viền sẫm gần hết chiều cao, mặt cầu phẳng: giữ đầu ván nét, phủ chờm đất/cỏ/sỏi thành cụm, bỏ dải sẫm cạnh phải.
4. Đường một màu tím nâu đều, tối, thiếu hướng nắng, kém ấm hơn U3b; bãi (150–340, 780–1000), (730–940, 750–900) vẫn thưa: dải sáng/tối rộng + bóng tán có nguồn.
5. (mới, nhẹ) Cây non thêm (865–925, 675–738), (178–243, 710–770): quầng elip sẫm đọc như hố đen.
6. Tường túi bắc: chân trong tường trái gần như chưa có bóng.
7. (cho U5f/U5g) Heo trượt một dáng chân; quái thở quá nhẹ.
Thiếu bằng chứng: 8 chỗ rậm, khu ẩn mở, dải đi sau cây, FPS chính thức gói v3 / iGPU.
