# Công cụ dựng gói map 2D nhiều lớp (Pillow)

Đọc `docs/maps/MAP_2D_LESSONS.md` trước. Chạy từ gốc repo. Gói xuất ra chơi thử bằng `tools/map2d/`.

## Lệnh

Sơ đồ U7 dùng chuỗi đầy đủ trong [README đại bản đồ](../../../docs/maps/atlas/README.md#u7--kiểm-cổ-đường-trước-khi-vẽ). Ảnh kiểm có sọc cho túi phụ, ảnh sạch dùng làm tham chiếu.

| Lệnh | Việc | Mã thoát |
|---|---|---|
| `py scripts/art/map2d/export.py --scene <cảnh.json> --out <thư mục>` | xuất gói (tông → lật → tô khối → chỉnh chung, mọi trạng thái của vật), rồi kiểm đường đi; góc thử mất khoảng 70 s | 0 xong · 1 đã xuất nhưng đường đi sai · 2 lỗi hồ sơ / thiếu nguồn (không ghi gì) |
| `py scripts/art/map2d/copy_objects.py --scene <cảnh.json>` | chép ảnh game của vật có trạng thái (id → manifest, theo `objects.sources`) vào thư mục asset ngoài git; trên bản chép bỏ đế xám vẽ dưới vật (`objects.strip` nới ngưỡng cho quầng nhạt, `objects.fill_holes` vá lỗ thủng) | 0 · 2 lỗi hồ sơ / thiếu nguồn |
| `py scripts/art/map2d/objects_report.py --scene <cảnh.json> --pack <gói> --out <thư mục>` | in bảng đối tượng × trạng thái của map và `contact-sheet.png` (mọi ảnh đối tượng đúng chỗ trên bản ghép; vật trong khu ẩn chụp lúc khu mở; không vẽ quái) | 0 · 1 thiếu ảnh · 2 lỗi hồ sơ |
| `py scripts/art/map2d/walk.py --pack <gói> --scene <cảnh.json>` | chỉ kiểm đường đi, tính từ lưới trong `scene.json` của gói | 0 · 1 sai · 2 không đọc được |
| `py scripts/art/map2d/terrain.py --scene <cảnh.json> --map <id> --out <gốc tên> [--pack <gói>] [--write\|--check] [--maps <maps.json>]` | sinh địa hình ô 40 px của một map từ khối `walk` (luật ở `terrain_grid.py`: ô đi được khi ≥ 10/16 ô 10 px đi được; chân vật đặc, có `pin_min_rx` ở `blocks` của hồ sơ asset, chặn thêm ô chứa phần lớn chân và ô chứa ≥ 1/5; ảnh của một prop (trường `prop` ở vật) không chặn ô của chính prop đó; ô thò ra chỉ còn dưới 2 ô kề đi được thì chặn), in số đo khớp màu tranh và bề rộng đường, ô đổi, đối tượng rơi vào ô chặn kèm ô đề xuất, kiểm tới được; ghi `<gốc tên>.png` (đối chiếu trên tranh) và `.txt`; có `--pack` thì thêm `-luoi.png` (lưới 40 px trên bản ghép đủ vật) và `-cat-<tên>.png` (phóng 2×). Không `--write` thì không sửa maps.json | 0 · 1 `--check` thấy maps.json khác · 2 lỗi hồ sơ |
| `py scripts/art/map2d/compare.py <gói A> <gói B>` | so `scene.json` và từng PNG (số pixel khác, độ lệch lớn nhất), bỏ `anh-chay/` | 0 bằng · 1 khác · 2 không đọc được |
| `py scripts/art/map2d/place.py --scene <cảnh.json>` | đo chỗ đứng của sinh vật trong `stands`, đề xuất chỗ gần nhất không bị đè; chỉ in, không sửa file | 0 · 1 có con không có chỗ · 2 lỗi hồ sơ |
| `py scripts/art/map2d/review.py --scene <cảnh.json> --pack <gói> --out <thư mục>` | ảnh toàn cảnh `tong-1920/960.png`, `soat-bong/<loại>.png` (mỗi loại vật và quái một ảnh: trái chỉ tông, phải gói), `cau-<n>.png`, và đo mặt cầu phủ bề ngang suối trên mặt nạ nước | 0 · 1 có cầu phủ < 90 % ở một hàng · 2 lỗi hồ sơ |
| `py scripts/art/map2d/tone.py ...` | kiểm tông riêng (MAP_2D_LESSONS §2); thêm `--scene <cảnh.json>` để kiểm cả ảnh đã qua `retouch` của cảnh | 0 · 1 |
| `ANIM_GPU=high npx tsx scripts/art/map2d/trialShot.ts --pack <gói> --out <thư mục> --at <tên>=x,y ... [--landmark <file>] [--strip <tên>=x,y,dx,dy --frames 16 --frameMs 125]` | chụp trang thử 1600×900 (cần dev server cổng 5197); `--strip`: dải khung đánh số đội đi bộ trong `strip_<tên>/`, đồng hồ trang (Playwright) bước đúng `--frameMs` giữa hai khung, `frames.txt` ghi thời điểm và chỗ đội trưởng | 0 · 1 lỗi trang |

`scene.json` có bảng `files` {tên ảnh -> đường dẫn tương đối trong gói} (5 ảnh khung, mọi vật gồm `-vo`, bóng quái); game chỉ lấy đường dẫn từ bảng này.

**Nước suối chảy (U5g2).** Hồ sơ có `walk.water` thì gói có thêm `agua.png` (mặt nền đã nướng, cắt theo mặt nạ nước: màu nước của chính tranh trong đa giác `walk.water` nở 20 px, trừ mặt cầu + bóng cầu trên nước và chỉ phần lõi tối (> 150) của bóng nướng cố định, bóng mờ của bờ trên nước chảy theo nước; mép mềm ~3 px) và mục `water` trong `scene.json`: `file`, `x`, `y`, `w`, `h` (px game), lưới `cell` 48 px (`cols`, `rows`), `cells` (ô có nước) và `flow` (vector chảy đơn vị tại mọi góc ô). Vector chảy = trục cục bộ của dòng nước trong bán kính 144 px, quay về phía hạ lưu: `walk.water_flow` [dx, dy] nếu hồ sơ ghi, không thì từ đầu trên mặt nạ nước xuống đầu dưới. `walk.water_flow` cũng có dạng `{"guide": [dx, dy], "segments": [{"note", "poly", "dir": [dx, dy], "speed", "blend"}]}` (U6b): trong `poly` hướng chảy xoay về `dir` và nhịp thành `speed` (suối = 1), nhạt dần về dòng suối trên `blend` px bên ngoài (thác: chảy xuống, nhanh gấp đôi, nối liền chân thác). Chỗ nhịp trên 1,12 game tự vẽ vệt thác, chỗ nhịp đang giảm từ thác về suối (chân thác) tự có bọt trắng (`logic/map2d/waterFall.ts`), không cần khai thêm; `blend` quyết định vùng bọt dài bao nhiêu. Độ dài vector trong `flow` mang nhịp: `speed / SPEED_MAX` (SPEED_MAX = 2, khớp `waterMotion.ts`); hướng là hướng chảy. Code `scripts/art/map2d/water.py`; game trượt ảnh theo vector (`src/areas/adventure/logic/map2d/water.ts`, `scene/map2d/waterPipeline.ts`). Không đổi ảnh nào khác của gói.

Kiểm đường đi đi theo ô lưới, không dùng hộp chân của game: khe rộng một ô vẫn tính là thông. Vẫn phải đi thử trong
trang thử. Xuất vào thư mục cũ thì ảnh thừa trong `vat/` không bị xóa, chỉ có cảnh báo.

## Hai loại hồ sơ (và hồ sơ tông)

File `.py` không chứa tên asset hay tọa độ của cảnh nào. Tên file asset phải khớp **cả** hồ sơ asset và hồ sơ tông,
thiếu một bên là lỗi.

**Cảnh**, `scenes/<cảnh>.json`. Tọa độ theo px nguồn (`tile_px` = 80 mỗi ô; gói bằng một nửa), riêng `walk` và
`monsters[].block` theo px trong game. Đường dẫn tính từ gốc repo.

| Trường | Nội dung |
|---|---|
| `style`, `asset_profile`, `size`, `tile_px` | tên hồ sơ tông, hồ sơ asset, cỡ cảnh |
| `sources` | `ground` (tranh nền liền), `assets` (thư mục ảnh vật; `file` tính từ đây) |
| `deck` hoặc `decks` (tùy chọn) | mặt cầu nướng vào nền (một, hoặc một danh sách cho nhiều chỗ vượt): `file`, `at`, `water_shadow`; tùy chọn `co_px` (đổi cỡ), `walk_rows` |
| `pieces` | vật: `file`, `chan` (điểm chân), `lop`; tùy chọn `lat`, `nhom`, `co_px` (mặc định cỡ ảnh), `neo_px` (mặc định giữa đáy, cao 8 px), `thu_tu` |
| trạng thái của vật | `an_khi` (lớp phủ ẩn đi khi mở), `chi_hien_khi` (chỉ hiện khi mở), `ban_vo` (ảnh vỡ; `id` phải kết thúc bằng `-<số>`) |
| `stands` | chỗ muốn đứng, cho `place.py`; xếp con to trước. Không vào gói |
| `monsters` | `id` (không trùng), `species` (tùy chọn, mặc định bằng `id`: nhiều con cùng một loài), `picture`, `record` (điểm chân trong ảnh), `tiles`, `feet`, tùy chọn `block`, `lat`. Cảnh không có `stands` thì `place.py` đo chính các con này |
| `corruption`, `light` | vết tha hóa; màu bóng, đốm nắng, lớp chỉnh chung, vũng sáng / sương, tia nắng, tối rìa (mỗi vùng một bộ) |
| `walk` | `cell`, `start`, `areas` (đa giác vẽ theo tranh), `bridges` (đa giác mặt cầu, cộng vào vùng đi), `cuts` (`note`, `poly`: bớt khỏi vùng đi, như lan can cầu, rễ cây), `gates` (`id`, `band`: chặn ở trạng thái đóng, trùng ô cổng của maps.json), `moves` (`id`, `why`, tùy chọn `to`: đối tượng maps.json cần dời dù ô đi được; không có `to` thì tìm ô gần nhất không bị vật che), `review_crops`, `water`, `roads` (`id`, `line`, `min_tiles`) và `water_blue_over_red` (chỉ `terrain.py` đọc), `seal` (tùy chọn: `band`, `mouth_y`, `gap_half_width`, `broken`), `hidden_area`, `earth_red_over_green`, `checks` (`label`, `at`, `closed`, `open`) |

**Asset**, `assets/<vùng>.json`. `assets` là danh sách `match` (mẫu tên file), mẫu khớp **đầu tiên** được dùng:

- `shade`: tên cách tô khối trong `shading.kinds`, hoặc `null`.
- `parts` (tùy chọn): `{"size", "boxes"}` khi một ảnh có nhiều khối rời (vòng đá): mỗi khối được tô sáng tối riêng và
  có bóng riêng (nhóm bóng `stones`: `contact`, `cast`). Hộp đọc trên ảnh chưa lật.
- `shadow.group`: `tree` / `sapling` (cần `roots` = tỷ lệ vùng rễ theo chiều cao, `pool` = [rộng, cao, đậm]), `crown`,
  `seal` (`posts`), `wall` (`offset`), `rail` (đổ lên mặt cầu), `arch` (các vật cùng `nhom` đổ chung một bóng), `mound`,
  `actor`, `none`. Chỉ vật `lop` 2 đổ bóng, trừ `crown` và `rail`.
- `block`: tên hình chặn đường trong `blocks`; bỏ trống là đi qua được.
- Cờ: `crown` (tán che nắng thân cùng `nhom`), `switchable_shadow` (bóng để lớp riêng, game bật tắt), `pickup`
  (không bóng, không tính là vật cản khi xếp chỗ).
- Quái: mẫu `quai/<id>.png` với `monster_shadow` (`type` là `pool` hoặc `ellipse`).

**Tông**, `styles/<vùng>.json`: xem MAP_2D_LESSONS §2.

### Hoàn thiện tùy chọn của một cảnh (`dress.py`, `tone.retouch`)

Cảnh không khai các trường này thì xuất ra như cũ (góc thử không dùng).

| Trường | Việc |
|---|---|
| `retouch` {file: {`soften_lines`, `greens`, `balance`, `bodies`}} | xử lý thêm sau bước đồng bộ tông: làm mềm viền, hạ bão hòa màu xanh, cân màu; `bodies` bỏ đế nhạt vẽ dưới từng khối, dời / đổi cỡ / bỏ từng khối (phá thế xếp đều như icon). Sau đó `parts.boxes` trong hồ sơ asset phải bằng `info["boxes"]` của ảnh kết quả |
| vật `bong_roi` {`offset`, `blur`, `strength`, `rgb`} | bóng mềm nằm trong chính ảnh vật (đi theo vật khi bị ẩn; dùng cho lớp 4, vật nằm sát đất) |
| vật `vien_nuoc` (thêm `ring`, `ring_rgb`, `ring_strength`) | mép tiếp nước: bóng lệch và viền sáng mỏng |
| vật `bong` {`group`, ...} | công thức bóng đất riêng cho vật đó; `wall` nhận thêm `strength`, `sweep` (dải bóng liền từ chân), `fade` (nhạt dần về đầu xa), `cast` {`strength`, `kx`, `ky`, `dx`} (tường quay ra người xem đổ cả bóng đỉnh tường xuống đất) |
| cầu `end_shadow` [{`offset`, `blur`, `strength`, `on`}] | bóng tiếp đất quanh hai đầu cầu; `"on": "land"` giữ bóng khỏi mặt nước (trên nước đã có `water_shadow`) |
| cầu `end_blend` {`width`, `seed`, `sides`} | hai đầu ván nhạt dần vào đất theo một dải mép lởm chởm, không cắt thẳng trên đường |
| `light.ground_light` {`canopy`, tùy chọn `contrast`, `sun`} | bóng tán của cây thật đổ xuống dưới-phải; `sun` (mảng nắng tại chỗ khai) không dùng ở đất trống: không có tán phía trên thì đọc như vết bẩn (MAP_2D_LESSONS §4) |
| `light.creature` + quái `pop` | quái chỉ nhận `overlay` phần lớp phủ (tính trước lớp `sang`, `toi-ria` tại chỗ đứng) và có viền sáng / tối riêng (`edge_soft` {`smooth`, `dark_blur`, `rim_blur`}: viền theo alpha mềm, không thành mép răng cưa). Chỉ đúng khi quái đứng yên đúng chỗ |
| `light.bleed_edges` | vật tràn khung không bị nướng đen phần ngoài (nếu không, thu nhỏ kéo dải tối vào mép gói) |

Lớp 4 được trang thử xếp theo `y` (bỏ qua `thu_tu`): muốn vật nằm trên lớp phủ thì cho lớp phủ `y` nhỏ hơn và bù `neo_px`.

## Gói của một map: vật có trạng thái (`objects.py`)

Cảnh có khối `objects` (`map` = id map; `sources`, `looks`, `use`, `contact`; trường ghi ở đầu `objects.py`) thì gói thêm
`mapId` và `objects: [{kind, id, state, file, chan, ax, ay, w, h, lop}]` (`file` = tên ảnh trong bảng `files`, px game).
Đối tượng và vị trí lấy từ `content/adventure/maps.json`; hồ sơ chỉ nói trông thế nào. Thiếu đối tượng / trạng thái là
lỗi hồ sơ (mã 2, không ghi gì). Vật mốc đã là một vật của cảnh thì khai `{"piece": <id>}` và dùng lại ảnh của nó. Ảnh
vật không nướng vào nền (kể cả bóng chân) và không đổi lưới đi; ảnh tràn mép gói được dời vào trong. Bảng trạng thái:
`STATES` ở `objects.py` = `REQUIRED_STATES` ở `src/areas/adventure/logic/map2d/bind.ts` (game từ chối gói thiếu).
Cảnh không có `objects` (góc thử) xuất ra như cũ.

## Thêm map mới

1. Có tranh nền liền, ảnh vật rời và dáng map của quái (MAP_2D_LESSONS §1).
2. Chép `styles/forest.json` và `assets/forest.json` nếu là vùng mới; thêm mẫu tên cho mọi asset mới ở cả hai.
3. Chạy `tone.py` trên thư mục asset cho đến khi không còn file lỗi.
4. Chép một cảnh trong `scenes/`, sửa `sources`, `pieces`, `monsters`, `light`, `corruption`, `walk`. Đa giác vùng đi
   được vẽ theo tranh đã vẽ; `walk.checks` phải có mọi khu tới được và mọi khu đang khóa.
5. Chạy `place.py`, chép chỗ đứng đạt vào `monsters[].feet` (và `block`).
6. Chạy `export.py`, rồi `review.py`; xem `di-duoc-xem.png`, ảnh toàn cảnh, ảnh soát bóng, rồi mở `/tools/map2d/trial.html?pack=<đường dẫn gói trong repo>`.

## Ánh sáng theo khu và bóng quái (decision 103)

- `lights.json` (đọc bởi `lights.py`): mọi con số ánh sáng theo khu, `maps` ghi đè từng map (hang / hầm dùng khu `cave`). Ý nghĩa từng trường ở `note` đầu file. Chỉ áp trong bộ nhớ khi xuất nên chạy lại ra cùng kết quả.
- Thứ tự nền: tranh → cầu → `grade` → `relief.py` (bóng dưới vách, mép hứng sáng) → bóng của vật (nhân `shadow.tint`) → quầng đèn. Bóng nằm **sau** `grade`, nếu không độ tương phản đẩy kênh yếu về 0 và bóng thành đỏ mận. `tint`: G ≥ R − 0,05, B ≥ G − 0,05 (tính trên 255).
- `shade.py` → `modelled`: nặn khối từng vật theo nắng trên-trái, tự tăng đến khi nửa sáng hơn nửa tối `halves`. `lights.rows`: ba hàng trước / giữa / sau theo phần bị vật đứng trước che, không theo tọa độ y.
- `shadows.hug`: viền tiếp xúc ôm hết mép dưới của vật, kể cả mép chéo.
- `creature.py`: danh sách quái theo `maps.json` (loài = con đầu dòng pool đầu), ảnh và **hướng vẽ gốc** (`drawn`) ở `mocks/creatures.json`; lật khi `drawn` khác `face`, trước khi tô khối. Loài bay, loài nằm bằng thân (`lying`) và chân đặt tay ở `assets/adventure.json` → `creatures`. Soát mắt: `python scripts/art/map2d/creature.py --sheet <thư mục>` (kèm `bang.md`).
- Ảnh `bong-<quái>` là sắc bóng + alpha, game vẽ MULTIPLY; `scene.json` có thêm `shadowTint`, `glows` và `monsters[].flipped` (ảnh trong gói đã lật so với ảnh gốc của loài).
- `follow_mock.py` tự dời vật mốc / vật đặt tay che quá 1/3 thân quái và không rải gì đè lên quái; quái đứng dưới tấm che khu ẩn thì chỉ báo ra (chỗ đứng ở `maps.json`).
- Rừng Sâu xuất bằng `repack.py ... map_forest_deep` (lấy `scenes/forest_deep.json`, nguồn ảnh theo `map_forest_deep/forest_deep.json` cạnh gói sống).

## Rừng Sâu trọn map (`scenes/forest_deep.json`)

Ảnh đối tượng (rương, cổng, lối ra, portal, suối, NPC, bia) cũng ở thư mục asset đó, chép lại bất cứ lúc nào bằng
`py scripts/art/map2d/copy_objects.py --scene scripts/art/map2d/scenes/forest_deep.json` (chạy trước `tone.py` /
`export.py`; chỉ ghi đè file nó liệt kê). Kiểm tông: thêm `--scene` cho `tone.py` (cảnh có `retouch`). Export khoảng 3 phút.

Ảnh vật ở `art_inbox/.codex/map-2d/rung-sau-asset/` (ngoài git): chép từ `chang-2/asset/` các nhóm `cay_ bui_ da_
lau_say_ la_sen_ hoa_thap_ soi_ goi_y_ phu_khu_an cau_ cong_ kho_vach_`, thêm
`public/assets/props/adventure_map/adv_map_forest_landmark_stone_ring.png` (vật mốc, ảnh tạm). Không chép `nen_*`, `vien_*`
(ô ảnh đất, đoạn viền), `bo_dat_*` (gờ rời) và `phong_an_*` (cổng là vật có trạng thái của game). Gói:
`art_inbox/.codex/map-2d/rung-sau-goi/`. Quái trong gói chỉ để xem. `walk` vẽ theo tranh; đối chiếu với maps.json:
`py scripts/art/map2d/terrain.py --scene scripts/art/map2d/scenes/forest_deep.json --map map_forest_deep --out art_inbox/.codex/map-2d/rung-sau-goi/doi-chieu`
(`--check` / `--write`). `terrain_grid.py` (luật lưới 40 px), `terrain_report.py` (đối tượng, tới được) và `terrain_views.py` (số đo, ảnh) là phần của nó.

Cảnh này dùng các trường hoàn thiện tùy chọn ở trên.

Trang thử hiện còn lấy ảnh đội từ thư mục của góc thử.
