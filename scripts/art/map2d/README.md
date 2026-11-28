# Công cụ dựng gói map 2D nhiều lớp (Pillow)

Đọc `docs/maps/MAP_2D_LESSONS.md` trước. Chạy từ gốc repo. Gói xuất ra chơi thử bằng `tools/map2d/`.

## Lệnh

| Lệnh | Việc | Mã thoát |
|---|---|---|
| `py scripts/art/map2d/export.py --scene <cảnh.json> --out <thư mục>` | xuất gói (tông → lật → tô khối → chỉnh chung, mọi trạng thái của vật), rồi kiểm đường đi; góc thử mất khoảng 70 s | 0 xong · 1 đã xuất nhưng đường đi sai · 2 lỗi hồ sơ / thiếu nguồn (không ghi gì) |
| `py scripts/art/map2d/walk.py --pack <gói> --scene <cảnh.json>` | chỉ kiểm đường đi, tính từ lưới trong `scene.json` của gói | 0 · 1 sai · 2 không đọc được |
| `py scripts/art/map2d/compare.py <gói A> <gói B>` | so `scene.json` và từng PNG (số pixel khác, độ lệch lớn nhất), bỏ `anh-chay/` | 0 bằng · 1 khác · 2 không đọc được |
| `py scripts/art/map2d/place.py --scene <cảnh.json>` | đo chỗ đứng của sinh vật trong `stands`, đề xuất chỗ gần nhất không bị đè; chỉ in, không sửa file | 0 · 1 có con không có chỗ · 2 lỗi hồ sơ |
| `py scripts/art/map2d/tone.py ...` | kiểm tông riêng (MAP_2D_LESSONS §2) | |

`scene.json` có bảng `files` {tên ảnh -> đường dẫn tương đối trong gói} (5 ảnh khung, mọi vật gồm `-vo`, bóng quái); game chỉ lấy đường dẫn từ bảng này.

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
| `deck` (tùy chọn) | mặt cầu nướng vào nền: `file`, `at`, `water_shadow` |
| `pieces` | vật: `file`, `chan` (điểm chân), `lop`; tùy chọn `lat`, `nhom`, `co_px` (mặc định cỡ ảnh), `neo_px` (mặc định giữa đáy, cao 8 px), `thu_tu` |
| trạng thái của vật | `an_khi` (lớp phủ ẩn đi khi mở), `chi_hien_khi` (chỉ hiện khi mở), `ban_vo` (ảnh vỡ; `id` phải kết thúc bằng `-<số>`) |
| `stands` | chỗ muốn đứng, cho `place.py`; xếp con to trước. Không vào gói |
| `monsters` | `id`, `picture`, `record` (điểm chân trong ảnh), `tiles`, `feet`, `block` |
| `corruption`, `light` | vết tha hóa; màu bóng, đốm nắng, lớp chỉnh chung, vũng sáng / sương, tia nắng, tối rìa (mỗi vùng một bộ) |
| `walk` | `cell`, `start`, `areas` (đa giác vẽ theo tranh), `seal` (tùy chọn: `band`, `mouth_y`, `gap_half_width`, `broken`), `hidden_area`, `earth_red_over_green`, `checks` (`label`, `at`, `closed`, `open`) |

**Asset**, `assets/<vùng>.json`. `assets` là danh sách `match` (mẫu tên file), mẫu khớp **đầu tiên** được dùng:

- `shade`: tên cách tô khối trong `shading.kinds`, hoặc `null`.
- `shadow.group`: `tree` / `sapling` (cần `roots` = tỷ lệ vùng rễ theo chiều cao, `pool` = [rộng, cao, đậm]), `crown`,
  `seal` (`posts`), `wall` (`offset`), `rail` (đổ lên mặt cầu), `arch` (các vật cùng `nhom` đổ chung một bóng), `mound`,
  `actor`, `none`. Chỉ vật `lop` 2 đổ bóng, trừ `crown` và `rail`.
- `block`: tên hình chặn đường trong `blocks`; bỏ trống là đi qua được.
- Cờ: `crown` (tán che nắng thân cùng `nhom`), `switchable_shadow` (bóng để lớp riêng, game bật tắt), `pickup`
  (không bóng, không tính là vật cản khi xếp chỗ).
- Quái: mẫu `quai/<id>.png` với `monster_shadow` (`type` là `pool` hoặc `ellipse`).

**Tông**, `styles/<vùng>.json`: xem MAP_2D_LESSONS §2.

## Thêm map mới

1. Có tranh nền liền, ảnh vật rời và dáng map của quái (MAP_2D_LESSONS §1).
2. Chép `styles/forest.json` và `assets/forest.json` nếu là vùng mới; thêm mẫu tên cho mọi asset mới ở cả hai.
3. Chạy `tone.py` trên thư mục asset cho đến khi không còn file lỗi.
4. Chép một cảnh trong `scenes/`, sửa `sources`, `pieces`, `monsters`, `light`, `corruption`, `walk`. Đa giác vùng đi
   được vẽ theo tranh đã vẽ; `walk.checks` phải có mọi khu tới được và mọi khu đang khóa.
5. Chạy `place.py`, chép chỗ đứng đạt vào `monsters[].feet` (và `block`).
6. Chạy `export.py`, xem `di-duoc-xem.png`, rồi mở `/tools/map2d/trial.html?pack=<đường dẫn gói trong repo>`.

Trang thử hiện còn lấy ảnh đội từ thư mục của góc thử và giả định có một phong ấn.
