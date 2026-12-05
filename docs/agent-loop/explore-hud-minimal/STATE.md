# STATE — explore-hud-minimal (HUD màn khám phá Adventure gọn ở 3 góc, giữa màn trống, theo docs/ui-hud/EXPLORE_HUD_PROPOSAL.md)
Nhánh: ui-popup-standard (ở lại nhánh hiện tại: có phiên khác đang sửa Aquarium cùng thư mục, không đổi nhánh)   Commit xanh gần nhất: 9d711957 (U1)
Mốc hiện tại: U2 H2 — code   Vòng: 1/3   Model coder: sonnet
Đang làm: checker K U2 v1 + reviewer U2 v1 song song (bắt đầu 16:00)
Brief đang chạy: C (U2, design §A + §B2; R=art_inbox/agent-loop/explore-hud-minimal/U2/v1; kèm lỗi phụ U1: trạng thái s-hp-mixed (cam + xám) và chụp 1024×640)
Ngưỡng: mọi kiểm design.md B+C ✅ + reviewer ≥ 8/10 (design.md C)   Pilot: U1 8,0

## Đơn vị
| # | Đơn vị | Trạng thái | Vòng | Điểm | Commit |
|---|---|---|---|---|---|
| U1 | H1 pilot: cụm đội tròn + vòng Cấp, ẩn xu khi khám phá + chip xu 3 giây, nền kính tối, công cụ chụp HUD | ✅ | 1 | 8,0 | 9d711957 |
| U2 | H2: bản đồ nhỏ luôn hiện + tên khu + %, cột 3 nút icon, Menu gộp (Vật phẩm / Ra Sảnh / Cài đặt), decision 096 | ✅ | 1 | 8,0 | commit này |
| U3 | H3: gợi ý phím chỉ lần đầu vào map, thẻ sự kiện tự ẩn 6 giây, NPC hướng dẫn thu gọn, thanh dev gập | ⏳ | 0 | — | — |
| U4 | H4: bong bóng "phím + việc" nổi trên vật trong map | ⏳ | 0 | — | — |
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

Đỏ sẵn (baseline): tests/unit/simulation.test.ts:104 (giới hạn 3 s, dao động khi chạy cả bộ; chạy riêng xanh)
Lỗi đang mở: (U3) minimap chấm đội/sương, BẬT 9 px, tên khu/% 12–13 px; (U5) nhãn phím Menu theo phím đã đổi, khung < 1100 px thu cụm phải ~0,8
Chờ chủ dự án: —
Ghi chú: KHÔNG commit — src/areas/aquarium/** (README, fishBody, fishSwim, swimStyles, fishMesh, fishSwimRigMotion), tools/admin/** (README, fishArticulation, fishSwimChoreography, fishSwimLab, fishSwimTrial): việc cá của phiên khác. Chỉ git add từng file của đơn vị. Server dev cổng 5173 do Chỉ đạo mở để xem mockup.
