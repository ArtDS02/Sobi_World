# STATE — explore-hud-minimal (HUD màn khám phá Adventure gọn ở 3 góc, giữa màn trống, theo docs/ui-hud/EXPLORE_HUD_PROPOSAL.md)
Nhánh: ui-popup-standard (ở lại nhánh hiện tại: có phiên khác đang sửa Aquarium cùng thư mục, không đổi nhánh)   Commit xanh gần nhất: 48acd1b8 (U3)
Mốc hiện tại: U4 H4 — sửa   Vòng: 2/3   Model coder: opus
Đang làm: checker K U4 v2 + reviewer U4 v2 (SendMessage) (bắt đầu 10:56)
Brief đang chạy: C (U4, như v1) + F vòng 2: 4 lỗi reviewer U4 v1 + m2d chụp với thanh dev gập + chạy lại thẻ lore classic 2 lần; R=…/U4/v2
Ngưỡng: mọi kiểm design.md B+C ✅ + reviewer ≥ 8/10 (design.md C)   Pilot: U1 8,0

## Đơn vị
| # | Đơn vị | Trạng thái | Vòng | Điểm | Commit |
|---|---|---|---|---|---|
| U1 | H1 pilot: cụm đội tròn + vòng Cấp, ẩn xu khi khám phá + chip xu 3 giây, nền kính tối, công cụ chụp HUD | ✅ | 1 | 8,0 | 9d711957 |
| U2 | H2: bản đồ nhỏ luôn hiện + tên khu + %, cột 3 nút icon, Menu gộp (Vật phẩm / Ra Sảnh / Cài đặt), decision 096 | ✅ | 1 | 8,0 | 3a7afb3d |
| U3 | H3: gợi ý phím chỉ lần đầu vào map, thẻ sự kiện tự ẩn 6 giây, NPC hướng dẫn thu gọn, thanh dev gập | ✅ | 2 | 7,5 → 9,0 | 48acd1b8 |
| U4 | H4: bong bóng "phím + việc" nổi trên vật trong map | ✅ | 2 | 7,5 → 8,5 | commit này |
| U5 | H5: HUD mờ khi đi, né đội, phím H ẩn HUD, cỡ HUD 80/100/120% | ⏳ | 0 | — | — |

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

Đỏ sẵn (baseline): tests/unit/simulation.test.ts (2 test thời gian), tests/unit/breedingSim.test.ts mutation rate (timeout khi chạy cả bộ) — dao động tải, chạy riêng xanh
Lỗi đang mở: (U5) nhãn phím Menu theo phím đã đổi; khung < 1100 px thu cụm phải ~0,8; đo life thẻ lore trong trang (classic 6,9–7,3 s theo đo cũ)
Chờ chủ dự án: —
Ghi chú: KHÔNG commit — docs/maps/atlas/**, scripts/art/map2d/newmaps_checks.py (phiên khác), docs/agent-loop/new-map-layouts/ (phiên khác), src/areas/aquarium/** (README, fishBody, fishSwim, swimStyles, fishMesh, fishSwimRigMotion), tools/admin/** (README, fishArticulation, fishSwimChoreography, fishSwimLab, fishSwimTrial): việc cá của phiên khác. Chỉ git add từng file của đơn vị. Server dev cổng 5173 do Chỉ đạo mở để xem mockup.
