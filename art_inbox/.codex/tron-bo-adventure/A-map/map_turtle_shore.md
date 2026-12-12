# Bờ Mai Nứt (`map_turtle_shore`)

Khu **Đảo Mai Rùa** · 64 × 36 ô · tha hóa 20% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Map đầu của Đảo Mai Rùa, vào từ Vịnh Đắm Tàu. Đường W→E chữ Z qua 2 kênh biển dọc bằng 2 cầu; khe nứt quanh 3 mảng mai. Vật mốc: mảng mai nứt.

**Không khí khu:** đảo trên lưng rùa đá khổng lồ: đất đỏ son, đá phiến vảy lớn như mảng mai, cỏ thấp xanh ô liu; nắng trưa ấm, bụi đá nhẹ.

**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_turtle_shore.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `ket-qua/khu-moi/dao_mai_rua/khoa-phong-cach.png` (vẽ ở giai đoạn 5, phải có trước khi vẽ map này) | **bảng màu, chất đất và cách vẽ chỗ đi / chặn / nước** đã chốt của khu | không lấy bố cục (tranh khóa chỉ một màn hình) |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| nâu đậm | vách, mép đứng của cao nguyên (mặt đứng thấy được) | không |
| nâu đỏ sẫm | gờ mai đá sẫm, khe nứt sâu giữa các mảng vảy (vật cao đặt sau thành ảnh riêng) | không |
| xanh ngọc | biển nông xanh ngọc giữa các mảng đảo | không |
| xanh ngọc (nằm trong nước) | chỗ đặt cầu / ván (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

- **mép bắc, cột 0–43:** giáp **Rạn San Hô** (`map_coast_reef`). Không có lối qua: mép kín, nhưng chất đất, cây, đá ở dải mép phải liền với bên kia.
- **mép bắc, cột 44–63:** giáp **Thành Chìm** (`map_coast_sunken`). Không có lối qua: mép kín, nhưng chất đất, cây, đá ở dải mép phải liền với bên kia.
- **mép đông, hàng 0–35:** giáp **Sống Lưng Rùa** (`map_turtle_ridge`). Lối nối ở hàng 8–11: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép nam, cột 0–63:** giáp **Hốc Hóa Thạch** (`map_turtle_fossil`). Lối nối ở cột 12–15: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép tây, hàng 0–35:** giáp **Vịnh Đắm Tàu** (`map_coast_cove`). Lối nối ở hàng 15–18: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_coast_cove` (trail) | 0, 15 (1×4) | đường đất chạm mép |
| lối ra → `map_turtle_ridge` (trail, khóa sau trùm) | 63, 8 (1×4) | đường đất chạm mép |
| lối ra → `map_turtle_fossil` (trail) | 12, 35 (4×1) | đường đất chạm mép |
| chỗ đặt cầu | 40–44, 8–12 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 16–20, 15–19 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố WATER | 30, 28 (4×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (rock) | 52, 21 (7×6) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Mảng mai nứt | 31, 6 (4×5) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |
| cổng dịch chuyển | 5, 21 | nền phẳng |
| suối hồi | 7, 24 | nền phẳng 1 ô quanh |
| NPC | 27, 24 | nền phẳng 1 ô quanh |
| bia kể chuyện | 29, 12 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 64:36 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4096 × 2304** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_turtle_shore/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4096.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
