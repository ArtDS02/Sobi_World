# Cổng Thành Lớn (`map_darklamp_citadel`)

Khu **Thành Đèn Tắt** · 48 × 27 ô · tha hóa 55% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Cổng Thành Lớn, hang ổ trùm khu: tường thành chắn suốt chiều cao, hào nước có cầu, một cửa kẹp giữa hai tháp; sân trùm phía đông. Vật mốc: cổng thành lớn.

**Không khí khu:** thành phố đèn đã tắt: đường lát đá cuội vàng xám, quảng trường lát phiến; hoàng hôn tắt nắng, vắng.

**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_darklamp_citadel.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `ket-qua/khu-moi/thanh_den_tat/khoa-phong-cach.png` (vẽ ở giai đoạn 5, phải có trước khi vẽ map này) | **bảng màu, chất đất và cách vẽ chỗ đi / chặn / nước** đã chốt của khu | không lấy bố cục (tranh khóa chỉ một màn hình) |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| nâu đậm | vách, mép đứng của cao nguyên (mặt đứng thấy được) | không |
| xám vàng sẫm | khối nhà mái ngói, tường thành (vẽ thành khối mái, tường nhìn 3/4; tháp cao đặt sau) | không |
| xanh lam nhạt | kênh nước giữa phố, bờ kè đá (hoặc biển ở map hải đăng) | không |
| xanh lam nhạt (nằm trong nước) | chỗ đặt cầu / ván (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

- **mép bắc:** ngoài đại bản đồ (vùng chưa khám phá). Khối khối nhà mái ngói, tường thành kín, trừ lối ra ghi ở dưới.
- **mép đông:** ngoài đại bản đồ (vùng chưa khám phá). Khối khối nhà mái ngói, tường thành kín, trừ lối ra ghi ở dưới.
- **mép nam:** ngoài đại bản đồ (vùng chưa khám phá). Khối khối nhà mái ngói, tường thành kín, trừ lối ra ghi ở dưới.
- **mép tây, hàng 0–26:** giáp **Quảng Trường Đài Cạn** (`map_darklamp_fountain`). Ô nước (hàng) không. Ô đường (hàng) 8–12. Nối đường sang đúng dải ô trên.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_darklamp_fountain` (trail) | 0, 8 (1×4) | đường đất chạm mép |
| chỗ đặt cầu | 24–27, 8–12 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| khu ẩn (rock) | 15, 19 (5×3) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Tháp cổng thành lớn | 32, 4 (4×4) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |
| sân boss | quanh 38, 13 (bán kính 5 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 4, 15 | nền phẳng |
| suối hồi | 3, 7 | nền phẳng 1 ô quanh |
| bia kể chuyện | 20, 4 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 48:27 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **3072 × 1728** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_darklamp_citadel/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-3072.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
