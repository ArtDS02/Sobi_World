# forest-3d — Rừng dựng bằng hình học 3D code (PILOT khung A của Bìa Rừng), dừng ở cổng G1

Thước: `docs/maps/MAP_SCENE_STANDARD.md` §8, ĐẠT khi tổng > 7,5, không tiêu chí < 1, tiêu chí 2 ≥ 1,5 **và** tiêu chí mới "Khối" ≥ 1,5 / 2.
Khối (0–2, 4 ý × 0,5): K1 mặt sáng/tối · K2 bóng khớp hình · K3 gốc bám đất · K4 thị sai khi lia (cách đo ở C). **Có vật môi trường trông như ảnh dán (thẻ phẳng) thì Khối = 0, đơn vị bị loại**, dù tổng cao.
Chỉ ảnh tĩnh: tiêu chí 3 tối đa 1,5. Mốc chuẩn: crop Gemini khung A (`<R>/ref_A.png`, U1 cắt) và SCORES Bìa Rừng diorama 9,0. Điểm của chủ dự án là điểm cuối.
Nguồn: research.md (R1, R2), decision 064/046/045 (covers), nháp 065, STATE "Yêu cầu chủ dự án" A–H. R = `art_inbox/agent-loop/forest-3d/<unit>/v<n>`.

## A. Phần chung
- **Thư mục mới** `src/areas/adventure/scene/diorama/geo/` (mỗi file ≤ 300 dòng, comment tiếng Anh, chỉ Three.js có sẵn + `three/examples/jsm/utils/BufferGeometryUtils.js`, không dependency mới):
  `toon.ts` (vật liệu toon + vá gió) · `wind.ts` (GLSL chung) · `outline.ts` (vỏ đảo mặt) · `palette.ts` (sinh bởi script đặc tả, không sửa tay) · `kit/tree.ts` · `kit/bush.ts` (bụi, dương xỉ) · `kit/small.ts` (nấm, cỏ, hoa) · `kit/rock.ts` (đá, gốc, khúc gỗ) · `kit/variants.ts` (cache biến thể, đếm tam giác) · `instances.ts` (InstancedMesh theo loại × biến thể, chunk 12 ô, `instanceColor`) · `placeRules.ts` (THUẦN, không import three: trần chiều cao theo hàng, chọn loại/biến thể theo seed) · `dressGeo.ts` (điểm vào, thay `dressTrees` + phần môi trường của `dressThings`/`mushrooms`/`buildLilies`) · `lilies.ts` · `canopyGeo.ts` (lớp phủ cover 3D) · `coverFade.ts` (THUẦN: đích độ mờ) · `blockGrid.ts` (lưới debug).
- **Gắn vào**: `ViewOpts.geo?: boolean` (mặc định false ⇒ game không đổi trước cổng); lab bật bằng `#/diorama-lab?geo=1&cover=A|B`. `dioramaView.ts` đang 299 dòng ⇒ tách phần dựng `dress*` + cover ra `diorama/dressing.ts` (`buildDressing(view, map, g, s, opts)` chọn geo hay thẻ), dioramaView chỉ gọi 1 dòng. `blockers.ts` GIỮ (`blockerPlan`, `placeFeet`, `marginTrees` là nguồn vị trí duy nhất); `placeFeet` thêm loại `fern`, `log`, `mushroom` qua roll seed, không đổi ô.
- **GIỮ**: ground/groundPaint/field/noise, plateau, water, decks, look, followCam, quality, contracts, party/foes (sửa G), VFX (mist, spores, life, birds, bursts…), `xrayMaterial` + `withXray` (cards.ts:162). **THAY khi geo=1**: dressTrees, dressThings (phần cây/bụi/đá/nấm/sậy), canopyCover, mushrooms, buildLilies, `shadowStandIns`. Không xóa file/asset cũ (H).
- **Guard mới** (`scripts/guard/config.mjs` → `forbidden`): `{ dir: 'src/areas/adventure/scene/diorama/geo', patterns: [/loadCard\(/, /loadTiling\(/, /loadCrop\(/, /cardOf\(/, /forestKit\(/, /registryArt\(/, /TextureLoader/, /new Image\(/, /\.png['"]/, /PlaneGeometry/, /\bmap\s*[:=]/, /alphaMap/, /from '\.\.\/(cards|textures|artKit)'/] }`. Ngoại lệ (nhân vật, quái, VFX) nằm ngoài `geo/` nên không cần miễn trừ. Sau cổng: thêm luật tương tự cho `dressing.ts` khi bỏ đường thẻ.
- **Shader toon + viền**: `MeshToonMaterial` + `gradientMap` DataTexture 3 bậc (0,45 / 0,75 / 1,0, NearestFilter), màu đỉnh (vertex color: tán sáng dần lên trên, gốc tối 15 % đáy = AO tiếp đất) × `instanceColor` (±6 % theo seed). Một nguồn sáng hướng (`look.sun`, mặt trời/trăng) + Hemisphere làm nền; đèn đêm giữ theo §5 (xem F). **Viền = vỏ đảo mặt** (BackSide, đẩy theo pháp tuyến trong vertex shader, dày cố định 1,6 px màn hình nhân `gl_Position.w`, màu = màu gốc × 0,3 lệch về mực `palette.ink`); chọn vỏ thay pass hậu kỳ vì pass cạnh cần thêm 1 lượt normal+depth toàn khung (đắt trên iGPU), vỏ chỉ tăng đỉnh. Nhẹ: bỏ vỏ cho cỏ/hoa/nấm, giữ cho cây/bụi/đá. Vỏ `castShadow=false`.
- **Bóng theo hình**: chính mesh vật `castShadow=true` (bỏ khối ẩn). Đẹp: PCF 1536² như cũ. Nhẹ: 1024², chỉ cây/bụi/đá đổ bóng, `shadowMap.autoUpdate=false`, cập nhật khi tâm camera dời > 0,25 ô. **Gốc bám đất**: y gốc = min `heightAt` tại 5 điểm vòng chân − 0,05; cây có 3 rễ loe (bán kính 1,3 × thân).
- **Gió hình học** (`wind.ts`, cùng công thức gió lớp của cards.ts:69-77 để đồng bộ với VFX): dịch đỉnh theo `(y/h)²` × độ dẻo — tán 0,06 ô, bụi 0,05, dương xỉ 0,09, cỏ 0,12, hoa 0,10, nấm 0,01, đá/gốc/khúc gỗ 0; thân dưới 30 % chiều cao không động. `uWind` = 0 khi giảm chuyển động.
- **Ảnh Gemini → đặc tả cảnh** (chọn Python PIL, đã có, cùng họ `scripts/art/map_v3/*.py`): `python scripts/art/forest3d/scene_spec.py --master art_inbox/.batch/adventure-16-forest-3q/bg_adv_v3_forest_edge_master.png --map map_forest_edge --frame 34,17,25,15 --out docs/maps/diorama/spec/map_forest_edge_A.json --crop-out art_inbox/agent-loop/forest-3d/D/ref_A.png --ts src/areas/adventure/scene/diorama/geo/palette.ts`. JSON: `{frame, px:64, tiles:[{x,y,t,rgb,lum}], classes:{grass,path,water,waterDeep,rim,crownDark,crownMid,crownLight,trunk,rock,fern,flower,ink,groundShadow}:[{hex,share}]}`; mỗi lớp = k-means 3 cụm trên pixel của ô có mã tương ứng (`.`/`,`/`~`/`#`), `ink` = 2 % pixel tối nhất, `crown*` = pixel lục của ô `#` chia 3 bậc độ sáng. Agent đọc vùng (mở ref_A.png) ghi 5 dòng hình dáng vào `docs/maps/diorama/spec/map_forest_edge_A.md`.
- **Đặc tả khung A (designer đọc ảnh c11; màu ƯỚC bằng mắt vì phiên designer không chạy được script — U1 đo và thay, U2 chỉ dùng số đo)**: tán tròn "súp lơ" nhiều cục, 3 tông, viền mực đậm dày; thân nâu loe rễ; bóng lục tối mềm dưới tán; hồ nhánh đông có sen đĩa, bờ rêu vàng lục; lối đất sáng ấm chạy đông rồi rẽ nam (x53–55); rìa đông rậm dương xỉ + cây dày; cỏ lục vàng sáng có hoa hồng/trắng/vàng và đá xám lẻ. Ước: cỏ #86b83c/#6a9a34/#a3c94e · đất #d1a86c, mép #b88a52 · nước #8fd0dc → #5fb0c8 · bờ rêu #b8c84a · tán #2e5426/#44702f/#6e9a3e · thân #6e4a2c · đá #8d8f8a · dương xỉ #3f7a3a · mực #1e2a16.
- **Một nguồn ô chặn (C)**: `blockerPlan` là nguồn duy nhất; geo luôn dựng được (không có nhánh "thiếu ảnh ⇒ bỏ qua"). Hợp đồng 2 chiều: (a) mọi ô `kind≠null` có ≥ 1 vật nhìn thấy (chân, nước, vách, thing) trong ô; (b) không chân vật chặn nào (tâm ± bán kính) chạm ô đi được; cỏ/hoa (≤ 0,3 cao) là vật trang trí, được nằm trên ô đi được. Phím debug **G** chỉ trong lab và bản dev (`import.meta.env.DEV`): phủ ô chặn đỏ 35 %, chấm chân xanh lá tâm vật, viền trắng mép ô; không phải tính năng game, không i18n.
- **Đường thường (F)**: bỏ mọi `see: true` ở đường geo (geo không có vòng xuyên). Luật đặt (`placeRules.ts`, camera nghiêng 52°: điểm cao h che mặt đất phía sau 0,78·h ô): với vật ở ô (x,y), d = số hàng tới ô đi được gần nhất phía bắc (y−1…y−3) trong cột x−1..x+1; trần đỉnh vật: d=1 ⇒ ≤ 0,7 · d=2 ⇒ ≤ 1,9 · d=3 ⇒ ≤ 3,2 · d≥4 tự do; tán rộng ≤ 1,2 ô bán kính. Vượt trần ⇒ đổi sang loại thấp (bụi/đá/gốc/dương xỉ thấp), không đổi ô. `contract.keepLow` vẫn áp dụng. Áp cả rừng rìa (`marginTrees`) với hàng cuối map.
- **Vùng ẩn (E)**: `canopyGeo.ts` dựng tán đặc phủ 100 % chữ nhật cover (cục tán đáy ≥ 2,2, trên đầu đội 1,9) + thân chỉ ở ô chặn; đục 100 % (không trong suốt khi ở ngoài). `coverFade.ts`: đích = ẩn khi ô chân **trưởng nhóm** ∈ cover nới 1 ô mỗi phía; chuyển 0,5 s (ease). Biến thể **A**: về 0 rồi `visible=false`, thôi đổ bóng. **B**: về 0,15 (blend, depthWrite tắt khi < 1) và vẫn đổ bóng ⇒ bóng lá loang trên đất. Gợi ý lối vào: ô đi được trong cover kề ô đi được ngoài cover ⇒ tán nâng đáy lên 3,0 thành vòm sâu 1 ô, thấy đất lối ≥ 0,6 ô bên dưới + 3 viên đá nhỏ dẫn vào (không phát sáng). `findCover`/`coverAt`/`foundSecrets` không đụng.
- **Sprite (G)** trong `textures.ts`: cờ `loadCard(url, keep, {sprite:true})` cho đội/quái/rương: (1) bleed màu: 4 vòng nở RGB của pixel alpha ≥ 128 sang pixel alpha < 128; (2) mòn alpha 1 px: pixel kề pixel alpha 0 nhân alpha × 0,5; hàm thuần `spriteEdge.ts` (mảng RGBA, không DOM). Bóng thật: card `castShadow=true` + `customDepthMaterial` (MeshDepthMaterial, map + alphaTest 0,5); blob chân giữ làm AO tiếp đất opacity 0,35 bán kính 0,35. Chiếu sáng: giữ Lambert + nhận bóng; thêm viền sáng phía nắng (fresnel giả theo `sunDir`, 0,15).
- **Lệnh chụp / đo (nguyên văn; lab `npm run admin` cổng 5175)**. B = `npx tsx scripts/maps/dioramaShots.ts --base http://localhost:5175 --map map_forest_edge --geo --gpu`:
  1. Điểm duyệt 3 giờ: `B --spots "38,20;46,24;53,21;54,26;35,26;54,20" --times day,golden,night --out <R>/spots`
  2. So Gemini: `B --spots "46,24" --times day --out <R>/cmp` rồi `python scripts/art/forest3d/side_by_side.py --game <R>/cmp/<ảnh> --ref art_inbox/agent-loop/forest-3d/D/ref_A.png --out <R>/compare.jpg`
  3. Bảng xoay: `npx tsx scripts/maps/geoTurntable.ts --base http://localhost:5175 --gpu --out <R>/turntable` (mỗi loại 1 tấm 8 cột yaw 0–315° × 3 hàng nắng ngày/chiều/đêm, ô 256 px; `silhouettes.json` IoU bóng hình yaw 0↔90)
  4. Vùng ẩn: `B --cover A --out <R>/coverA` và `--cover B --out <R>/coverB` (3 khung: đứng (53,21) 1 s · bước sang (53,22) chụp +0,25 s · đứng (54,26) 1 s)
  5. Dải đi: `npx tsx scripts/maps/dioramaWalk.ts --base http://localhost:5175 --map map_forest_edge --geo --gpu --from 34,20 --to 54,26 --out <R>` (≥ 20 s, thêm cờ `--to`, `--geo` nếu chưa có)
  6. Mặt nạ: `B --spots "46,24" --mask --out <R>/mask` (bật phím G) · Thị sai: `B --spots "46,24" --pan 4 --out <R>/pan` (2 ảnh, lệch tâm camera 4 ô ngang)
  7. Rậm: `npx tsx scripts/maps/denseSpots.ts --map map_forest_edge --frame 34,17,25,15 --count 8` → `B --spots "<kết quả>"`
  8. Che khuất: `npx tsx scripts/maps/dioramaOcclusion.ts --base http://localhost:5175 --map map_forest_edge --geo --gpu --frame 34,17,25,15 --out <R>/occlusion.json`
  9. FPS: `ANIM_GPU=high npx tsx scripts/maps/dioramaProfile.ts --base http://localhost:5175 --map map_forest_edge --geo --quality full --stage 1600 --gpu` và `ANIM_GPU=low … --quality light …`; in tên adapter (`gpuName()`), FPS trung bình, khung chậm nhất, draw call, tam giác.
- KHÔNG ĐƯỢC (mọi đơn vị): 1 khối tối/bóng tròn đen mép cứng không nguồn · 2 vật chính cắt mép khung ở điểm duyệt · 3 che đội ở chỗ rậm/đường thường · 4 hai loại vật cùng nhóm cùng hình chủ đạo · 5 tên/hình gợi IP bên thứ ba (048) · 6 tấm phẳng mang ảnh cho môi trường · 7 đổi luật/save/content.

## B. Đơn vị (U3 là pilot cảnh; làm theo thứ tự U1 → U2 → U3, mỗi đơn vị ≤ 1 lượt coder opus)
### U1. Nền — đo được, chặn đúng, sprite sạch
- PHẢI THẤY: 1 `palette.ts` + JSON đặc tả + ref_A.png sinh từ script (chạy lại ra cùng file — hash giống) · 2 guard đỏ khi thêm `loadCard(` vào 1 file trong geo/ (thử rồi bỏ) · 3 khối thử (1 cầu toon) trong lab có đúng 3 bậc sáng + viền 1,6 px ±0,4 đo trên ảnh 1600 px · 4 phím G phủ lưới ô chặn (ảnh mask) · 5 sprite đội ở 4× crop: pixel quầng sáng (độ sáng > 0,85, ngoài bóng hình ≤ 2 px) ≤ 2 % vòng viền, đo `python scripts/art/forest3d/halo_meter.py <ảnh> --box <x,y,w,h>` (trước/sau) · 6 bóng sprite có hình người/heo (không phải elip) ở ảnh ngày.
- Khác các đơn vị khác: không dựng vật cảnh, chỉ công cụ + sprite. Điểm duyệt: lệnh 2, 6, ảnh sprite (54,20) ngày/đêm.
### U2. Bộ sinh vật thể — mỗi loại một bóng hình riêng
- Bảng loại (tam giác tối đa chưa tính vỏ; 4 biến thể seed mỗi loại; seed đổi: số cục, cỡ 0,85–1,15, xoay 0–2π, nghiêng ±4°, màu ±6 %):
  sồi: thân 8 cạnh + 3 rễ + 5–7 cục tán icosa(1), cao 3,6–4,6, tán rộng/cao 1,1–1,3, ≤ 900 · thông: 3–4 nón răng cưa 10 cạnh, cao 4–5,5, cao/rộng ≥ 2, ≤ 500 · tán lớn: thân 10 cạnh + 8–10 cục đáy phẳng, rộng/cao ≥ 1,6, ≤ 1 200 · bụi: 3–5 cục, cao 0,5–0,7, ≤ 300 · dương xỉ: 6–9 lá lông chim cong, cao 0,4–0,9, ≤ 260 · nấm: chân 6 cạnh + mũ 8×3, cao 0,15–0,3, mũ chấm sáng, ≤ 120 · đá: icosa(1) méo dẹt, cao 0,3–0,6, ≤ 160 · cỏ: bụi 4 lá 3 đoạn, cao ≤ 0,25, ≤ 24 · hoa: thân + 5 cánh, cao ≤ 0,3, 3 màu bảng, ≤ 40 · gốc: trụ 10 cạnh + vân mặt cắt (vertex color), ≤ 150 · khúc gỗ: trụ nằm 10 cạnh + 2 mặt vân, dài 1,2–1,8, ≤ 200 · sen: đĩa 14 đoạn có khía, ≤ 16.
- PHẢI THẤY: 1 test ngân sách tam giác + tất định (cùng seed ⇒ cùng hash đỉnh) · 2 bảng xoay mỗi loại 8×3 ô · 3 IoU bóng hình yaw 0↔90 ≤ 0,85 với cây/bụi/dương xỉ/khúc gỗ (đá ≤ 0,92) · 4 tỉ lệ bóng hình đúng bảng trên (đo bbox ở yaw 0) · 5 mặt hướng nắng sáng hơn mặt khuất ≥ 1,4× độ sáng trung bình (ảnh ngày) · 6 gió: 2 khung cách 0,5 s, đỉnh tán dịch ≥ 2 px, gốc 0 px.
- Khác các đơn vị: chỉ bảng xoay, chưa có cảnh. KHÔNG ĐƯỢC: hai loại có tỉ lệ bóng hình trùng khoảng.
### U3. PILOT cảnh khung A (x34..58, y17..31) — sa bàn khối thật giống tranh
- Vật mốc: cụm 4 cây tán lớn quanh (42–48, 24–30) (theo ô `#` thật) chiếm ≥ 1/8 khung ở điểm (46,24), lay gió. Điểm nhấn: vòm lối vào vùng ẩn ở mép bắc cover (x49–55, y23).
- PHẢI THẤY: 1 bờ đông hồ x34–36 có sen 3D, nước chảy giữ như cũ · 2 lối đất đông→rẽ nam x53–55 đọc rõ ảnh xám · 3 rìa đông rậm dương xỉ + cây, cỏ/hoa lay trên bãi trống · 4 vùng ẩn 3 khung × 2 biến thể đúng E · 5 không vật nào trong suốt trên đường thường; ghost xray vẫn hiện khi bị che · 6 quái e/f/d và rương ẩn đứng đúng ô, có bóng hình.
- KHÔNG ĐƯỢC: vòng nhìn xuyên; cây cao trên hàng ngay nam lối (vi phạm trần); gốc lơ lửng.
- Điểm duyệt: lệnh 1 (6 điểm × 3 giờ), 2, 4, 5, 6, 7, 8, 9.

## C. Nghiệm thu chung (reviewer kiểm, đánh số)
1. Tổng §8 > 7,5, tiêu chí 2 ≥ 1,5, không tiêu chí < 1 (SCORES ghi vòng); Khối ≥ 1,5.
2. K1: tán cây ở ảnh ngày (46,24): mặt sáng/khuất ≥ 1,4× độ sáng; K2: bóng cây ở ảnh ngày thấy thân + tán tách rời (khe sáng giữa), không elip; K3: crop 4× 5 gốc bất kỳ — 0 khe hở gốc/đất; K4: ảnh pan 4 ô — đỉnh tán lệch so với gốc ≥ 8 px ở 1600 px, và bảng xoay IoU theo U2.3.
3. Che khuất: `occlusion.json` — trưởng nhóm thấy ≥ 85 % pixel ở mọi ô đi được của khung A ngoài cover nới 1 ô (xray tắt khi đo).
4. Vùng ẩn: khung ngoài — cover đục (0 pixel đất dưới cover ngoài vòm lối vào); khung +0,25 s — độ mờ 0,3–0,7; khung trong — A: 0 pixel tán, B: tán 10–20 % + bóng lá trên đất; vòm lối vào thấy đất ≥ 0,6 ô.
5. Mặt nạ: ảnh mask không có ô đỏ trống vật, không chấm chân trên ô không đỏ; mép lệch ≤ 0,25 ô.
6. Màu: trung bình màu từng lớp (cỏ, đất, nước, tán) ở ảnh ngày (46,24) cách màu đo trong JSON ≤ 12 ΔE (CIE76), đo `python scripts/art/forest3d/palette_delta.py --shot … --spec …`.
7. FPS: RTX 2060 Đẹp ≥ 60 trung bình, khung chậm nhất ≤ 25 ms, ≤ 700 k tam giác, draw call ≤ 1,2 × geo=0 cùng điểm (ngưỡng 180 cũ bỏ: số đếm gồm lượt bóng + hậu kỳ, geo=0 đã ~1 000 — Chỉ đạo sửa sau U3a v1); iGPU Nhẹ ≥ 30 trung bình, ≤ 300 k tam giác; báo cáo in tên adapter cả hai.
8. Sprite: halo ≤ 2 % (U1.5); độ sáng trung bình sprite đêm/ngày 0,35–0,7.
9. `npm run check` xanh; game (geo tắt) chụp lại điểm (46,24) trùng ảnh trước việc (khác ≤ 1 % pixel ngoài sprite).

## D. Test (đỏ khi bỏ phần sửa)
- `tests/unit/geoBlockers.test.ts`: hợp đồng 2 chiều (A, a+b) trên 6 map Rừng, có/không cổng mở.
- `tests/unit/geoPlacement.test.ts`: mọi vật trên 6 map tuân trần chiều cao theo d; tán ≤ 1,2.
- `tests/unit/geoCoverFade.test.ts`: đích theo ô trưởng nhóm, nới 1 ô, 0,5 s, biến thể A/B; `coverAt` không đổi.
- `tests/unit/geoKit.test.ts`: ngân sách tam giác, tất định, chân tại y=0, không NaN.
- `tests/unit/spriteEdge.test.ts`: bleed + mòn 1 px trên ảnh 8×8.
- Hồi quy: `dioramaBlockers`, `dioramaQuality` giữ xanh; guard geo/.

## E. Ngoài phạm vi
Map ngoài khung A (vẫn dựng bằng geo khi bật cờ nhưng không chấm), 5 map còn lại, bật geo trong game, đổi luật/save/content, xóa asset, vật mốc Sồi cổ thụ/thác/cầu/vách 3D, mưa. Sau cổng (chỉ liệt kê): kit Rừng đầy đủ + bảng xoay → Bìa Rừng hoàn chỉnh (chơi thử, FPS, che khuất) → deep, heart, hollow, falls, marsh → chế độ Nhẹ iGPU duyệt → bật geo trong game, guard `dressing.ts` → lưu trữ asset cũ (H).

## F. Cần chủ dự án quyết
1. Sửa MAP_SCENE_STANDARD §6.1 (vòng nhìn xuyên) thành luật trần chiều cao + test che khuất ≥ 85 % (F mâu thuẫn chuẩn hiện hành) → chuẩn v1.1.
2. Bảng màu: tranh Gemini (đất ước #d1a86c, cỏ #86b83c) sáng hơn §3 (#9a7a4f, #6f9a45). Theo B lấy số đo tranh và sửa §3?
3. Chọn biến thể vùng ẩn A hay B (ở cổng).
4. Rương, cổng, vật mốc, thác cuộn ảnh: 3D hay giữ thẻ (G chỉ miễn nhân vật, quái, VFX)? Pilot tạm giữ thẻ cho rương.
5. Nền cỏ/đất vẫn dùng texture kit lát (địa hình giữ theo A) — guard không cấm nền; đồng ý?
6. Luật trần làm hàng ngay nam các bãi trống thành bụi thấp, khác tranh (tranh có cây cao sát lối) — chấp nhận?
7. Quái dưới cover bị che khi đội ở ngoài (như 045) trái §1.3 "thấy quái trong 6 ô" — giữ?
8. Đèn đêm quanh đội là nguồn sáng thứ hai (D nói 1 nguồn) — giữ theo §5?

### F'. Chỉ đạo tạm quyết cho pilot (theo yêu cầu A–H của chủ dự án; chủ dự án duyệt lại ở cổng G1)
1. Theo F của chủ dự án: pilot áp luật trần + test che khuất, không vòng xuyên; sửa văn bản §6.1 chỉ sau khi 065 được duyệt.
2. Theo B ("ảnh thắng hình ảnh"): dùng số ĐO từ tranh (U1) cho mọi màu geo; sửa §3 sau cổng.
3. Pilot làm cả A và B; **chủ dự án chọn A (2026-11-23)**.
4. Theo A (rương có trong danh sách 3D): rương ẩn trong khung A làm **khối 3D** ở U3 (hộp + nắp + đai kim loại, mở = nắp xoay), thay thẻ chỉ khi geo=1. Cổng, vật mốc, thác: ngoài khung A → sau cổng.
5. Theo A/D (nền là môi trường, không PNG): khi geo=1, nét cọ cỏ của nền (`tGrass` trong groundPaint) thay bằng nhiễu thủ tục + màu bảng đo; hình địa hình (gò/vách/nước) giữ nguyên. Làm ở U3; guard geo/ giữ như A.
6. Chấp nhận cho pilot (luật F của chủ dự án); báo ở cổng kèm ảnh so tranh.
7. Giữ như 045/046 (gameplay không đổi).
8. Giữ đèn đêm theo §5; "một nguồn sáng" = một đèn hướng chính (mặt trời/trăng) đổ bóng. Báo ở cổng.
Thước U1: không có reviewer ảnh (chỉ công cụ + số đo); checker chạy lệnh đo. Reviewer mới cho U2 (bảng xoay, tiêu chí Khối) và U3 (thước đầy đủ).
