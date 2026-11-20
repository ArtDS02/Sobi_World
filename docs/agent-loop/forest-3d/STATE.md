# STATE — forest-3d (dựng lại 6 map Rừng bằng code 3D; lần này: PILOT một góc Bìa Rừng rồi dừng ở cổng duyệt)
Nhánh: map-forest-3d (tách từ map-diorama-forest @ 375bad7f)   Commit xanh gần nhất: 375bad7f (gốc)
Mốc hiện tại: U2 — bộ sinh vật thể + bảng xoay   Vòng: 1/3   Model coder: opus
Đang làm: Chỉ đạo — commit U1, viết brief U2 (12:03)
Brief đang chạy: Brief U1 (cuối file) + Brief F U1 v2
Ngưỡng: MAP_SCENE_STANDARD §8 > 7,5, tiêu chí 2 ≥ 1,5, Khối ≥ 1,5 (ảnh dán = loại) (design.md đầu file + §C)   Pilot: U3 —

## Yêu cầu chủ dự án (tóm tắt, nguyên văn ở tin nhắn mở việc 2026-11-20)
A dựng toàn bộ map bằng code 3D (dùng lại địa hình diorama đẹp) · B lưới gameplay quyết vị trí, ảnh Gemini quyết hình ảnh; không đổi luật/save/content gameplay · C một nguồn ô chặn, test mặt nạ ↔ vật 2 chiều + phím debug lưới ô chặn · D vật = khối 3D thật, toon + viền, 1 nguồn sáng, bóng theo hình, gốc bám đất, gió hình học; guard cấm môi trường tải PNG / tấm phẳng mang ảnh (trừ nhân vật, quái, VFX) · E covers (decision 045) lớp phủ 3D đặc 100 %, chỉ vùng có chân trưởng nhóm mờ 0,4–0,6 s, đệm 1 ô; 2 biến thể (ẩn hẳn / ~15 % + bóng lá); lối vào có gợi ý · F đường thường không gì trong suốt: bỏ see:true (dressTrees, dressThings, canopyCover); luật đặt vật camera 52°; test che khuất; giữ viền bóng nhân vật (cards.ts:162) · G heo/quái/nhân vật vẫn 2D: sửa viền (bleed màu, mòn alpha 1 px, textures.ts), bóng đổ thật, chiếu sáng theo cảnh · H không xóa asset cũ (classic 2D = đường lùi máy yếu).
FPS: RTX 2060 Đẹp ≥ 60 (ANIM_GPU=high), iGPU Nhẹ ≥ 30 (ANIM_GPU=low), báo cáo in tên adapter.
Ảnh tham chiếu Bìa Rừng (Chỉ đạo chọn, chủ dự án xác nhận ở cổng): ảnh Gemini gốc art_inbox/.batch/adventure-16-forest-3q/M1_BG.png (1365×768); bản phóng khớp lưới 64 px/ô art_inbox/.batch/adventure-16-forest-3q/bg_adv_v3_forest_edge_master.png (4096×2304 = 64×36 ô, decision 046), khối trong public/assets/environment/adventure_v3/bg_adv_v3_forest_edge_c*.png. (adventure-update-layout/M1_* là ảnh chụp game cũ, KHÔNG phải ảnh Gemini.)

## Đơn vị (dự kiến; designer chốt)
| # | Đơn vị | Trạng thái | Vòng | Điểm | Commit |
|---|---|---|---|---|---|
| U1 | Nền: script ảnh→đặc tả cảnh (bảng màu), shader toon+viền, sửa viền sprite (G), một nguồn ô chặn + test 2 chiều + phím debug, guard | ✅ | 2 | (không chấm ảnh) | commit U1 |
| U2 | Bộ sinh vật thể pilot (cây, bụi, nấm, đá, cỏ/hoa, gốc, khúc gỗ) + bảng xoay 8 góc × 3 hướng nắng | ⏳ | 0 | — | — |
| U3 | PILOT góc Bìa Rừng ~25×15 ô: lối, cây, bụi, nấm, đá, nước/gò, vùng ẩn canopy 2 biến thể, bỏ see:true, test che khuất, FPS 2 máy | ⏳ | 0 | — | — |
| G1 | ⏸ CỔNG DUYỆT chủ dự án: pilot + decision 065 + chọn biến thể vùng ẩn | ⏳ | — | — | — |
Sau cổng (CHƯA làm): bộ kit Rừng đầy đủ + bảng xoay → Bìa Rừng hoàn chỉnh (chơi thử, FPS, test che khuất) → 5 map còn lại (deep, heart, hollow, falls, marsh) → chế độ Nhẹ trên iGPU được duyệt → mới lưu trữ asset cũ (H).

## Nhật ký (một dòng mỗi báo cáo, mới nhất dưới cùng)
- 11:13 Chỉ đạo P: tạo nhánh map-forest-3d, STATE, chọn ảnh tham chiếu.
- 11:15 Explore R2: maps.json v3 (không dùng docs/maps/v2), 1 cover cover_f1_a (49..58×23..30) + rương ẩn (55,27); khung pilot đề xuất A x34..58 y17..31 (nước bờ đông, khối rừng, cover, nhóm e/f/d; không có gò/vách); PIL + pngjs có sẵn. (99k, 1,7′)
- 11:16 Explore R1: bảng GIỮ/THAY module diorama, see:true 10 chỗ, camera PITCH 52° FOV 22° DIST 49, PCF 1536², công cụ shots/walk/profile/denseSpots, guard `forbidden`; khoảng trống: toon/outline, geometry thủ tục, test che khuất (88k, 1,9′)
- 11:16 checker K0: XANH 5/5, 2190/2190 test, guard 861 file (16k, 2,5′)
- 11:16 Chỉ đạo: ghi research.md (R1+R2); giao designer opus D
- 11:24 designer D: design.md 80 dòng + nháp 065; geo/ sau cờ ViewOpts.geo, toon 3 bậc + vỏ đảo mặt, Khối ≥ 1,5; bảng màu mới ƯỚC (designer không chạy được script) → U1 đo; 8 câu F (101k, 5,9′)
- 11:24 Chỉ đạo: tạm quyết 8 câu F cho pilot (design.md §F'), giao coder opus U1
- 11:47 coder U1 v1: #1–#5 ✅, #6 ⏳ (nắng từ phía camera → bóng sprite rơi sau, không thấy hình); halo trước đã 0 % → thước không đo đúng lỗi; bảng màu đo: cỏ #b0c251 đất #e6bf79 nước #96d0cc tán #3c5b32/#587a3b/#61863e; adapter RTX 3050 (không phải 2060!) 60 fps; báo cáo Chỉ đạo dán (240k, 22′)
- 11:47 Chỉ đạo: vòng F2 U1 — nắng geo=1 chiếu ngang/sau, thước halo đo đúng lỗi, phím G game dev, dioramaWalk --to
- 12:00 coder U1 v2: nắng geo Tây Bắc, toon đều, thước halo bắt đúng (rương 7,2 → 0,6 %), phím G dev, walk --to; #5 dư do viền nắng sprite, #6 bóng có hình ở chỗ trống (41,20) (+74k, 12′; tổng 314k)
- 12:00 Chỉ đạo: RIM=0 (spriteLight.ts), chấp nhận #5/#6 (lý do U1/v2/report.md); độ sáng sprite ngày dưới đèn sau (C.8) → U3; giao checker K U1
- 12:03 checker K U1: XANH, 2229/2229, guard 872 file (≈20k, 4′)
- 12:03 Chỉ đạo M: commit U1

Đỏ sẵn (baseline): rỗng (K0 xanh 2190/2190)
Lỗi đang mở: sprite tối hơn ban ngày khi geo=1 (đèn từ sau, pháp tuyến cố định về camera) → U3 đo C.8 và sửa
Chờ chủ dự án: (ở cổng G1) design.md §F 8 câu — Chỉ đạo đã tạm quyết §F'; xác nhận ảnh tham chiếu M1_BG
Ghi chú: cây làm việc sạch lúc bắt đầu. Không commit package-lock.json / studio/.

## Brief D (designer opus)
Viết docs/agent-loop/forest-3d/design.md theo mẫu .claude/skills/agent-loop/references/design.md VÀ bản nháp docs/decisions/065-forest-3d-geometry.md (trạng thái "Nháp — chờ chủ dự án duyệt"; nêu quan hệ với 064 (thay phần vật dạng thẻ, giữ địa hình/renderer/đường lùi) và 017 (ngoại lệ art như 064), và yêu cầu A–H).
Mục tiêu: dựng map Rừng bằng hình học 3D code; lần này chỉ PILOT góc Bìa Rừng khung A x34..58 y17..31 rồi dừng ở cổng duyệt. Yêu cầu A–H nguyên văn: mục "Yêu cầu chủ dự án" trong docs/agent-loop/forest-3d/STATE.md.
Đơn vị (đề xuất, được chỉnh; mỗi đơn vị ≤ 1 lượt coder opus ~250k): U1 nền (script ảnh→đặc tả cảnh, toon+viền, sửa viền sprite G, một nguồn ô chặn + test 2 chiều + phím debug, guard) · U2 bộ sinh vật thể pilot + bảng xoay 8 góc × 3 hướng nắng · U3 pilot cảnh (vùng ẩn 2 biến thể, bỏ see:true, test che khuất, FPS 2 máy, bằng chứng).
Đọc: docs/agent-loop/forest-3d/research.md, docs/maps/MAP_SCENE_STANDARD.md, docs/decisions/064-diorama-forest.md, 046-adventure-map-v3-painted.md, 045 (mục covers), docs/ARCHITECTURE.md (phần scene/guard), src/areas/adventure/scene/diorama/{dioramaView,blockers,look,followCam,cards,contracts}.ts, content/schemas/adventure/maps.ts. Ảnh: được mở art_inbox/.batch/adventure-16-forest-3q/M1_BG.png (ảnh Gemini gốc) và crop vùng khung A của bg_adv_v3_forest_edge_master.png (64 px/ô → pixel x 2176..3776, y 1088..2048; cắt bằng python PIL ra file tạm trong art_inbox/agent-loop/forest-3d/D/) để mô tả hình ảnh đích (đo màu bằng script, không ước lượng).
Phải có trong design.md:
1. Kiến trúc: thư mục mới (vd src/areas/adventure/scene/diorama/geo/), file ≤ 300 dòng, cách gắn vào dioramaView/blockers, cái giữ/thay theo research; không dependency mới; luật guard mới (cấm môi trường tải PNG/cardOf/forestKit/loadCard/PlaneGeometry mang map texture; ngoại lệ nhân vật, quái, VFX) — viết pattern cụ thể.
2. Shader toon + viền chung (một nguồn sáng, số bậc, cách viền: vỏ đảo mặt hay pass hậu kỳ — chọn theo ngân sách FPS RTX 2060 Đẹp ≥ 60 / iGPU Nhẹ ≥ 30), bóng đổ theo hình, gốc bám đất, gió uốn hình học.
3. Bộ sinh vật thể: từng loại (cây sồi/thông/tán, bụi, nấm, đá, cỏ lá mỏng, hoa, gốc, khúc gỗ) — tham số, số tam giác tối đa, instancing, biến thể theo seed.
4. Quy trình "ảnh Gemini → đặc tả cảnh": script lấy mẫu màu (node + pngjs, hoặc python PIL — chọn một) ra file đặc tả (đường dẫn, định dạng) + phần agent đọc vùng; đặc tả khung A thật (bảng màu đo được).
5. Một nguồn ô chặn: hợp đồng mặt nạ ô chặn ↔ vật nhìn thấy 2 chiều (test tên gì, đo thế nào), phím debug lưới ô chặn (phím nào, chỉ dev/lab hay cả game).
6. Vùng ẩn E: lớp phủ 3D đặc, mờ 0,4–0,6 s theo ô chân trưởng nhóm, đệm 1 ô, 2 biến thể (A ẩn hẳn / B ~15 % + bóng lá loang), gợi ý lối vào; giữ findCover/coverAt/foundSecrets.
7. Đường thường F: bỏ see:true, luật đặt vật (ô chặn ngay phía camera của ô đi được chỉ vật thấp ≤ ? đơn vị), test che khuất tự động (ngưỡng % che đội đo thế nào), giữ xrayMaterial.
8. Sprite G: bleed màu viền, mòn alpha 1 px, sửa textures.ts, bóng đổ thật dưới chân, chiếu sáng theo cảnh.
9. Lệnh chụp/đo NGUYÊN VĂN cho pilot (dùng lại dioramaShots/Walk/Profile, thêm cờ/script nếu cần) cho đủ bằng chứng: ảnh game cạnh crop Gemini; bảng xoay 8 góc × 3 hướng nắng; vùng ẩn 3 khung (ngoài/đang vào/trong) × 2 biến thể; dải khung đi dọc lối; ảnh mặt nạ ô chặn; ảnh lia camera nhẹ (thị sai); FPS ANIM_GPU=high Đẹp + ANIM_GPU=low Nhẹ, in tên adapter. Thư mục R = art_inbox/agent-loop/forest-3d/<unit>/v<n>.
10. Thước: MAP_SCENE_STANDARD §8 > 7,5 (tiêu chí 2 ≥ 1,5) + tiêu chí "Khối" mới (mặt sáng/tối, bóng khớp hình, gốc bám đất, thị sai khi lia; vật như ảnh dán = loại ngay) — ghi cách chấm và ngưỡng Khối. Mỗi kiểm đánh số, đo được.
11. Kế hoạch sau cổng (chỉ liệt kê): kit Rừng đầy đủ, Bìa Rừng hoàn chỉnh, 5 map còn lại, chế độ Nhẹ iGPU, lưu trữ asset cũ (H).
Ngoài phạm vi: đổi luật/save/content gameplay, map khác ngoài khung A, xóa asset. Cần đổi gameplay/save/art mới hoặc MAP_SCENE_STANDARD §6 (vòng nhìn xuyên mâu thuẫn F) → ghi "Cần chủ dự án quyết", không tự quyết. Thiết kế gốc (decision 048). Báo ≤ 20 dòng; ghi design.md + 065 bằng Write rồi `ls` kiểm.

## Brief U1 (coder opus)
Đơn vị U1 của forest-3d (repo D:\Local\Sobi_World, nhánh map-forest-3d). Làm đúng docs/agent-loop/forest-3d/design.md §A + §B U1 + §F' (không đọc mục U2/U3 ngoài phần cần cho giao diện). Đọc thêm: docs/agent-loop/forest-3d/research.md; src/areas/adventure/scene/diorama/{dioramaView,textures,cards,party,foes,blockers,look}.ts; tools/admin/diorama/*; scripts/maps/dioramaShots.ts; scripts/guard/config.mjs; tests/unit/dioramaBlockers.test.ts.
Phạm vi U1: scripts/art/forest3d/{scene_spec.py, side_by_side.py, halo_meter.py, palette_delta.py}; chạy scene_spec ra palette.ts + docs/maps/diorama/spec/map_forest_edge_A.json + ref_A.png (art_inbox/agent-loop/forest-3d/D/ref_A.png), mở ref_A.png và viết map_forest_edge_A.md (5 dòng hình dáng); geo/toon.ts, wind.ts, outline.ts, blockGrid.ts (phím G, chỉ lab/DEV), palette.ts; tách dioramaView → diorama/dressing.ts (buildDressing, geo chưa có kit thì geo=1 dựng cầu toon thử trong lab); ViewOpts.geo + lab `?geo=1&cover=A|B`; cờ dioramaShots `--geo`, `--mask` (dioramaWalk `--geo --to` nếu gọn); guard forbidden cho geo/ đúng §A; spriteEdge.ts thuần + loadCard {sprite:true} cho đội/quái/rương, bóng sprite thật (customDepthMaterial), blob AO 0,35; test spriteEdge.test.ts + geoBlockers.test.ts (mức kế hoạch: mọi ô chặn có kind + chân/vật, không chân chặn trên ô đi được, 6 map Rừng, cổng mở/đóng).
Được sửa: src/areas/adventure/scene/diorama/** (thêm geo/), tools/admin/diorama/**, scripts/maps/**, scripts/art/forest3d/**, scripts/guard/config.mjs, tests/unit/{spriteEdge,geoBlockers}.test.ts, docs/maps/diorama/spec/**. Không đổi: content/, save, src/core/, logic/, file asset; game khi geo tắt chỉ khác ở sprite (viền + bóng).
Tự kiểm: npx tsc --noEmit; npx eslint <file đã sửa>; npm run guard; npx vitest run tests/unit/spriteEdge.test.ts tests/unit/geoBlockers.test.ts tests/unit/dioramaBlockers.test.ts tests/unit/dioramaQuality.test.ts (≤ 5 phút); thử guard đỏ khi thêm `loadCard(` vào 1 file geo/ rồi bỏ.
Chụp sau lần sửa cuối (lab `npm run admin` cổng 5175 chạy nền; mỗi lệnh giới hạn 10 phút), R = art_inbox/agent-loop/forest-3d/U1/v1: mặt nạ `B --spots "46,24" --mask --out <R>/mask`; sprite `B --spots "54,20" --times day,night --out <R>/sprite` (geo=1 và geo=0); cầu toon thử `B --spots "46,24" --out <R>/toon`; halo_meter trước (git stash không được dùng — chụp sprite trước khi sửa textures.ts vào <R>/sprite_before) / sau. B = `npx tsx scripts/maps/dioramaShots.ts --base http://localhost:5175 --map map_forest_edge --geo --gpu`, ANIM_GPU=high.
Báo cáo ≤ 20 dòng VÀ ghi <R>/report.md (Write rồi `ls`): file đã sửa + 1 dòng lý do; kết quả tự kiểm; bảng hợp đồng U1 #1–#6 ✅ dựng (đã chạy/đã thấy) | ⏳ chưa (lý do); số đo (halo trước/sau %, bậc toon, độ dày viền px, hash palette 2 lần chạy, tên adapter); 8 dòng bảng màu đo được (lớp: hex).
Không commit, không đổi nhánh, không junction / symlink node_modules, không commit package-lock.json / studio/.

## Brief F U1 v2 (SendMessage coder U1)
Vòng 2/3 U1. Không có reviewer; sửa theo thứ tự, không làm thêm:
1. #6 + bậc toon (cùng nguyên nhân: nắng chiếu từ phía camera làm phẳng khối và giấu bóng). Khi geo=1 (chỉ geo; geo=0 giữ nguyên ánh sáng): đèn hướng chính chiếu từ phía TRÊN-TRÁI-SAU (từ hướng Tây Bắc so với khung, cao 40–50°) cho cả 3 preset ngày/chiều/đêm, để bóng rơi về Đông Nam (phía dưới-phải khung, thấy được), mặt nắng/mặt khuất của khối tách rõ. Hộp bóng theo khung vẫn chứa bóng. Sau đó xem lại mép bậc toon (trải đều nếu khối đọc được) và báo tỉ lệ pixel 3 bậc của cầu thử. Đo: sprite (54,20) ngày crop 4× thấy bóng hình người/heo (không elip), ghi % diện tích bóng thấy được.
2. Thước halo không bắt được lỗi thật (ảnh trước đã 0 %). Định nghĩa lại halo_meter.py theo lỗi chủ dự án nêu: pixel vòng viền 1–2 px sáng hơn trung bình phần trong sprite kề nó ≥ 0,12 độ sáng HOẶC gần màu nền gốc (xám sáng ~RGB 195, bão hòa thấp). Chứng minh thước bắt được: chạy trên 1 ảnh prop public/assets/props/adventure_map/*.png dựng thẻ thô (không spriteEdge) vs có spriteEdge (trước > sau rõ), và trên sprite đội/quái trước/sau.
3. Phím G trong game bản dev (import.meta.env.DEV) như design §A, không vào bản ship.
4. dioramaWalk --to x,y.
Chụp lại vào art_inbox/agent-loop/forest-3d/U1/v2/ (thư mục mới): sprite (54,20) day,golden,night geo=1 + crop 4×; toon cầu thử; halo trước/sau (prop + sprite); mask lại 1 ảnh. Tự kiểm như brief U1. Báo như brief U1 (bảng hợp đồng #1–#6 + số đo); nếu không ghi được report.md thì trả nguyên văn, Chỉ đạo dán.
