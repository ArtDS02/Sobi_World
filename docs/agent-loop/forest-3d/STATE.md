# STATE — forest-3d (dựng lại 6 map Rừng bằng code 3D; lần này: PILOT một góc Bìa Rừng rồi dừng ở cổng duyệt)
Nhánh: map-forest-3d (tách từ map-diorama-forest @ 375bad7f)   Commit xanh gần nhất: e8589f7d (U1)
Mốc hiện tại: U3a — pilot phần 1 (dựng cảnh khung A)   Vòng: 1/3   Model coder: opus
Đang làm: coder opus U3a v1 (bắt đầu 12:43)
Brief đang chạy: Brief U3a (cuối file)
Ngưỡng: MAP_SCENE_STANDARD §8 > 7,5, tiêu chí 2 ≥ 1,5, Khối ≥ 1,5 (ảnh dán = loại) (design.md đầu file + §C)   Pilot: U3 —

## Yêu cầu chủ dự án (tóm tắt, nguyên văn ở tin nhắn mở việc 2026-11-20)
A dựng toàn bộ map bằng code 3D (dùng lại địa hình diorama đẹp) · B lưới gameplay quyết vị trí, ảnh Gemini quyết hình ảnh; không đổi luật/save/content gameplay · C một nguồn ô chặn, test mặt nạ ↔ vật 2 chiều + phím debug lưới ô chặn · D vật = khối 3D thật, toon + viền, 1 nguồn sáng, bóng theo hình, gốc bám đất, gió hình học; guard cấm môi trường tải PNG / tấm phẳng mang ảnh (trừ nhân vật, quái, VFX) · E covers (decision 045) lớp phủ 3D đặc 100 %, chỉ vùng có chân trưởng nhóm mờ 0,4–0,6 s, đệm 1 ô; 2 biến thể (ẩn hẳn / ~15 % + bóng lá); lối vào có gợi ý · F đường thường không gì trong suốt: bỏ see:true (dressTrees, dressThings, canopyCover); luật đặt vật camera 52°; test che khuất; giữ viền bóng nhân vật (cards.ts:162) · G heo/quái/nhân vật vẫn 2D: sửa viền (bleed màu, mòn alpha 1 px, textures.ts), bóng đổ thật, chiếu sáng theo cảnh · H không xóa asset cũ (classic 2D = đường lùi máy yếu).
FPS: RTX 2060 Đẹp ≥ 60 (ANIM_GPU=high), iGPU Nhẹ ≥ 30 (ANIM_GPU=low), báo cáo in tên adapter.
Ảnh tham chiếu Bìa Rừng (Chỉ đạo chọn, chủ dự án xác nhận ở cổng): ảnh Gemini gốc art_inbox/.batch/adventure-16-forest-3q/M1_BG.png (1365×768); bản phóng khớp lưới 64 px/ô art_inbox/.batch/adventure-16-forest-3q/bg_adv_v3_forest_edge_master.png (4096×2304 = 64×36 ô, decision 046), khối trong public/assets/environment/adventure_v3/bg_adv_v3_forest_edge_c*.png. (adventure-update-layout/M1_* là ảnh chụp game cũ, KHÔNG phải ảnh Gemini.)

## Đơn vị (dự kiến; designer chốt)
| # | Đơn vị | Trạng thái | Vòng | Điểm | Commit |
|---|---|---|---|---|---|
| U1 | Nền: script ảnh→đặc tả cảnh (bảng màu), shader toon+viền, sửa viền sprite (G), một nguồn ô chặn + test 2 chiều + phím debug, guard | ✅ | 2 | (không chấm ảnh) | e8589f7d |
| U2 | Bộ sinh vật thể pilot (cây, bụi, nấm, đá, cỏ/hoa, gốc, khúc gỗ) + bảng xoay 8 góc × 3 hướng nắng | ✅ | 2 | Khối 1,75 · dáng 1,5 · đọc 1,5 | (commit U2) |
| U3a | PILOT phần 1: dựng cảnh khung A bằng kit (placeRules trần chiều cao, dressGeo, nền cọ thủ tục, sen), bỏ see:true ở geo, test 2 chiều + placement + che khuất, sửa sót U2, sprite ngày | 🔧 | 1 | — | — |
| U3b | PILOT phần 2: vùng ẩn 3D 2 biến thể + gợi ý lối vào, rương 3D, đủ bằng chứng §A lệnh 1–9, FPS 2 máy → K + V (chấm cả pilot) | ⏳ | 0 | — | — |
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
- 12:03 Chỉ đạo M: commit U1 e8589f7d; giao coder opus MỚI U2
- 12:23 coder U2 v1: 13 loại + rương, #1–#6 ✅ (IoU ≤ .76, sáng/khuất ≥ 1,45, gió đỉnh 6,2 px gốc 0), 194 test; báo cáo Chỉ đạo dán (194k, 19′)
- 12:23 Chỉ đạo: giao checker K U2 ∥ reviewer MỚI V U2 v1
- 12:25 reviewer U2 v1: KHÔNG ĐẠT — Khối 1,75 ✓, hình dáng 1,25 ✗, đọc được 1,25 ✗; 6 lỗi (tán ít cục không súp lơ, dương xỉ tam giác, khe sáng đáy bụi/đá, sồi/tán/bụi cùng hình ở cỡ thật, màu đá theo đèn, viền mỏng) (49k, 0,7′)
- 12:26 checker K U2 v1: XANH 2387/2387 (≈15k)
- 12:26 Chỉ đạo: vòng F2 U2 (SendMessage coder U2), bỏ mục màu đá theo đèn
- 12:40 coder U2 v2: 6 mục đạt số (cục sồi 13–14, tán lớn 17–20; dương xỉ 14 thùy; khe 0 px; bụi 1,85–1,90; hue đá ≤ 18,4°; viền 2,3–2,5 px); trần sồi 1 100 / tán lớn 1 400; báo cáo Chỉ đạo dán
- 12:40 Chỉ đạo: checker K U2 v2 ∥ reviewer V U2 v2 (SendMessage cùng reviewer)
- 12:41 reviewer U2 v2: ĐẠT sát ngưỡng — Khối 1,75 · hình dáng 1,5 · đọc được 1,5; còn (không chặn): dương xỉ răng lược thưa, vệt sáng mảnh dưới đá/bụi (số đo 0 px không khớp mắt, K3 0,25), viền tán còn mỏng hơn ref → chuyển vào U3a
- 12:43 checker K U2 v2: XANH 2388/2388 (≈13k, ~2′)
- 12:43 Chỉ đạo M: commit U2; giao coder opus MỚI U3a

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

## Brief U2 (coder opus MỚI)
Đơn vị U2 của forest-3d (repo D:\Local\Sobi_World, nhánh map-forest-3d, U1 đã commit e8589f7d). Làm đúng docs/agent-loop/forest-3d/design.md §A + §B U2 + §F' (đọc §B U3 chỉ để biết vật nào cần). Đọc thêm: src/areas/adventure/scene/diorama/geo/{toon,outline,wind,light,palette,probe}.ts, dressing.ts, cards.ts:195-221 (chunk/instancing cũ), tools/admin/diorama/dioramaLab.ts, scripts/maps/dioramaShots.ts, docs/maps/diorama/spec/map_forest_edge_A.{json,md}; ảnh mẫu được mở: art_inbox/agent-loop/forest-3d/D/ref_A.png (để bắt hình dáng tán "súp lơ", thân loe rễ, dương xỉ, đá).
Phạm vi: geo/kit/{tree,bush,small,rock,variants}.ts (sồi, thông, tán lớn, bụi, dương xỉ, nấm, đá, cỏ, hoa, gốc, khúc gỗ, sen) + THÊM rương 3D (hộp + nắp + đai kim loại, trạng thái đóng/mở = nắp xoay; §F' mục 4) đúng bảng tam giác §B U2; màu CHỈ từ geo/palette.ts (số đo); toon + vỏ viền + gió từ U1; geo/instances.ts (InstancedMesh theo loại × biến thể, chunk 12 ô, instanceColor) nếu cần cho bảng xoay; trang lab bảng xoay + scripts/maps/geoTurntable.ts (mỗi loại 1 tấm 8 cột yaw 0–315° × 3 hàng nắng ngày/chiều/đêm, ô 256 px, mặt đất phẳng nhận bóng, đèn geo/light.ts) + silhouettes.json (IoU bóng hình yaw 0↔90, bbox tỉ lệ ở yaw 0, sáng/khuất); tests/unit/geoKit.test.ts (ngân sách tam giác, tất định cùng seed cùng hash, chân y=0, không NaN). Chưa dựng cảnh map (U3).
Được sửa: src/areas/adventure/scene/diorama/geo/**, tools/admin/diorama/**, scripts/maps/geoTurntable.ts, tests/unit/geoKit.test.ts. Không đổi: content/, save, src/core/, logic/, asset; game khi geo tắt không đổi; file khác của diorama chỉ khi bắt buộc (ghi lý do).
Tự kiểm: npx tsc --noEmit; npx eslint <file đã sửa>; npm run guard; npx vitest run tests/unit/geoKit.test.ts tests/unit/geoBlockers.test.ts (≤ 5 phút).
Chụp sau lần sửa cuối (lab `npm run admin` cổng 5175 chạy nền, mỗi lệnh ≤ 10 phút, ANIM_GPU=high): `npx tsx scripts/maps/geoTurntable.ts --base http://localhost:5175 --gpu --out art_inbox/agent-loop/forest-3d/U2/v1/turntable`; thêm 1 khung gió: 2 ảnh cách 0,5 s của tấm sồi + dương xỉ + cỏ, đo dịch đỉnh/gốc px; 1 ảnh "cụm" 3×3 m đặt các loại cạnh nhau cùng cỡ thật dưới camera game 52° (để reviewer so tỉ lệ với ref_A.png).
Báo cáo ≤ 20 dòng VÀ ghi art_inbox/agent-loop/forest-3d/U2/v1/report.md (Write rồi `ls`; nếu bị chặn thì trả nguyên văn, Chỉ đạo dán): file + 1 dòng lý do; tự kiểm; bảng hợp đồng U2 #1–#6 ✅ (đã chạy/đã thấy) | ⏳; bảng mỗi loại: tam giác, IoU, tỉ lệ bbox, sáng/khuất; gió px; tên adapter.
Không commit, không đổi nhánh, không junction / symlink node_modules, không commit package-lock.json / studio/. Tắt vite mình mở.

## Brief F U2 v2 (SendMessage coder U2)
Vòng 2/3 U2. Reviewer v1: Khối 1,75 ✓, hình dáng 1,25 ✗ (cần ≥ 1,5), đọc được 1,25 ✗ (cần ≥ 1,5). Chi tiết art_inbox/agent-loop/forest-3d/U2/v1/review.md. Sửa theo thứ tự, không làm thêm:
1. Tán sồi/tán lớn: "súp lơ" nhiều cục nhỏ như ref_A — 14–20 cục/cây, nhiễu đỉnh ±8 % theo seed, vertex color sáng/tối theo từng cục; đo: số cục thấy ở yaw 0 ≥ 12; giữ ngân sách tam giác (nâng trần sồi tới 1 100, tán lớn 1 400 nếu bắt buộc, ghi lại).
2. Dương xỉ: lá lông chim cong — mỗi lá 6–8 thùy, bề rộng giảm dần, cong xuống; đo ≥ 6 thùy/lá, ≤ 260 tam giác.
3. Bụi + đá: khe sáng giữa đáy và bóng — hạ gốc 0,03–0,05 và/hoặc chỉnh normalBias/bias cho geo; đo crop 4×: 0 pixel sáng hơn nền > 15 % trong dải 3 px dưới đáy (ngày, yaw 0/45/90).
4. Đọc được ở cỡ thật: bụi thấp-rộng hơn (rộng/cao ≥ 1,8) và tông khác tán cây (dùng crownLight/rim của palette); sồi lộ thân loe ≥ 25 % chiều cao; chụp cluster crop 2× ở camera game 52° (vật ≥ 200 px) — mỗi loại nhận ra được.
5. (Bỏ mục màu đá theo đèn của reviewer: nhuộm chiều/đêm là preset ánh sáng, đúng ý.) Chỉ kiểm đá ngày lệch hue ≤ 20° so với palette rock.
6. Viền cây/tán/bụi dày hơn cho giống mực đậm ref_A: 2,2–2,6 px ở 1600 px (cỏ/hoa giữ); đo lại độ dày.
Chụp lại toàn bộ vào art_inbox/agent-loop/forest-3d/U2/v2/turntable (thư mục mới). Tự kiểm như brief U2. Báo như brief U2 (bảng hợp đồng + bảng loại + số đo mục 1–6); nếu không ghi được report.md thì trả nguyên văn.

## Brief U3a (coder opus MỚI)
Đơn vị U3a (pilot phần 1) của forest-3d (repo D:\Local\Sobi_World, nhánh map-forest-3d; U1 e8589f7d, U2 đã commit). Làm theo docs/agent-loop/forest-3d/design.md §A + §B U3 + §C + §D + §F' — PHẦN: dựng cảnh khung A (x34..58, y17..31) khi geo=1: geo/placeRules.ts (THUẦN, trần chiều cao theo d như §A "Đường thường"), geo/dressGeo.ts (thay dressTrees + phần môi trường dressThings/mushrooms/buildLilies khi geo=1, nối qua dressing.ts; blockerPlan là nguồn vị trí duy nhất; placeFeet thêm fern/log/mushroom qua roll seed chỉ khi geo=1 — game geo=0 không đổi), geo/lilies.ts (sen 3D), nền: khi geo=1 thay nét cọ tGrass của groundPaint bằng nhiễu thủ tục + màu palette đo (§F' 5), bỏ mọi `see: true`/vòng xuyên ở đường geo (giữ xrayMaterial cho đội). Chưa làm: lớp phủ vùng ẩn, rương 3D, bộ bằng chứng đầy đủ (U3b) — cover cứ để trống/tán cũ.
Sửa sót từ U2 (review art_inbox/agent-loop/forest-3d/U2/v2/review.md): (a) dương xỉ thùy rộng, rậm hơn, bỏ dáng răng lược (≤ 260 tam giác); (b) vệt sáng mảnh giữa đáy đá/bụi và bóng (số đo 0 px của turntable không khớp mắt) — sửa trong cảnh game (lún theo §A "gốc bám đất" min heightAt − 0,05 / bias), đo crop 4× trên ảnh game; (c) viền tán dày gần ref_A. Sprite: khi geo=1 đội/quái tối hơn ban ngày do đèn từ sau (pháp tuyến cố định về camera) — sửa để độ sáng sprite ngày ≈ geo=0 (±10 %) và đêm/ngày 0,35–0,7 (§C.8).
Test: tests/unit/geoPlacement.test.ts (6 map Rừng, mọi vật tuân trần theo d, tán ≤ 1,2); mở rộng geoBlockers.test.ts thành hợp đồng 2 chiều trên vật geo thật (§A "Một nguồn ô chặn" a+b); scripts/maps/dioramaOcclusion.ts (lệnh 8 §A, ghi occlusion.json: % pixel trưởng nhóm thấy được ở mọi ô đi được khung A ngoài cover nới 1 ô, xray tắt khi đo; ngưỡng ≥ 85 %).
Đọc thêm: research.md; src/areas/adventure/scene/diorama/{dressing,dressTrees,dressThings,mushrooms,blockers,groundPaint,ground,party,foes,spriteLight}.ts; geo/** (U1+U2); docs/maps/diorama/spec/map_forest_edge_A.{json,md}; ảnh mẫu được mở: art_inbox/agent-loop/forest-3d/D/ref_A.png.
Được sửa: src/areas/adventure/scene/diorama/** , tools/admin/diorama/**, scripts/maps/**, tests/unit/{geoPlacement,geoBlockers,geoKit}.test.ts. Không đổi: content/, save, src/core/, logic/, asset; game geo=0 không đổi (trừ đã có ở U1).
Tự kiểm: npx tsc --noEmit; npx eslint <file đã sửa>; npm run guard; npx vitest run tests/unit/geoPlacement.test.ts tests/unit/geoBlockers.test.ts tests/unit/geoKit.test.ts tests/unit/dioramaBlockers.test.ts tests/unit/dioramaQuality.test.ts (≤ 5 phút).
Chụp sau lần sửa cuối (lab `npm run admin` cổng 5175 chạy nền, mỗi lệnh ≤ 10 phút, ANIM_GPU=high), R = art_inbox/agent-loop/forest-3d/U3a/v1: lệnh §A 1 (chỉ --times day), 2 (so Gemini), 6 (mask), 8 (occlusion), và crop 4× 5 gốc + đáy đá/bụi.
Báo cáo ≤ 20 dòng VÀ ghi <R>/report.md (Write rồi ls; bị chặn thì trả nguyên văn, Chỉ đạo dán): file + 1 dòng lý do; tự kiểm; bảng PHẢI THẤY U3 #1,#2,#3,#5,#6 (phần quái; rương = U3b) ✅/⏳ + mục a/b/c/sprite; số: occlusion min/median %, số vật bị đổi loại do trần, ΔE từng lớp (palette_delta.py), FPS + tên adapter, tam giác/draw call (dioramaProfile --geo nếu có).
Không commit, không đổi nhánh, không junction / symlink node_modules, không commit package-lock.json / studio/. Tắt vite mình mở.

## Brief U3b (coder opus MỚI) — giao sau khi U3a commit
Đơn vị U3b (pilot phần 2). design.md §A "Vùng ẩn (E)" + §B U3 #4,#6 (rương) + §C + §F' 4: geo/canopyGeo.ts + geo/coverFade.ts (THUẦN) 2 biến thể A/B qua lab `cover=A|B`, vòm lối vào + 3 đá dẫn; rương 3D (kit/chest.ts) thay thẻ khi geo=1, trạng thái mở theo game; tests/unit/geoCoverFade.test.ts. Rồi chụp ĐỦ bộ bằng chứng §A lệnh 1–9 vào art_inbox/agent-loop/forest-3d/U3b/v1 (spots 3 giờ, compare.jpg, turntable lại, coverA/coverB 3 khung, walk ≥ 20 s --from 34,20 --to 54,26, mask, pan 4 ô, dense, occlusion, FPS ANIM_GPU=high Đẹp + ANIM_GPU=low Nhẹ in tên adapter). (Điền chi tiết khi giao.)
