# Tổ Mây (`map_storm_nest`)

Khu **Đỉnh Giông Trôi** · 72 × 40 ô · tha hóa 50% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Tổ Mây, khu bí mật: đồng cỏ gió rộng rải hồ mây tròn; tổ giữa trong vòng cổng Sấm. Vật mốc: tổ cỏ heo mây.

**Không khí khu:** mảnh núi granit xám xanh treo trên biển mây, cỏ gió ngả, sỏi bạc; trời xám chì, ánh sét vàng nhạt rất xa.

**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_storm_nest.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `ket-qua/khu-moi/dinh_giong/khoa-phong-cach.png` (vẽ ở giai đoạn 5, phải có trước khi vẽ map này) | **bảng màu, chất đất và cách vẽ chỗ đi / chặn / nước** đã chốt của khu | không lấy bố cục (tranh khóa chỉ một màn hình) |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| nâu đậm | vách, mép đứng của cao nguyên (mặt đứng thấy được) | không |
| xám lam | vách mảnh núi, mép gãy lởm chởm (vật cao đặt sau thành ảnh riêng) | không |
| trắng xám | biển mây bên dưới (không đi được): sáng, mềm, thấy đáy mây xa | không |
| trắng xám (nằm trong nước) | chỗ đặt cầu / ván (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

- **mép bắc, cột 0–23:** giáp **Bìa Rừng** (`map_forest_edge`). Ô nước (cột) không. Ô đường (cột) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.
- **mép bắc, cột 24–71:** giáp **Rừng Sâu** (`map_forest_deep`). Ô nước (cột) 43–45. Ô đường (cột) 67–70. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.
- **mép đông, hàng 0–35:** giáp **Bến Gió Lên** (`map_storm_landing`). Ô nước (hàng) 1–5, 11–12, 14–35. Ô đường (hàng) 6–10. Nối đường sang đúng dải ô trên.
- **mép đông, hàng 36–39:** giáp **Quần Đảo Neo Xích** (`map_storm_isles`). Ô nước (hàng) 36–39. Ô đường (hàng) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.
- **mép nam, cột 24–71:** giáp **Đài Chim Gió** (`map_storm_eyrie`). Ô nước (cột) 49–71. Ô đường (cột) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.
- **mép tây:** ngoài đại bản đồ (vùng chưa khám phá). Khối vách mảnh núi, mép gãy lởm chởm kín, trừ lối ra ghi ở dưới.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_storm_landing` (trail) | 71, 6 (1×4) | đường đất chạm mép |
| chỗ đặt cầu | 65–66, 6–10 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố LIGHTNING | 26, 26 (2×5) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (canopy) | 18, 28 (6×5) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| khu ẩn (canopy) | 44, 8 (6×4) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Tổ cỏ heo mây | 30, 22 (6×5) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |
| sân subboss | quanh 47, 29 (bán kính 3 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| sân mutant | quanh 24, 19 (bán kính 2 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 62, 10 | nền phẳng |
| suối hồi | 40, 20 | nền phẳng 1 ô quanh |
| NPC | 26, 16 | nền phẳng 1 ô quanh |
| bia kể chuyện | 31, 31 | nền phẳng 1 ô quanh |
| vật đố | 16, 14 | nền phẳng 1 ô quanh |
| vật đố | 56, 18 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 72:40 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4608 × 2560** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_storm_nest/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4608.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
