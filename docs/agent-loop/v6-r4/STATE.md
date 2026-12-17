# STATE — v6-r4 (nâng animation skill V6 từ R3 ~5/10 lên chuẩn đã duyệt ≥ 7: đủ bốn pha, uy lực, sinh động)
Nhánh: v6-r4 (tách từ pilot/cutout-rig @ c022f6f9 — V6 R3 của Codex)   Commit xanh gần nhất: c022f6f9 (R3 Codex)
Mốc hiện tại: U1 ∥ U2 (pilot)   Vòng: 0/3   Model coder: opus (LESSONS §9.2: việc thẩm mỹ dùng opus ngay)
Đang làm: coder sonnet U1 (v6Stage) ∥ coder opus U2 (v6_043) (bắt đầu 17:41)
Brief đang chạy: mẫu C — U1: design §A+§B1, sửa content/schemas/adventure/v6Stage*.ts, tools/admin/v6Lab.ts, tests/unit/v6Stage.test.ts; U2: design §A+§B2, sửa src/.../vfx3d/v6/r4/oceanStorm.ts (+ file mới r4/), v6/index.ts (Object.assign)
Ngưỡng: SKILL_ANIMATION_STANDARD §7, ≥ max(7, điểm thấp nhất skill đã duyệt cùng hệ + loại đòn); tuyệt kỹ / phối hợp ≥ 7,5; và ≥ R3 + 2 (design.md)   Pilot: U2 v6_043 —

## Chẩn đoán R3 (Chỉ đạo, 17:33)
- Xưởng V6 phát MỘT act vfx3d + âm thanh; không pose / move / tint / flash / shake / stop / knock / letterbox / cutin; mục tiêu không giật (reactions rỗng) — 134 skill đã duyệt dựa vào lớp này để có lực (tools/admin/v6Lab.ts previewMotion).
- V6 dùng hệ vẽ riêng (v6/paint.ts, materials.ts), không dùng bộ phần đã duyệt (stormParts, waterParts…): mây nhiễu hạt, tia sét mảnh, vòng phẳng, biểu tượng như UI.
- Hình chủ đạo nhỏ (nhiều skill < 1/6 khung), cú trúng không có lóe / vòng chấn / mảnh vụn đủ lớn; cột nước 043 che mục tiêu > 250 ms.

## Đơn vị
| # | Đơn vị | Trạng thái | Vòng | Điểm | Commit |
|---|---|---|---|---|---|
| U1 | Lớp dàn dựng chung mọi khóa V6 (Xưởng + bộ sinh kịch bản) | ✅ | 2 | Đạt (a/b/c) | commit U1 |
| U2 | PILOT v6_043 Bão Điện Đại Dương (dựng lại trên stormParts + waterParts) | ⏸ chờ U1 v2 để chụp lại | 1 | — | — |
| U3 | v6_126 Chém Thép + v6_005 Thảm Lửa Cuộn | ⏳ | 0 | — | — |
| U4 | v6_120 Đại Hồng Chung Rạn Vỡ (báo + xả) + v6_001 Phân Thân Bóng Đêm | ⏳ | 0 | — | — |
| U5 | v6_037 Đảo Đón Bình Minh (tuyệt kỹ) | ⏳ | 0 | — | — |
| G1 | ⏸ Cổng chủ dự án: tấm so R3 / R4 của 6 skill trước khi nhân rộng 127 skill còn lại | ⏳ | — | — | — |

## Nhật ký (một dòng mỗi báo cáo, mới nhất dưới cùng)
- 17:33 Chỉ đạo P: tạo nhánh v6-r4, STATE; chẩn đoán R3 từ 8 contact sheet + lưới 60 khung bùng nổ.
- 17:34 checker K0: typecheck xanh; lint đỏ sẵn audit_tools (24 lỗi); đang chạy guard/assets/test (18k, 1′)
- 17:36 Explore R: research.md 70 dòng (dàn dựng lên ảnh qua previewMotion; test giữ script[0] vfx3d + mây uGrow/uFlash cho 043) (sonnet)
- 17:36 checker K0 (tiếp): guard, assets:check, test 2700/2700 xanh (20k, 3′)
- 17:41 designer D: design.md 150 dòng; Chỉ đạo kiểm máy: 9 mốc track + 21 tên move/pose/tier khớp code (106k, 4,5′)
- 17:51 coder U1 v1: v6Stage.ts 160 + v6StageTables.ts 51 + v6Lab + v6Stage.test 5/5; v6Animation:51 đỏ (màu số vs schema chuỗi) → vòng 1b: sinh dạng nhập + parse khi lưu, test 50–51 kiểm bản nhập (129k, 8′). Gap R3 thật đa dạng (42=108, 49=91…), bảng GAP_BY_N
- 17:52 coder U1 v1b: dạng nhập + v6ScriptInput; v6Animation 51 kiểm bản nhập; tsc/eslint sạch; vitest v6Stage+v6Animation 10/10. → reviewer U1 (sonnet mới)
- 17:53 reviewer U1 v1: (a) tụ lực Đạt, (b) mục tiêu Chưa — v6_002 T2 knock không thấy (≤ 3 px), (c) tint/chớp Đạt; 125 nền tối đậm → vòng 2 coder U1
- 18:02 coder U2 v1 (opus): r4/oceanStorm.ts 267 + oceanStormParts.ts 46 + index Object.assign; vách nước đổi sang surge (liquid cung xấu); v6Animation 5/5; FPS 60,2 RTX 3050; #4 một phần: stop 120 ms ở mỗi hit của U1 làm sét đích 2/3 trễ, cutin che 700. Quyết định Chỉ đạo: stop 1 lần ở cú trúng cuối thật, cutin at 0 → gửi U1 vòng 2
- 18:06 coder U1 v2: knock dur 600, x 26/38/54 (đo v6_002 +150 lệch ~25 px); tint gộp vignette khi gốc có; stop 1 lần ở cú trúng cuối thật; cutin at 0; v6Stage+v6Animation 10/10 (136k tổng). → checker U1+U2 + chụp U2/v2
- 18:07 reviewer U1 v2: (a)(c) Đạt, (b) Đạt sát ngưỡng (T2 knock 10–15 px, trong bảng chuẩn 10–18); 125 nền tối = tint gốc 0,5 đã duyệt + veil Paint R3 (sẽ thay khi dựng lại 125). Chỉ đạo: U1 ĐẠT, chờ checker để commit (41k)
- 18:10 checker U1 v2 + U2 v1: XANH (typecheck, lint chỉ đỏ sẵn audit_tools, guard, assets, test 216 file 2705 test); chụp U2 v2 10 mốc × 2 khóa (19k, 3,6′)
- 18:10 checker U1v2+U2v1: XANH (typecheck, lint chỉ đỏ sẵn audit_tools, guard, assets, test 216/2705); chụp U2/v2 10 mốc × 2 khóa

Đỏ sẵn (baseline): lint audit_tools/{battle.ts,run.mts,stage.ts} 24 lỗi (commit 9d8d5af2, không thuộc việc này); còn lại xanh: typecheck, guard, assets:check, test 215 file / 2700 test
Lỗi đang mở: —
Chờ chủ dự án: —
Ghi chú: ảnh R3 ở art_inbox/.codex/v6-review/r3/<fx>_sheet.jpg (ngoài git) — mốc TRƯỚC.
