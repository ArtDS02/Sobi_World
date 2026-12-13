# Quần Đảo Neo Xích (`map_storm_isles`)

Khu **Đỉnh Giông Trôi** · 64 × 36 ô · tha hóa 45% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Quần Đảo Neo Xích: sáu đảo nổi nối hình chữ Y bằng cầu, ít đất nhất khu. Vật mốc: tảng núi trôi neo xích.

**Không khí khu:** mảnh núi granit xám xanh treo trên biển mây, cỏ gió ngả, sỏi bạc; trời xám chì, ánh sét vàng nhạt rất xa.

**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_storm_isles.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `ket-qua/khu-moi/dinh_giong/khoa-phong-cach.png` (vẽ ở giai đoạn 5, phải có trước khi vẽ map này) | **bảng màu, chất đất và cách vẽ chỗ đi / chặn / nước** đã chốt của khu | không lấy bố cục (tranh khóa chỉ một màn hình) |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xám lam | vách mảnh núi, mép gãy lởm chởm (vật cao đặt sau thành ảnh riêng) | không |
| trắng xám | biển mây bên dưới (không đi được): sáng, mềm, thấy đáy mây xa | không |
| trắng xám (nằm trong nước) | chỗ đặt cầu / ván (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

- **mép bắc, cột 0–63:** giáp **Bến Gió Lên** (`map_storm_landing`). Ô nước (cột) 0–31, 37–62. Ô đường (cột) 32–36. Nối đường sang đúng dải ô trên.
- **mép đông, hàng 0–3:** giáp **Đèo Gió** (`map_mountain_pass`). Ô nước (hàng) không. Ô đường (hàng) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.
- **mép nam, cột 0–63:** giáp **Cột Thu Lôi** (`map_storm_rods`). Ô nước (cột) 0–47, 53–63. Ô đường (cột) 48–52. Nối đường sang đúng dải ô trên.
- **mép tây, hàng 4–30:** giáp **Đài Chim Gió** (`map_storm_eyrie`). Ô nước (hàng) 4–19, 25–30. Ô đường (hàng) 20–24. Nối đường sang đúng dải ô trên.
- **mép tây, hàng 0–3:** giáp **Tổ Mây** (`map_storm_nest`). Ô nước (hàng) 0–3. Ô đường (hàng) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_storm_landing` (trail) | 32, 0 (4×1) | đường đất chạm mép |
| lối ra → `map_storm_eyrie` (trail, khóa sau trùm) | 0, 20 (1×4) | đường đất chạm mép |
| lối ra → `map_storm_rods` (trail) | 48, 35 (4×1) | đường đất chạm mép |
| chỗ đặt cầu | 22–26, 4–8 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 48–52, 9–12 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 32–36, 10–10 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 53–56, 15–19 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 39–41, 17–21 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 19–24, 20–24 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 48–52, 22–25 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố LIGHTNING | 54, 15 (1×5) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (rock) | 44, 28 (6×5) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| khu ẩn (rock) | 12, 3 (6×4) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Tảng núi trôi neo xích | 30, 16 (4×4) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |
| cổng dịch chuyển | 37, 5 | nền phẳng |
| suối hồi | 36, 22 | nền phẳng 1 ô quanh |
| bia kể chuyện | 30, 8 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 64:36 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4096 × 2304** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_storm_isles/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4096.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
