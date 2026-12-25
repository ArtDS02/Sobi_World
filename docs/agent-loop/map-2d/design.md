# map-2d U3 — Xem và đi thử gói map 2D nhiều lớp ngay trong game (sau cờ chỉ dev), không chạm save

Thước: `docs/maps/MAP_SCENE_STANDARD.md` §8 (5 tiêu chí × 0–2). ĐẠT khi tổng > 7,5, không tiêu chí nào < 1, tiêu chí 2 ≥ 1,5
và mọi mục ở C đều PASS. Điểm chủ dự án ở G1 là điểm cuối. Áp §8 cho pilot như sau: (1) "hợp đồng cảnh" = PHẢI THẤY ở B2;
(2) "luật khớp ô" = test lưới 100 % ở D, "8 chỗ rậm" = 5 điểm duyệt P2–P6; (3) chỉ có ảnh tĩnh và bụi bay, nên tối đa 1,5
(nước chảy, cây lay ngoài phạm vi); (5) ngân sách §7.
Mốc so: trang thử `tools/map2d/trial.html?pack=<gói>` chạy cùng gói, cùng máy, cùng lượt chụp (ảnh `t*`).
Nguồn: research.md §1–§5, decision 094, MAP_2D_LESSONS §3, §6b, §7, MAP_SCENE_STANDARD §7–§8, tools/map2d/trial.ts.

## A. Phần chung
**Cách chọn (trả lời research §1, §5).** Pilot KHÔNG đi qua `RendererSwitch` / `AdventureScene`. Nó là một **Phaser scene riêng
`map2d-pilot`** trong cùng game (cùng canvas, cùng `Walker`, cùng luật camera, cùng phím di chuyển), mở bằng phím F8 khi đang đi
trong chuyến Adventure. Khi mở, `AdventureScene` **ngủ** (`scene.sleep`), dậy lại khi đóng. Lý do:
- Gói 48×27 không khớp map_forest_deep 64×36 và không có id nối với maps.json → không có cách đúng để chạy chạm quái / rương / cổng
  / lối ra của game trên tranh gói. Pilot **không có** chúng: không vẽ, không chạm, không báo.
- Scene pilot **không nhận `report`** (không có `move`, `use`, `engage`, `exit`, `foe`, `focus`) và không ghi gì vào store,
  settings hay localStorage → tọa độ pilot không có đường nào tới save. `AdventureScene` ngủ nên `saveNow` / `coverUnder` không
  chạy; save định kỳ và save khi thoát app chỉ ghi vị trí thật đang có trong store (vị trí lúc bấm F8). Tắt cờ = không có gì để dọn.
- Va chạm: lưới gói (`walk`, khi phong ấn vỡ dùng `walkOpen`, ô 10 px) qua `stepCharacter` với hộp chân `AB.explore` — đúng luật
  của game và của trang thử. Lưới maps.json không dùng trong pilot.
- Vật của gói: quái (`monsters`) chỉ là tranh thở nhẹ, không đánh được; rương trong khu ẩn chỉ là tranh; phong ấn bật / tắt bằng
  phím B (dev), không đụng `openedGates`.
- U5 sẽ bọc phần vẽ (`PackView`) thành một `MapRenderer` khi đã có gói 64×36 kèm id; U3 dựng sẵn `PackView` để dùng lại.

**Cờ.** `import.meta.env.DEV && URLSearchParams.has('dev') && URLSearchParams.has('map2d')`, nạp bằng dynamic import theo mẫu
`src/app/devFx.ts`. Gói: tham số `pack` (mặc định `/art_inbox/.codex/map-2d/game-thu`). Cờ chỉ ở URL, **không** thêm giá trị
cài đặt (giá trị lạ làm zod hỏng file cài đặt). Bản build không chứa mã pilot (kiểm C10).

**File (mỗi file ≤ 300 dòng, không tên utils/helpers/common/shared/misc, src không import `tools/`).**
- Thuần, có test — `src/areas/adventure/logic/map2d/`: `pack.ts` (kiểu Pack/Piece, `parsePack(raw)` → `{ok:true,pack}` |
  `{ok:false,reason}`, `packFiles(pack, base)` → danh sách `{key,url}`, key có tiền tố `m2d:`), `grid.ts` (`obstaclesOf` chép
  từ trial, `walkableOf(pack, open)`, `nearestOpen(pack, x, y)`), `layers.ts` (`depthOf(piece)`, `inPolygon`, `revealStep`,
  `fadeStep`, `coverHits(..., getAlpha)` tiêm hàm đọc alpha).
- Phaser — `src/areas/adventure/scene/map2d/`: `packView.ts` (dựng ảnh nền, vật, quái, tha hóa, bóng phong ấn, sáng / tối rìa,
  bụi bay; frame: mờ vật che, khu ẩn, phong ấn; dispose xóa mọi texture `m2d:`), `pilotScene.ts` (Walker riêng, camera, phím B / G
  / F, hook `window.map2dPilot`).
- App — `src/app/devMap2d.ts` (F8 mở / đóng, ngủ / dậy AdventureScene, tự đóng khi `read()` null hoặc `mode ≠ 'explore'`; panel
  mở thì pilot đứng yên). `src/app/start.ts` thêm ≤ 3 dòng (tổng ≤ 300).
- Sửa nhỏ được phép: `AdventureScene.useFocus` thêm `|| !this.sys.isActive()` (phím E / Space lúc pilot mở không mở rương thật);
  `MapCamera.fit` nhận `Pick<AreaMap,'cols'|'rows'|'tile'>` (chỉ đổi kiểu). Không sửa `classicRenderer.ts`, `rendererSwitch.ts`,
  `diorama/`, `content/`, schema save.
- Dải depth (để U5 không đè nhãn classic 99998 / sparkle 99999): lớp 1 `-20 + y/1e4`; lớp 2 `y + order·0,01`; lớp 3 `50 000 + y`;
  lớp 4 `60 000 + y`; bụi 70 000; sáng / tối rìa 80 000 / 80 001. Hằng số mờ giữ như trial: hiện 500 ms, mờ 160 ms, xuyên 0,42.
- Không chuỗi hiển thị (không HUD chữ): thông tin qua hook và `console.warn`; pilot không phát GameEvent (công cụ dev).

**Dữ liệu.** Chỉ đọc gói ngoài git qua dev server. Không đổi `content/adventure/maps.json`. Gói lỗi (thiếu file → Vite trả
index.html, sai hình dạng) → `parsePack` trả lý do, pilot không mở, `state().packError` = lý do, game chạy tiếp.

**Lệnh chụp / đo (nguyên văn).** Nếu thiếu gói thì mới tạo:
`py scripts/art/map2d/export.py --scene scripts/art/map2d/scenes/forest_corner.json --out art_inbox/.codex/map-2d/game-thu`
```
$env:UNIN_USER_DATA="$env:TEMP\sobi-m2d"; npx vite --port 5197 --strictPort
$env:ANIM_GPU='high'; npx tsx scripts/maps/map2dPilot.ts --base "http://localhost:5197/?dev&map2d" --userData "$env:TEMP\sobi-m2d" --out art_inbox/map2d_pilot/u3 --gpu
$env:ANIM_GPU='low';  npx tsx scripts/maps/map2dPilot.ts --base "http://localhost:5197/?dev&map2d" --userData "$env:TEMP\sobi-m2d" --out art_inbox/map2d_pilot/u3_low --gpu --fpsOnly
npx tsx scripts/maps/gameForest.ts --base http://localhost:5197 --userData "$env:TEMP\sobi-m2d" --out art_inbox/map2d_pilot/u3_classic --map map_forest_deep --view classic --gpu --chest --reload
```
Hợp đồng script mới `scripts/maps/map2dPilot.ts` (dùng lại `openGame`, `readRun`, `shot`, `fps` của `gameForestSteps.ts`, chuẩn bị
save như `gameForest.ts`; tùy chọn `--pack <url>`, `--fpsOnly`): in PASS / FAIL từng bước kèm số, in tên adapter GPU, ảnh 1600×900,
mã thoát 1 nếu FAIL hoặc lỗi trang. Mở thêm trang thử cùng gói và chụp cùng điểm (`trial.place`, `trial.state`).
Hook `window.map2dPilot`: `open()`, `close()`, `place(x,y)`, `run(x,y,ms)`, `seal(b)`, `overview(b)`, `state()` →
`{open, ready, x, y, revealed, seal, faded[], fps, worstMs, packError, leaderScreen:{x,y}, m2dTextures}`.
Điểm duyệt tính từ gói (không đặt tay, đứng ô đi được gần nhất qua `nearestOpen`): P1 `start`; P2 sau thân = vật lớp 2 cao nhất,
chân +(0, −20); P3 trước thân = cùng vật, +(0, +30); P4 khu ẩn = tâm đa giác `hiddenArea`, đứng 700 ms; P5 phong ấn đóng =
cách vật `seal = brokenSeal` 60 px, `run` về phía nó 1500 ms; P6 = P5 sau `seal(true)`; P7 toàn cảnh (`overview(true)`).
- KHÔNG ĐƯỢC: 1. Khối tối / bóng tròn đen mép cứng không nguồn. 2. Vật chính bị cắt mép ở điểm duyệt. 3. Che đội ở chỗ rậm (vật che
  phải mờ). 4. Lệch rõ so với trang thử cùng điểm. 5. Tên, hình gợi IP bên thứ ba (decision 048).

## B. Đơn vị (tách hai vòng coder)
### B1. U3a — logic thuần + loader + test (pilot của logic)
- Làm: ba file `logic/map2d/*` ở A + ba file test ở D. Không chạm Phaser, app, script.
- PHẢI THẤY: 1. `npx vitest run tests/unit/map2dPack.test.ts tests/unit/map2dGrid.test.ts tests/unit/map2dLayers.test.ts` xanh.
  2. Bỏ phần sửa (ví dụ đảo dấu một kiểm tra) thì test tương ứng đỏ. 3. `npm run check` xanh, `npm run guard` không cảnh báo mới.
- KHÔNG ĐƯỢC: dùng `Phaser`, `Math.random`, `Date.now`, `fetch`, `window` trong `logic/map2d/`; đọc file trong `art_inbox/` từ test
  (dùng gói giả nhỏ viết trong test).

### B2. U3b — vẽ + nối game + chụp (cảm giác: đúng góc rừng của trang thử, nhưng đội và camera là của game)
- Vật mốc: thân cây lớn nhất (P2/P3) ≥ 1/8 chiều cao khung ở P2; tranh nền phủ khung.
- PHẢI THẤY (theo điểm duyệt):
  1. P1: tỷ lệ điểm ảnh không gần đen (`litShare`) ≥ 0,85; `leaderScreen` nằm trọn trong khung, đội không bị cắt mép; 3 heo
     theo sau. (Sửa sau v1: ngưỡng cũ [400..1200] không đạt được vì `start` của gói ở x = 120 và camera kẹp mép.)
     Cũng sau v1: camera pilot kẹp trong mép gói, **không** chừa khoảng HUD 270 / 70 (chừa thì lộ dải tối mép cứng).
     Reviewer chấm cả hệ quả: thẻ đội HUD che rương ở P4. → v2: khi pilot mở, **ẩn HUD đi đường** (ví / cấp, thẻ đội, bảng
     phải; không ẩn menu / panel người chơi mở), phím dev H bật lại, đóng pilot trả lại nguyên trạng, không ghi cài đặt.
     Lúc mở, **cả 3 heo** nằm trọn trong khung và script kiểm từng con.
  → v3 (Chỉ đạo chốt, sau hai lần chấm cùng một lỗi): vật che **bất kỳ thành viên nào của đội** (đội trưởng hoặc heo theo
     sau) thì mờ, cùng luật "vật đứng trước" tính theo chân của chính thành viên đó. Áp cho **cả pilot và trang thử**
     (`tools/map2d/trial.ts`) để B2#6 vẫn so bằng nhau. P2: cả đội trưởng và 3 heo đọc được qua vật mờ; không thành viên
     nào bị một vật còn đục che quá nửa thân. Thêm bằng chứng: (i) dải ≥ 8 khung liên tiếp cách đều khi đi P1→P3 và khi
     bước vào khu ẩn (thấy mờ dần, không chớp); (ii) một ảnh mở Vật phẩm hoặc Menu lúc pilot đang mở, bảng hiện đủ.
  C10 từ v2: `verify:build` đỏ sẵn vì 2 URL trong FXAAShader (three, `diorama/look.ts` nhập, đơn vị này không đụng). Đạt C10
  khi lỗi duy nhất còn lại là 2 URL đó và phép thử bỏ điều kiện DEV làm thêm lỗi `map2d-pilot` / `art_inbox`. Không nới danh
  sách URL trong đơn vị này.
  2. P2: `faded` có thân cây đó trong ≤ 400 ms; đội đọc được qua vật mờ (ảnh `p2_behind`).
  3. P3: `faded` không có thân cây đó; đội vẽ trước thân (ảnh `p3_front`).
  4. P4: `revealed = 1` sau 700 ms; mọi vật `onlyOpen` alpha ≥ 0,99 (đếm = số trong gói, có rương); `hiddenCover` alpha ≤ 0,01.
  5. P5: sau `run` 1500 ms đội không qua đường phong ấn; P6: `seal(true)` rồi `run` 1500 ms thì qua được; ảnh `p5`, `p6` khác
     nhau ở chỗ phong ấn (`diffCell` ≥ 0,05).
  6. Cùng P2, P3, P4: `faded` của pilot bằng `faded` của trang thử (tập bằng nhau); ảnh `t2`–`t4` để so cạnh nhau.
- KHÔNG ĐƯỢC (thêm): tọa độ pilot trong save hoặc localStorage; quái / rương / lối ra của maps.json hiện trong pilot.
- Ảnh: `p1_open`, `p2_behind`, `p3_front`, `p4_hidden`, `p5_seal_closed`, `p6_seal_open`, `p7_overview`, `p8_after_close`,
  `t2`–`t4`.

## C. Nghiệm thu chung (reviewer kiểm, số do script in)
1. Mọi PHẢI THẤY ở B1, B2 PASS.
2. Save — đi 5 s + đứng 2 s trong pilot rồi chờ 3,5 s: `run.mapId/x/y` trong save **bằng đúng** lúc trước F8.
3. Save — đóng trang khi pilot đang mở (giả thoát app), chờ 1,5 s: `run.x/y` bằng lúc trước F8.
4. Save — F8 đóng, tải lại trang (không F8): `run.x/y` bằng lúc trước F8; ảnh `p8_after_close` là map classic với đội tại chỗ cũ.
5. Chuỗi `localStorage['sobiworld.settings']` trước F8 và sau khi đóng giống hệt.
6. Không cờ (`--base http://localhost:5197/?dev`): `window.map2dPilot` không có, F8 không đổi khung (`diffCell` ≤ nhiễu đo hai ảnh
   liên tiếp + 0,01).
7. Pilot mở cạnh rương thật (đặt bằng `teleport` cạnh rương đầu của map trước khi mở), bấm Space: `openedChests` không đổi.
8. Đóng: `m2dTextures = 0`; mở / đóng 3 lần liên tiếp không lỗi trang.
9. Gói hỏng (`--pack /khong-co`): `packError` khác rỗng, pilot không mở, không lỗi trang, game vẫn đi được.
10. `npm run build` rồi `npm run verify:build` xanh; coder thêm vào verify:build kiểm **đỏ** nếu file JS build chứa `map2d-pilot`
    hoặc `art_inbox` (thử bằng cách tạm bỏ điều kiện `import.meta.env.DEV` → đỏ).
11. FPS (P1 đứng 3 s, P1→P3 đi 2 s), in kèm tên adapter: GPU rời ≥ 60 và khung chậm nhất ≤ 25 ms; GPU tích hợp (`--fpsOnly`, low)
    ≥ 30; pilot ≥ 0,9 × FPS trang thử cùng adapter cùng lượt. Máy không có GPU rời → ghi "không đo". **Electron: không đo ở U3**
    (đo bằng Chrome riêng qua Playwright theo bài học FPS), ghi rõ trong báo cáo.
12. Lệnh `gameForest.ts ... --view classic --chest --reload` PASS (classic không đổi); `git diff` không có `classicRenderer.ts`,
    `rendererSwitch.ts`, `diorama/`, `content/`; `AdventureScene.ts` chỉ đổi 1 dòng, `mapCamera.ts` chỉ đổi kiểu.
13. `npm run check` xanh; mọi file ≤ 300 dòng.

## D. Test
- `tests/unit/map2dPack.test.ts`: nhận gói giả đúng hình; từ chối chuỗi HTML, số hàng `walk` ≠ height/cell, độ dài hàng sai, ký tự
  khác 0/1, `walkOpen` khác kích thước, `variantOf` / `monster.key` trỏ vật không có, `start` rơi vào ô chặn; `packFiles` đủ 5 ảnh
  khung + mọi vật (gồm `-vo`, bóng quái), key duy nhất, đều tiền tố `m2d:`, url dưới `base`.
- `tests/unit/map2dGrid.test.ts`: tô lại `obstaclesOf` ra lưới bằng 100 % ô '0' (≥ 3 lưới cố định, có hình chữ L và lỗ);
  `stepCharacter` trên `walkableOf` không vào ô chặn, `walkOpen` đi qua được ô phong ấn; `nearestOpen` trả ô đi được gần nhất.
- `tests/unit/map2dLayers.test.ts`: thứ tự dải depth lớp 1 < 2 < 3 < 4 < bụi < sáng, mọi depth < 99 998 với y ≤ 1440; lớp 2 theo
  chân y; `revealStep` 0→1 đúng 500 ms; `fadeStep` về 0,42; `inPolygon` (trong, ngoài, cạnh lõm); `coverHits` với alpha giả: ≥ 3
  điểm trúng mới tính che.
- Mỗi test đỏ khi bỏ phần sửa tương ứng. U3b không có unit test Phaser; bằng chứng là script ở A và C.

## B3. U3c — pilot chạy trong cửa sổ Electron dev (chủ dự án chốt 2026-11-28; Chỉ đạo viết)
Hiện trạng: `scripts/dev-desktop.mjs` đặt `UNIN_DEV_URL` không có query, `electron/main.ts:301` nạp nguyên chuỗi đó, và
`lockDownSession` (:167) + `allowed` (:269) so **tiền tố** với `DEV_URL`. Nối query thẳng vào `UNIN_DEV_URL` sẽ chặn mọi
tài nguyên con → query phải đi riêng, tiền tố cho phép giữ nguyên.
- Làm: một lệnh mở Electron dev có sẵn cờ `dev&map2d` (ví dụ `npm run dev:desktop -- --map2d`); chỉ khi chưa đóng gói
  (`DEV_URL` null thì bỏ qua query). `npm run dev:desktop` không cờ giữ nguyên hành vi. Không nới CSP, không nới lọc mạng.
  `electron/main.ts` vẫn ≤ giới hạn guard; ghi biến mới vào `electron/README.md`.
- PHẢI THẤY (chạy Electron thật với `UNIN_USER_DATA` tạm, nối qua `--remote-debugging-port`): 1. có `window.map2dPilot`, F8
  mở, `state().ready`, không `packError`, ảnh `e1_electron_open`. 2. Chạy lại các kiểm C2, C5, C8 trong Electron, thêm: đóng
  cửa sổ (đường flush khi thoát) lúc pilot mở → `run.x/y` trong file save bằng lúc trước F8. 3. FPS trong Electron kèm tên
  adapter (chỉ ghi số, ngưỡng như C11). 4. Không cờ: `window.map2dPilot` không có. 5. `npm run check`, `npm run build`,
  `npm run verify:build` xanh.
- KHÔNG ĐƯỢC: chạy kiểm trên save thật hoặc `%APPDATA%\SobiWorld Dev`.

## E. Ngoài phạm vi
U5 (ghép trọn Rừng Sâu 64×36, ánh xạ id rương / nhóm / lối ra / cổng / lớp phủ, bọc `PackView` thành `MapRenderer` trong
`RendererSwitch`); art mới; nước chuyển động; cây lay; viền bóng khi bị che; rương mở; đo Electron và bản đóng gói; đổi gameplay,
save, schema, maps.json.

## F. Cần chủ dự án quyết
1. G1 đi thử bằng trình duyệt ở cổng dev (`http://localhost:5197/?dev&map2d`, vào chuyến rồi F8) có đủ không, hay cần chạy trong
   cửa sổ Electron? → **Đã chốt (2026-11-28): cần chạy Electron** → đơn vị U3c (§B3). Câu "Electron: không đo ở U3" (C11)
   chỉ áp cho U3b.
2. Trong pilot đội là heo và Sobi của game (phong cách còn lệch, decision 094 "Còn chờ") — chấp nhận để xem map, chưa chấm phong
   cách nhân vật?
