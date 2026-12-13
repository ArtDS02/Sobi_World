# Phố Đồng Hồ Tắt (`map_darklamp_clock`)

Khu **Thành Đèn Tắt** · 64 × 36 ô · tha hóa 40% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Phố Đồng Hồ Tắt, map đầu của Thành Đèn Tắt, vào từ Ngọn Cây Mai: lưới phố vuông, khối nhà giữa phố, kênh ngang có ba cầu đá. Vật mốc: tháp đồng hồ tắt.

**Không khí khu:** thành phố đèn đã tắt: đường lát đá cuội vàng xám, quảng trường lát phiến; hoàng hôn tắt nắng, vắng.

**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_darklamp_clock.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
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

- **mép bắc, cột 0–63:** giáp **Quảng Trường Đài Cạn** (`map_darklamp_fountain`). Ô nước (cột) không. Ô đường (cột) 38–42. Nối đường sang đúng dải ô trên.
- **mép đông, hàng 0–35:** giáp **Thư Viện Chìm** (`map_darklamp_library`). Ô nước (hàng) 18–20. Ô đường (hàng) 22–26. Nối đường sang đúng dải ô trên.
- **mép nam, cột 0–59:** giáp **Tháp Hải Đăng** (`map_darklamp_lighthouse`). Ô nước (cột) 26–58. Ô đường (cột) 10–14. Nối đường sang đúng dải ô trên.
- **mép tây, hàng 4–30:** giáp **Ngọn Cây Mai** (`map_turtle_crown`). Ô nước (hàng) 4–9, 18–20, 22–30. Ô đường (hàng) 10–14. Nối đường sang đúng dải ô trên.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_darklamp_fountain` (trail, khóa sau trùm) | 38, 0 (4×1) | đường đất chạm mép |
| lối ra → `map_darklamp_library` (trail) | 63, 22 (1×4) | đường đất chạm mép |
| lối ra → `map_darklamp_lighthouse` (trail) | 10, 35 (4×1) | đường đất chạm mép |
| lối ra → `map_turtle_crown` (trail) | 0, 10 (1×4) | đường đất chạm mép |
| chỗ đặt cầu | 10–14, 19–21 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 28–32, 19–21 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 38–42, 19–21 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố LIGHT | 51, 6 (4×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (roof) | 16, 22 (6×3) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| khu ẩn (roof) | 46, 22 (6×3) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Tháp đồng hồ tắt | 30, 9 (3×5) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |
| cổng dịch chuyển | 7, 22 | nền phẳng |
| suối hồi | 26, 15 | nền phẳng 1 ô quanh |
| NPC | 26, 9 | nền phẳng 1 ô quanh |
| bia kể chuyện | 34, 15 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 64:36 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4096 × 2304** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_darklamp_clock/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4096.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
