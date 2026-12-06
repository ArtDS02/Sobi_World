# STATE — new-map-layouts (bố cục nháp 23 map mới, xếp lên đại bản đồ, sơ đồ + mô tả cho Codex)
Nhánh: ui-popup-standard   Commit xanh gần nhất: 460f618f (đại bản đồ map cũ)
Mốc hiện tại: U3 — Thung Lũng Không Ngủ   Vòng: 1/3   Model coder: sonnet
Đang làm: coder — U3 v1 (bắt đầu 19:40)
Brief đang chạy: F U1 v2 (coder opus mới + brief C + 7 lỗi reviewer, chỉnh 1–2: so-do giữ sạch, đánh dấu ở sheet/atlas, nền vật mốc là đất); trước đó C U1 v1: design.md §A + §B1; R = art_inbox/agent-loop/new-map-layouts/U1/v1 (ảnh, metrics, report thay cho docs/agent-loop/.../shots)
Ngưỡng: mọi kiểm của design.md ✅ + atlasCheck "no new problems" (design.md §C)   Pilot: U1 Đảo Mai Rùa 8,0 (tham khảo)

## Đơn vị
| # | Đơn vị | Trạng thái | Vòng | Điểm | Commit |
|---|---|---|---|---|---|
| U1 | Công cụ sinh + Đảo Mai Rùa (5 map) — pilot | ✅ | 2 | 8,0 | (commit này) |
| U2 | Đỉnh Giông Trôi (5 map) | ✅ | 2 | 7,5 | (commit này) |
| U3 | Thung Lũng Không Ngủ (5 map) | ⏳ | 0 | — | — |
| U4 | Thành Đèn Tắt (5 map) | ⏳ | 0 | — | — |
| U5 | Thành Chìm, Hang Xoáy Nước, Xưởng Tượng + atlas.png, sơ đồ, A-map md cho cả 23 map | ⏳ | 0 | — | — |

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

Đỏ sẵn (baseline): khi máy bận, test tốc độ có thể quá giờ (simulation.test.ts 30 ngày < 3 s, breedingHeredity, breedingSim, assetsCheck.test.ts timeout); chạy riêng thì qua 40/40.
Lỗi đang mở: lỗi nhỏ → U5: U1 (T5 đông trống, T1 vòng phụ, T2 hốc); U2 (S3 bo góc đường vòng, S1 tách 2 cầu + mỏm đá góc trống, S5 lệch đê). Guard đỏ do adventureUi.ts của việc khác (không sửa, không commit). newmaps_metrics C4 cho qua node bị vây (atlasCheck bắt) — sửa ở U2. U4 phải thêm lối map_turtle T3 E → Thành Đèn Tắt (L1).
Chờ chủ dự án: —
Ghi chú: file bẩn không thuộc việc này, KHÔNG commit: src/areas/aquarium/**, tools/admin/**, src/areas/adventure/ui/*, src/areas/farm/ui/*, src/i18n/*, src/styles/*, src/ui/goals/guideLayer.ts, src/app/start.ts, scripts/maps/exploreHud*.ts, tests/unit/exploreHud*.test.ts, tests/unit/guideNpc.test.ts, docs/agent-loop/explore-hud-minimal/STATE.md, src/areas/adventure/README.md, src/areas/aquarium/README.md, scripts/maps/gameForestSteps.ts (sửa 20:12 bởi việc khác).
