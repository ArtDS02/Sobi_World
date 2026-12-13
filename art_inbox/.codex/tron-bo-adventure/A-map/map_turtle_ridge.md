# Sống Lưng Rùa (`map_turtle_ridge`)

Khu **Đảo Mai Rùa** · 64 × 36 ô · tha hóa 25% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Sống Lưng Rùa: cao nguyên sống lưng chạy dọc map, lên xuống bằng bậc; dải biển nông phía bắc. Vật mốc: đầu rùa đá.

**Không khí khu:** đảo trên lưng rùa đá khổng lồ: đất đỏ son, đá phiến vảy lớn như mảng mai, cỏ thấp xanh ô liu; nắng trưa ấm, bụi đá nhẹ.

**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_turtle_ridge.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `ket-qua/khu-moi/dao_mai_rua/khoa-phong-cach.png` (vẽ ở giai đoạn 5, phải có trước khi vẽ map này) | **bảng màu, chất đất và cách vẽ chỗ đi / chặn / nước** đã chốt của khu | không lấy bố cục (tranh khóa chỉ một màn hình) |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xanh ô liu nhạt | cao nguyên, nền cao hơn | được |
| cam | dốc / bậc đất đá lên xuống cao nguyên | được |
| nâu đậm | vách, mép đứng của cao nguyên (mặt đứng thấy được) | không |
| nâu đỏ sẫm | gờ mai đá sẫm, khe nứt sâu giữa các mảng vảy (vật cao đặt sau thành ảnh riêng) | không |
| xanh ngọc | biển nông xanh ngọc giữa các mảng đảo | không |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

- **mép bắc, cột 0–51:** giáp **Thành Chìm** (`map_coast_sunken`). Ô nước (cột) 0. Ô đường (cột) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.
- **mép đông, hàng 4–30:** giáp **Ngọn Cây Mai** (`map_turtle_crown`). Ô nước (hàng) 4–12, 23–30. Ô đường (hàng) 18–22. Nối đường sang đúng dải ô trên.
- **mép nam, cột 0–7:** giáp **Hốc Hóa Thạch** (`map_turtle_fossil`). Ô nước (cột) không. Ô đường (cột) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.
- **mép nam, cột 8–63:** giáp **Vực Sạt Lở** (`map_turtle_slide`). Ô nước (cột) không. Ô đường (cột) 38–42. Nối đường sang đúng dải ô trên.
- **mép tây, hàng 0–35:** giáp **Bờ Mai Nứt** (`map_turtle_shore`). Ô nước (hàng) 0–4. Ô đường (hàng) 8–12. Nối đường sang đúng dải ô trên.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_turtle_shore` (trail) | 0, 8 (1×4) | đường đất chạm mép |
| lối ra → `map_turtle_crown` (trail, khóa sau trùm) | 63, 18 (1×4) | đường đất chạm mép |
| lối ra → `map_turtle_slide` (trail) | 38, 35 (4×1) | đường đất chạm mép |
| cổng nguyên tố EARTH | 3, 23 (5×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (canopy) | 8, 26 (8×6) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Đầu rùa đá ngủ | 52, 2 (7×4) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |
| cổng dịch chuyển | 3, 13 | nền phẳng |
| suối hồi | 6, 21 | nền phẳng 1 ô quanh |
| bia kể chuyện | 47, 6 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 64:36 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4096 × 2304** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_turtle_ridge/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4096.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
