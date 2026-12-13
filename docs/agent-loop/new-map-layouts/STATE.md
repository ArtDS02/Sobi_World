# STATE — new-map-layouts (bố cục nháp 23 map mới, xếp lên đại bản đồ, sơ đồ + mô tả cho Codex)
Nhánh: ui-popup-standard   Mốc đối chiếu U6: 8b45fa40
Mốc hiện tại: U7 — cổ đường trên sơ đồ (design §H)   Vòng: 1/3
Đang làm: đã kiểm sơ đồ, tiếp tục art theo TIEN-DO.md của tron-bo-adventure.
Báo cáo: art_inbox/agent-loop/new-map-layouts/U7/v1/report.md
Ngưỡng: mọi kiểm của design.md ✅ + atlasCheck "no new problems" (design.md §C)   Pilot: U1 Đảo Mai Rùa 8,0 (tham khảo)

## Đơn vị
| # | Đơn vị | Trạng thái | Vòng | Điểm | Commit |
|---|---|---|---|---|---|
| U1 | Công cụ sinh + Đảo Mai Rùa (5 map) — pilot | ✅ | 2 | 8,0 | (commit này) |
| U2 | Đỉnh Giông Trôi (5 map) | ✅ | 2 | 7,5 | (commit này) |
| U3 | Thung Lũng Không Ngủ (5 map) | ✅ | 2 | 8,0 | da105e9f |
| U4 | Thành Đèn Tắt (5 map) | ✅ | 2 | 7,5 | df78152b |
| U5 | Thành Chìm, Hang Xoáy Nước, Xưởng Tượng + tầng dưới đất + ghi file chắc | ✅ | 1 | 8,0 | 9f277f0c |
| U5b | Chỉnh lỗi nhỏ 17 mục (U1–U5) | ✅ | 1 | 8,0 | bc4e94ad |
| U6 | Sơ đồ vẽ được: lối ra ≥ 5 ô, đường ≥ 4–5 ô, cầu ≥ 4, nước khớp mép chung (design §G), map cũ + mới | ✅ | 2 | 8,0 | 78947062 |
| U7 | Cổ đường trên sơ đồ: thin4 = 0, đường chính ≥ 5, túi phụ, mép chung khớp ô đi được, 4 map khóa (design §H) | ✅ | 1 | 8,0 | (commit này) |

## Nhật ký (một dòng mỗi báo cáo, mới nhất dưới cùng)
- 19:40 Chỉ đạo P/R: kế hoạch 5 đơn vị; research.md tự soạn từ số liệu maps.json + world_atlas.json (không gọi agent R). Baseline: lấy lượt npm run check 19:14 hôm nay.

- 19:48 designer D: design.md 141 dòng; zone_turtle/storm/sleepless/darklamp; Hang Xoáy Nước dưới đất; 5 map cũ thêm lối (reef, cove ×2, pass, hall, sanctum); kiểm §C 1–11 + V1–V5 (94k, 6′)
- 19:48 Chỉ đạo quyết mục F (bản nháp, chủ dự án đã giao "làm luôn"): tên khu / map là tên tạm; không đổi điều kiện mở khu thật; Thành Chìm lối thường; Hang Xoáy Nước dưới đất; map trùm cụt đường được; lối ra rộng 3 ô như Rừng Sâu. Ảnh kiểm để ở art_inbox/agent-loop (gitignored), không ở docs/.
- 20:21 coder U1 v1: 5 map Đảo Mai Rùa, công cụ newmaps*.py; atlasCheck no new problems; §C 1–11 ✅; chạy lại y hệt; chưa có khe nứt F quanh 3 mảng T1; lối T3→Thành Đèn Tắt chờ U4 (269k, 33′)
- 20:30 checker U1 v1: XANH; atlasCheck no new problems; metrics all ok; npm run check 2886/2886 (18k, 6′)
- 20:30 reviewer U1 v1: 6,5/10, CHƯA ĐẠT (V1, V2, V3 ❌): vật mốc / cầu không thấy ở sheet, atlas; T1 thiếu khe nứt F, hành lang chữ Z; T5 thềm vuông; T2 cao nguyên chữ nhật; T3→L1 chờ U4 (sonnet)
- 20:52 coder opus U1 v2: sửa 1–6 (so-do sạch, ảnh duyệt có cầu gỗ + vật mốc nhãn; T1 khe nứt + kênh uốn + vòng phụ; T2 cao nguyên 4 ellipse; T5 thềm ellipse, vực chéo dần); §C ✅; atlasCheck no new problems
- 21:02 checker U1 v2: XANH (test tốc độ chạy riêng thì qua) (22k, 9′)
- 21:02 reviewer U1 v2: 8,0/10 ĐẠT; lỗi nhỏ: T5 vùng đông trống, T1 thêm vòng phụ qua mảng giữa, T2 thêm hốc (làm ở U5) (sonnet)
- 10:49 coder U2 v1 dừng giữa chừng (hết lượt dùng 5 giờ); phần dở: plans/zone_storm.json, newmaps_checks.py (C4), file sinh. Tiếp tục bằng SendMessage cho cùng coder.
- 10:58 coder U2 v1: 5 map Đỉnh Giông; §C ✅; C4 sửa cùng luật mapIssues; PHẢI THẤY #3 (xoắn S3) và #4 (cột S5) ⏳ → vòng 2 opus. Chỉ đạo nhận lệch: lối pass→S1 không khóa guardian (để quyết gameplay sau).
- 11:15 coder opus U2 v2: S3 xoắn 4 đoạn bậc, S5 8 cột 4×4 đối xứng + hào mây (thêm, chờ reviewer); §C ✅; PHẢI THẤY 1–5 ✅
- 11:19 checker U2 v2: bước 1–3 XANH; npm run check đỏ ở guard vì src/areas/adventure/ui/adventureUi.ts 329 dòng (việc HUD khám phá chưa commit, không thuộc U2); Chỉ đạo chạy riêng assets:check + vitest (20k, 2′)
- 11:19 reviewer U2 v2: 7,5/10 ĐẠT; giữ hào mây S5; lỗi nhỏ → U5: S3 đường vòng gần chữ nhật, S1 hai cầu sát nhau + góc mây trống, S5 đê thẳng đối xứng tuyệt đối (sonnet)
- 11:22 Chỉ đạo: assets:check + vitest 2898/2898 xanh (guard đỏ chỉ do adventureUi.ts của việc khác) → commit U2
- 11:40 coder U3 v1: 5 map Thung Lũng; §C ✅; PHẢI THẤY 1–6 ✅; lệch có lý do (V3 cửa bậc tây, V4 nền nước 36 %, V5 3 cover)
- 11:47 reviewer U3 v1: 6,5/10 CHƯA ĐẠT (V3, V5 ❌): hill vòng thềm đứt, village hồ không tách màu, gate suối trùng màu chặn + chữ H vuông, shade 3 thanh ngang như thang, gate/village/shade giống nhau (44k)
- 11:47 checker U3 v1: XANH, npm run check 2897/2897 (guard xanh lại) 
- 12:07 coder opus U3 v2: mục 0–5 ✅; màu nước sleepless + darklamp tách khỏi khối chặn; plateau rim8; §C ✅
- 12:09 reviewer U3 v2: 8,0/10 ĐẠT; lỗi nhỏ → U5: village nước .305 sát ngưỡng, hill vòng cân đối + bậc chữ nhật, shade túi chặn trống (73k)
- 12:09 checker U3 v2: ĐỎ bước 1 OSError 22 khi atlas.py ghi world_atlas.json (lỗi tạm thời, file không hỏng); Chỉ đạo chạy lại 2 lần: no new problems, hash y hệt, metrics all ok, content/ rỗng (17k)
- Chỉ đạo: npm run check xanh 2899/2899 (guard xanh) → commit U3 da105e9f
- coder U4 v1: 5 map Thành Đèn Tắt; zone_turtle +2 road để lối T3 E→L1 thông; §C ✅; PHẢI THẤY 1–5 tự chấm ✅ (169k, 22′)
- reviewer U4 v1: 6,5 CHƯA ĐẠT: L2 không thấy quảng trường tròn, L3 tường hở 13 ô + 1 tháp, L3 mảng chặn trống (44k)
- checker U4 v1: XANH, npm run check 2899/2899 (19k)
- coder opus U4 v2: đĩa `,` r12 + 6 đại lộ; tường suốt chiều cao 1 cửa 5 ô + 2 tháp, sân trại lính; L1 vành tháp + phố chéo; L5 tầng giữa để nguyên (105k, 22′)
- reviewer U4 v2: 7,5 ĐẠT; lỗi nhỏ → U5 (fountain đại lộ hòa đĩa, clock vành mờ + bàn cờ, lighthouse tầng giữa 2 ô)
- checker U4 v2: XANH, md5 y hệt, npm run check 2899/2899 → commit U4 df78152b
- Chỉ đạo: tách U5 → U5 (3 map + tầng dưới đất + ghi file chắc) và U5b (chỉnh lỗi nhỏ gom 17 mục); A-map md do Chỉ đạo tự mở rộng tao_map_md.py (+ ghi_chu_map_moi.py, art_inbox)
- coder U5 v1: zone_oldnew 3 map; atomic_io.py, blockout_compose.py; layer under + mouths; hall S x30→x33 (cover chắn) (166k, 16′)
- reviewer U5 v1: 8,0 ĐẠT; lỗi nhỏ → U5b (workshop chặn ít nét, whirl walk sát trần, sunken sân đều, atlas dấu miệng nhỏ, reef E khó thấy) (67k)
- checker U5 v1: XANH, 23 map mới, npm run check 2899/2899 → commit U5 9f277f0c
- Chỉ đạo: Codex đã chạy GĐ1, TIEN-DO.md: 20/22 map cũ BỊ CHẶN (lối ra 2 ô < 4, hầm hẹp, nước Thác Rêu lệch Rừng Sâu). Đo paintable_probe.py: lối map mới 3 ô, ô mỏng tới 56 %, 22 cặp mép lệch nước. Quyết thêm U6 (design §G) sau U5b, áp cả map cũ (chủ dự án đã giao làm lại mọi map trừ Rừng Sâu).
- coder U5b v1: 17 mục (10 một phần, 12 đã đạt sẵn); §C ✅ (189k, 16′)
- reviewer U5b v1: 8,0 ĐẠT; ⚠ còn (eyrie, rods, hill bậc, fountain đĩa, workshop, sunken, reef) → tùy chọn ở U6 (35k)
- checker U5b v1: XANH, npm run check 2899/2899 → commit U5b bc4e94ad
- coder opus U6 v1 (bị ngắt 1 lần do mất mạng, tiếp tục bằng SendMessage): widen.py, seams.py, newmaps_paintable.py; lối 5 ô, thin4 ≤ 8,9 %, no edge water mismatch (323k, 46′)
- reviewer U6 v1: 7,5 CHƯA ĐẠT: sông Thác Rêu bịt ở mép không nối Rừng Sâu; mine cầu hóa, reef dính khối, crypt blob, foot dung nham rời (70k)
- checker U6 v1: XANH (tham khảo) (20k)
- coder opus U6 v2 (cùng agent): widen_water.py (giữ ≥ 60 % nước, cầu ≤ 6 theo dòng, quãng sông ≥ 6 không cầu); suối Thác Rêu tới mép nam đúng cột Rừng Sâu; mine/foot/reef/crypt sửa (148k, 28′)
- reviewer U6 v2: 8,0 ĐẠT; lỗi nhỏ để lại: foot chỗ nối dung nham hẹp, reef vài bãi ván 6–8 ô (97k)
- checker U6 v2: XANH, npm run check 2899/2899 → commit U6 78947062
- Chỉ đạo: sinh lại A-map (so-do, so-do-kiem, atlas.png cho 39 map; giữ ảnh Rừng Sâu đã duyệt), tao_map_md.py + ghi_chu_map_moi.py viết A-map md cho 23 map mới (+ 16 map cũ theo bố cục mới), PROMPT/DANH-SACH/KHU-MOI cập nhật; retro LESSONS §14, MAP_2D_LESSONS, PROGRESS.

- 14:28 Chỉ đạo (máy mới, 2026-12-13): theo BAN_GIAO_ART_ADVENTURE §4.1 thêm U7 (design §H, tự viết như §G, không gọi designer). Quyết: khóa thêm 3 map tranh ĐẠT (edge, marsh, gate); đường chính ≥ 5 (Core5), ô ngoài Core5 chỉ trong túi phụ cụt ≤ 8 sâu; mép chung ô đi được trùng từng ô. Máy chưa có Node: atlasCheck / npm run check chờ.

- 2026-12-13 U7 ✅ 8,0/10. C1–C19, probe, atlasCheck, 2.899 test. Tập gộp có sẵn 41 map, khóa 4, chỉnh 37. Đã đo cả ô cổng và bãi cầu. Giữ quyền tới từng vật khi đóng/mở, sửa suối Thác Rêu hàng 19 và ghi lại mép nước theo tranh chuẩn. Chỉ cập nhật bản nháp và A-map. Chủ dự án duyệt sau.

Đỏ sẵn (baseline): khi máy bận, test tốc độ có thể quá giờ (simulation.test.ts 30 ngày < 3 s, breedingHeredity, breedingSim, assetsCheck.test.ts timeout); chạy riêng thì qua 40/40.
Lỗi đang mở: lỗi nhỏ → U5: U1 (T5 đông trống, T1 vòng phụ, T2 hốc); U2 (S3 bo góc đường vòng, S1 tách 2 cầu + mỏm đá góc trống, S5 lệch đê). U5: thêm ghi file có thử lại (OSError 22 tạm thời trên Windows) cho atlas.py / newmaps.py; U3 (village nước, hill bậc cung, shade túi trống). Guard đỏ do adventureUi.ts của việc khác (không sửa, không commit). newmaps_metrics C4 cho qua node bị vây (atlasCheck bắt) — sửa ở U2. U4: lỗi nhỏ fountain/clock/lighthouse → U5 polish.
Chờ chủ dự án: —
Ghi chú: file bẩn không thuộc việc này, KHÔNG commit: src/areas/aquarium/**, tools/admin/**, src/areas/adventure/ui/*, src/areas/farm/ui/*, src/i18n/*, src/styles/*, src/ui/goals/guideLayer.ts, src/app/start.ts, scripts/maps/exploreHud*.ts, tests/unit/exploreHud*.test.ts, tests/unit/guideNpc.test.ts, docs/agent-loop/explore-hud-minimal/STATE.md, src/areas/adventure/README.md, src/areas/aquarium/README.md, scripts/maps/gameForestSteps.ts (sửa 20:12 bởi việc khác).
