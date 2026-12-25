# Quảng Trường Đài Cạn (`map_darklamp_fountain`)

Khu **Thành Đèn Tắt** · 64 × 36 ô · tha hóa 45% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Quảng Trường Đài Cạn: một quảng trường tròn lớn, các đại lộ tỏa ra, nhà lấp các góc, kênh cung. Vật mốc: đài phun nước cạn.

**Không khí khu:** thành phố đèn đã tắt: đường lát đá cuội vàng xám, quảng trường lát phiến; hoàng hôn tắt nắng, vắng.

**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_darklamp_fountain.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `ket-qua/khu-moi/thanh_den_tat/khoa-phong-cach.png` (vẽ ở giai đoạn 5, phải có trước khi vẽ map này) | **bảng màu, chất đất và cách vẽ chỗ đi / chặn / nước** đã chốt của khu | không lấy bố cục (tranh khóa chỉ một màn hình) |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xám vàng sẫm | khối nhà mái ngói, tường thành (vẽ thành khối mái, tường nhìn 3/4; tháp cao đặt sau) | không |
| xanh lam nhạt | kênh nước giữa phố, bờ kè đá (hoặc biển ở map hải đăng) | không |
| xanh lam nhạt (nằm trong nước) | chỗ đặt cầu / ván (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

- **mép bắc:** ngoài đại bản đồ (vùng chưa khám phá). Khối khối nhà mái ngói, tường thành kín, trừ lối ra ghi ở dưới.
- **mép đông, hàng 4–30:** giáp **Cổng Thành Lớn** (`map_darklamp_citadel`). Ô nước (hàng) không. Ô đường (hàng) 12–16. Nối đường sang đúng dải ô trên.
- **mép nam, cột 0–63:** giáp **Phố Đồng Hồ Tắt** (`map_darklamp_clock`). Ô nước (cột) không. Ô đường (cột) 38–42. Nối đường sang đúng dải ô trên.
- **mép tây:** ngoài đại bản đồ (vùng chưa khám phá). Khối khối nhà mái ngói, tường thành kín, trừ lối ra ghi ở dưới.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_darklamp_clock` (trail) | 38, 35 (4×1) | đường đất chạm mép |
| lối ra → `map_darklamp_citadel` (trail, khóa sau trùm) | 63, 12 (1×4) | đường đất chạm mép |
| chỗ đặt cầu | 15–20, 2–5 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố LIGHT | 54, 26 (5×2) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (roof) | 8, 16 (6×4) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Đài phun nước cạn | 30, 16 (5×5) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |
| cổng dịch chuyển | 37, 29 | nền phẳng |
| suối hồi | 27, 15 | nền phẳng 1 ô quanh |
| NPC | 38, 22 | nền phẳng 1 ô quanh |
| bia kể chuyện | 12, 22 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 64:36 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4096 × 2304** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_darklamp_fountain/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4096.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
