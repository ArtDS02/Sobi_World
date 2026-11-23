# forest-3d giai đoạn 2 — đủ 6 map Rừng dựng bằng hình học 3D, mỗi map giống ảnh Gemini của nó, rồi bật geo trong game

Thước: `docs/maps/MAP_SCENE_STANDARD.md` v1.1 §8. Đơn vị cảnh (U5–U10) ĐẠT khi tổng > 7,5, không tiêu chí < 1, tiêu chí 2 ≥ 1,5 **và** Khối ≥ 1,5 / 2 (K1–K4, §8.1 chuẩn). Có vật môi trường là thẻ phẳng mang ảnh ⇒ Khối = 0, loại.
Đơn vị kit (U4a–U4d): không chấm §8; ĐẠT khi đủ mọi kiểm đánh số của đơn vị + Khối (chỉ K1, K2, K4 trên bảng xoay) ≥ 1,5 / 1,5 quy đổi.
Mốc chuẩn: pilot v2 (`art_inbox/agent-loop/forest-3d/pilot/v2/compare.jpg`, review 8,0, Khối 1,75). U5 đặt mốc mới cho vùng; U6–U10 mỗi map: tổng ≥ tổng U5 và Khối ≥ Khối U5 ("map sau không thấp hơn map trước").
Nguồn: research2.md, design.md (giai đoạn 1 §A, §C, §F'), decision 065 (đã duyệt, vùng ẩn A), forest-diorama/design.md §C, pilot v2 review. R = `art_inbox/agent-loop/forest-3d/<unit>/v<n>`. D = `src/areas/adventure/scene/diorama/`.

## A. Phần chung
### A1. Kiến trúc (giữ §A giai đoạn 1; mỗi file ≤ 300 dòng, comment tiếng Anh, chỉ Three có sẵn)
- File mới trong `D/geo/`: `palettes.ts` (sinh, xem A2) · `kit/cliff.ts` + `cliffRuns.ts` (THUẦN: tìm dải vách, chuyển từ `details.ts` `buildCliffs`) · `kit/stairs.ts` · `kit/barrier.ts` (rào gai/dây leo) · `kit/exits.ts` (vòm, hầm gỗ, bờ đá, miệng hang) · `kit/boulder.ts` (cổng đá nứt + vụn) · `kit/landmarks.ts` (+ `kit/landmarks2.ts` nếu > 300 dòng) · `kit/props.ts` (nốt, suối, bia, bàn thờ, cổng về, brazier, guồng) · `kit/reed.ts` · `kit/snag.ts` (cây tha hóa) · `thingsGeo.ts` (điểm vào: thay phần môi trường của `dressThings` khi geo=1; đội/quái/NPC/rương sprite và VFX giữ ở `dressThings`).
- `details.ts buildCliffs/buildStairs`, `barriers.ts`, `cracks.ts`, `put()` ảnh của `dressThings` chỉ còn chạy ở đường thẻ (geo=0). Không xóa file/asset (H).
- Vị trí: luôn từ lưới (`blockerPlan`, `thingsOf`, `map.props`, `map.exits`, `g.stairs`, `g.fall`). Không vật chặn nào có chân trên ô đi được (hợp đồng 2 chiều giai đoạn 1 mở rộng cho mọi vật mới).
- Vật mốc, vòm lối ra, cổng: miễn trần §6.1 của chuẩn (trần chiều cao theo hàng) nhưng vẫn phải qua test che khuất ≥ 85 % mọi ô đi được; trượt ⇒ hạ cao vật đó, không đổi ô.
- `contracts.ts`: 5 map còn lại thêm `geoTrees`, `geoLandmark?`, `geoGrove?`; mọi map thêm `geo?: true` (đặt bởi đơn vị của map đó). `chill`, `treeTint`, `sick` không dùng ở geo (màu đã ở bảng màu theo map); `light` ở geo kẹp theo §5 chuẩn (sat ± 0,15, ấm/lạnh ± 0,04).
### A2. Bảng màu theo map
- Script mới `python scripts/art/forest3d/palette_ts.py --spec docs/maps/diorama/spec --out src/areas/adventure/scene/diorama/geo/palettes.ts` đọc 6 file `map_forest_<id>_full.json`, xuất `PALETTES: Record<mapId, Palette>` (cùng 14 lớp như `palette.ts` + lớp mới `cliff` = k-means pixel không lục của ô `F`, `corrupt` = hằng chuẩn §3 #2a2238 / viền #7a4fb0). `scene_spec.py` thêm lớp `cliff` rồi chạy lại cho 6 map (không truyền `--ts`).
- `paletteOf(mapId)` (id lạ ⇒ edge). `palette.ts` cũ (crop khung A) giữ làm file tham chiếu, không còn import trong kit.
- Toàn map thắng crop: mọi màu geo lấy từ `_full.json` (cả edge — khung A đổi nhẹ, U5 kiểm lại). Crop khung chỉ dùng để so cạnh nhau (`--crop-out`) và đo ΔE cục bộ khi cần.
- Kit đổi từ hằng `PALETTE` sang tham số: `kindGeo(kind, v, lod, paletteId)`, khóa cache có `paletteId`; `SPEC.ink` thành hàm của bảng màu. Rời map ⇒ hủy hình học của bảng màu khác (đổi map 6 lần bộ nhớ GPU tăng ≤ 5 %, §7 chuẩn).
### A3. Hợp đồng vật kit mới (tam giác thân, chưa tính vỏ; 4 biến thể seed cho loại lặp, vật đơn chiếc 1–2 biến thể; dải tỉ lệ bóng hình yaw 0 không trùng dải cũ)
| Vật | Hình | Tam giác ≤ | LOD (Nhẹ / xa) | Gió (ô) | Đo riêng |
|---|---|---|---|---|---|
| vách `cliff` | dải phiến dọc rộng 0,5 lệch sâu ± 0,12, khe nứt ngang (màu đỉnh), mảng rêu (crownLight khi nhiễu > 0,6), mép cỏ trên đỉnh nhô 0,15, đầu dải bo nửa trụ 8 cạnh; màu `cliff` + `rock` | 140 / ô dài × rise | 60 / ô (bỏ nhấp nhô) | 0 | ảnh vách: ≥ 3 tông nâu + rêu, chân vách cách mép ô chặn ≤ 0,25 |
| bậc đá `stairs` | mỗi bậc 2–3 phiến vát cạnh rộng seed, rêu kẽ, mặt bậc đúng `stairHeight` | 48 / phiến | 1 phiến / bậc | 0 | sai lệch mặt bậc ≤ 0,02 (test) |
| thác | shader cũ `uHas = 0` (không ảnh) + 3–5 đá kit ở mép và chân | — | — | dòng chảy | vệt dịch ≥ 6 px / 0,25 s |
| sậy `reed` | 3–6 lá dải + 1–2 thân có đầu nâu trụ 6 cạnh, tỉ lệ 0,25–0,38 | 60 | 24 | 0,12 | cao ≤ 0,3 trên ô đi được, 0,7–1,15 ở ô chặn/nước |
| cây tha hóa `snag` | thân xoắn 2 nhánh, 2–3 cục tán thưa màu `corrupt`, viền tím, tỉ lệ 0,80–0,92 | 700 | 300 | 0,03 | ≠ sồi: IoU yaw0 với sồi ≤ 0,8 |
| bụi/đá/khúc gỗ tha hóa | kit cũ, `instanceColor` về `corrupt`, viền #7a4fb0 | như cũ | như cũ | như cũ | đọc `Foot.bad` |
| nấm to `toadstool` | chân tiện + mũ tiện có phiến dưới, chấm; tỉ lệ 1,30–1,45; = n1 thu 0,35–0,55 | 400 | 160 | 0,01 | chỉ trên ô chặn |
| rào gai `barrier` | khối dây xoắn ống 5 cạnh theo spline seed + gai nón (barriers.ts), cao 1,25 × `barrier`; màu theo nguyên tố: lửa thân nâu cam gai #c0502a, mộc lục #5f8f3a, ám tím đen #4a3a6a, thủy lam #3a8ab0; tỉ lệ cụm 1,46–1,60 | 900 / ô | 450 / ô | 0,04 | tràn ra ngoài ô ≤ 0,25 |
| vòm lối ra (gate/trail/bridge/stairs) | 2 cột gỗ + xà có dây leo, cột chỉ trên ô chặn/ngoài map | 1 200 | 600 | 0,03 (lá) | khe lối thấy đất ≥ 0,8 ô |
| hầm gỗ (tunnel) | khúc gỗ rỗng nằm ngang Ø ≥ 1,2, lòng tối có màu (không đen tuyền) | 1 000 | 500 | 0 | — |
| bờ đá (shore) / miệng hang (cave) | 4–6 đá dẹt trên nước / vòm 5–7 cục đá | 400 / 1 000 | ½ | 0 | — |
| cổng đá `boulder` (+look crack) | 3–5 tảng đá/ô, rãnh nứt thật (hình học tách) thay `cracks.ts`; mở: vụn ≤ 0,3 cao trên ô đã mở + 2 tảng ở ô chặn bên | 300 / ô | 150 / ô | 0 | mở/đóng khác ≥ 30 % pixel hộp cổng |
| vinewall (+open) | rèm dây buông ống 4 cạnh; mở: dây vén sang 2 ô chặn bên | 800 / ô | 400 / ô | 0,05 | — |
| nốt herb / ore | bụi lá 0,5 + 3 cụm hoa / đá có 3–5 tinh thể lăng trụ; đã dùng: mất hoa / mất tinh thể | 300 / 300 | ½ | 0,05 / 0 | đã dùng ≠ chưa dùng |
| suối, bia, bàn thờ, cổng về, brazier | bồn đá + đĩa nước (cạn khi đã dùng) · phiến đứng 1,0 rãnh hoa văn gốc · bệ 2 bậc + trụ đầu màu nguyên tố (không phát sáng) · vòng đá đứng cao 2,0 · bát đá 3 chân | 400 · 200 · 600 · 1 200 · 300 | ½ | 0 | sáng/lửa = VFX giữ |
| guồng `wheel` | bánh 12 cánh + trục + giá, quay theo thời gian khi đã thắp (hàm của t), cỡ × `deviceScale` | 1 500 | 800 | 0 | 2 khung 0,5 s: cánh xoay ≥ 10° khi thắp, 0° khi chưa |
- Vật mốc (U4c, đơn chiếc, gió và ≤ tam giác): f1 Sồi cổ thụ (tán 9–12 cục, thân loe 5 rễ chống, cao 7–8) ≤ 4 000, lay 0,06 · f2 Vòng đá rêu (7 phiến đứng 0,8–1,4 + 1 xà, mũ rêu) ≤ 1 500 · f3 Cây khô (thân xoắn, cành ống 3 cấp, không lá, vỏ xám tím) ≤ 3 500, cành 0,02 · n1 Nấm khổng lồ (mũ nâu be có phiến + 2 nấm con) ≤ 2 000 · n2 Gốc cổ (mặt cắt vân vòng, rễ tỏa 6, rêu, 1 cây con trên đỉnh) ≤ 2 500 · n3 Chòi đổ nát (vách ván, mái nghiêng thủng 1 lỗ, cửa, cọc chân; đèn cửa sổ = VFX) ≤ 3 000. Mọi hình gốc (048).
- Bảng xoay mọi vật mới: `geoTurntable.ts --kinds <danh sách>` 8 yaw × 3 giờ; IoU yaw 0↔90 ≤ 0,85 (vật đối xứng tròn — suối, brazier, toadstool, n1 — ≤ 0,97); mặt nắng/khuất ≥ 1,4×; test ngân sách + tất định.
### A4. Lệnh chụp / đo (nguyên văn; lab `npm run admin` cổng 5175). B = `npx tsx scripts/maps/dioramaShots.ts --base http://localhost:5175 --map <id> --geo --gpu`
1. 6 điểm × 3 giờ: `B --spots "<6 ô của map>" --times day,golden,night --out <R>/spots` (+ `--quality light` lần 2 → `<R>/spots_light`)
2. So Gemini: `python scripts/art/forest3d/scene_spec.py --master art_inbox/.batch/adventure-16-forest-3q/bg_adv_v3_forest_<tên>_master.png --map <id> --frame <x−15,y−8,30,17 quanh điểm> --out <R>/ref_<n>.json --crop-out <R>/ref_<n>.png` (KHÔNG `--ts`), rồi `python scripts/art/forest3d/side_by_side.py --game <R>/spots/<ảnh ngày> --ref <R>/ref_<n>.png --out <R>/compare_<n>.jpg` cho điểm vật mốc + 1 điểm khác.
3. Màu: `python scripts/art/forest3d/palette_delta.py --shot <R>/spots/<ảnh ngày> --spec docs/maps/diorama/spec/map_forest_<tên>_full.json` cả 6 điểm.
4. Vật mốc: `B --spots "<điểm vật mốc>" --landmark-box --wind-pair --out <R>/lm` (`--landmark-box` mới: hộp bao pixel vật mốc theo id lớp, như `tools/admin/diorama/landmarkBox.ts`; ghi `landmark.json` {share, p90Sway}).
5. Rậm: `npx tsx scripts/maps/denseSpots.ts --map <id> --count 8` → `B --spots "<kết quả>" --out <R>/dense`
6. Dải đi ≥ 20 s qua vật mốc + 1 khu rậm: `npx tsx scripts/maps/dioramaWalk.ts --base http://localhost:5175 --map <id> --geo --gpu --from <x,y> --to <x,y> --out <R>`
7. Che khuất cả map: `npx tsx scripts/maps/dioramaOcclusion.ts --base http://localhost:5175 --map <id> --geo --gpu --frame 0,0,<cols>,<rows> --out <R>/occlusion.json`
8. Mặt nạ + thị sai: `B --spots "<điểm vật mốc>" --mask --out <R>/mask` · `B --spots "<điểm vật mốc>" --pan 4 --out <R>/pan` (số lệch đỉnh–gốc ghi `pan.json`)
9. Vùng ẩn (map có cover): `B --cover A --cover-at <ô lối vào> --out <R>/coverA`
10. FPS: `ANIM_GPU=high npx tsx scripts/maps/dioramaProfile.ts --base http://localhost:5175 --map <id> --geo --quality full --stage 1600 --gpu --spots all` và `ANIM_GPU=low … --quality light …`; in adapter (`gpuName()`), FPS TB, khung chậm nhất, p99, draw call (cả `--geo` và không), tam giác, `buildMs`, bộ nhớ GPU sau 6 lần đổi map (`--cycle 6`, cờ mới).
11. Chơi thử trong game: `UNIN_USER_DATA=<thư mục tạm> npx vite --port 5197 --strictPort` rồi `npx tsx scripts/maps/gameForest.ts --base http://localhost:5197 --userData <thư mục tạm> --map <id> --geo --gpu --at <ô cạnh nhóm quái> --battle --chest --exit --reload --out <R>/game` (`--geo` mới: thêm `?geo=1`, chỉ có tác dụng ở bản DEV; `--exit` sửa: đi tới lối ra mở gần nhất của map, không chỉ lối bắc). Lặp `--view classic` ⇒ 2D chạy y như cũ.
### A5. Bật geo trong game an toàn
- `DioramaRenderer.optsOf`: `geo = contract.geo === true && (GEO_IN_GAME || devGeo)`; `GEO_IN_GAME` (hằng trong `contracts.ts`) = false đến U11; `devGeo` = `import.meta.env.DEV` và URL có `geo=1`. Lab giữ `?geo=1`.
- Không thêm khóa cài đặt, không đụng save. `mapView = classic` ⇒ 2D như cũ; `mapQuality` Nhẹ ⇒ geo Nhẹ (LOD, mật độ 0,4); dò GPU phần mềm ⇒ 2D (quality.ts không đổi).
- Chuỗi lùi: `buildDressing` bọc dựng geo trong try; lỗi ⇒ ghi log + đánh dấu trong bộ nhớ phiên `geoFailed` ⇒ dựng lại bằng thẻ cùng view; thẻ lỗi hoặc quá 6 s ⇒ ClassicRenderer (đường cũ). Không nuốt lỗi im lặng.
### A6. Ngân sách hiệu năng (đo bằng lệnh 10 ở mọi điểm duyệt × 3 giờ; số tam giác = `renderer.info.render.triangles` cả lượt bóng như pilot)
- Đẹp: ≤ 700 k tam giác, ≥ 60 FPS TB, khung chậm nhất ≤ 25 ms; Nhẹ: ≤ 270 k, ≥ 30 FPS TB (iGPU); draw call ≤ 1,2 × geo=0 cùng điểm; dựng map ≤ 1,5 s (GPU rời) / ≤ 4 s (không GPU rời).
- Cách giữ cho marsh 80×45, falls 72×40: chunk 12 ô cắt theo khung nhìn (vật ngoài khung + 1 chunk không vẽ, không đổ bóng); camera bóng ôm khung nhìn; rừng sâu `inner` LOD 1 (Đẹp) / 2 (Nhẹ); lề > 1 ô ngoài map LOD 2 không vỏ; vật trang trí 2 biến thể; vách/rào LOD 1 khi Nhẹ.
### A7. KHÔNG ĐƯỢC (mọi đơn vị)
1 khối tối/bóng tròn đen mép cứng không nguồn · 2 vật chính cắt mép khung ở điểm duyệt · 3 che đội ở chỗ rậm/đường thường · 4 hai map cùng vật nhấn hoặc hai loại kit cùng dải tỉ lệ · 5 tên/hình gợi IP bên thứ ba (048) · 6 tấm phẳng mang ảnh cho môi trường khi geo=1 · 7 đổi luật/save/content · 8 thứ phát sáng ngoài danh sách §3 "Sáng".

## B. Đơn vị (thứ tự U4a → U4b → U4c → U4d → U5 → U6…U10 → U11; mỗi đơn vị ≤ 1 lượt coder opus)
### U4a. Bảng màu theo map + địa hình (vách, bậc, thác không ảnh) — cao nguyên đọc như khối đất đá thật
- PHẢI THẤY: 1 `palettes.ts` sinh từ script, chạy lại cùng hash; 6 map id · 2 vách 3D ở edge (35–55, 3–14), deep (8–24, 2–11), hollow (6–24, 1–11), falls (9–56, 3–19, rise 1,45): ảnh ngày điểm cao nguyên có ≥ 3 tông nâu + rêu, mép cỏ nhô · 3 bậc đá phiến ở edge (44–46, 9–12), hollow, falls 2 lối (≈14–16 và 47–49, 10–14) — đội đứng trên mặt bậc (ảnh) · 4 thác falls (37–39, 12–16) không tải ảnh (guard + `uHas=0`), vệt dịch ≥ 6 px/0,25 s · 5 bảng xoay vách (mẫu 6 ô, 2 cấp) + bậc.
- KHÔNG ĐƯỢC: dải vách lặp thấy được (cùng mẫu phiến ≥ 4 lần liền ở 1600 px); khe sáng chân vách/đất.
- Điểm duyệt: edge (42,6), falls (40,18) và (20,6), hollow (15,6) — lệnh 1 (chỉ ngày), 5 (bảng xoay), 8.
### U4b. Cổng, lối ra, rào — vật chặn đọc là chặn, lối mở đọc là lối
- PHẢI THẤY: 1 rào gai 4 nguyên tố khác màu thân + gai (bảng xoay 4 tấm), trong game: edge `gate_f1_bramble` (4,6), hollow (54,27), heart `gate_f3_shadow` (9,18) như rễ tối xoắn, marsh `gate_n3_water` (40,35) · 2 14 lối ra mở 3D đúng kind (vòm/hầm gỗ/bờ đá/hang), cột không ở ô đi được (test) · 3 lối khóa guardian = rào gai cùng kit · 4 cổng đá nứt deep (6,29) 6×1, falls (8,29) 3×1: đóng có rãnh nứt, mở có vụn ≤ 0,3 cao · 5 vinewall deep (30,5) 4×1 đóng/mở · 6 vầng vàng lối ra (VFX) vẫn có.
- KHÔNG ĐƯỢC: rào cao hơn 1,6 che đội phía bắc (che khuất ≥ 85 %); lòng hầm đen tuyền.
- Điểm duyệt: edge (61,20) và (6,8), deep (7,27) và (30,7), marsh (41,33) — lệnh 1 ngày + đêm, 5 bảng xoay, chụp cả trạng thái mở (lab nút cổng mở).
### U4c. 5 vật mốc + nấm to — mỗi map một hình chủ đạo
- PHẢI THẤY: 1 f1 edge (46,6) · f2 deep (11,4) · f3 heart (21,12) · n1 hollow (38,18) · n2 falls (26,31) · n3 marsh (51,39) dựng 3D theo A3, chiếm trọn ô footprint của prop (mặt nạ) · 2 bảng xoay 6 vật, IoU theo A3 · 3 lay: f1 tán p90 ≥ 2 px, f3 cành ≥ 1 px (lệnh 4 `--wind-pair`) · 4 VFX giữ: glow f2, bào tử n1, đèn n3, mực f3 · 5 `toadstool` bảng xoay; khác n1 về cỡ (≤ 0,55).
- KHÔNG ĐƯỢC: hai vật mốc cùng hình chủ đạo (cây sồi f1 ≠ cây khô f3: f3 không có cục tán).
- Điểm duyệt: điểm vật mốc của mỗi map (B U5–U10) — lệnh 4 (share chỉ báo, chấm ở đơn vị map), 5.
### U4d. Sậy, tha hóa, vật tương tác — không còn thẻ môi trường nào
- PHẢI THẤY: 1 sậy 3D bờ nước theo `reeds` (marsh × 2,4) · 2 geo đọc `Foot.bad`: snag + bụi/đá/gỗ tha hóa; heart vòng r12 quanh (21,12) ≥ 40 % cây là snag; marsh tha hóa ở viền (share 0,24) · 3 nốt herb/ore, suối, bia, bàn thờ heart (23,5), cổng về, brazier hollow (47,28) (55,15), guồng marsh (45,21) 3D; trạng thái đã dùng/thắp khác ảnh · 4 test `geoThings`: 6 map × geo=1 ⇒ 0 lần gọi `cardOf/loadCard` cho vật môi trường (chỉ đội/quái/rương/NPC/VFX).
- KHÔNG ĐƯỢC: sậy > 0,3 trên ô đi được; trụ bàn thờ phát sáng.
- Điểm duyệt: marsh (45,24) và (41,33), heart (20,11), hollow (54,26) — lệnh 1 ngày, 5.
### U5. Bìa Rừng hoàn chỉnh (64×36) — mốc chuẩn của vùng: buổi sáng mở đầu
- Vật mốc: cao nguyên vách 3D + bậc đá + Sồi cổ thụ f1; hộp bao ≥ 12,5 % khung ở (42,6). Phụ: cụm 4 cây khung A ở (46,24) (tăng cỡ 10–20 % theo review v2, lay p90 ≥ 2 px).
- Tỉ lệ cây (ảnh: toàn tán tròn, không thông): sồi 0,55 · tán lớn 0,45; rìa đông dương xỉ dày. Điểm nhấn: hồ sen 3D (28–36, 21–27) + bướm.
- Điểm duyệt: (3,18) xuất phát · (24,24) hồ sen + cầu · (42,6) vật mốc · (46,24) khung A · (61,20) lối đông guardian · (6,8) rào lửa.
- PHẢI THẤY: 1 suối chảy Bắc → Nam (cột 20 → 34) có bọt · 2 lối đất Tây → cổng Đông đọc rõ ở ảnh xám · 3 cây tách rời có thân thấy được ở mép bãi trống (≥ 6 thân rõ ở (24,24)); mái cover có ≥ 3 tông (review v2 lỗi 3) · 4 vùng ẩn A đúng §C.4 giai đoạn 1 · 5 chơi thử lệnh 11 PASS cả 4 bước + `--view classic` PASS · 6 màu ΔE ≤ 12 mỗi lớp (TB 6 điểm), không lớp/điểm > 18.
- KHÔNG ĐƯỢC: tha hóa > 3 cụm nhỏ; mái cover một khối đều (≥ 25 % hộp cover cùng tông ± 3 %).
- Đo: lệnh 1–11 đủ; che khuất cả map ≥ 85 % mọi ô đi được ngoài cover nới 1 ô.
### U6. Rừng Sâu (64×36) — rừng già rễ nổi, nắng xuyên tán
- Vật mốc: Vòng đá rêu f2 trên cao nguyên Tây Bắc + bậc (15–16, 6–9); hộp ≥ 12,5 % ở (13,7). Tỉ lệ (ảnh): sồi 0,70 · thông 0,20 (cụm Tây và Đông Nam) · tán lớn 0,10.
- Điểm nhấn: rễ nổi dài bò ra mép lối (rễ loe dài tới 0,9 ô, cao ≤ 0,15, chỉ cây sát lối) + vệt nắng (VFX giữ). Sậy đầu nâu ở bờ hồ.
- Điểm duyệt: (2,21) · (13,7) · (40,8) cầu dài · (34,16) hồ giữa · (44,25) nền rêu `c` · (7,27) cổng đá nứt.
- PHẢI THẤY: 1 2 cầu + hồ giữa · 2 ≥ 8 rễ nổi thấy ở (40,8)+(34,16) · 3 thông nón tối khác sồi ở (7,27) · 4 vinewall (30,5) · 5 ΔE ≤ 12 (bảng deep: cỏ #abc258, nước #59b1c4) · 6 lệnh 11 PASS.
- KHÔNG ĐƯỢC: rễ cao > 0,3 trên ô đi được; vệt nắng ban đêm hoặc che đội.
### U7. Lõi Rừng (48×27) — tim rừng bị rút sức, trảng đá nứt xám
- Vật mốc: Cây khô f3 (21,12) giữa trảng đá nứt xám (17–32, 10–18); hộp ≥ 12,5 % ở (20,11). Tỉ lệ (ảnh): sồi 0,65 · thông 0,25 · tán lớn 0,10; snag theo `bad` (≥ 40 % trong r12).
- Điểm nhấn: thân xoắn tha hóa + mực quanh gốc (VFX) + nền xám dần về cây khô (ground giữ). Cỏ xám lục #999f7a.
- Điểm duyệt: (2,14) · (20,11) · trùm `g_f3_boss` · (10,17) cổng ám · (31,4) dưới tán · (46,13) lối ra.
- PHẢI THẤY: 1 cây khô không lá + mực · 2 trùm nổi khỏi nền (độ tương phản viền ≥ 1,3×) · 3 cổng ám = rễ xoắn tím đen · 4 lối chính rõ ở ảnh xám · 5 ΔE ≤ 12 · 6 lệnh 11 PASS (gồm trận trùm `--at` cạnh trùm, chỉ chạy `--battle` rồi thoát).
- KHÔNG ĐƯỢC: mực > 30 % trên lối chính; tím phẳng phủ khung; bướm.
### U8. Thung Nấm (64×36) — thung ẩm xanh tươi, nấm khổng lồ
- Vật mốc: Nấm khổng lồ n1 (38,18) + `toadstool` trên ô chặn quanh trảng (≥ 6 cái trong map); hộp ≥ 12,5 % ở (36,21). Tỉ lệ (ảnh): sồi 0,85 · tán lớn 0,10 · thông 0,05.
- Điểm nhấn: nấm to + bào tử (VFX) + khối dây gai xoắn quanh cổng (54,27) như ảnh. Suối 2 nhánh có sen, sậy.
- Điểm duyệt: (40,33) · (36,21) · (23,19) cầu · (12,21) vùng ẩn · (15,6) cao nguyên · (54,26) cổng gai.
- PHẢI THẤY: 1 nấm + bào tử · 2 suối chảy xuống, cầu · 3 cao nguyên vách + bậc · 4 vùng ẩn A `cover_n1_a` · 5 ΔE ≤ 12 (cỏ #90bd3d) · 6 lệnh 11 PASS.
- KHÔNG ĐƯỢC: nấm to trên ô đi được; bào tử che đội.
### U9. Thác Rêu (72×40) — vách lớn, thác đổ dài
- Vật mốc: thác (37–39, 12–16) trên vách rise 1,45 xuống hồ (34–46, 17–23); hộp vách + thác ≥ 12,5 % ở (40,18). Phụ: Gốc cổ n2 (26,31). Tỉ lệ (ảnh): sồi 0,85 · thông 0,15.
- Điểm nhấn: thác + bụi nước/cầu vồng (VFX), 2 bậc đá hai bên vách, sậy chân hồ.
- Điểm duyệt: (2,20) · (40,18) · (25,35) gốc cổ · (20,6) cao nguyên · (70,26) lối đông · (9,23) cổng đá.
- PHẢI THẤY: 1 thác rơi liên tục, không ảnh · 2 vách cao ≥ 5 ô màn hình ở (40,18), rêu + khe dọc · 3 hồ bọt + sen · 4 gốc cổ · 5 ΔE ≤ 12 · 6 lệnh 11 PASS; FPS/tam giác A6 ở cả 6 điểm.
- KHÔNG ĐƯỢC: bụi nước che đội; thác cụt khi giảm chuyển động.
### U10. Đầm Sương (80×45) — đầm lạnh, sậy dày, sương thấp
- Vật mốc: Chòi đổ nát n3 (51,39) bên đầm; hộp ≥ 12,5 % ở (47,37). Phụ: guồng (45,21). Tỉ lệ (ảnh): sồi thân cao (thân ≥ 45 % chiều cao) 0,80 · tán lớn 0,15 · thông 0,05.
- Điểm nhấn: sậy đầu nâu dày bờ đầm (× 2,4) + cánh đồng sậy phía bắc + sương thấp (VFX). Màu lạnh từ bảng (cỏ #a9c67b, tán #34624e).
- Điểm duyệt: (2,28) · (41,33) cầu chữ thập · (47,37) chòi · (45,24) guồng · (70,8) ao Đông Bắc · (31,11) viền Tây Bắc.
- PHẢI THẤY: 1 ≥ 40 cụm sậy trong khung (41,33) · 2 chòi + đèn cửa sổ đêm · 3 guồng quay khi thắp · 4 cổng nước (40,35) lam · 5 tha hóa ở viền (31,11), không ở giữa · 6 lệnh 11 PASS; FPS/tam giác A6 cả 6 điểm.
- KHÔNG ĐƯỢC: sương che đội/cầu; sậy che lối cầu.
### U11. Bật geo mặc định cho Rừng + dọn
- `GEO_IN_GAME = true`; gỡ biến thể B (`coverFade` nhánh B, `?cover=B`, cờ `--cover B` báo lỗi); guard `dressing.ts` (A1 giai đoạn 1: cấm `loadCard(`, `cardOf(`, `registryArt(`, `loadCrop(`, `TextureLoader` — đường thẻ chỉ gọi qua `dressCards.ts`).
- PHẢI THẤY: 1 lệnh 11 không `--geo` (bản build thường) trên 6 map PASS, ảnh có khối 3D · 2 vùng khác 2D không đổi (so ảnh ≤ 1 % pixel) · 3 test lùi: dựng geo ném lỗi ⇒ thẻ; thẻ lỗi ⇒ 2D · 4 `npm run check` + `npm run guard` xanh · 5 khóa cài đặt và save giống trước (test so khóa) · 6 bảng điểm SCORES 6 map ≥ U5.

## C. Nghiệm thu chung (reviewer kiểm, đánh số)
1. U5–U10: §8 v1.1 > 7,5, tiêu chí 2 ≥ 1,5, Khối ≥ 1,5, không tiêu chí < 1; U6–U10 ≥ U5 (tổng và Khối). Ghi `docs/maps/diorama/SCORES.md`.
2. Khối đo như chuẩn §8.1: K1 ≥ 1,4× sáng/khuất · K2 bóng thân + tán tách · K3 crop 4× 5 gốc 0 khe · K4 `pan.json` lệch đỉnh–gốc ≥ 8 px.
3. Che khuất cả map ≥ 85 % mọi ô đi được ngoài cover nới 1 ô (lệnh 7), xray tắt khi đo.
4. Vật mốc hộp ≥ 12,5 % khung ở điểm vật mốc (lệnh 4).
5. Màu ΔE CIE76 ≤ 12 mỗi lớp (TB 6 điểm), không lớp ở điểm nào > 18 (lệnh 3).
6. Tỉ lệ loại cây đặt ra (đếm `placed` cây trong vùng map) lệch ≤ 0,08 so với `geoTrees` (test `geoMix`).
7. A6 hiệu năng ở mọi điểm × 3 giờ, in adapter; đổi map 6 lần bộ nhớ GPU ≤ +5 %.
8. Chơi thử lệnh 11 PASS đủ battle/chest/exit/reload, 0 lỗi trang; `--view classic` PASS.
9. Không thẻ môi trường khi geo=1 (test `geoThings` + guard `geo/`); `npm run check` xanh.

## D. Test (đỏ khi bỏ phần sửa)
- `geoPalettes.test.ts`: 6 map id, mỗi lớp = số trong `_full.json`; `paletteOf` id lạ ⇒ edge; cache kit khác nhau theo bảng màu, hủy khi rời map.
- `geoKit.test.ts` (mở rộng): ngân sách + tất định + chân y=0 cho mọi vật A3; dải tỉ lệ không trùng.
- `geoCliffs.test.ts`: mọi dải `cliffRuns` ≥ 4 mảnh có lưới; chân vách lệch mép ô ≤ 0,25; mặt bậc = `stairHeight` ± 0,02.
- `geoThings.test.ts`: 6 map, cổng đóng/mở: mọi thing/prop/exit có vật geo; 0 `cardOf` môi trường; cột vòm/vụn cao > 0,3 không ở ô đi được.
- `geoCorrupt.test.ts`: `bad` ⇒ loại tha hóa; heart r12 ≥ 40 % snag; marsh tha hóa chỉ ở viền.
- `geoMix.test.ts`: tỉ lệ loại cây theo C.6. `geoBlockers`/`geoPlacement` mở rộng cho vật mới + miễn trần chỉ vật mốc/vòm/cổng.
- `geoInGame.test.ts` (U11): `optsOf` geo đúng cho 6 map khi `GEO_IN_GAME`, false vùng khác; lùi geo ⇒ thẻ ⇒ 2D; không khóa cài đặt/save mới. `geoCoverFade` chỉ còn A.

## E. Ngoài phạm vi
Đổi luật/save/content (vị trí do lưới), xóa asset cũ (H, chỉ sau Nhẹ iGPU duyệt), vùng Núi/Tàn tích, NPC/quái/đội 3D, VFX (glow, bào tử, bụi nước, vầng lối ra, mực, sương, vệt nắng giữ), mưa, cài đặt mới.

## F. Cần chủ dự án quyết
1. Ảnh Gemini không vẽ 5/6 vật mốc (chỉ có nấm hollow; edge/deep/falls cao nguyên trống, heart trảng đá không cây khô, marsh không chòi) nhưng prop có trong content và chặn ô. Thiết kế dựng 3D theo hợp đồng cũ (A3) — đồng ý, hay bỏ vật mốc (= đổi content, ngoài phạm vi)?
2. Vật mốc, vòm lối ra, cổng được miễn trần chiều cao (vẫn giữ che khuất ≥ 85 %) — đã ghi vào chuẩn v1.1 §6.1; duyệt?
3. Không thêm cài đặt "cây 3D bật/tắt" (lùi tự động + 2D cổ điển là đủ). Muốn có công tắc ⇒ thêm khóa `settings.json` + i18n.
4. Ánh sáng geo kẹp theo §5 (deep hiện lạnh −0,07, dim 0,6 vượt) — màu riêng map nằm ở bảng màu đo.
5. Số FPS RTX 2060 / iGPU cần máy của chủ dự án (pilot đo trên RTX 3050).
6. Đề xuất cổng G2 sau U5 (chủ dự án duyệt Bìa Rừng hoàn chỉnh trước khi làm 5 map).

### F'. Chỉ đạo quyết (2026-11-23, theo yêu cầu A–H + decision 065 đã duyệt + luật "giai đoạn có cổng")
1. Vật mốc: GIỮ, dựng 3D theo hợp đồng (content không đổi — B cấm đổi content gameplay); hình dáng gốc, màu theo bảng đo của map.
2. Vật mốc / vòm lối ra / cổng miễn trần chiều cao nhưng vẫn phải qua test che khuất ≥ 85 % (đúng tinh thần F: không che đội). Chủ dự án xem lại ở G2.
3. Không thêm công tắc cây 3D riêng; đường lùi = quality.ts (Nhẹ → thẻ/2D).
4. Ánh sáng geo kẹp theo §5; màu riêng từng map ở bảng màu đo.
5. FPS RTX 2060 / iGPU: chủ dự án đo khi có máy.
6. **Thêm cổng G2 sau U5** (Bìa Rừng hoàn chỉnh): dừng, chủ dự án chơi thử + duyệt trước khi làm 5 map còn lại.
