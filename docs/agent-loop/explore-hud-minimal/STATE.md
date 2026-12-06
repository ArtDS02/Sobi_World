# STATE — explore-hud-minimal (HUD màn khám phá Adventure gọn ở 3 góc, giữa màn trống, theo docs/ui-hud/EXPLORE_HUD_PROPOSAL.md)
Nhánh: ui-popup-standard (ở lại nhánh hiện tại: có phiên khác đang sửa Aquarium cùng thư mục, không đổi nhánh)   Commit xanh gần nhất: bc4bee7b (U4)
Mốc hiện tại: tổng kết   Vòng: —   Model coder: —
Đang làm: commit U5 + tổng kết
Brief đang chạy: C (U5, như v1) + F vòng 2: 5 lỗi reviewer U5 v1; R=…/U5/v2
Ngưỡng: mọi kiểm design.md B+C ✅ + reviewer ≥ 8/10 (design.md C)   Pilot: U1 8,0

## Đơn vị
| # | Đơn vị | Trạng thái | Vòng | Điểm | Commit |
|---|---|---|---|---|---|
| U1 | H1 pilot: cụm đội tròn + vòng Cấp, ẩn xu khi khám phá + chip xu 3 giây, nền kính tối, công cụ chụp HUD | ✅ | 1 | 8,0 | 9d711957 |
| U2 | H2: bản đồ nhỏ luôn hiện + tên khu + %, cột 3 nút icon, Menu gộp (Vật phẩm / Ra Sảnh / Cài đặt), decision 096 | ✅ | 1 | 8,0 | 3a7afb3d |
| U3 | H3: gợi ý phím chỉ lần đầu vào map, thẻ sự kiện tự ẩn 6 giây, NPC hướng dẫn thu gọn, thanh dev gập | ✅ | 2 | 7,5 → 9,0 | 48acd1b8 |
| U4 | H4: bong bóng "phím + việc" nổi trên vật trong map | ✅ | 2 | 7,5 → 8,5 | bc4bee7b |
| U5 | H5: HUD mờ khi đi, né đội, phím H ẩn HUD, cỡ HUD 80/100/120% | ✅ | 2 | 7,5 → 9,0 | (commit này) |

## Nhật ký (một dòng mỗi báo cáo, mới nhất dưới cùng)
- 14:17 Chỉ đạo P: chủ dự án duyệt phương án + 4 điểm §6 (kính tối mờ, ẩn xu, Ra Sảnh vào Menu, bản đồ nhỏ luôn hiện)
- 14:20 Explore R: research.md xong (H trùng control dock → dùng chung; chip xu = so hudVm.coins; SceneReport chưa có toạ độ) (127k, 2′)
- 14:25 checker K0: đỏ 1 test thời gian simulation.test.ts:104 (3029 ms > 3000, chạy riêng 11/11 xanh → dao động tải) (20k, 7′)
- 14:25 designer D: design.md 95 dòng, ngưỡng mọi kiểm ✅ + reviewer ≥ 8; script exploreHudShots.ts ở U1; F: H chỉ nhớ trong phiên (Chỉ đạo giữ), chuông dời bằng compact (74k, 4′)
- 15:19 coder U1 v1: B1 #1–7 ✅, share đội 1,36%, toàn HUD 6,75% (phần U2/U3), centerHits 0, chip 3055 ms; report.md do Chỉ đạo chép (249k, 53′)
- 15:22 checker K U1 v1: ĐỎ typecheck exploreHudShots.ts:142 (tham số env thừa) → Chỉ đạo bỏ tham số, typecheck xanh (16k, 1′)
- 15:23 reviewer U1 v1: 8,0/10 (đạt; trừ C10 vì chấm khi checker còn đỏ lần 1). Lỗi phụ: chưa có ảnh is-hp-mid/is-down, chưa chụp 1024×640 → giao kèm U2
- 15:29 checker K U1 lần 2: XANH lint/guard/assets/test 2848/2848, e2e adventure.spec 2/2 (—)
- 16:00 coder U2 v1: B2 #1–4 ✅ + (a)(b) ✅; cụm phải 262×172, đội+phải+chuông 4,62%, toàn HUD 6,39%, 1024×640 centerHits 1 (chỉ đo); nhãn phím Menu theo DEFAULT_KEYS (—)
- 16:01 reviewer U2 v1: 8,0/10 (đạt). Lỗi nhỏ → giao U3: chấm đội minimap ≥ 7 px viền sáng + sương sáng hơn nền, nhãn BẬT ≥ 9 px, tên khu/% 12–13 px + lề phải, chụp lại đủ; icon Cài đặt = ASSET_TODO; khung < 1100 px thu cụm phải → U5 (40k)
- 16:05 checker K U2 v1: XANH typecheck/lint/guard/assets/test 2859/2859, e2e 2/2 (—)
- 18:06 Chỉ đạo §6: phiên trước dừng, coder U3 v1 chưa để lại thay đổi nào → giao lại nguyên brief cho coder mới
- 18:51 coder U3 v1: B3 #1–5 ✅ + lỗi nhỏ U2 ✅; hudShare s-idle 4,94%, centerHits 0; dải phím 7924 ms, thẻ sự kiện 5885 ms, NPC 64×64, dev gập 40×28; chip U1 đo 3187 ms (dao động tải) (156k, 44′)
- 18:52 reviewer U3 v1: 7,5/10 CHƯA ĐẠT — dải phím không thấy ở ảnh 1 s; tab dev gập, viên Space/E, nút Đã hiểu còn kem/đặc; chuông sát cụm phải (khe 0) → vòng 2 coder opus mới
- 19:04 checker K U3 v1: unit/typecheck/lint/guard/assets xanh (đỏ dao động simulation ×2, breedingSim — chạy riêng xanh), e2e adventure 2/2 xanh, e2e smoke.spec.ts:35 ĐỎ 2/2 (.plazabar__dock không thấy) → giao thêm làm lỗi 6 cho coder U3 v2 (25k, 13′)
- 19:35 coder U3 v2 (opus): 6 lỗi ✅; dải phím đếm 8 s từ lúc lớp loading nhấc (8007 ms), kính cho tab dev / viên Space / nút Đã hiểu, khe chuông 10 px; smoke đỏ vì dist/ cũ 2026-12-02 → build lại thì xanh, không sửa code; hudShare 4,95% (113k, 40′)
- 19:35 reviewer U3 v2: 9,0/10 ĐẠT; lỗi nhỏ không chặn: chữ dải phím hơi mờ trên cỏ sáng, tab dev fixed dịch layout (?dev)
- 19:42 checker K U3 v2: XANH typecheck/lint/guard/assets/test 2870/2870, e2e adventure 2/2, npm run build rồi e2e smoke 1/1
- 20:30 coder U4 v1: B4 #1–3 ✅ 3 renderer, lệch tâm ≤ 0,3 px, leaderHit 0, gameForest --battle --chest PASS (cần --at 30,11); lưu ý: thẻ lore U3 đo 6,6–7,0 s ở lượt này, m2d ?dev thanh dev đẩy HUD 52 px (kiểm s-idle m2d FAIL) (—)
- 20:31 reviewer U4 v1: 7,5/10 CHƯA ĐẠT — ca rương: rương không thấy, bong bóng như nhãn của đội trưởng; tag quái kem chen giữa (≈80 px); vật tối lọt mép trái bong bóng; thiếu ảnh 0/100 ms hết focus → vòng 2 opus mới
- 20:36 checker K U4 v1: XANH 2886/2886, e2e adventure 2/2, build + smoke 1/1 (—)
- 10:49 coder U4 v2 (opus): bị ngắt vì giới hạn API 5 giờ khi đang chụp m2d; diorama + classic v2 đã chụp → SendMessage cho tiếp tục
- 10:56 coder U4 v2 (opus): lỗi 1–5 ✅ (rương thấy, tag quái gộp vào bong bóng + tag canvas kính tối, khoảng 8,4 px, cặp 0/100 ms, m2d gập dev); lỗi 6 ⏳ thẻ lore classic 7,3 s (tắt marks vẫn 7,5–7,9 s → không do U4; diorama 6,8 s, m2d 6,0 s) (—)
- 10:57 reviewer U4 v2: 8,5/10 ĐẠT; lore classic không do U4 (nghi đo life bằng vòng thăm dò chậm) → U5 đo life trong trang bằng MutationObserver + performance.now, > 6,3 s mới sửa hẹn giờ; lỗi nhẹ: rương khác chạm mép bong bóng foe, bong bóng rương chìa sang heo trợ thủ
- 11:06 checker K U4 v2: XANH 2887/2887, e2e adventure 2/2, build + smoke 1/1 (—)
- 12:04 coder U5 v1: B5 #1–5 ✅ (mờ 0,45 ở 1,0 s, né cụm đội ở classic, H ẩn, cỡ 80/120 = 3,38/6,99%, reduce 0s) + (a)(b)(c) ✅, lore đo trong trang 6000/6003 ms; chụp --gpu (ANIM_GPU=high); còn FAIL U4 foe-marks-30s = 33,6/s trên GPU thật (—)
- 12:06 reviewer U5 v1: 7,5/10 CHƯA ĐẠT — marks 33,6/s > 30; scale120 cụm phải lấn khung giữa 11 px; chưa có ca né cụm phải; chuông còn khi ẩn HUD; thiếu bằng chứng máu giảm, nhãn phím đổi, baseline Trại/trận/Garden, e2e → vòng 2 opus mới
- 16:47 Chỉ đạo §6: phiên trước dừng; coder U5 v2 + checker U5 v1 không báo về, không có U5/v2/, sceneMarks.ts đã sửa dở (vòng 2 bắt đầu) → coder opus MỚI, brief vòng 2 + "phần dở đã có"
- 16:48 checker K U5 v1 (báo muộn): unit 2899 xanh; e2e adventure.spec.ts:86 ĐỎ (.plazabar hidden, chạy lại vẫn đỏ) → giao lỗi 6 cho coder U5 v2
- 16:48 Chỉ đạo: coder U5 v2 cũ vẫn còn sống (checker báo sau 4,7 giờ → agent chỉ chậm, không chết) → dừng coder cũ bằng TaskStop, báo coder mới đọc lại diff; bài học: kiểm agent còn chạy trước khi giao lại
- 17:31 coder U5 v2 (opus): 5 lỗi ✅ (marks ≤ 29/1 s đo trong trang, cụm phải 120 mép x 1282, né cụm phải classic + diorama, chuông ẩn cùng, máu giảm rõ lại 74 ms, phím B hiện trong Menu, outerHTML Trại/trận/Garden trùng); script exit 0 cả 3 thư mục; lỗi 6 ⏳ e2e .plazabar: lượt đầu sau build màn tải Sảnh > 30 s, 3 lượt sau xanh 2/2 (—)
- 17:32 reviewer U5 v2: 9.0 (C1–C9 ✅, C10 0,5 chờ checker; lỗi 1–5 vòng 1 đã sửa, nhìn ảnh xác nhận)
- 17:48 checker K U5 v2: XANH typecheck/lint/guard/assets/test 2899/2899, build, e2e adventure 3 lượt 3×2/2 (màn tải < 30 s), smoke 1/1; display.spec 1 lần đỏ khi chạy 6 spec song song, chạy riêng xanh; aquarium/live/species đỏ sẵn (file phiên khác)

Đỏ sẵn (baseline): tests/unit/simulation.test.ts (2 test thời gian), tests/unit/breedingSim.test.ts mutation rate (timeout khi chạy cả bộ) — dao động tải, chạy riêng xanh
Lỗi đang mở: —
Chờ chủ dự án: —
Ghi chú: KHÔNG commit — scripts/art/map2d/blockout.py, newmaps_paint.py, docs/maps/atlas/plans/** (phiên khác), docs/maps/atlas/**, scripts/art/map2d/newmaps_checks.py (phiên khác), docs/agent-loop/new-map-layouts/ (phiên khác), src/areas/aquarium/** (README, fishBody, fishSwim, swimStyles, fishMesh, fishSwimRigMotion), tools/admin/** (README, fishArticulation, fishSwimChoreography, fishSwimLab, fishSwimTrial): việc cá của phiên khác. Chỉ git add từng file của đơn vị. Server dev cổng 5173 do Chỉ đạo mở để xem mockup.
