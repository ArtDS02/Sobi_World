# Vực Sạt Lở (`map_turtle_slide`)

Khu **Đảo Mai Rùa** · 72 × 40 ô · tha hóa 55% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Vực Sạt Lở, khu thử thách: vực chéo chẻ đôi map, đường gấp khúc xuống bốn bậc thềm phía tây, một cầu dài sang đông. Vật mốc: cột mốc nghiêng.

**Không khí khu:** đảo trên lưng rùa đá khổng lồ: đất đỏ son, đá phiến vảy lớn như mảng mai, cỏ thấp xanh ô liu; nắng trưa ấm, bụi đá nhẹ.

**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_turtle_slide.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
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
| xanh ngọc (nằm trong nước) | chỗ đặt cầu / ván (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

- **mép bắc, cột 0–55:** giáp **Sống Lưng Rùa** (`map_turtle_ridge`). Ô nước (cột) không. Ô đường (cột) 30–34. Nối đường sang đúng dải ô trên.
- **mép đông:** ngoài đại bản đồ (vùng chưa khám phá). Khối gờ mai đá sẫm, khe nứt sâu giữa các mảng vảy kín, trừ lối ra ghi ở dưới.
- **mép nam:** ngoài đại bản đồ (vùng chưa khám phá). Khối gờ mai đá sẫm, khe nứt sâu giữa các mảng vảy kín, trừ lối ra ghi ở dưới.
- **mép tây, hàng 0–39:** giáp **Hốc Hóa Thạch** (`map_turtle_fossil`). Ô nước (hàng) không. Ô đường (hàng) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_turtle_ridge` (trail) | 30, 0 (4×1) | đường đất chạm mép |
| chỗ đặt cầu | 41–45, 22–26 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| khu ẩn (rock) | 6, 18 (6×4) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Cột mốc nghiêng | 60, 32 (3×5) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |
| sân subboss | quanh 62, 28 (bán kính 3 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| sân mutant | quanh 26, 13 (bán kính 2 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 26, 3 | nền phẳng |
| suối hồi | 14, 22 | nền phẳng 1 ô quanh |
| bia kể chuyện | 30, 5 | nền phẳng 1 ô quanh |
| bia kể chuyện | 58, 30 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 72:40 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4608 × 2560** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_turtle_slide/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4608.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
