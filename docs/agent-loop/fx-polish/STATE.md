# STATE — fx-polish (nâng thẩm mỹ hiệu ứng môi trường, không khí khu, phản hồi thao tác; KHÔNG đụng skill trận)
Nhánh: fx-polish (worktree D:/Local/Sobi_World-fx, tách từ ui-popup-standard @888d54d2)   Commit xanh gần nhất: 36445858 (U1)
Mốc hiện tại: U2 (worktree fx) + U3 (worktree fxb, nhánh fx-polish-b) song song   Model coder: opus (bài học U1)
Đang làm: coder opus U2 v2 (fx) + coder opus U4 (fxb, bắt đầu 21:30)
Brief đang chạy: C U2 — design §A + §B2, port 5191, tag after-U2v1; C U3 — §B3, worktree D:/Local/Sobi_World-fxb, port 5192, sandbox %TEMP%/sobiworld-fxb, tag after-U3v1
Ngưỡng: thước ambient 5×2 (design.md §A.1), ≥ 7 VÀ ≥ TRƯỚC + 2   Pilot: U1 8/10 (after-U1v3)

## Đơn vị
| # | Đơn vị | Trạng thái | Vòng | Điểm | Commit |
|---|---|---|---|---|---|
| U0 | Nền: công cụ chụp fxShots + bộ ảnh TRƯỚC + fxTextures dùng chung | ✅ | 2 | — (không đổi hình) | (commit này) |
| U1 | Farm hiệu ứng mùa (pilot) | ✅ | 3 | 8 (trước 5) | (commit này) |
| U2 | Ngày đêm + hình ảnh thời tiết (Farm, Aquarium) | ✅ | 2 | 8 (trước 4) | bb044cbe + (commit này) |
| U3 | Phản hồi thao tác Farm (fx_* qua FeedbackDirector) | ✅ | 2 | 9 (trước 5) | 649c004d, 88e9bf50 (b) |
| U4 | Garden + Cloud fx + hiệu ứng nâng cấp bậc | 🔧 | 0 | — | — |
| U5 | Aquarium chăm sóc + không khí nước | ⏳ | 0 | — | — |
| U6 | Plaza không khí | ⏳ | 0 | — | — |
| U7 | Adventure nền trận + fx bản đồ | ⏳ | 0 | — | — |

## Nhật ký (một dòng mỗi báo cáo, mới nhất dưới cùng)
- 17:46 Chỉ đạo P: tạo worktree fx-polish, lập 7 đơn vị; chủ dự án cho tự quyết, không cổng duyệt giữa chừng.
- 17:47 Chỉ đạo: npm ci xong; giao R (Explore sonnet) + K0 (checker haiku).
- 17:49 Explore R: research.md ghi xong (86k, 2′); thêm U0 nền (công cụ chụp + ảnh trước + texture chung). Giao D (designer opus).
- 17:50 checker K0: XANH, 193 file / 2547 test, không đỏ sẵn (~3′).
- 17:54 designer D: design.md ~125 dòng, U2 chọn nâng lớp CSS thời tiết chung (không thêm lớp Phaser), hook dev src/app/devFx.ts (93k, 4′). Giao C U0.
- 18:50 coder U0 v1: hook + texture + fxShots + bộ before 57 cảnh; #1 ⏳ (G/C/A1-2 id đoán sai, M1/B1 không tới map/trận, R/UP chưa xác nhận), #3 ⏳ 17/56 trùng seed, #5 chưa chạy. Gửi F vòng 2.
- 19:26 coder U0 v2: 56/57 cảnh thấy hiệu ứng thật; B1 (nền trận) blocked → U7 tự vào trận. Giao K U0.
- 19:29 checker K U0 v2: XANH 2550/2550 (+3). Commit U0.
- 19:55 coder U1 v1: 3 lớp sâu, lật, fade so le, gió, đom đóm quầng; maxActiveCap giữ 60; C2 seed ĐỎ (lỗi phía công cụ: số khung thật trước freeze) → bỏ C2 khỏi cổng, ghi lỗi mở; #5 gió chưa xác nhận trong ảnh. Giao K + V song song.
- 19:56 reviewer U1 v1: TRƯỚC 5, SAU 4 — hạt xa quá nhỏ/mờ, tuyết dồn mép trái, gió không thấy, F2 trống; lưới tuyết CSS che (55k, 1′). Gửi F vòng 2 (thêm weather=sunny cho cảnh F*).
- 19:58 checker U1 v1: ĐỎ noHardcodedText.test.ts:58 (seasonFxTableWarm.ts 6 labelVi) — thêm vào vòng 2 mục 7 (14k, 2′).
- 20:06 coder U1 v2: cỡ/alpha lớp xa tăng, sinh đều bề ngang, gió ép 85–150 px, F2 tia lửa 16–26 px, noHardcodedText sửa; chưa nghiêng góc gió, C2 bỏ. Giao K + V (reviewer cũ) song song.
- 20:07 reviewer U1 v2: TRƯỚC 5, SAU 6 — light ≈ full, F2 không hình chủ đạo, gió không đẩy hạt, lá/đom đóm nhỏ, lật chưa thấy. Vòng 3: coder OPUS mới.
- 20:09 checker U1 v2: XANH 2557/2557 (chưa commit vì V < 7).
- 20:31 coder opus U1 v3: light 47 %, gió đẩy 110–175 px, lật thấy, đom đóm 27 px; F2 tia nắng không hiện, F1 lẫn nền. Giao K + V.
- 20:32 reviewer U1 v3: TRƯỚC 5 → SAU 8 (1,5/1,5/2/1,5/2) ĐẠT; còn yếu không chặn: F2 tia nắng/bụi vàng yếu, F1 cánh lẫn nền, tuyết cụm góc trái F5_gust.
- 20:34 checker U1 v3: XANH 2566/2566. Commit U1.
- 20:35 Chỉ đạo: U1 commit 36445858. Bài học U1: sonnet 2 vòng không đạt thẩm mỹ, opus vòng 3 đạt → U2–U7 dùng coder opus ngay. Mở worktree thứ 2 (fx-polish-b) chạy U3 song song U2.
- 20:36 Chỉ đạo: worktree fxb sẵn (npm ci + electron build, save chép sang %TEMP%/sobiworld-fxb). Giao C U3 (opus).
- 21:09 coder opus U3 v1: burstRecipes + burstPlayer, 6 nhịp riêng, tự chấm 4→8. Giao K (fxb) + V mới.
- 21:11 reviewer U3 v1: TRƯỚC 5 → SAU 8 (1/2/2/1/2) ĐẠT; yếu: vụn tròn như hạt dẻ, khói R6 dồn cụm ngả vàng, R6 chưa phải lên cấp, vòng bọt/dư âm mờ. Commit khi K xanh, rồi 1 vòng đánh bóng.
- 21:13 checker U3 v1: XANH 2573/2573. Commit 649c004d (fx-polish-b). Gửi vòng 2 đánh bóng (vụn, khói, R7 lên cấp, vòng bọt).
- 21:16 coder opus U2 v1: lớp thời tiết CSS 3 lớp + NightSky sao/trăng; tự chấm ~3–4 → 6–7. Giao K + V mới.
- 21:16 reviewer U2 v1: TRƯỚC 4 → SAU 7 ĐẠT sát; yếu: W1/W4 mưa mờ trên cỏ sáng, W4 tint tím bạc màu, D1 light chưa chụp. Commit khi K xanh, rồi vòng 2.
- 21:20 checker U2 v1: XANH 2569/2569. Commit U2 v1; gửi vòng 2 (mưa rõ trên cỏ, bớt tint Plaza, chụp D1 light).
- 21:25 coder opus U3 v2: vụn mảnh gãy, R7 lên cấp, vòng bọt rõ; khói R6 tách puff nhưng mờ trên mái. Giao K + V (reviewer cũ).
- 21:26 reviewer U3 v2: TRƯỚC 5 → SAU 9 (2/1/2/2/2) ĐẠT; còn: khói R6 nhạt trên mái vàng, vụn R1 đậu tai heo bên cạnh (không che mặt).
- 21:30 checker U3 v2: XANH 2573/2573. Commit 88e9bf50 (b); merge fx-polish vào fx-polish-b (856bf6d0, tsc sạch). Giao C U4 (opus) ở fxb.
- 21:36 coder opus U2 v2: mưa đậm 2 cỡ, tint 0,04, D1_light 0 %, trăng sáng hơn. Giao K + V (reviewer cũ).
- 21:36 reviewer U2 v2: TRƯỚC 4 → SAU 8 (1,5/2/1,5/1,5/1,5) ĐẠT; còn: vệt W4 to (giảm ~15 %), ô FPS dev hiện 33 ở W4 (rAF coder đo 60 — đo lại ở bước hiệu năng cuối), D2 thiếu dải đổi pha.
- 21:39 checker U2 v2: XANH 2569/2569. Commit U2 v2; merge fx-polish-b (U3) vào fx-polish. Giao C U5 (opus) ở fx.

Đỏ sẵn (baseline): rỗng — npm run check XANH 2547/2547 test (K0 17:50)
Lỗi đang mở: C2 lặp seed — fxShots/devFx chạy số khung thật khác nhau trước freeze (U1 v1); không chặn thẩm mỹ. · FPS W4 Plaza mưa: ô dev hiện 33, rAF đo 60 — đo lại cuối việc.
Chờ chủ dự án: —
Ghi chú: thư mục chính D:/Local/Sobi_World có phiên khác đang sửa (adventure logic, skillBook, i18n, admin) — KHÔNG đụng, KHÔNG commit ở đó. Phạm vi cấm: 134 skill VFX trận (src/areas/adventure/scene/battle/**, content/adventure/battle_fx.json), gameplay, save, content số liệu. Chụp: build electron trước (npx vite build --config vite.electron.config.ts); server SOBIWORLD_SANDBOX=%TEMP%/sobiworld-fx PORT=5191 node scripts/dev/sandbox.mjs; save %TEMP%/sobiworld-fx/saves/save.json; B1 nền trận chưa chụp được (U7 tự vào trận).
