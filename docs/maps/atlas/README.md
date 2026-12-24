# Đại bản đồ Adventure (bản nháp)

Chủ dự án yêu cầu ngày 2026-12-05: ghép các map thành một tấm bản đồ lớn thì phải thấy lối đi liên kết. Thư mục này
đặt mọi map mặt đất lên **một lưới ô chung** và nắn lối ra để hai map kề nhau nối đúng ô
(`MAP_2D_STANDARD.md` luật 12).

| File | Nội dung |
|---|---|
| `world_atlas.json` | vị trí từng map trên lưới chung (`maps`), các cặp nối và dải ô chung (`links`), tầng dưới đất (`underground`), báo cáo số ô đổi |
| `maps_draft.json` | terrain, lối ra, điểm xuất hiện **đề xuất** và cổng nháp của map cũ đã nắn (+ lối ra thêm vào map cũ cho map mới) |
| `maps_new.json` | các **map mới** (đủ trường `mapSchema`), sinh từ `plans/*.json` bằng `newmaps.py` |
| `landmarks_new.json` | vật mốc (khối `#` có nhãn) của từng map mới |
| `plans/<khu>.json` | **đầu vào viết tay**: hình, lối ra và đối tượng từng map mới (đổi ở đây, không sửa `maps_new.json`) |

## Đã chốt

- **Rừng Sâu giữ nguyên** (map chuẩn, đã duyệt): mọi map khác xếp quanh nó.
- Map dưới đất (Mỏ Quặng, Đường Hầm Cổ, Hầm Mộ Rune) là tầng riêng, giữ bố cục cũ, nối qua miệng hầm.
- `content/adventure/maps.json` **chưa đổi**. Bản nháp chỉ áp vào game theo từng map, khi map đó được dựng 2D (cùng bước
  `terrain.py` của `MAP_2D_STANDARD.md` §5), để không đổi gameplay của map chưa có tranh mới.

## Chạy lại

```
py scripts/art/map2d/atlas.py
npx tsx scripts/maps/atlasCheck.ts --draft
py scripts/art/map2d/blockout.py --out <thư mục> --draft docs/maps/atlas/maps_draft.json --atlas docs/maps/atlas/world_atlas.json
```

- `atlas.py`: vị trí map (`POS`) và chỗ đặt lối ra ép tay (`OVERRIDE`) nằm đầu file. Đóng miệng lối ra cũ, mở lối ra
  mới ở dải ô chung, đào đường nối (A*) vào vùng đi được, nối tiếp sông, dung nham qua mép.
- `atlasCheck.ts`: chạy `mapIssues` của game trên map thật (`maps.json`); thêm `--draft` thì chạy trên bản nháp (map đã vào game chỉ sửa ở `maps.json` nên bản nháp cũ hơn), chỉ báo lỗi **mới** so với map hiện tại. Kết quả hiện tại:
  không có lỗi mới.
- `blockout.py --atlas`: sơ đồ từng map theo bản nháp và `atlas.png` (mọi map trên lưới chung, dấu vàng ở chỗ nối).

## Map mới (đang dựng theo đơn vị, `docs/agent-loop/new-map-layouts/design.md`)

Bố cục nháp của 23 map mới (4 khu mới + 3 map khu cũ). Không đổi `content/`. Chỉ áp vào game sau khi chủ dự án duyệt từng map.

```
py scripts/art/map2d/atlas.py && py scripts/art/map2d/newmaps.py && py scripts/art/map2d/widen.py && npx tsx scripts/maps/atlasCheck.ts --draft
py scripts/art/map2d/newmaps_metrics.py --report <thư mục>/metrics.json
py scripts/art/map2d/blockout.py --out <thư mục> --draft docs/maps/atlas/maps_draft.json --new docs/maps/atlas/maps_new.json --atlas docs/maps/atlas/world_atlas.json --sheet
```

- `plans/*.json`: mỗi map có `shapes` (vẽ theo thứ tự lên nền `#`: rect, ellipse, ring, outline, road, river, plateau, steps),
  `exits` (cạnh + ô giữa `at`; lối ra rộng 4 ô, miệng 5 ô, phễu `,` 5×3; bên kia của link tự sinh cùng ô lưới chung), `spawn`,
  `portal`, `landmark` (khối `#`), `objects` (ô tay; công cụ dời về ô đi được gần nhất và báo nếu dời quá 2 ô).
  Lối ra tới map chưa vẽ (ví dụ Thành Đèn Tắt) được bỏ qua và báo `target not drawn yet`; khi plan của map đích có mặt thì tự nối.
- `newmaps.py`: vẽ, nối, ghi 4 file (`maps_new`, `landmarks_new`, `world_atlas`, `maps_draft`); chạy lại ra y hệt. Phải chạy sau `atlas.py`.
- `widen.py` (sau `newmaps.py`, U6 "sơ đồ vẽ được", design §G): nở mọi map cũ trừ Rừng Sâu (kể cả Mỏ Quặng, Đường Hầm Cổ,
  Hầm Mộ Rune, được thêm vào `maps_draft.json`): miệng lối ra 5 ô + phễu 5×3, đường hộp 5×5 từ spawn tới mọi lối ra và
  elite / boss / subboss, ô "mỏng" (không nằm trong hộp 4×4 đi được) nở thành hộp 4×4. Chỉ ăn `#` (cầu nở trên nước; vách giữ nguyên, chỉ
  đường 5 ô cắt một dải bậc qua vách, gọt ≤ 3 ô bờ khi nước còn ≥ 2 ô, không thì bắc cầu), không đụng viền ngoài, cover, không nối hai
  vùng mà cổng ngăn. Rồi `seams.py` khớp nước ở mép chung mọi cặp map kề (cùng loại nước: khớp từng ô; khác loại: bịt 2 ô; Rừng
  Sâu khóa, map kề theo nó). Lối ra rộng 4 ô (link với Rừng Sâu giữ 3 ô của nó).
- `widen_water.py` (luật nước của `widen.py`, U6 v2): mỗi khối nước / dung nham giữ ≥ 60 % ô gốc; cầu mới bắc trên nước không dài
  quá 6 ô theo dòng chảy (lối ván gốc dọc bờ không tính); sông (khối dài, rộng trung bình ≤ 6) giữ một quãng ≥ 6 dòng không cầu (hoặc
  quãng dài nhất map gốc có). `EDITS` = sửa tay trước khi nở, ô sửa không đổi nữa: `block` (cột 4×4 Hầm Mộ), `water` (suối Thác
  Nước chảy xuống mép Nam đúng cột sông Rừng Sâu, lưỡi dung nham Chân Núi chảy qua đường), `dry`, `keep` (giữ nước mở: 2 kênh của
  Rạn San Hô, dung nham Mỏ Quặng cạnh 2 chỗ qua).
- `newmaps_metrics.py` in thêm C12 (miệng lối ra ≥ 5 + phễu 5×3, rect bằng link), C13 (ô mỏng ≤ 10 %, cầu ≥ 4 ô ngang),
  C14 (nước mép chung) cho mọi map trừ Rừng Sâu và C5 cho map cũ (`newmaps_paintable.py`).
- `newmaps_metrics.py` + `atlasCheck.ts`: các kiểm §C (tới được, đường chính 5 ô, tỷ lệ đi được, địa hình nhấn, đếm đối tượng,
  khác nhau Jaccard < 0,5, link cùng ô lưới chung, vật mốc); thoát mã 1 khi một kiểm hỏng.
- `blockout.py --new`: `so-do/<map>.png` là ảnh cho họa sĩ vẽ tranh nền: vật mốc và cầu là ảnh rời đặt sau, nên ô vật mốc vẽ
  là đất phẳng, ô cầu `=` vẽ là nước, không nhãn, không khung. Ảnh duyệt (`so-do-kiem/`, `sheet.png`, `atlas.png`): cầu màu gỗ,
  vật mốc khối hồng có nhãn tên, dấu vàng ở lối nối; `atlas.png` có thêm map mới (viền màu riêng mỗi khu mới), `--sheet` ghép
  `sheet.png`. `plateau` nhận `regs` (hợp nhiều ellipse / rect, viền `F` gấp khúc).

## U7 — kiểm cổ đường trước khi vẽ

Chuỗi trên là chuỗi đầy đủ. Chạy hai lượt vào cùng thư mục và so MD5 cả JSON lẫn PNG. Chạy thêm
`py art_inbox/agent-loop/new-map-layouts/paintable_probe.py .` và `npm run check`.

- Có 41 id sẵn có. Rừng Sâu lấy từ content, ba địa hình khóa còn lại lấy từ `locked_terrain.json` (mốc U6).
  Không chép đè tranh hoặc ảnh tham chiếu đã chốt. 37 map còn lại chạy U7 ngay trong `widen.py`.
- `necks.py` nắn miệng lối, khép dải cụt và nở các nhánh nối. `newmaps_finish.py` đặt bãi đất hai đầu cầu, khớp
  mép trước cửa hầm, nắn cổng theo cổ đường và kiểm lại nước sau toàn bộ thay đổi. `atlasCheck.ts` đọc cả cổng nháp.
- `newmaps_necks.py` đo C15–C19, tính cả ô cổng, kiểm đường qua hộp 5×5 đến lối ra, cổng dịch chuyển và nhóm chính,
  đo từng mặt cầu cùng hai bãi đất, so mọi đoạn mép và kiểm suối Thác Rêu liên tục. C14 và probe dùng tranh Rừng Sâu ở
  đúng ba cột 38–40 thay cho viền chặn hàng 0. C19 vẫn bắt buộc nước chạm cả ba cột ở Thác Rêu.
- `blockout.py` kiểm tâm ô cầu và nước chạm mép trên cả hai bản xuất của 37 map mở. Nếu mất ô, tự giảm độ làm mềm cho nước và cầu rồi kiểm lại.
- `blockout.py` chỉ đánh sọc và ghi “phụ” trên ảnh kiểm. Chép ảnh sinh ra vào `A-map/` trừ bốn map khóa,
  rồi chạy `py art_inbox/.codex/tron-bo-adventure/cong-cu/tao_map_md.py` để có số hàng/cột thực ở mỗi mép.

## Thêm map vào đại bản đồ

Map cũ: xếp vào `POS` của `atlas.py`, chạy lại ba lệnh trên. Map mới: viết `plans/<khu>.json`, chạy `newmaps.py`.
