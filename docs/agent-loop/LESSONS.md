# Bài học vòng lặp nhiều agent

Nguồn: vòng lặp `forest-diorama` (2026-11-19, nhánh `map-diorama-forest`, 23 commit `237df342` → `9673bd33`), `docs/agent-loop/forest-diorama/STATE.md`, `docs/maps/diorama/SCORES.md`, `docs/research/ADVENTURE_MAP_VFX_LESSONS.md` §16, quy trình 134 skill (`docs/SKILL_ANIMATION_STANDARD.md` §2), transcript phiên Chỉ đạo (số token đọc từ thông báo hoàn thành của từng agent con).

Dùng file này khi sửa skill `.claude/skills/agent-loop/`. Mỗi bài học mới thêm vào cuối, kèm bằng chứng.

## 0. Số liệu forest-diorama

| Mục | Số |
|---|---|
| Thời gian | ~22 giờ (10:09 → 00:49), 6 map + hạ tầng |
| Agent con | 56 lượt (51 lượt mở + 44 SendMessage), ~5,3 triệu token |
| coder (sonnet) | 150–280k token / lượt, 18–50 phút; nặng nhất M3c 249k / 51 phút |
| checker (haiku) | 12–30k / lượt, 3–8 phút |
| reviewer (sonnet) | mở mới 73–90k; **dùng lại qua nhiều map tăng dần 110k → 172k → 230k** |
| Chỉ đạo (opus) | 530 lượt trả lời, ngữ cảnh đỉnh ~433k, nén 1 lần; 167 lệnh Bash, 13 lần tự mở ảnh |
| Đạt ở vòng 1 | 3 / 6 map (heart, hollow, marsh); edge cần 3 vòng (6,5 → 7,5 → 9,0, vòng 3 phải nâng opus); deep, falls 2 vòng |

## 1. Cái gì hiệu quả

1. **Sổ STATE trên đĩa, ghi trước và sau mỗi lần giao việc.** Sau sự cố mất phiên, việc tiếp tục chỉ cần STATE + git; không lần nào phải làm lại bước đã xong. *Bằng chứng:* `forest-diorama/STATE.md` (mục "Xong" ghi hash từng bước), AGENT_LOOP §5.
2. **Checker rẻ, dừng ở lỗi đầu tiên, so với "đỏ sẵn".** 12–30k token mỗi lượt, không lần nào báo nhầm lỗi cũ là lỗi mới sau khi M1 làm sạch baseline. *Bằng chứng:* commit `56c5b9a9` (sửa hết đỏ sẵn trước khi làm việc chính), AGENT_LOOP §6.
3. **Làm sạch đỏ sẵn trước tiên (M1).** Mọi vòng sau so được "xanh / đỏ" tuyệt đối thay vì so danh sách. *Bằng chứng:* `56c5b9a9`, check xanh 2127 → 2183.
4. **Reviewer độc lập, chỉ nhìn ảnh, chấm theo thước 5×2.** Bắt được lỗi coder bỏ qua: thiếu vật mốc / cao nguyên (edge v1 6,5), vật mốc < 1/8 khung, "ngày giống Bìa Rừng", khối tối mép cứng. *Bằng chứng:* `SCORES.md`, LESSONS §16 bài 4, `71133f28`, `c8e26c1b`, `399be540`.
5. **Pilot trước, nhân rộng sau với mốc "không thấp hơn pilot".** Bìa Rừng đạt 9,0 rồi làm mẫu cho 5 map sau; 3 / 5 map sau đạt ngay vòng 1. Giống cách 134 skill đã nhân rộng. *Bằng chứng:* `ecdb7eba` → `28a5b489`, `85c27eb9`, `629642f7`.
6. **Brief mẫu có tham số** ("Brief mẫu M4 — thay <map>, <mục C n>"): mỗi map chỉ đổi 2 chỗ, brief ổn định. *Bằng chứng:* STATE mục "Brief mẫu M4".
7. **Lỗi chung sửa một lần ở cấp vùng, kiểm hồi quy bằng ảnh map đã đạt** (đêm quá tối, bóng cầu, gió tán rìa). *Bằng chứng:* `28a5b489` ("zone-wide moonlit floor, deck shadow, edge wind"), LESSONS §16 bài 6.
8. **Commit sau mỗi bước xanh, message có điểm review.** Đọc `git log` là biết lịch sử điểm. *Bằng chứng:* `ad5060ff` (review 7.0) → `77df8fba` (review 8.0).
9. **Test hồi quy cho lỗi tìm thấy khi chơi thử**, chứng minh đỏ khi bỏ bản sửa. *Bằng chứng:* `9673bd33`, `tests/unit/adventure.test.ts:154` (`iq` trong `combatantSchema`).

## 2. Cái gì tốn token hoặc phải làm lại

1. **Dùng lại reviewer qua nhiều map.** Ảnh các map trước nằm mãi trong ngữ cảnh: 73k → 110k → 172k → 230k cho cùng một reviewer (deep → heart → hollow). Reviewer mới cho mỗi map chỉ tốn ~75–90k. → *Luật:* reviewer **mới cho mỗi đơn vị việc** (map, lô skill); chỉ dùng lại trong cùng đơn vị (vòng 2 của cùng map).
2. **Dùng lại coder sang vòng sửa cũng phình** (Rừng Sâu v2 271k, Thác Rêu v2 279k), nhưng vẫn rẻ hơn coder mới phải đọc lại code. → Giữ luật "tiếp tục coder", nhưng **không dùng coder của đơn vị này cho đơn vị sau**.
3. **Ngữ cảnh Chỉ đạo phình tới ~433k** (530 lượt, 167 lệnh Bash, 13 lần tự mở ảnh, brief viết lại toàn văn mỗi lần). Đây là phần đắt nhất vì mỗi lượt đọc lại cả ngữ cảnh. → Chỉ đạo **không mở ảnh** (việc của reviewer), không chạy lệnh dò trạng thái lặt vặt, brief lặp lại dùng mẫu trong STATE.
4. **Edge vòng 1 bị chấm khi chưa dựng đủ hợp đồng** (6,5): vật mốc / cao nguyên được đẩy sang "TODO(M4)" nhưng reviewer vẫn chấm theo hợp đồng đầy đủ. Mất 1 vòng chụp + chấm. → Coder phải **tự đánh dấu từng mục PHẢI THẤY** (đã dựng / chưa) trong báo cáo; Chỉ đạo chỉ gọi reviewer khi mọi mục đã dựng.
5. **Màu ngày "giống Bìa Rừng"** lặp lại ở hollow, falls (2 lần). Hợp đồng chỉ ghi chỉnh tương đối ("ấm −0,02, bão hòa +0,05"), không có đích đo được. → Hợp đồng ghi **tiêu chí đo được** (tông chủ đạo, % khung của vật mốc, số vật phải thấy ở điểm duyệt nào).
6. **E2E treo 2,6 giờ** trong lượt "Checker e2e baseline" (176 phút, `garden:73`). → Mọi lệnh dài có **timeout cứng** trong brief; checker chạy e2e ở nền với giới hạn.
7. **Brief viết lại dài mỗi vòng** (2–5,6k ký tự / lượt, 51 lượt). → Mẫu brief cố định trong skill, Chỉ đạo chỉ điền ô.

## 3. Lỗi lặp lại

| Lỗi | Lần | Bằng chứng | Cách chặn trong skill |
|---|---|---|---|
| Quên `npm run typecheck` trước khi Chỉ đạo tự commit sửa test | 2 | STATE dòng cuối; `76b4b687` (sửa sót tham số timeout) | Bước commit luôn chạy checker (hoặc ít nhất typecheck), kể cả khi Chỉ đạo tự sửa |
| Đo FPS sai máy (headless `--gpu` = GPU tích hợp, không phải RTX) | 1 lớn, kéo theo số G0 sai | LESSONS §16 bài 1, `567dd0fb` | Brief đo hiệu năng ghi rõ `ANIM_GPU=high/low`, báo cáo phải in tên adapter |
| Junction `node_modules` vào worktree tạm → xóa mất `node_modules` thật | 1 | STATE "Bài học sự cố" | Cấm junction / symlink; worktree dùng `npm ci` riêng |
| Báo cáo agent mất (handback lần 2 bị từ chối) | 1 | STATE "Bài học sự cố" | Agent ghi kết quả số đo vào file trên đĩa (đường dẫn trong brief), không chỉ trong tin nhắn |
| Checker đổi đường dẫn sai (`--base .../admin.html` lặp) | 1 | transcript, lượt "Checker M3a gate + FPS" (4 lần gửi lại) | Lệnh chụp / đo viết sẵn nguyên văn trong mẫu brief, checker không tự ghép |
| Bóng tròn đen, khối mép cứng, vật bị cắt mép khung | ≥ 4 map | `SCORES.md` cột "Còn yếu" | Đưa vào danh sách "KHÔNG ĐƯỢC" mặc định của mẫu design |
| Coder dùng chung thư mục ảnh chụp với vòng trước → reviewer xem ảnh cũ | rủi ro, phải ghi rõ "chụp sau lần sửa cuối" | SKILL_ANIMATION_STANDARD §2.4.1 | Mỗi vòng một thư mục `…/<đơn vị>/v<n>/` |

## 4. Review lệch

- Chấm map v1 khi phần lớn hợp đồng ở "TODO" → điểm thấp không phản ánh chất lượng phần đã làm (edge v1). Xem §2.4.
- Thước chỉ có khung tĩnh làm tiêu chí "Sống" khó chấm; gió phải chứng minh bằng số (khác biệt ¼ khung giữa hai khung, tắt ≈ 0,2–0,9, bật ≥ 2,5). *Bằng chứng:* LESSONS §16 bài 5. → Mỗi tiêu chí chuyển động cần **một phép đo** hoặc **dải khung liên tiếp**, không chỉ ảnh đơn.
- Ngưỡng map (> 7,5) khác skill (≥ 7). → Ngưỡng ghi trong design.md của từng việc, reviewer không tự nhớ.

## 5. Vòng sửa kéo dài

- Edge: 3 vòng, vòng 3 phải nâng coder lên opus mới đạt (7,5 → 9,0). Hai vòng sonnet đều sửa đúng danh sách lỗi nhưng thiếu "đọc được" (cổng chặn, gió thấy được). → Vòng 3 nâng opus là đúng; **lỗi thẩm mỹ lặp lại 2 vòng = dấu hiệu phải nâng model sớm**, không đợi hết vòng.
- Map sau pilot: tối đa 2 vòng. Danh sách lỗi reviewer đánh số ưu tiên → brief vòng sửa chép thẳng danh sách → hiệu quả.

## 6. Thử nghiệm skill `/agent-loop` (bước 2.4)

Việc thật: `skill-audit-tool` (2026-11-20, `ed3c5905`, sổ `docs/agent-loop/skill-audit-tool/STATE.md`) — script `npm run skill:audit` kiểm kê 134 skill chiến đấu theo hệ / vai trò / bậc + điểm SCORES, phục vụ audit bước 3.1. Đường đi: P → R → C → K → M → T (bỏ D, V: không có phần nhìn thấy).

| Bước | Agent · model | Token | Thời gian | Kết quả |
|---|---|---|---|---|
| R | Explore · sonnet | 80k | 1,3′ | research.md 40 dòng, chỉ ra `expectedTier` dùng lại được, 134/134 skill có điểm |
| C | coder · sonnet | 44k | 2,8′ | lib + CLI + 7 test, tự kiểm xanh, 1 vòng |
| K | checker · haiku | 16k | 3,5′ | XANH 2190/2190, `--json` hợp lệ |

Hiệu quả: brief từ mẫu + research ngắn ⇒ coder đọc ít, 1 vòng xong (44k so với 150–280k của coder map). Chỉ đạo chốt luật phân vai ngay trong brief (không cần designer opus cho việc logic nhỏ).

Lỗi lộ ra, đã sửa trong skill:
1. **Coder báo "đã ghi report.md" nhưng file không có** (checker phải tự tạo thư mục). → SKILL §2 luật 6: Chỉ đạo `ls` file báo cáo sau mỗi hand-back, thiếu thì tự dán; `coder.md`: ghi bằng Write rồi `ls`.
2. **Hợp đồng ✅ cho cờ `--json` chưa từng chạy.** → luật 6b: ✅ nghĩa là đã chạy / đã thấy; mục chưa chạy chuyển thành lệnh trong brief checker (checker đã bắt: chạy `--json` thật).
3. **Giờ trong STATE do Chỉ đạo ước đoán** (ghi 01:18–01:40, thật 00:58–01:07). → luật 12: giờ lấy từ `date`, token / phút lấy từ thông báo hoàn thành.
4. Explore không có công cụ Write; lần này tự ghi qua Bash được, nhưng không bảo đảm. → bảng bước R ghi rõ, kiểm file.

Chưa kiểm bằng lần chạy này: designer (D), reviewer (V), vòng sửa (F), nâng opus, resume §6 — đã kiểm ở forest-diorama (cùng luật, nay viết thành mẫu); lô skill chiến đấu ở bước 3 sẽ là lần chạy đủ bước đầu tiên.

## 7. Lần chạy đủ đầu tiên: `battle-skill-expansion` tới cổng duyệt (2026-11-20)

Đường đi: P → R1 ∥ R2 (song song) → D (opus) → Chỉ đạo kiểm máy → ⏸ cổng duyệt. Sổ `docs/agent-loop/battle-skill-expansion/STATE.md`.

| Bước | Agent · model | Token | Thời gian |
|---|---|---|---|
| R1 dữ liệu | Explore · sonnet | 122k | 3,3′ |
| R2 lore | Explore · sonnet | 130k | 3,6′ |
| D thiết kế | designer · opus | 124k | 8,7′ |

Hiệu quả: chạy `npm run skill:audit` (công cụ của lần chạy thử) trước, rồi tách research thành 2 mảng độc lập chạy song song. Designer nhận file ngắn thay vì phải tự đọc lore và dữ liệu, nên 1 lần opus đã ra bản 245 dòng có tham chiếu file:dòng. Chỉ đạo kiểm máy (1 lệnh `node -e`) cả 14 bia lore, 5 quái, 2 lối tắt, 7 ô loài, 34 id + 34 tên: tất cả khớp.

Lỗi, đã sửa trong skill:
1. **Explore ghi file hỏng lần 2**: heredoc lỗi, agent chuyển sang PowerShell và **bỏ hết dấu tiếng Việt** (R1). → Bước R: Explore chỉ trả lời, Chỉ đạo ghi file bằng Write (`briefs.md` mẫu R, SKILL bảng bước).
2. **Chỉ đạo vẫn đoán giờ** ngay sau khi viết luật 12 (ghi 01:20–01:23, thật 01:16–01:17). → Luật 12: `t=$(date +%H:%M)` trong cùng lệnh ghi STATE.
3. Thêm luật 13: kiểm tham chiếu của design bằng máy trước cổng duyệt (design nêu nhiều id thật, sai một id là chủ dự án duyệt trên dữ liệu sai).

## 8. `forest-3d` tới cổng duyệt (2026-11-20)

Đường đi: P → K0 ∥ R1 ∥ R2 → D (opus) → U1 (2 vòng) → U2 (2 vòng + V) → U3a (2 vòng) → U3b → V 6,5 → vòng 2 pilot → V 8,0 → ⏸ cổng. Sổ `docs/agent-loop/forest-3d/STATE.md`; commit `e8589f7d` (U1), `88a8481c` (U2), `d054330c` (U3a), `e52a23c5` (U3b v1), commit pilot v2 3ec1fedf.

| Bước | Agent · model | Token | Thời gian |
|---|---|---|---|
| R1 / R2 | Explore · sonnet | 88k / 99k | ~2′ mỗi bên |
| D | designer · opus | 101k | 5,9′ |
| U1 / U2 (tổng 2 vòng) | coder · opus | 314k / 303k | 34′ / 34′ |
| U3a v1 / v2 (coder mới) | coder · opus | 292k / 232k | dừng 1 lần do giới hạn API; 29′ |
| U3b v1 / pilot v2 (coder mới) | coder · opus | 283k / 308k | 46′ / 41′ |
| reviewer U2 / pilot | sonnet | 49k + 66k / 48k + 65k | < 1′ mỗi lượt |
| checker | haiku | 11–20k | 2–4′ |

Hiệu quả:
1. **Tách pilot lớn thành U3a + U3b trước khi giao** (Chỉ đạo thấy U3 > 1 lượt): mỗi lượt opus vẫn 230–310k, sát trần — không tách thì chắc chắn vỡ.
2. **Vòng sửa bằng coder opus MỚI khi coder cũ > 280k** (U3a v2, pilot v2): coder mới đọc báo cáo + diff, sửa đúng danh sách; rẻ hơn ép coder cũ phình > 400k.
3. **Reviewer chấm đơn vị trung gian (U2 bảng xoay) bằng thước riêng** (Khối / hình dáng / đọc được) bắt lỗi hình dáng trước khi dựng cảnh — rẻ (49k).
4. **Số đo bắt lỗi thật hơn mắt coder**: occlusion có lượt `--control` (1–2 %) chứng minh thước bắt được vật che; thước halo phải chứng minh "trước > sau" trên prop thật (U1 v2) — thước đầu tiên đo 0 % cả trước lẫn sau.

Lỗi / tốn:
1. **Agent con KHÔNG ghi được file báo cáo `.md`** (công cụ chặn) ở mọi lượt coder / checker / reviewer phần lớn — Chỉ đạo phải tự dán 7 lần. → Brief nên ghi thẳng "trả nguyên văn, Chỉ đạo dán vào <R>/report.md", không bắt agent thử ghi.
2. **Designer không chạy được script** (không Bash) nên bảng màu trong design là "ước"; U1 phải đo lại. → Việc đo ảnh cho designer: Chỉ đạo hoặc Explore chạy script trước, đưa số vào brief D.
3. **Luật đặt vật làm cảnh xa tranh** (U3a v1: luật trần + tỉa chỉ để 9 cây) — hợp đồng đo được (≥ 85 % che khuất) đạt nhưng mục tiêu hình ảnh hỏng. → Hợp đồng cảnh cần cả **số đo giống tranh** (phủ tán %, số thân, bbox vật mốc), không chỉ số đo an toàn.
4. **Nắng từ phía camera** (preset cũ) làm khối phẳng và giấu bóng — phát hiện ở U1 qua bóng sprite. → Map 3D khối thật cần đèn chéo/ngược ngay từ design.
5. **Ngưỡng design không thực tế** (≤ 180 draw call trong khi bản cũ ~1 000, vì số đếm gồm lượt bóng + hậu kỳ). → Ngưỡng hiệu năng ghi tương đối so với bản hiện có cùng điểm đo.
6. **Máy đo không có RTX 2060 / iGPU** (`ANIM_GPU=low` cũng ra RTX 3050) — FPS hai máy theo yêu cầu không đo được; báo chủ dự án.
7. **Giới hạn 5 giờ API giữa lượt coder**: STATE + SendMessage tiếp tục đúng agent (phần dở trên đĩa) — không mất việc.

## 9. `fx-polish` — hiệu ứng môi trường / phản hồi (2026-11-26 → 27)

Đường đi: P → K0 ∥ R → D (opus) → U0 (2 vòng) → U1 pilot (3 vòng, opus vòng 3: 5 → 8) → U2 ∥ U3 (worktree) → U4 ∥ U5 → (hết hạn mức + đầy ổ D:) → chủ dự án duyệt ảnh U1–U3 + phản hồi "mưa dày, Aquarium mưa dưới nước, mọi thứ nhẹ nhàng" → design §G → U2b (4 vòng) → U5 → U4 → U6 ∥ U7 (cùng thư mục, cổng khác). Sổ `docs/agent-loop/fx-polish/STATE.md`; commit 7436522b (U0), 36445858 (U1), bb044cbe/255e83cd (U2), 649c004d/88e9bf50 (U3), 7ef39f8f (U2b), 49b91e48 (U5), 2be8f80c (U4), 1173e8c5 (U6), d819c904 (U7).

Hiệu quả:
1. **Công cụ chụp + bộ TRƯỚC làm trước (U0)** và thước "≥ 7 và ≥ TRƯỚC + 2": reviewer có mốc so, chủ dự án duyệt được bằng tấm ghép trước/sau (`art_inbox/fx_polish/compare/`).
2. **Coder opus ngay từ U2** sau khi pilot cho thấy sonnet 2 vòng không đạt thẩm mỹ (U1 v1 4, v2 6 → opus v3 8): các đơn vị sau đạt trong 2–3 vòng.
3. **Gửi ảnh cho chủ dự án sớm (sau U1–U3)** bắt được hướng sai chung (quá dày) trước khi làm U4–U7 — phản hồi thành trần đo được (§G.1) áp cho mọi đơn vị sau.
4. **Chỉ đạo đo số khi reviewer và coder cãi nhau** (sương U2b: coder đo 0,14, reviewer không thấy; đo độ sáng theo dải chỉ +10–15/255 → đổi cách vẽ sang giảm tương phản/bão hòa) — gỡ bế tắc sau 3 vòng.
5. **Hiệu ứng chạy theo delta UPDATE, không tween** (tween Phaser dùng Date.now, hỏng khi freeze/step của công cụ chụp) — phát hiện ở U3, thành mẫu cho U4–U7.

Lỗi / tốn:
1. **Worktree song song tốn ổ đĩa** (mỗi cái một node_modules + 1,3 G ảnh) → ổ D: đầy, commit hỏng giữa chừng. Chủ dự án hỏi vì sao có thư mục lạ. → Chỉ dùng worktree khi thật cần; báo chủ dự án một dòng khi tạo; ưu tiên cùng thư mục + cổng/sandbox riêng khi file không chồng nhau (U6 ∥ U7 chạy tốt như vậy).
2. **Trần "nhẹ nhàng" đặt sau** → U2 phải làm lại thành U2b (4 vòng). → Việc thẩm mỹ: hỏi/ghi tiêu chí mật độ, alpha ngay trong design; với chủ dự án này mặc định "nhẹ nhàng, cozy".
3. **Ảnh TRƯỚC khác điều kiện** (save có tuyết / giờ khác) làm reviewer so lệch. → Công cụ chụp ép thời tiết/giờ cố định cho mọi cảnh từ đầu.
4. **Số FPS overlay khi freeze/step là `actualFps` giả** (31–43) làm reviewer báo nhầm; FPS thật phải đo rAF chạy thật 5 s.
5. **Lặp seed (C2) không đạt** cả việc — số khung thật trước freeze khác nhau; bỏ khỏi cổng, ghi lỗi mở.
6. **Coder bị kẹt khi ổ đầy / hết hạn mức**: báo cáo mất, phải dừng và giao coder mới "hoàn thiện phần dở" bằng `git diff`; STATE trên đĩa cứu được.

## 10. `map-2d` U5f → U5i — Rừng Sâu 2D chạy trọn trong game sau cờ dev (2026-11-29 → 12-01)

Đường đi: U5f (2 vòng, chỉ code) → U5g (1 vòng) → U5g2 nước (3 vòng: 7,5 → 7,5 → 8,0) → U5h (2 vòng: 7,5 → 8,0) → U5i (3 vòng, 7,5 CHƯA ĐẠT: C7, C8 high) → G3 Chỉ đạo tự quyết. Phiên chết 3 lần giữa chừng; STATE + `art_inbox/agent-loop/map-2d/<unit>/v<n>/report.md` cứu cả ba. Commit ddfe9180, 494d39a4, 310182bf, 10195780, 2f0eb155.

Hiệu quả:
1. **Script chấm một bảng bước (`scripts/maps/map2dDeep.ts`, cờ `--steps`) mở từ U5f, mỗi đơn vị thêm bước**: U5i có sẵn 40+ bước PASS/FAIL của U5f–U5h làm hồi quy, không phải viết lại.
2. **Reviewer tiếp tục trong cùng đơn vị (SendMessage)** rẻ (25–40 s, 8–15 lượt công cụ) và so được với lượt trước; reviewer mới mỗi đơn vị vẫn giữ.
3. **Hỏi nguyên nhân bằng số trước khi sửa hình**: vạch tối ở viền dư hóa ra là texture ramp 64×1 bị Phaser lặp (U5h v2), không phải màu; khung chậm 55 ms hóa ra là chuỗi việc game dồn một khung, renderer 2D ≤ 0,8 ms (U5i, CPU profile `map2dCpuProfile.ts`).
4. **Commit trước khi giao reviewer khi phiên hay chết** (U5i): check xanh, đơn vị đã hết vòng — commit rồi mới chấm, điểm ghi vào STATE sau.

Lỗi / tốn:
1. **Checker haiku dừng sớm khi lệnh bị đẩy sang nền** (U5g, U5g2: báo "chưa xong" rồi kẹt chờ). → Brief K ghi rõ chạy `npm run check` tiền cảnh với timeout công cụ 720000 ms và một lệnh `… > log; echo EXIT=$?`; kẹt thì Chỉ đạo dừng nó và tự chạy nốt lệnh ngắn.
2. **Logic thuần dùng API trình duyệt** (`URLSearchParams` trong `logic/map2d/flag.ts`, U5f v1) — `tsc -p tsconfig.core.json` đỏ, mất một vòng opus. → Brief C ghi "logic/ không có lib DOM; tự kiểm bằng `npm run typecheck`, không chỉ `npx tsc --noEmit`".
3. **Chữ đuôi `.png` trong comment src** làm đỏ `assets.test.ts:188` (U5g2 v1) — lần thứ hai sau U3a. → Brief C ghi luật này sẵn.
4. **Hiệu ứng chuyển động: số đo đạt nhưng mắt không thấy** (U5g2 v2: diffCell 0,022 > 0,02 mà reviewer không thấy nước chảy). → Ngưỡng chuyển động đặt cao hơn ngưỡng "có khác" (≥ 0,04) và nộp ảnh phơi sáng dài / dải 250 ms ngay từ vòng 1.
5. **Coder tự hạ ngưỡng** (rương 0,05 → 0,03 ở U5h; đo tông viền đổi sang trung vị) — báo ra thì Chỉ đạo quyết và ghi STATE; không để im.
6. **Đo FPS Electron khi máy chạy pin**: GPU rời bị khóa 30 fps dù CPU bình thường (vòng node 1,5 s) — phép kiểm CPU không đủ, phải kiểm cả `PowerLineStatus` trước khi tin số GPU rời.
7. **Đơn vị cuối gom quá nhiều** (U5i: Electron + CDP + 12 mục C + perf) — coder sonnet hết giờ khi phiên chết, opus 2 vòng 85 phút. → Tách "cổng nghiệm thu" thành 2 đơn vị: chụp / đếm và perf / Electron.

## 11. `map-2d` U6 — camera trong phạm vi map, thác chảy (2026-12-01 → 12-02)

U6 3 vòng: 7,5 → 8,0 (Chỉ đạo không nhận) → 7,5, commit CHƯA ĐẠT. Coder v1 264k, v2 278k, v3 427k token (cùng agent v2 → v3); reviewer 39k → 64k → 89k.

1. **Reviewer chấm TC5 lệch chữ của thang** (v2: 1,0 dù vượt ngân sách 38–122 %). → Chỉ đạo đọc lại dòng §8 tương ứng trước khi nhận điểm sát ngưỡng; brief chấm yêu cầu nêu số dùng để chấm.
2. **Reviewer bỏ sót ảnh** (7/8 ảnh mép ở v2, p3 / p4 / dense cả ba lượt) và máy không có numpy. → Chỉ đạo ghép contact sheet bằng PIL rồi tự xem; nhờ vậy thấy đầu heo bị cắt.
3. **Gán nguyên nhân theo lần trước là sai**: v1, v2 ghi khung chậm là "GC như U5i"; trace cho thấy lượt chạy riêng là tiến trình GPU raster HUD, GC chỉ ở lượt đủ bộ. → Có khung chậm thì bắt trace ngay vòng đầu, so xen kẽ với commit trước trong worktree tạm, ghi mọi lượt.
4. **Phiên đóng làm mất một vòng coder** (01/12 21:19): chạy lại đúng agent bằng SendMessage, tóm tắt trạng thái file trên đĩa, không mất phần đã làm.
5. **Tên file nháp trùng phiên cũ** (`edit1.py`) bị chạy nhầm, may dừng ở assert. → File nháp đặt tiền tố đơn vị + vòng.
6. **U7 (sửa ngay sau U6, Chỉ đạo làm trực tiếp)**: khung chậm lúc bắt đầu đi do `patch` thay cả HUD khi một dòng gợi ý đổi; `data-parts` trong `src/ui/dom.ts` chỉ vẽ lại mảnh đổi. Chứng minh bằng bật / tắt bản sửa xen giữa trên cùng máy (7/7 PASS so với 3/3 FAIL), không chỉ so với số cũ.
7. **Quên cờ `--gpu` của `map2dDeep.ts`** thì Chrome dùng SwiftShader (4 fps). → Đọc dòng `GPU adapter` đầu log trước khi tin số; lượt sai để riêng, không tính.

## 12. Chuẩn map 2D sau Rừng Sâu (2026-12-05)

Chủ dự án nhận Rừng Sâu 2D và yêu cầu mọi map sau đạt bằng. Toàn bộ luật cứng, hợp đồng map, ngưỡng N1–N16, quy trình,
cách đo và danh sách soát đã gom vào `docs/maps/MAP_2D_STANDARD.md`. → Mọi brief designer / coder / reviewer cho map 2D
đưa file này kèm `MAP_2D_LESSONS.md`; reviewer chấm N1–N16 trước rồi mới chấm thước §8. Chia đơn vị nhỏ ngay từ đầu (U5i
quá to là nguồn trễ lớn nhất).

## 13. `explore-hud-minimal` — HUD màn khám phá gọn ở 3 góc (2026-12-05 → 12-06)

5 đơn vị, 5 commit `9d711957` → `5771cc24`, điểm 8,0 · 8,0 · 7,5→9,0 · 7,5→8,5 · 7,5→9,0. Vòng 1 đạt 2/5; mọi vòng 2 dùng opus đều đạt.
Coder sonnet 150–250k / lượt, opus 110–145k; checker 16–28k; reviewer 40–90k.

1. **Agent chậm bị tưởng đã chết** (U5 v2): phiên dừng, Chỉ đạo giao lại cho coder mới trong khi coder cũ vẫn chạy (checker U5 v1 báo về sau 4,7 giờ). Hai coder cùng sửa một file. → Trước khi giao lại theo §6, kiểm thông báo hoàn thành / file đầu ra của agent cũ; còn chạy thì `TaskStop` trước, rồi báo coder mới đọc lại diff.
2. **Smoke e2e chạy trên `dist/` cũ** (U3 v1 đỏ `.plazabar__dock`): đó là bản build ngày 12-02, không phải lỗi code. → Brief checker luôn có `npm run build` trước smoke / e2e.
3. **Typecheck bao cả `tsconfig.scripts.json`**: tham số thừa trong script chụp làm đỏ checker U1. → Coder tự kiểm bằng `npm run typecheck`, không chỉ tsc của src.
4. **Đo thời gian bằng vòng thăm dò từ Playwright cho số sai** (thẻ lore "7,3 s" khi thật là 6000 ms; marks "33,6/s" vì cộng lần gửi lúc chụp). → Đo trong trang: MutationObserver + `performance.now`, cửa sổ trượt 1 s, rồi trả số về.
5. **Write bị chặn với coder** (U1): coder không ghi được report.md. → Brief cho phép ghi bằng shell (heredoc); nếu vẫn không được thì Chỉ đạo chép hand-back.
6. **Giới hạn API 5 giờ ngắt coder giữa chừng** (U4 v2): SendMessage cho chính agent đó làm tiếp, ảnh đã chụp còn nguyên, không mất vòng.
7. **E2E dao động khi máy tải nặng** (`.plazabar` hidden ở adventure / display khi chạy song song, màn tải Sảnh > 30 s): chạy lại riêng 3 lần mới kết luận; ghi rõ là dao động, không sửa code theo một lần đỏ.

## 14. `new-map-layouts` — bố cục nháp 23 map mới + sơ đồ vẽ được cho mọi map (2026-12-05 → 12-08)

8 đơn vị, 7 commit `3753b819` → `78947062`, điểm 6,5→8,0 · 7,5 · 6,5→8,0 · 6,5→7,5 · 8,0 · 8,0 (chỉnh) · 7,5→8,0. Vòng 1 đạt 3/8;
mọi vòng 2 dùng opus đều đạt. Coder sonnet 165–270k / lượt, opus 105–325k; checker 17–22k; reviewer 35–100k.

1. **Kết quả của người dùng cuối mới là thước** (U6): công cụ, kiểm §C và reviewer đều xanh, nhưng họa sĩ (Codex) bị chặn ở
   20/22 map vì sơ đồ không đạt chuẩn vẽ (lối 2 ô, hầm 1–2 ô). → Khi đầu ra giao cho bước sau (họa sĩ, game), đưa chuẩn của
   bước sau thành kiểm có số ngay từ design, và đọc `TIEN-DO` / báo cáo của bước sau trước khi tổng kết.
2. **Hình đọc được trên ảnh, không chỉ đúng số** (U3, U4 v1): quảng trường 19 % ô nhưng vẽ bằng `.` nên không thấy tròn; nước
   trùng màu khối chặn. → Brief ghi "vùng nhấn vẽ bằng ký tự sáng / màu tách nền", coder phải tự mở sheet.png trước khi báo.
3. **Nở tự động ăn mất chất map** (U6 v1): đường 5 ô biến sông dung nham thành cầu dài, quần đảo dính thành khối. → Luật giữ
   ≥ 60 % nước mỗi khối, cầu ≤ 6 ô theo dòng, quãng sông ≥ 6 không cầu; reviewer so ảnh trước / sau.
4. **Map khóa thì sửa phía kia, nhưng không được "bịt cho xanh"** (U6 v1): bịt sông ở mép làm hết lỗi số nhưng hỏng ý đồ. →
   Reviewer chấm ý đồ (sông liền), không chỉ kiểm; ghi rõ khi buộc phải chấp nhận.
5. **Brief tích lũy bài học từ đơn vị trước** giúp vòng 1 đạt (U5, U5b 8,0 ngay vòng 1). Gom lỗi nhỏ của nhiều đơn vị vào một
   đơn vị chỉnh riêng (U5b) rẻ hơn sửa rải rác.
6. **Mất mạng / giới hạn API giữa chừng** (U2, U6): SendMessage cho chính coder đó, nó đọc diff và làm tiếp, không mất vòng.
7. `python` không có trên máy này, dùng `py` (lệnh sửa STATE bằng `python` lặng lẽ không chạy, commit thiếu STATE).

## 15. Sơ đồ U7 — 2026-12-13

- Kiểm mọi ô kể cả cổng và lối hầm ở mép. So đường tới từng vật lúc cổng đóng và mở với bản gốc. Đếm bề rộng mặt cầu và hai bãi đất riêng.
- Cặp map có tranh khóa phải so với mép tranh. Ghi chênh lệch với terrain trong brief và chỉ dùng ngoại lệ đúng tọa độ. Kiểm dòng nước liền từ nguồn đến mép, xem ảnh kiểm sau lần sửa cuối.
- Đếm id trực tiếp từ tập gộp trước khi giao. Phân biệt bản nháp, ảnh đã tự chấm và bản chủ dự án đã duyệt.
- Khi làm mềm sơ đồ, ba ô cầu (39,6–8) của Chân Núi và (24,17) của Đỉnh Dung Nham bị đất lấp. Kiểm tâm ô trên cả hai bản xuất. Nếu thiếu cầu hoặc nước chạm mép, giảm bán kính làm mềm lớp nước và cầu, kiểm lại rồi mới giao.

## 16. `map2d-song-dong` — bóng, ánh sáng, hiệu ứng, quái canh cho 41 map 2D (2026-12-24)

1. **Số đo xanh nhưng mắt vẫn thấy lỗi** (U1 v4 → v8): phép đo che nhau dùng hộp ước lượng nên phải làm lại bốn lần. → Đo ngay từ đầu
   bằng cỡ vẽ thật trong game và mọi thứ đứng trên tranh (`scripts/maps/foeHidden.ts`).
2. **Luật mới đẻ lỗi mới**: "canh kín lối" kéo Trùm ra mép map và bị cắt hình (U1 v6). → Mỗi luật xếp chỗ phải đi kèm bộ kiểm khung hình,
   nước, che nhau, chồng nhau; xuất đủ rồi nhìn trang tổng trước khi gọi reviewer.
3. **Hai đơn vị phụ thuộc nhau** (vị trí quái và gói ảnh) chạy song song làm xuất lại nhiều lần. → Chốt vị trí trước, xuất sau; việc
   không phụ thuộc (hiệu ứng) mới chạy song song.
4. **Reviewer cần đủ bằng chứng**: thiếu video thì tiêu chí chuyển động không thể trọn điểm (U5). Kiểm thư mục có file trước khi giao.
5. **Đo tốc độ phải chạy một mình**: cùng mã, lúc máy bận 102 fps và khung 90 ms, lúc rảnh ≥ 126 fps và 21 ms.
6. **Test ở ngoài phạm vi** bắt được lỗi thật: `copyMap` của Map Builder không đổi `guard.of` sang rương bản sao. → Trường dữ liệu mới phải
   tìm mọi nơi sao chép bản ghi đó.

## release-1-0 (2026-12-26)
- Test e2e không chạy từ khi save lên v14 nên hai bài vẫn chờ v11: đổi phiên bản save thì `grep schemaVersion tests/e2e` ngay trong commit đó.
- Đổi định dạng ảnh ở bước build phải cho schema của game đọc lại manifest đã build (`verify-build.ts`): file có đủ nhưng game từ chối danh sách.
- Test chạy lâu (bot chơi 24 ngày) đỏ vì hết giờ khi máy bận: rút số ngày và đặt giờ riêng, đừng coi là lỗi logic.
- Nhiều agent chung một cây thư mục chạy được khi brief ghi rõ file nào của ai; file chung (i18n, manifest) chỉ chèn nhỏ.

## `v6-r4` — nâng animation skill V6 tới cổng G1 (2026-12-17 → 18)

Đường đi: P (Chỉ đạo chấm R3 từ contact sheet + lưới 60 khung) → K0 ∥ R → D (opus) → U1 (lớp dàn dựng, 2 vòng) ∥ U2 pilot 043 (4 vòng: 6,5 → 7,5 → 8,0 + đánh bóng) → U3, U4 tách đôi, U5 song song → K tổng + chụp G1 → reviewer G1. Sổ `docs/agent-loop/v6-r4/STATE.md`; commit `96a5feca` (U1), `78a35d36`, `5374b121`, commit 6 skill.

Hiệu quả:
1. **Tìm lỗi hệ thống trước khi sửa từng skill**: Xưởng V6 chỉ phát một act vfx3d, không có tư thế / rung / hit-stop / đích giật — một module dàn dựng nâng cả 259 khóa cùng lúc (`96a5feca`).
2. **Chỉ đạo đo số khi coder bế tắc** (khung 2300 trắng): độ sáng + bão hòa theo khung chỉ ra lớp phủ toàn màn do hit-stop giữ đỉnh sáng, không phải chớp màn.
3. **Tách đơn vị 2 skill thành 2 coder mới khi coder cũ > 220k** (U3a/U3b, U4a/U4b): vòng 2 chạy song song, mỗi coder ~100–170k.
4. **Một reviewer mới chấm lại toàn bộ bộ ảnh cuối** thay vì chấm lại từng vòng đánh bóng: rẻ (53k) và có điểm cùng thước cho cổng.

Lỗi / tốn:
1. **Lớp dùng chung đổi giữa chừng** (stop từng hit → một lần; T4 hỗ trợ bị áp kịch bản đánh) phát hiện qua pilot và U5 — design ghi bậc theo số thẻ, không theo đích. → Design lớp dàn dựng phải liệt kê đích (đánh / hỗ trợ) × bậc, có test cho từng ô.
2. **Hết hạn mức 5 giờ API hai lần** với 4–5 coder opus song song; SendMessage làm tiếp được, không mất việc. → Tối đa 3 coder opus cùng lúc.
3. **Chụp song song xóa cache Vite của nhau** (`sobi-anim-vite-shots` cố định) → cache theo cổng (`78a35d36`).
4. **Reviewer tự đặt tên tiêu chí** khi brief không bảo mở §7 → brief V ghi "mở §7, dùng đúng 5 tên tiêu chí".
5. **File 301 dòng lọt tới checker tổng** (coder tự kiểm không chạy guard) → brief C thêm `npm run guard`.

