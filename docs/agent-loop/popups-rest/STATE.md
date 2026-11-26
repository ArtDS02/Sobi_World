# STATE — popups-rest (chuyển nhóm popup 07–19 sang khung mới)
Nhánh: ui-popup-standard   Commit xanh gần nhất: ad7359a5 (nhóm 01–06)
Mốc hiện tại: U08 — thẻ sinh vật   Vòng: 2/3   Model coder: sonnet
Đang làm: TẠM DỪNG theo chủ dự án (11:48) — U08 v2 đã commit, CHƯA chấm lại, e2e chưa chạy lại
Brief đang chạy: — . KHI TIẾP TỤC: (1) reviewer MỚI chấm art_inbox/agent-loop/popups-rest/U08/v2/ (design §chung + §8; so lỗi 1–7 trong U08/v1/review.md); (2) checker chạy e2e smoke + species + aquarium; (3) đạt → đánh ✅ U08, sang U09 (brief C như U08). Trước khi chụp: thêm lại mục launch tạm (`python -I art_inbox/agent-loop/popups-rest/tools/launch_entry.py add`), preview_start sandbox-popups-g3 (cổng 5196); xong thì remove.
Ngưỡng: kiểm trong design.md đều ✅ (rubric UI / screen)   Pilot: U07 kho đồ

## Đơn vị
| # | Đơn vị | Trạng thái | Vòng | Điểm | Commit |
|---|---|---|---|---|---|
| U07 | Kho đồ (pilot) | ✅ | 2 | đạt C1–C7,C10, §7 1–8 | (commit này) |
| U08 | Thẻ sinh vật | 👁 (commit tạm) | 2 | — | — |
| U09 | Hồ sơ chiến binh | ⏳ | 0 | — | — |
| U10 | NPC | ⏳ | 0 | — | — |
| U11 | Danh sách & tiến độ | ⏳ | 0 | — | — |
| U12 | Đơn hàng | ⏳ | 0 | — | — |
| U13 | Bảng tin & tóm tắt | ⏳ | 0 | — | — |
| U14 | Menu & cài đặt | ⏳ | 0 | — | — |
| U15 | Mini-game | ⏳ | 0 | — | — |
| U16 | Kết quả & phần thưởng | ⏳ | 0 | — | — |
| U17 | Trại Phiêu Lưu (không dùng khung popup) | ⏳ | 0 | — | — |
| U18 | Trong trận (không dùng khung popup) | ⏳ | 0 | — | — |
| U19 | Lớp phủ nhỏ | ⏳ | 0 | — | — |

## Nhật ký (một dòng mỗi báo cáo, mới nhất dưới cùng)
- 09:30 chỉ đạo: chủ dự án duyệt nhóm 06 và "làm tất cả các món còn lại" (không chờ duyệt từng nhóm); commit nhóm 01–06 = ad7359a5
- 09:30 baseline: npm run check xanh 2535/2535 (chạy 09:27 trên cây này)
- 09:39 Explore: bản đồ nhóm 07–19 → research.md (264k, 3′)
- 09:39 designer: design.md ~215 dòng, C1–C10 + 5–8 kiểm mỗi nhóm; 3 câu cần chủ dự án (đang theo phương án an toàn)
- (trước đó) coder U07 v1: xong, C1–C7, C10, §7 #1–8 ✅; C8/C9 chờ checker (243k, 29′); không ghi được report.md → chỉ đạo chép
- 10:11 checker U07 v1: đỏ lint ở art_inbox/.codex (không phải của đơn vị)
- 10:16 checker U07 v1: unit 2538/2538, guard, assets xanh; e2e 3 xanh / 2 đỏ (aquarium:19 away dialog, smoke:35 plazabar) — đang đối chiếu
- 10:18 reviewer U07 v1: KHÔNG ĐẠT (C5 mô tả bị cắt) + 5 nên sửa → R/review.md
- 10:21 checker đối chiếu: aquarium:19 đỏ sẵn (8752cf6c và ad7359a5); smoke:35 xanh ở cả hai
- 10:39 coder U07 v2: sửa 6 lỗi, quét 541 mô tả 0 bị cắt; mô tả nới 3 dòng
- 10:46 reviewer U07 v2 ĐẠT; checker XANH 2538/2538, e2e 5/5, smoke 3/3 (lần đỏ v1 coi là chập chờn) → commit
- 11:18 coder U08 v1: dựng + chụp, §8 1–8 ✅ (thiếu ảnh heo khỏe và nút Chữa khóa)
- 11:27 reviewer U08 v1 KHÔNG ĐẠT (thiếu ảnh heo khỏe cho C10 + 6 nên sửa); checker unit 2540/2540, e2e đỏ thêm species:103 (test cũ)
- 11:46 coder U08 v2: sửa 1–7 (chân nút ghim, lưới 2 hàng, chữ nút phụ 0.875rem)
- 11:48 chủ dự án yêu cầu tạm dừng; dừng reviewer + checker U08 v2; npm run check xanh 2544/2544 → commit phần đang dở
- Trong lúc chạy, phiên khác commit 86a59e6a, 50279793 (art decision 066; eslint bỏ qua art_inbox → lint không còn đỏ sẵn)

Đỏ sẵn (baseline): e2e tests/e2e/aquarium.spec.ts:19 (đỏ cả ở 8752cf6c); e2e tests/e2e/species.spec.ts:103 (đòi schemaVersion 11, game là 13; việc popup không đổi save); npm run lint đỏ 17 lỗi ở art_inbox/.codex/style-pilot/tools/*.cjs (file của công cụ khác, tạo 10:00–10:08, gitignored) → lint bằng `npx eslint . --ignore-pattern "art_inbox/**"`
Lỗi đang mở: nợ nhỏ U07 (không chặn): chip chọn dưới mép mờ khi có thanh cuộn; nút "Bán hết" rộng lệch ở thẻ trứng; cột nút túi cá xê vài px; mũi tên thanh cuộn túi cá
Chờ chủ dự án: —
Ghi chú: KHÔNG commit — src/areas/farm/scene/config/phaser.ts, tests/e2e/aquarium.spec.ts, tests/unit/canvasInput.test.ts (phiên sửa bấm lọt local_879e2bb9), AGENTS.md, art_inbox/.codex, và 3 file rỗng bị XÓA lúc 09:38:54 bởi tác nhân ngoài việc này (scripts/.gitkeep, tests/e2e/.gitkeep, tests/feedback/Animation_feedback_v1) — không commit, không khôi phục; báo chủ dự án. Có công cụ khác (Codex) làm việc cùng thư mục: chỉ git add từng file của đơn vị. Công cụ chụp: art_inbox/agent-loop/popups-rest/tools/ ; server thử cổng 5196 (mục launch tạm sandbox-popups-g3, gỡ khi xong).
