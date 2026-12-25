# SOBI WORLD — CHUẨN CẢNH MAP DIORAMA
## Phiên bản 1.1 — 2026-11-23 (decision 064, 065) · changelog cuối file

Áp dụng cho mọi map Adventure vẽ bằng renderer Diorama (`src/areas/adventure/scene/diorama/`). Bắt đầu với 6 map Rừng; vùng khác thêm bảng chất liệu riêng ở §3 trước khi làm. Cách làm và độ nghiêm học từ `docs/SKILL_ANIMATION_STANDARD.md` (§2.4, §7): **hợp đồng trước, code sau; bằng chứng trước, ý kiến sau**. Mọi thiết kế gốc (decision 048): không tên, hình, cảnh của bên thứ ba.

---

# 1. LUẬT CỨNG (sai một luật = map chưa xong, bất kể điểm)
1. **Gameplay không đổi**: va chạm = `walkableOf` + `stepCharacter` theo ô. Renderer không có va chạm riêng, không chặn / mở ô nào.
2. **Khớp ô**: mỗi ô chặn của `blockedTiles()` có vật chặn nhìn thấy được (gốc cây / bụi / đá / vách / nước / tranh của vật); không gốc cây, chân đá, chân vách nào nằm trong ô đi được. Mép vẽ cong lệch ranh giới ô tối đa **0,25 ô**. Tán lá được phủ qua ô đi được trong giới hạn của §6.1 (trần chiều cao + tầm với tán ≤ 1,2 ô). Một nguồn ô chặn: `blockerPlan`; test mặt nạ ↔ vật hai chiều (map geo).
3. **Thấy đội** mọi lúc (§6). Thấy quái trong 6 ô quanh đội.
4. Không chớp > 2 lần / giây; không màn phủ che lối đi; tôn trọng giảm chuyển động (cảnh đứng yên, vẫn đẹp) và cường độ hiệu ứng (decision 057).
5. Chuyển động là hàm của thời gian + `hash(mapId, i)`: cùng mốc thời gian chụp lại ra cùng ảnh.
6. Asset chỉ qua id → manifest. Không art mới ngoài bộ kit của vùng + hình vẽ bằng code; thiếu thì ghi `docs/ASSET_TODO.md`.

# 2. HỢP ĐỒNG CẢNH (viết trước khi code, mỗi map một mục)
Khuôn — ghi trong `docs/agent-loop/<task>/design.md` hoặc `docs/maps/diorama/<mapId>.md`:

| Mục | Ghi gì |
|---|---|
| **VẬT MỐC** | một hình chủ đạo, chiếm ≥ 1/8 khung khi đứng cạnh nó, có sự sống riêng (lay, chảy, phát sáng có chủ đích) |
| **PHẢI THẤY** | 4–6 điều kiểm được bằng ảnh: nước chảy hướng nào, cái gì đung đưa, cái gì sáng, tha hóa nặng ở đâu, lối chính đi đâu |
| **KHÔNG ĐƯỢC** | điều cấm riêng của map (vd. sương che đội, mặt nước đứng như kính) |
| **CHẤT LIỆU** | những dòng của bảng §3 dùng, tỉ lệ cây (sồi / thông / tán lớn / hoa) |
| **ÁNH SÁNG** | tâm trạng + độ lệch so với preset ngày / chiều / đêm (§5), sương xa |
| **NƯỚC** | loại (suối, hồ, thác, đầm), hướng chảy, bờ, vật trên nước |
| **SỰ SỐNG** | 3–5 nhịp so le (gió 4–6 s, chim ~17 s, đom đóm, lá, gợn) |
| **ĐIỂM NHẤN** | một thứ chỉ map này có, để 6 map không giống nhau |
| **ĐIỂM DUYỆT** | 4–6 ô cố định (xuất phát, vật mốc, trùm / tinh anh, cổng chính, tha hóa nặng nhất) + 8 chỗ rậm (`denseSpots.ts`) |

# 3. BẢNG CHẤT LIỆU & MÀU — RỪNG
**Màu = số đo từ ảnh Gemini của từng map** (decision 065: ảnh quyết hình ảnh): `scripts/art/forest3d/scene_spec.py` đo ảnh master toàn map → `docs/maps/diorama/spec/map_forest_<id>_full.json` → `scripts/art/forest3d/palette_ts.py` sinh `geo/palettes.ts` (không sửa tay). Số đo thắng mọi số cũ trong bảng dưới; kiểm bằng `palette_delta.py`: ΔE CIE76 ≤ 12 mỗi lớp (trung bình các điểm duyệt, ảnh ngày), không lớp ở điểm nào > 18. Crop khung chỉ dùng để so cạnh nhau.

| Map | cỏ | đất | nước | tán tối / giữa / sáng | đá | mực |
|---|---|---|---|---|---|---|
| edge | #c4d05f | #f6d184 | #addad2 | #284026 / #314c2b / #557437 | #878c7e | #061806 |
| deep | #abc258 | #f4d18a | #59b1c4 | #183d2b / #285638 / #417547 | #606557 | #021606 |
| heart | #999f7a | #eec985 | — | #234432 / #2b5136 / #3e6b45 | #596452 | #031912 |
| hollow | #90bd3d | #f4ca79 | #44b8df | #245d3f / #2b7348 / #509240 | #5d6156 | #0c291e |
| falls | #8aac54 | #f2cc87 | #7ab6bd | #193b2a / #245038 / #3a6a42 | #8d9185 | #07231b |
| marsh | #a9c67b | #edce93 | #82ccdb | #34624e / #3a6f58 / #5b8b6e | #5a6760 | #092b28 |

Nguồn hình: map **geo** (decision 065) = khối 3D code trong `diorama/geo/` (toon 3 bậc + viền, không PNG, không tấm phẳng mang ảnh — guard); map thẻ / đường lùi = kit ảnh như cột "Nguồn (thẻ)".

| Lớp | Nguồn geo / (thẻ) | Phải có | Cấm |
|---|---|---|---|
| Cỏ | nhiễu thủ tục + bảng màu map / (`adv_map_forest_tile_grass_a` + shader) | 3 tông theo bảng (± 8 %), mảng to 3–6 ô, cỏ/hoa 3D ≤ 0,3 cao | một màu phẳng; lặp vân thấy được ở khung 1600 px |
| Đường đất | bảng màu map / (`adv_map_forest_tile_top`) | 2 tông theo bảng, viền cỏ dày ở mép | sỏi chấm (đã thử, trông như bẩn) |
| Nền rừng / ô `c` | shader | rêu tối, lá mục (tối hơn tán giữa của bảng) | sáng hơn cỏ |
| Vách / cao nguyên | khối phiến 3D + mép cỏ + bậc đá phiến / (`edge_cliff`, `_end_l/_r`, `_edge_stairs`) | vân lớp / khe nứt, rêu, mép cỏ trên đỉnh, bậc ở ô `s` | vách cao < 0,8 đơn vị khi chênh 1 cấp; mẫu phiến lặp ≥ 4 lần liền |
| Cây | kit geo sồi / thông / tán lớn / vật mốc / (`prop_tree_*`, `cover_canopy_*`) | bóng theo hình, gốc bám đất có rễ, gió hình học; tỉ lệ loại theo hợp đồng map đọc từ ảnh | cây trôi khỏi ô `#`; bóng vẽ sẵn |
| Bụi, đá, gốc | kit geo / (`prop_bushes`, `prop_rocks`, `prop_stumps`) | phủ ô `#` lẻ, mép rừng | bụi cao > 0,5 ô trên ô đi được |
| Nước | shader, màu theo bảng (nông → sâu) | sâu dần theo khoảng cách bờ, gợn chảy đúng hướng, bọt mép thở, lấp lánh | nước đứng như kính; bọt đồng bộ cả bờ |
| Thác | shader không ảnh ở geo / (`edge_waterfall` + shader) | rơi liên tục, bụi nước + bọt ở chân | thác tĩnh |
| Cầu | ván code (`plankTexture`) | ván + lan can, chân đội trên mặt ván | đội lọt xuống lòng sông |
| Tha hóa | `adv_map_forest_corrupt_*` + mực code | mực đen viền tím #7a4fb0, mép nhiễu chậm, mảnh mực có hình; mật độ theo `corruption` | màn tím phẳng; mực trên lối chính dày > 30 % |
| Sáng | chỉ đom đóm, phấn / bào tử, tia rương | bloom chỉ bắt màu > 0,9 | thứ khác phát sáng |
| Sprite (đội, quái, rương) | art hiện có, tranh đứng | cùng ánh sáng cảnh, bóng tiếp đất, viền sáng nhẹ phía nguồn | sprite sáng phẳng không theo giờ |

# 4. CAMERA
- Góc 3/4 cố định: nghiêng 50–55°, ống kính 20–24°, khung ngang 28–32 ô ở 16:9. Không xoay, không lật.
- Bám đội mềm (hằng thời gian ~0,14 s), nhìn trước theo hướng đi (≤ 2,6 ô ngang, ≤ 1,6 ô dọc, mềm 0,7 s). Giảm chuyển động: bỏ nhìn trước.
- Đổi map / về chỗ save (`placeKey` đổi): đặt thẳng, không trượt.
- Không bao giờ thấy mép thế giới: viền ≥ 10 ô rừng / vách sinh bằng code, sương xa che chân trời; camera kẹp trong map.
- Không rung camera map (rung chỉ ở trận).

# 5. ÁNH SÁNG
- Ba preset gốc (`look.ts` `PRESETS`): **Ngày** (nắng ấm #ffe7c2, bóng vừa), **Chiều** (nắng #ffc488, bóng dài, đom đóm 35 %), **Đêm** (trăng lam #8fb0ff, đèn ấm quanh đội, đom đóm 100 %). Giờ lấy theo đồng hồ game.
- Mỗi map chỉ được lệch preset: bão hòa ± 0,15, ấm / lạnh ± 0,04, sương xa 0–0,6. Không đổi hướng nắng giữa các map cùng giờ.
- Đêm: đội và quái gần phải sáng hơn nền xung quanh (đèn ấm bán kính ≥ 4 ô); không vùng đi được nào tối hơn mức nhìn rõ đường đất.
- Lớp sơn tối theo giờ, lớp sáng (đom đóm, tia rương) giữ nguyên.

# 6. LUẬT THẤY ĐỘI TRONG RỪNG RẬM
1. **Trần chiều cao theo hàng** (map geo, thay vòng nhìn xuyên của v1.0): camera nghiêng 52° ⇒ điểm cao h che mặt đất sau nó 0,78·h ô. Vật ở ô (x, y), d = số hàng tới ô đi được gần nhất phía bắc (y−1…y−3, cột x−1…x+1): d=1 ⇒ đỉnh ≤ 0,7 · d=2 ⇒ ≤ 1,9 · d=3 ⇒ ≤ 3,2 · d ≥ 4 tự do; tán vươn ≤ 1,2 ô từ chân khi đất đi được gần hơn thế. Vượt ⇒ thu nhỏ rồi đổi loại thấp hơn, không đổi ô. Không gì trong suốt trên đường thường. Miễn trần duy nhất: vật mốc, vòm lối ra, cổng — vẫn phải qua test che khuất.
   **Test che khuất**: `dioramaOcclusion.ts --frame 0,0,<cols>,<rows>` — trưởng nhóm thấy ≥ 85 % pixel ở **mọi** ô đi được của map ngoài vùng ẩn (cover) nới 1 ô; xray tắt khi đo. Vùng ẩn (decision 045) là lớp phủ 3D đặc, ẩn hẳn (biến thể A) khi chân trưởng nhóm vào vùng nới 1 ô, chuyển 0,5 s.
   Map thẻ (đường lùi, chưa geo) giữ vòng nhìn xuyên v1.0: tranh đứng có gốc ngang hoặc trước đội bị khoét tròn bán kính 20 % chiều cao khung, mép dither.
2. **Bóng viền**: đội, đồng đội và quái trong 6 ô có bản vẽ màu ấm 50 % chỉ hiện chỗ bị vật gần hơn che.
3. Không tán / sương / mực nào che đội > 250 ms khi đang đi.
4. Kiểm bằng 8 chỗ rậm nhất mỗi map (`denseSpots.ts`): ở cả 8, dáng đội nhận ra được trong khung 800 px.

# 7. NGÂN SÁCH HIỆU NĂNG

| Máy | Mức | Yêu cầu |
|---|---|---|
| GPU rời (RTX 3050 trở lên; máy đo thật là RTX 2060, `ANIM_GPU=high`) | Đẹp | 60 FPS (giới hạn vsync) ở mọi điểm duyệt × 3 giờ; khung chậm nhất ≤ 25 ms |
| Không GPU rời = GPU tích hợp (Intel / AMD, `ANIM_GPU=low`) | Nhẹ | ≥ 30 FPS trung bình ở mọi điểm duyệt |
| GPU phần mềm (SwiftShader, llvmpipe) | — | không chạy diorama: tự lùi 2D cổ điển (đo 2–4 FPS ở Nhẹ, 2026-11-19); kiểm bằng test `quality.ts` |
| Mọi máy | — | dựng map ≤ 1,5 s (RTX) / ≤ 4 s (không GPU); đổi map 6 lần không tăng bộ nhớ GPU (`renderer.info.memory`) quá 5 % |

**Tự lùi**: chuỗi renderer WebGL chứa `SwiftShader|llvmpipe|Software|Basic Render` ⇒ 2D cổ điển ngay. Ở Đẹp, đo 3 s sau 2 s khởi động: < 45 FPS ⇒ Nhẹ. Ở Nhẹ < 24 FPS trong 5 s, mất WebGL context, hoặc dựng quá 6 s ⇒ 2D cổ điển trong phiên. Kết quả dò chỉ giữ trong bộ nhớ.

# 8. THƯỚC CHẤM (5 TIÊU CHÍ × 0–2 = 10, bước 0,5)

| # | Tiêu chí | 2 điểm khi | 1 điểm khi | 0 khi |
|---|---|---|---|---|
| 1 | Đúng hợp đồng cảnh | vật mốc + **mọi** mục PHẢI THẤY + điểm nhấn thấy được ở ảnh điểm duyệt; không vi phạm KHÔNG ĐƯỢC | thiếu 1 mục PHẢI THẤY hoặc vật mốc nhỏ / không sống | thiếu vật mốc hoặc ≥ 2 mục, hoặc vi phạm KHÔNG ĐƯỢC |
| 2 | Đọc được lối đi | ảnh xám vẫn tách đi được / chặn; luật khớp ô §1.2 qua test 100 %; đội và quái nổi khỏi nền ở mọi điểm duyệt + 8 chỗ rậm | lối rõ nhưng có chỗ mép lệch 0,25–0,5 ô hoặc 1 chỗ rậm đội khó thấy | ô chặn không có vật, vật chặn trên ô đi được, hoặc đội mất hút |
| 3 | Sống | gió theo lớp, nước chảy, ≥ 3 nhịp so le, không vùng ¼ khung nào đứng yên, xem trên **ảnh động đi bộ** | sống nhưng có vùng ¼ khung đứng yên, hoặc nhịp đồng bộ | cảnh tĩnh |
| 4 | Chất liệu & màu | đúng bảng §3, sprite cùng ánh sáng cảnh, 3 giờ đều đẹp, không cháy trắng | 1 lớp lệch bảng (vd. mặt đất nghèo chi tiết) hoặc 1 giờ xấu | sai bảng ở ≥ 2 lớp, sprite "dán lên" |
| 5 | Hiệu năng & an toàn | đạt §7 cả hai máy, không chớp, không che đội | thiếu ≤ 10 % ngân sách ở 1 điểm | dưới ngân sách rõ, hoặc chớp / che đội |

- **Ngưỡng ĐẠT: tổng > 7,5** (tức ≥ 8), không tiêu chí nào < 1, tiêu chí 2 ≥ 1,5; map geo thêm **Khối ≥ 1,5** (§8.1).
- Chỉ xem ảnh tĩnh ⇒ tiêu chí 3 tối đa **1,5**, ghi rõ. Muốn 2 phải xem ảnh động đi bộ của chính map đó.
- Map sau không thấp hơn map trước cùng vùng (tổng và Khối). Điểm của chủ dự án là điểm cuối.

## 8.1 Tiêu chí "Khối" (map geo, 0–2, 4 ý × 0,5; chấm riêng, không cộng vào tổng 10)
| Ý | Đạt 0,5 khi | Cách đo |
|---|---|---|
| K1 mặt sáng / tối | mặt hướng nắng sáng hơn mặt khuất ≥ 1,4× độ sáng trung bình | tán cây ở ảnh ngày điểm vật mốc; bảng xoay |
| K2 bóng khớp hình | bóng cây thấy thân + tán tách rời (khe sáng), không elip | ảnh ngày |
| K3 gốc bám đất | 0 khe hở gốc / đất | crop 4× 5 gốc bất kỳ |
| K4 thị sai khi lia | đỉnh tán lệch so với gốc ≥ 8 px ở 1600 px khi lia 4 ô; bảng xoay IoU bóng hình yaw 0↔90 ≤ 0,85 (đá ≤ 0,92) | `dioramaShots.ts --pan 4`, `geoTurntable.ts` |
**Có vật môi trường trông như ảnh dán (thẻ phẳng) ⇒ Khối = 0, map bị loại**, dù tổng cao.

# 9. QUY TRÌNH BẰNG CHỨNG
1. Chụp **sau lần sửa cuối** (sửa code sau khi chụp ⇒ chụp lại):
   - `npx tsx scripts/maps/dioramaShots.ts --base <admin url> --map <mapId> --out art_inbox/diorama_shots/<mapId>/<lô> --gpu` — mọi điểm duyệt × ngày / chiều / đêm, 1600 × 900, kèm FPS mỗi điểm.
   - `npx tsx scripts/maps/denseSpots.ts --map <mapId>` rồi `dioramaShots.ts --spots` — 8 chỗ rậm.
   - `npx tsx scripts/maps/dioramaWalk.ts --map <mapId>` — ảnh động đi bộ ≥ 20 s qua vật mốc và một khu rậm.
   - Lặp lại phần FPS không có `--gpu` ở mức Nhẹ.
   - Map geo thêm: cờ `--geo` cho các lệnh trên; `dioramaOcclusion.ts --frame 0,0,<cols>,<rows>` (§6.1); `dioramaProfile.ts --geo --quality full|light` với `ANIM_GPU=high|low` (in tên adapter, tam giác, draw call so geo=0); `geoTurntable.ts` bảng xoay vật kit; `palette_delta.py` (§3); chơi thử trong game `scripts/maps/gameForest.ts --map <id> --battle --chest --exit --reload`.
2. Contact sheet cỡ đầy đủ: `docs/maps/diorama/<mapId>_times.jpg`, `<mapId>_dense.jpg`. Không kết luận từ ảnh thu nhỏ.
3. **Người chấm độc lập** (agent reviewer, không phải người code) chấm §8 trên bằng chứng, ghi `docs/maps/diorama/SCORES.md` (Map · Điểm từng tiêu chí · Tổng · Thấy gì · Còn yếu · ảnh động có / không).
4. Dưới ngưỡng ⇒ sửa, chụp lại, chấm lại. `npm run check` xanh trước commit.

# CHANGELOG
- **1.1 — 2026-11-23** (decision 065 đã duyệt ở cổng G1): §1.2 tán phủ theo §6.1, một nguồn ô chặn; §3 màu = số đo ảnh Gemini từng map (bảng 6 map, ΔE ≤ 12), cột nguồn geo (khối 3D code) / thẻ; §6.1 vòng nhìn xuyên → luật trần chiều cao theo hàng + test che khuất ≥ 85 % cả map, vùng ẩn biến thể A (vòng xuyên chỉ còn cho map thẻ); §8 thêm ngưỡng Khối ≥ 1,5 và §8.1 K1–K4; §9 lệnh đo geo. Giữ nguyên §1 (trừ 1.2), §2, §4, §5, §7, 5 tiêu chí §8.
- **1.0 — 2026-11-19** (decision 064): bản đầu.
