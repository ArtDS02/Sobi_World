# map-2d U5 — Rừng Sâu (map_forest_deep, 64×36) chơi trọn trong game bằng bộ vẽ 2D nhiều lớp, sau cờ chỉ dev

Thước: `docs/maps/MAP_SCENE_STANDARD.md` §8. ĐẠT (đơn vị có ảnh: U5a, U5b, U5h, U5i) khi tổng > 7,5, không tiêu chí nào < 1,
TC2 ≥ 1,5, mọi PHẢI THẤY + mục C liên quan PASS. Đơn vị chỉ có code (U5c–U5g): ĐẠT = mọi PHẢI THẤY PASS + `npm run check` xanh.
Áp §8: TC1 = PHẢI THẤY + vật mốc; TC2 = test khớp ô (U5c) + điểm duyệt P1–P12 + 8 chỗ rậm; TC3 trần 1,5 (chỉ bụi bay, quái
thở, đội đi; nước / cây đứng yên) — muốn 1,5 phải nộp dải ≥ 12 khung đi bộ (C9); TC5 = §7. Khối §8.1 không áp (không phải
map geo). Điểm chủ dự án ở cổng là điểm cuối. Cách đạt > 7,5 khi TC3 = 1–1,5: xem §F1.
Mốc so: U3b (`art_inbox/map2d_pilot/u3/`, góc thử); trang thử cùng gói, cùng lượt chụp.
Nguồn: research-u5.md, decision 094, **095 (bắt buộc)**, MAP_2D_LESSONS §1–§6b, design.md §A (dải depth, cờ, hook), §B3.

## A. Phần chung
**Hướng (theo 095).** maps.json là nguồn bố cục duy nhất; va chạm vẫn ô 40 px của maps.json. Gói 2D chỉ để VẼ: lưới 10 px
của gói chỉ dùng cho công cụ sinh terrain và trang thử, game không đọc. Quái, nhãn, trạng thái rương / cổng / lối ra / portal
lấy từ trạng thái game mỗi khung, không nướng vào gói. Art thiếu: ảnh game hiện có qua `tone.py`, ghi `docs/ASSET_TODO.md`.
Không vẽ mới. Bản đóng gói không đổi.

**Công cụ terrain (mới, `scripts/art/map2d/terrain.py`).** Vào: hồ sơ cảnh (`walk.areas` vẽ theo tranh, thêm `water`, `bridges`),
maps.json. Ra (không sửa maps.json nếu không có `--write`):
- Lưới 10 px = vùng đi trừ chân vật (như `walk.py`). Ô 40 px **đi được** khi ≥ 10/16 ô con đi được; ngược lại **chặn**.
- Ký tự: ô đi được giữ ký tự cũ nếu cũ đi được (`WALK_TILES` trong `logic/maps.ts`), không thì `,`; trên cầu `=`. Ô chặn
  giữ ký tự cũ nếu cũ chặn, nước → `~`, còn lại `#`. Chỉ đổi ký tự, không đổi cols / rows.
- `doi-chieu.png` (2560×1440 trên tranh): ô đổi chặn→đi tô xanh, đi→chặn tô đỏ, viền ô 40 px mảnh, mọi đối tượng maps.json
  vẽ khung + id; đối tượng rơi vào ô chặn vẽ đỏ kèm ô đề xuất gần nhất đi được và tới được.
- In: số ô đổi, danh sách đối tượng phải dời, kết quả `--check` (maps.json khác kết quả sinh → mã 1).
**Phép kiểm tới được (vitest, đọc maps.json đã sửa).** Dùng `reachableTiles` / `mapIssues` có sẵn: từ `spawn`, cổng đóng:
tới được mọi nhóm, 3 lối ra, portal, suối, NPC, lore, `chest_f2_hidden`, landmark; KHÔNG tới được `chest_f2_vines` (sau
`gate_f2_vines`) và `chest_f2_boulder` (sau `gate_f2_boulder`); mở từng cổng thì tới được rương của cổng đó. `mapIssues` = 0.

**Save cũ (mặc định đề xuất, test bằng bản sao).** `explored[map_forest_deep]` giữ nguyên (khối 4×4 ô theo vị trí, cỡ map không
đổi). `settleWalker` (`logic/simulate.ts`) mở rộng: đang đứng ô chặn **hoặc** ô không tới được từ `spawn` (theo `openedGates`)
→ ô tới được gần nhất trong bán kính 3 ô, hết thì về `spawn` như cũ (decision 043). Id theo tập (rương, cổng, lối ra, portal,
lore, defeated) không đổi nên không cần chuyển đổi.

**Cờ (theo design.md §A).** `import.meta.env.DEV && ?dev && ?m2d`; `m2d=<gốc gói>` (mặc định
`/art_inbox/.codex/map-2d/rung-sau-goi`). Không thêm cài đặt. Pilot F8 của U3 giữ nguyên. Electron: `npm run dev:desktop -- --m2d`.

**File (mỗi file ≤ 300 dòng; đang sát trần: `start.ts` 299, `mapView.ts` 295, `AdventureScene.ts` 292, `maps.ts` 290 —
không thêm dòng vào bốn file này; cần thì tách ra file mới trước, trong cùng đơn vị).**
- Python: `scenes/forest_deep.json`, `terrain.py`; sửa `export.py`, `profiles.py`, `walk.py`, `assets/forest.json`, `styles/forest.json`.
- Thuần: `logic/map2d/pack.ts` (mở rộng), `logic/map2d/bind.ts` (mới: piece ↔ {kind,id,state}), `logic/settle.ts` (mới, nếu
  `simulate.ts` không đủ chỗ).
- Phaser: `scene/map2d/map2dRenderer.ts` (bọc `PackView`, implements `MapRenderer`), `scene/map2d/objectLayer.ts` (quái, nhãn,
  trạng thái vật), `scene/map2d/edgeFill.ts` (viền dư); `rendererSwitch.ts` thêm nhánh (≤ 15 dòng).
- App: cờ đọc trong `src/app/devMap2d.ts` (không chạm `start.ts`).
- Script: `scripts/maps/map2dDeep.ts` (dùng lại `openGame`, `readRun`, `shot`, `fps` của `gameForestSteps.ts`).

**Lệnh chụp / đo (nguyên văn, dùng lại).**
```
py scripts/art/map2d/tone.py --style forest --ground art_inbox/.codex/map-2d/nen-rung-sau/chon/nen-4096.png --assets art_inbox/.codex/map-2d/rung-sau-asset
py scripts/art/map2d/export.py --scene scripts/art/map2d/scenes/forest_deep.json --out art_inbox/.codex/map-2d/rung-sau-goi
py scripts/art/map2d/terrain.py --scene scripts/art/map2d/scenes/forest_deep.json --map map_forest_deep --out art_inbox/.codex/map-2d/rung-sau-goi/doi-chieu [--write|--check]
$env:UNIN_USER_DATA="$env:TEMP\sobi-m2d5"; npx vite --port 5197 --strictPort
$env:ANIM_GPU='high'; npx tsx scripts/maps/map2dDeep.ts --base "http://localhost:5197/?dev&m2d" --userData "$env:TEMP\sobi-m2d5" --out art_inbox/map2d_pilot/u5 --gpu
$env:ANIM_GPU='low';  npx tsx scripts/maps/map2dDeep.ts --base "http://localhost:5197/?dev&m2d" --userData "$env:TEMP\sobi-m2d5" --out art_inbox/map2d_pilot/u5_low --gpu --fpsOnly
npx tsx scripts/maps/gameForest.ts --base http://localhost:5197 --userData "$env:TEMP\sobi-m2d5" --out art_inbox/map2d_pilot/u5_classic --map map_forest_deep --view classic --gpu --battle --chest --exit --reload
npx tsx scripts/maps/gameForest.ts --base http://localhost:5197 --userData "$env:TEMP\sobi-m2d5" --out art_inbox/map2d_pilot/u5_diorama --map map_forest_deep --view diorama --gpu --chest --reload
```
Trang thử: `http://localhost:5197/tools/map2d/trial.html?pack=/art_inbox/.codex/map-2d/rung-sau-goi`. Ảnh 1600×900.
Script in PASS / FAIL từng bước kèm số, tên adapter GPU; mã 1 nếu FAIL hoặc lỗi trang.
**Điểm duyệt (tính từ maps.json + gói, không đặt tay):** P1 `spawn` (2,21); P2 / P3 sau / trước thân cây lớp 2 cao nhất trong
6 ô quanh đường chính; P4 trong `cover_f2_a` 700 ms; P5 / P6 `gate_f2_vines` đóng / mở; P7 / P8 `gate_f2_boulder` đóng / mở;
P9 `exit_f2_east` khóa / sau khi hạ `g_f2_elite`; P10 portal (3,23) tắt / bật; P11 landmark `prop_adv_lm_f2` (11,4) + NPC (19,4);
P12 cầu chính; P13 toàn cảnh. 8 chỗ rậm: 8 ô đi được có nhiều pixel vật lớp 2–3 nhất trong bán kính 3 ô, cách nhau ≥ 6 ô.
- KHÔNG ĐƯỢC (mọi đơn vị): 1. Khối tối / bóng đen mép cứng không nguồn (kể cả ở viền dư). 2. Vật chính cắt mép ở điểm duyệt.
  3. Vật che đội ở chỗ rậm mà không mờ. 4. Đổi id / số lượng / loại / hành vi đối tượng. 5. Tên, hình gợi IP bên thứ ba (048).
  6. Đụng save thật hoặc `%APPDATA%\SobiWorld Dev`; mọi kiểm save chạy trên bản sao trong `$env:TEMP`.

## B. Đơn vị (pilot trước; ⛳ = cổng chủ dự án)
### B1. U5a (PILOT) — bản ghép trọn 64×36: đúng tranh đã nhận, vật đứng đúng chỗ, quái đứng chỗ nhóm của game
- Làm: `scenes/forest_deep.json` (nền 4096, mọi vật `chang-2/asset/`, cầu 2 chỗ vượt, `phu_khu_an`, quái dáng map 8 loài ở
  ô nhóm của maps.json — chỉ để xem), chép ảnh vật vào `rung-sau-asset/`, thêm mẫu tên ở hồ sơ asset + tông. Không đụng `src/`.
- Vật mốc: landmark (11,4) cao ≥ 1/8 khung ở P11 trên trang thử.
- PHẢI THẤY: 1. `tone.py` mã 0. 2. `export.py` mã 0 hoặc 1 (đường đi chưa vẽ ở U5a). 3. `place.py` mã 0: không quái nào bị
  đè (chạm ≤ 1 %). 4. Cầu: mặt cầu phủ ≥ 90 % bề ngang suối ở cả 2 chỗ vượt (đo trên mặt nạ nước). 5. Ảnh soát bóng mọi loại
  vật (`soat-bong`), mỗi loại một ảnh. 6. Toàn cảnh 1920 và 960 (`tong-1920.png`, `tong-960.png`).
- KHÔNG ĐƯỢC: gờ rời chồng gờ đã vẽ; quái xanh lá đứng trong dải cỏ (MAP_2D_LESSONS §6).

### B2. U5b — vùng đi theo tranh + công cụ terrain + bản đối chiếu (chưa sửa maps.json)
- Làm: `walk.areas`, `water`, `bridges` theo tranh (gợi ý: khởi từ hình của `forest_deep_blockout.py`, chỉnh theo màu tranh);
  `terrain.py` như §A; `walk.checks` đủ mọi khu tới được và 2 khu khóa.
- PHẢI THẤY: 1. Trong vùng đi, ≥ 90 % pixel tranh thuộc lớp màu đất / sàn; trong vùng chặn ngoài nước, ≤ 10 % (script in số).
  2. Đường bắc rộng ≥ 3 ô ở chỗ hẹp nhất, nhánh nam ≥ 3 ô (in số). 3. `walk.py` mã 0. 4. `doi-chieu.png`, `di-duoc-xem.png`,
  danh sách ô đổi + đối tượng phải dời (in và ghi `doi-chieu.txt`). 5. Chạy `terrain.py --check` trên maps.json hiện tại: mã 1
  (có khác), số ô khác in ra.
- ⛳ **G2 — chủ dự án xem bản ghép (U5a) + vùng đi trên tranh + `doi-chieu.png` + danh sách dời, TRƯỚC KHI sửa maps.json.**
  Chỉ đạo không chạy U5c khi chưa có chữ "nhận" của chủ dự án. Sửa theo ý chủ dự án thì lặp U5b.

### B3. U5c — sửa terrain maps.json theo tranh (sau G2)
- Làm: `terrain.py --write`; dời đối tượng nằm ô chặn sang ô đề xuất đã duyệt ở G2 (giữ id, loại, số lượng); sửa `arriveX/Y`
  của lối ra map khác vào Rừng Sâu nếu rơi ô chặn; cập nhật test ghim (`adventureMapScene`, `adventureBuilderSaves`,
  `adventureMaps`, `adventureArt`) chỉ đổi tọa độ, giữ ý kiểm; `fixtures/adventure-saved-ids.json` không đổi.
- PHẢI THẤY: 1. `terrain.py --check` mã 0. 2. Test tới được §A xanh (mới: `tests/unit/forestDeepLayout.test.ts`).
  3. `git diff content/` chỉ trong khối `map_forest_deep` (+ `arriveX/Y` đã liệt kê ở G2). 4. `npm run sim:adventure` không lỗi.
  5. Classic và 2.5D (2 lệnh `gameForest.ts` ở §A) PASS; `diorama/contracts.ts` chỉ sửa nếu lệnh 2.5D lỗi, ghi lý do.

### B4. U5d — save cũ an toàn
- Làm: mở rộng `settleWalker` như §A; test bản sao save.
- PHẢI THẤY (`tests/unit/forestDeepSave.test.ts`): 1. Vị trí cũ trên ô nay chặn → ô tới được, khoảng cách ≤ 3 ô hoặc `spawn`.
  2. Vị trí trong túi kín (dựng map thử có túi) → ra ngoài, `canStand` đúng và tới được `spawn`. 3. Đứng trong khu khóa đã mở
  cổng → giữ nguyên (cùng đối tượng). 4. `explored` không đổi (đếm khối bằng nhau). 5. Bản sao fixture save cũ có
  `run.mapId = map_forest_deep` nạp được, id tập không đổi. Bỏ phần sửa → test 2 đỏ.

### B5. U5e — gói mang id + nhiều trạng thái (làm được trong lúc chờ G2)
- Làm: `scene.json` thêm `mapId`, `objects: [{kind,id,state,file,chan,lop}]` (rương closed/open × 3 hạng, cổng closed/open
  ×2, lối ra locked/open, portal off/on, suối, NPC, bia lore, landmark) từ ảnh game hiện có qua `tone.py`; bỏ giả định một
  `brokenSeal` (giữ đọc gói cũ). `parsePack` + `bind.ts` đọc và kiểm; trang thử đọc gói mới.
- PHẢI THẤY: 1. `map2dPack.test.ts` + `map2dBind.test.ts` xanh: từ chối id không có trong maps.json, thiếu trạng thái,
  `mapId` sai; nhận gói góc thử cũ. 2. Gói Rừng Sâu: mỗi đối tượng maps.json (trừ nhóm quái) có đủ ảnh mọi trạng thái (in
  bảng). 3. `docs/ASSET_TODO.md` liệt kê mọi ảnh tạm. Bỏ kiểm `mapId` → test đỏ.

### B6. U5f — `Map2dRenderer` tĩnh trong `RendererSwitch`
- Làm: bọc `PackView`: `enter` nạp bất đồng bộ, `ready` false tới khi xong; `frame` camera của game (chừa HUD) + mờ vật che
  + `edgeFill` (dải viền dư từ mép tranh, mờ dần, không mép cứng); `screenOf`, `overlayScale = null`, `snapCamera`, `hide`,
  `suspend` (true, trả texture `m2d:`), `leave`, `dispose`. `RendererSwitch`: cờ + `pack.mapId === map.id` → 2D, ưu tiên
  hơn diorama; gói lỗi → classic + `console.warn`.
- PHẢI THẤY: 1. P1, P2, P3, P13: ảnh đúng tranh; P2 thân cây trong `faded` ≤ 400 ms; P3 không. 2. Ở mép trái / phải / dưới
  (đội tại x=1, x=62, y=34): không cột / hàng nào nhảy sáng > 25 % giữa hai cột liền kề trong dải viền (script in số).
  3. Vào trận rồi về, sang map khác rồi về: `m2dTextures` sau `leave` = 0, lỗi trang = 0. 4. Không cờ: classic, ảnh khác 0.

### B7. U5g — quái động + nhãn + gợi ý
- Làm: `objectLayer.ts` vẽ nhóm từ trạng thái game (vị trí, pool đã chọn, `defeated` ẩn, `sleep` dấu ngủ, elite nhãn,
  cỡ), dáng map theo loài, bóng quái; `chestHint`, sparkle, `warp`. Nhãn / sparkle dùng lại phần của classic (tách module
  nếu cần, classic không đổi hành vi).
- PHẢI THẤY: 1. 12 nhóm hiện đúng ô game (lệch ≤ 0,5 ô so `groupPosition`), đánh 1 nhóm → nhóm biến mất sau khi về.
  2. `g_f2_sleep` có dấu ngủ; elite có nhãn. 3. Chạm quái vào trận như classic (cùng `engage` id). 4. `chestHint` alpha > 0
  khi đứng ≤ 2 ô cạnh rương chưa mở.

### B8. U5h — trạng thái vật + khu che (cảm giác: cả map chơi được như classic)
- Làm: đổi ảnh theo `openedChests`, `openedGates`, `openedExits` / khóa guardian, `activePortals`; khu che theo `coverAt`
  của game (lớp phủ gói); suối / NPC / lore dùng được.
- PHẢI THẤY: 1. P4: `revealed = 1` sau 700 ms, `chest_f2_hidden` thấy. 2. P5↔P6, P7↔P8, P9 hai trạng thái, P10 hai trạng thái:
  `diffCell` ≥ 0,05 ở chỗ vật. 3. Mở rương: ảnh mở; tải lại trang vẫn mở. 4. Đi qua cổng đã mở, qua 3 lối ra (west, south,
  east sau elite), về lại: vị trí đúng `spawn_from_*`.

### B8b. U5g2 — nước suối chảy (chủ dự án chọn F1(c); làm sau U5g, TRƯỚC U5h)
- Làm: nước trượt UV / gợn bằng code trong mặt nạ nước của gói (`walk.water` đã vẽ ở U5b), trong game và trên trang thử.
  Không vẽ art mới; không đổi tranh nền, vật, vùng đi. Phép tính thuần (pha theo thời gian được truyền vào) tách khỏi Phaser.
- PHẢI THẤY: 1. Hai khung cách 500 ms, đội đứng yên: `diffCell` trong mặt nạ nước ≥ 0,02; ngoài mặt nạ (nở 2 px), bỏ vùng
  quái / bụi bay, khác do nước = 0 (so cùng khung khi tắt nước). 2. Dải ≥ 12 khung cách đều ở P12: thấy hướng chảy, không
  giật khi lặp vòng. 3. Cầu, lá sen, đá, bờ không bị méo hay trôi. 4. FPS vẫn đạt C7. 5. Tắt cờ: không có gì đổi.
- Với đơn vị này, TC3 không còn trần 1,5 ở đầu file: reviewer chấm theo §8 của thước. Ngưỡng giữ > 7,5.

### B9. U5i — Electron, FPS, build, chấm
- Làm: `--m2d` cho `dev:desktop` (như §B3 design.md, không nới CSP / lọc mạng); `map2dDeep.ts --cdp <port>`; ảnh đủ P1–P13,
  8 chỗ rậm, dải ≥ 12 khung đi bộ P1→P3.
- PHẢI THẤY: mục C1–C12 PASS. ⛳ **G3 — chủ dự án đi thử trong Electron, chấm điểm cuối, chấm quái lượt 2 (095 §4).**

## C. Nghiệm thu chung (reviewer kiểm, số do script in)
1. Mọi PHẢI THẤY của đơn vị PASS; `npm run check` xanh; `npm run guard` không cảnh báo mới; mọi file ≤ 300 dòng.
2. Đếm đối tượng trên map 2D = maps.json: 12 nhóm, 3 rương, 2 cổng, 3 lối ra, 1 portal, 1 suối, 1 NPC, 1 lore, 1 landmark, 1 khu che.
3. Save: đi 5 s, chờ 3,5 s → `run.x/y` trong file save trùng vị trí đội (± 1 px); đóng cửa sổ → flush đúng.
4. Mở rương / cổng / hạ elite trong 2D rồi tắt cờ, tải lại: classic thấy cùng trạng thái (id trong save giống nhau).
5. Không cờ: không có `Map2dRenderer`, ảnh classic P1 khác ảnh trước U5 ≤ chỗ terrain đổi.
6. `npm run build` + `verify:build`: lỗi duy nhất còn lại là 2 URL FXAAShader có sẵn; JS build không chứa `m2d`/`art_inbox`
   (thử bỏ điều kiện DEV → đỏ).
7. FPS trình duyệt (P1 đứng 3 s, P1→P3 đi 2 s, mọi điểm duyệt): GPU rời ≥ 60, khung chậm nhất ≤ 25 ms; tích hợp (`low`) ≥ 30.
8. FPS Electron: cắm sạc; trước khi đo chạy `node -e "let s=0;for(let i=0;i<5e8;i++)s+=i%7;"` và ghi thời gian (≈ 2 s là
   bình thường; > 3 s = CPU bị hạ tốc → không đo, báo). Ngưỡng như C7, in tên adapter + độ phân giải.
9. Dải ≥ 12 khung cách đều đi P1→P3 và vào khu che: thấy mờ dần, không chớp (bằng chứng TC3, TC5).
10. 8 chỗ rậm: cả đội (trưởng + 3 heo) nhận ra trong khung 800 px; không ai bị vật còn đục che quá nửa thân.
11. Ảnh xám P1, P12, P13: đường đi tách khỏi vùng chặn (bằng chứng TC2).
12. Dựng map ≤ 1,5 s (GPU rời) / ≤ 4 s (tích hợp); vào / ra map 6 lần không tăng `m2dTextures` sau `leave`.

## D. Test
- Mới: `forestDeepLayout.test.ts` (tới được / khóa / `mapIssues` = 0), `forestDeepSave.test.ts` (5 ca ở B4), `map2dBind.test.ts`,
  mở rộng `map2dPack.test.ts`. Hồi quy: các test ghim đã kể, `adventureMaps` cho mọi map khác không đổi.
- Mỗi test mới đỏ khi bỏ phần sửa tương ứng (coder ghi bằng chứng đỏ trong báo cáo).

## E. Ngoài phạm vi
Vẽ art mới (rương mở, cổng NATURE / tường nứt, lối ra, suối, NPC, bia, portal, landmark dáng 2D); nước chảy; cây lay; viền bóng
nhân vật bị che; quái quay hai hướng; phong cách heo + Sobi; đưa vào bản đóng gói / cài đặt người chơi; map khác; luật canh giữ
093; đổi gameplay, số lượng, hành vi đối tượng.

## F. Cần chủ dự án quyết
**Đã quyết (2026-11-29):** F1 = (c), thêm đơn vị U5g2 (§B8b), ngưỡng giữ > 7,5. F2 = đồng ý (đã làm ở U5d). F3 = viền dư
dựng bằng code từ mép tranh (U5f). F4 = hai chỗ dời đã nhận ở G2.

1. **Ngưỡng > 7,5 khi TC3 ≤ 1,5.** Cần TC1 + TC2 + TC4 + TC5 ≥ 6,5 (ví dụ 2 + 2 + 1,5 + 1). U3b cho thấy khó. Chọn:
   (a) giữ ngưỡng, nộp dải đi bộ để TC3 = 1,5; (b) U5 đạt ở ≥ 7,0 với TC3 = 1, nâng ngưỡng khi có nước / cây chuyển động;
   (c) thêm một đơn vị nhỏ nước trượt UV trên mặt nạ suối (art không mới). Mặc định nếu chưa trả lời: (a).
2. **Save:** ô tới được gần nhất trong 3 ô, quá thì về `spawn` (mặc định ở §A) — đồng ý? Giữ nguyên `explored` — đồng ý?
3. **Viền dư cho HUD:** dựng bằng code từ mép tranh (U5f) chấp nhận tạm, hay cần vẽ thêm (ngoài 095 §2)?
4. Nếu G2 cho thấy phải dời đối tượng: chủ dự án duyệt từng chỗ dời trong `doi-chieu.txt` (dời là đổi vị trí, không đổi hành vi).

## B10. U6 — phản hồi chủ dự án sau khi đi thử (2026-12-01; Chỉ đạo viết)
Chủ dự án: bố cục, phối cảnh, màu, dòng nước đã tốt — Rừng Sâu 2D là chuẩn cho mọi map Adventure. Hai việc:
- **U6a — camera trong phạm vi map.** Camera 2D không bao giờ cho thấy ngoài tranh: khung chạm mép map thì dừng theo chiều
  đó (thay cho §F3 "viền dư kéo dãn" và cho phần "chừa HUD" ở U5f). HUD đè lên mép map là chấp nhận. Chỉ khi khung hình lớn hơn
  map theo một chiều (màn siêu rộng) thì canh giữa theo chiều đó và lấp phần dư bằng màu nền tối dịu (không kéo dãn asset,
  không mép cứng: dải chuyển ≥ 48 px từ mép tranh sang màu nền). `edgeFill` kéo dãn bỏ khỏi đường chạy thường.
  PHẢI THẤY: 1. Đội ở x=1, x=62, y=1, y=34 (và 4 góc): ảnh 1600×900 không có pixel ngoài tranh (script in khoảng hở mỗi mép
  = 0 px). 2. Ở 3200×900: phần dư hai bên là màu nền + dải chuyển, nhảy sáng giữa hai cột liền kề ≤ 0,04. 3. Đội vẫn luôn
  trong khung (không ra khỏi màn) ở mọi mép. 4. Classic và pilot F8 không đổi.
- **U6b — thác chảy.** Thác ở mép trên tranh (gần x≈1100–1200 px trên ảnh 1600 của chủ dự án, trên suối) vào mặt nạ nước
  với hướng chảy xuống, nhanh hơn suối (vệt dài dọc); nối liền với suối ở chân thác (không đường nối tốc độ / hướng). Soát cả
  tranh tìm mặt nước còn đứng yên (kể cả thùy tây ao ở cầu chính, lỗi U5g2/v3 #1) và đưa vào mặt nạ. Không vẽ art mới.
  PHẢI THẤY: 1. Dải ≥ 12 khung cách 250 ms ở thác: vệt đi xuống (in hướng đo, cos ≥ 0,9 với (0,1)); ảnh phơi sáng dài.
  2. Ngoài mặt nạ 0 px khác do nước (như U5g2 #1). 3. Thùy tây ao chảy. 4. FPS như C7 ở P12 và ở thác.
Thước: MAP_SCENE_STANDARD §8, > 7,5. Chấm ở U6 bằng ảnh mới cả hai việc.
