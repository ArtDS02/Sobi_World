# Đại bản đồ Adventure (bản nháp)

Chủ dự án yêu cầu ngày 2026-12-05: ghép các map thành một tấm bản đồ lớn thì phải thấy lối đi liên kết. Thư mục này
đặt mọi map mặt đất lên **một lưới ô chung** và nắn lối ra để hai map kề nhau nối đúng ô
(`MAP_2D_STANDARD.md` luật 12).

| File | Nội dung |
|---|---|
| `world_atlas.json` | vị trí từng map trên lưới chung (`maps`), các cặp nối và dải ô chung (`links`), tầng dưới đất (`underground`), báo cáo số ô đổi |
| `maps_draft.json` | terrain, lối ra, điểm xuất hiện **đề xuất** của 14 map mặt đất đã nắn |

## Đã chốt

- **Rừng Sâu giữ nguyên** (map chuẩn, đã duyệt): mọi map khác xếp quanh nó.
- Map dưới đất (Mỏ Quặng, Đường Hầm Cổ, Hầm Mộ Rune) là tầng riêng, giữ bố cục cũ, nối qua miệng hầm.
- `content/adventure/maps.json` **chưa đổi**. Bản nháp chỉ áp vào game theo từng map, khi map đó được dựng 2D (cùng bước
  `terrain.py` của `MAP_2D_STANDARD.md` §5), để không đổi gameplay của map chưa có tranh mới.

## Chạy lại

```
py scripts/art/map2d/atlas.py
npx tsx scripts/maps/atlasCheck.ts
py scripts/art/map2d/blockout.py --out <thư mục> --draft docs/maps/atlas/maps_draft.json --atlas docs/maps/atlas/world_atlas.json
```

- `atlas.py`: vị trí map (`POS`) và chỗ đặt lối ra ép tay (`OVERRIDE`) nằm đầu file. Đóng miệng lối ra cũ, mở lối ra
  mới ở dải ô chung, đào đường nối (A*) vào vùng đi được, nối tiếp sông, dung nham qua mép.
- `atlasCheck.ts`: chạy `mapIssues` của game trên bản nháp; chỉ báo lỗi **mới** so với map hiện tại. Kết quả hiện tại:
  không có lỗi mới.
- `blockout.py --atlas`: sơ đồ từng map theo bản nháp và `atlas.png` (mọi map trên lưới chung, dấu vàng ở chỗ nối).

## Thêm map mới

Xếp map vào `POS` của `atlas.py`, cho cạnh chung với hàng xóm, chạy lại cả ba lệnh, xem `atlas.png`, rồi mới làm sơ đồ
và prompt tranh nền. 23 map mới của bản đề xuất (`docs/ADVENTURE_STORY_MAP_PROPOSAL.md` §4) chưa có bố cục nên chưa
có trên đại bản đồ.
