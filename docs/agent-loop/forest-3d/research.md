# forest-3d — research (R1 code diorama · R2 dữ liệu/chuẩn), 2026-11-20

## R1. Code diorama (`src/areas/adventure/scene/diorama/`, mọi file < 300 dòng)
| Nhóm (dòng) | Quyết định |
|---|---|
| ground 265, groundPaint 87, field 264, kinds 16, noise 48 (lưới cao độ, sơn nền 1 lần, bóng mây) | GIỮ |
| plateau 173, details 251 (cao nguyên, bậc, vách, sen) | GIỮ địa hình; THAY vách + sen dạng thẻ ảnh trong details |
| water 97, waterfall 281 (thác cuộn ảnh kit), decks 63 (cầu) | GIỮ (thác: ảnh cuộn là ngoại lệ cần designer quyết) |
| look 222 (đèn, hậu kỳ, preset), followCam 56, quality 92, gpuProbe 27, viewTypes 19, contracts 241 | GIỮ |
| dioramaView 299, dioramaRenderer 292, dioramaOverlay 68 | GIỮ, đổi chỗ gọi `dress*` (dioramaView sát 300 dòng) |
| blockers 138 (`blockerPlan` thuần, `BlockerKind` :7, `placeFeet`, `marginTrees`) | GIỮ, đổi loại vật sinh ra |
| mist, sunShafts, spores, life, birds, bursts, burstDriver, landmarkGlow, marshLife, inkPool | GIỮ (VFX — ngoại lệ được dùng sprite) |
| artKit 22 (`cardOf`, `forestKit`, `registryArt`), textures 274 (`loadCard`, `puffyNormals`) | THAY cho môi trường |
| cards 292 (`cardBatch` InstancedMesh, `shadowStandIns`, `cardSprite`, `xrayMaterial`, shader gió) | THAY cho cây/đá; GIỮ cho nhân vật |
| dressTrees 147, dressThings 258, canopyCover 54, mushrooms 31, barriers 61, cracks 43, extraArt 125 | THAY |
| party 140, foes 197 (thẻ nhân vật/quái/rương) | GIỮ, sửa viền + bóng (G) |
- `see: true`: canopyCover.ts:43; dressThings.ts:134/225/226; dressTrees.ts:40/47/54/100/105/109 → vòng trong suốt cards.ts:34, shader cards.ts:110-131. Bỏ theo F.
- cards.ts:162 `xrayMaterial` (bóng ma cam, GreaterDepth, opacity 0.5) bọc nhân vật qua `withXray` cards.ts:93, party.ts:66-67 → GIỮ (lưới an toàn F).
- textures.ts:56 `texture()` anisotropy 4, sRGB; :92 generateMipmaps; alphaTest 0.5 ở cards.ts:100/171 → nguồn viền trắng (G).
- Camera: Perspective, FOV dọc 22° (followCam.ts:9), PITCH 52° (:5), DIST 49 (:6), ~34 ô ngang 16:9, bám + nhìn trước + kẹp rìa. Thẻ nghiêng TILT 26° (cards.ts:49).
- Ánh sáng look.ts:136-138: Directional (mặt trời/trăng) + Hemisphere + Point (đèn đêm). PCFShadowMap 1536², hộp ±31×±26, bias -0.0006, normalBias 0.03 (look.ts:152-165), bóng theo khung. Bóng cây hiện = khối ẩn `shadowStandIns` (cards.ts:236-258).
- Gió: vá vertex shader Lambert (cards.ts:66-87), 3 lớp; `uWind` đặt ở dioramaView.ts:201 (0 khi giảm chuyển động × `contract.wind`).
- Sương: hậu kỳ `uFog` phần trên khung (look.ts:112, contracts.ts:14). Preset ngày/hoàng hôn/đêm look.ts:33-80. Hậu kỳ: bloom, tilt-shift, grade, vignette, NeutralToneMapping (look.ts:150). Chuỗi EffectComposer ở look.ts.
- Ô chặn: `blockedTiles` maps.ts:44 = terrain ngoài WALK_TILES + props (PROPS w/h) + thingsOf (trừ exit, cổng mở) + sceneryBlocks (decor) + closed. Test `tests/unit/dioramaBlockers.test.ts` (ô chặn có blocker, ô đi được không có, chân thấy được, tất định). Thiếu ảnh → `cardOf` null → bỏ qua (artKit.ts:19-21; dressTrees.ts:76/94; dressThings) = nguồn "lối trống mà bị chặn".
- Nhân vật/quái/rương: `cardSprite` (cards.ts:269); party.ts:54/65, foes.ts:99. Bóng chân = blob đen MeshBasic phẳng (party.ts:46/76/138, foes.ts:87/90). Khối 3D phải khớp độ sâu với `LEADER_NEAR` (party.ts:66).
- Công cụ (lab vite 5175 `npm run admin`, `/admin.html#/diorama-lab`, `window.diorama` {ready,fps,mapId,goto,stats}):
  - `npx tsx scripts/maps/dioramaShots.ts --base http://localhost:5175 --out <dir> [--gpu] [--times day,golden,night] [--map <id>|all] [--quality full|light] [--spots "x,y;x,y"] [--lit] [--gates closed|open]` → 1600×900 mỗi điểm duyệt contract + FPS.
  - `npx tsx scripts/maps/dioramaWalk.ts --base … --out … [--gpu] [--from x,y] [--map <id>]` → `<out>/walk/NNNN.jpg` ~10 ảnh/s.
  - `npx tsx scripts/maps/dioramaProfile.ts --base … [--map …] [--quality full|light] [--stage 1600] [--gpu]` → draw call, tam giác, FPS.
  - `npx tsx scripts/maps/denseSpots.ts [--map <id>] [--count 8]` → `x,y;…` cho `--spots`.
  - `--gpu` = d3d11 (không có = SwiftShader), `ANIM_GPU=high|low` chọn GPU rời/tích hợp (scripts/anim-review/lib/session.ts:53-56).
- quality.ts: Đẹp/Nhẹ/tự động; FpsGate 2 s nóng, full < 45 → light, light < 24 → classic; GPU phần mềm → 2D ngay. rendererSwitch.ts:42: diorama chỉ cho zone_forest có contract. Test tests/unit/dioramaQuality.test.ts.
- Guard `scripts/guard/config.mjs`: `maxFileLines: 300`, `forbidden` ({dir|match, patterns}), vòng kiểm architecture.mjs:65-75. Thêm luật = thêm phần tử `forbidden`.
- Hiệu năng đã có: InstancedMesh theo ảnh + chunk 12 ô (cards.ts:195-221), ground chunk (ground.ts:160), sơn nền vào texture; Nhẹ: pixelRatio 1, hạt ×0,55, tắt bóng/bloom/tilt (dioramaView.ts:88/128/196). `stats()` dioramaView.ts:103. Chưa có mergeGeometries.
- Khoảng trống: không có toon/outline, không có geometry cây/bụi/nấm/đá thủ tục (chỉ BLOB/STICK đứng bóng), không sương cho khối, không test che khuất tự động, không thư mục/guard riêng.

## R2. Dữ liệu, luật, chuẩn
- map_forest_edge THẬT = v3 trong `content/adventure/maps.json` (decision 046). `docs/maps/v2/M1_*.txt` là bố cục CŨ — không dùng. Mô tả nước/cầu/thác trong forest-diorama/design.md cũng theo bố cục cũ.
- 64×36, tile 40, corruption 10, scene.art bg_adv_v3_forest_edge (px 64, chunk 2×2). Mã terrain (content/schemas/adventure/maps.ts:14): `.` cỏ, `,` lối đất, `=` cầu, `^` đất nâng, `s` bậc, `c` tha hóa (đi được); `#` khối rậm, `~` nước, `F` vách, `w` thác (chặn). Map dùng . , = # ~ ^ F. Cây/bụi/đá/nấm không có mã: suy từ `#` (rìa = bụi/đá, lõi = rừng). Cao nguyên elevation 2 ở x37–54, y3–9; Sồi cổ thụ prop_adv_lm_f1 (46,6) 3×3.
- Lối ra exit_f1_east (63,20) → forest_deep (khóa guardian), exit_f1_north (36,0) → hollow. Spawn (3,18). Quái g_f1_e (54,20), g_f1_f (53,24, dưới cover), g_f1_d (35,26)… Rương ẩn chest_f1_hidden (55,27) dưới cover.
- covers: 1 vùng `cover_f1_a` x49 y23 w10 h8 (49..58 × 23..30) look canopy. 19/80 ô dưới cover đi được: hàng y23 x49–55 + dải 2 ô x53–55 xuống y28; còn lại `#`. Lối vào: mép bắc y22→23 (x49–55) từ bãi cỏ y19–22.
- **Khung pilot đề xuất A: x34..58, y17..31** (25×15): lối đất rộng, 3 cột nước bờ đông hồ (x34–36), khối rừng `#` x42–48, cover trọn + rương ẩn, quái e/f/d. KHÔNG có `^`/`F` (gò/vách) trong mọi khung chứa trọn cover. Khung B x39..63 y16..30: có lối ra đông + elite, không nước.
- Luật chỗ ẩn: schema covers content/schemas/adventure/maps.ts:134 (look canopy|rock|roof), chest hidden :126; `findCover` logic/actions/secrets.ts:22-26 (lần đầu đứng dưới cover → foundSecrets + ADVENTURE_SECRET_FOUND), gọi explore.ts:41; `coverAt` logic/maps.ts:269 (nửa mở x≤t<x+w); scene/coverUnder.ts; lưu vị trí AdventureScene.ts:221-224. Save `foundSecrets` logic/state.ts:233 (slice v6, migrations.ts:78), id ổn định scripts/content/savedIds.ts. Kiểm map maps.ts:233-245. → GIỮ NGUYÊN hết.
- MAP_SCENE_STANDARD §8: 5 tiêu chí × 0–2 (bước 0,5): 1 Đúng hợp đồng cảnh · 2 Đọc được lối đi (ảnh xám tách đi được/chặn, khớp ô 100 % qua test, đội/quái nổi kể cả chỗ rậm) · 3 Sống (gió theo lớp, nước chảy, ≥3 nhịp so le; ảnh tĩnh tối đa 1,5) · 4 Chất liệu & màu (bảng §3, sprite cùng ánh sáng, 3 giờ) · 5 Hiệu năng & an toàn (§7 hai máy, không chớp, không che đội). ĐẠT: > 7,5, không tiêu chí < 1, tiêu chí 2 ≥ 1,5; mép lệch ≤ 0,25 ô.
- §3 bảng chất liệu Rừng (hex): cỏ #6f9a45/#5d8a3c/#86ad52 ±8 % mảng 3–6 ô; đất #9a7a4f/#84653f viền cỏ dày; rêu #3f5a2c, lá mục #5a4a30; nước nông #6fb7b0 → sâu #2f6f80; tha hóa #7a4fb0. §4 camera nghiêng 50–55°, khung 28–32 ô (thực tế 34). §6 luật thấy đội = vòng nhìn xuyên 20 % khung (F của việc này BỎ, cần sửa chuẩn). §5 3 preset sáng.
- SCORES Bìa Rừng diorama: 9,0 (2/2/1,5/2/2) vòng 3 opus; yếu: cỏ trống không gợn gió, vệt hồng golden, thú đi chồng.
- Decision: 017 (art sau; ngoại lệ diorama ghi ở 064) · 045 bước code 3 (covers, foundSecrets v6) · 046 (cover alpha 0 khi đội vào; terrain là va chạm, elevation chỉ trình bày) · 064 §1,2,3,6 (va chạm theo ô giữ, save không đổi, 2D đường lùi, renderer ở scene/diorama/, không dependency mới, mép ≤ 0,25 ô).
- Ảnh Gemini: master 4096×2304 = 64 px/ô; ô (x,y) = pixel [x*64, y*64, +64]. Công cụ: node có pngjs + three (KHÔNG sharp/jimp/canvas); Python PIL 12.3 có sẵn.
