# Thành Chìm (`map_coast_sunken`)

Khu **Bờ Biển Muối** · 72 × 40 ô · tha hóa 55% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Thành Chìm, khu bí mật của Biển, vào từ Rạn San Hô: lưới sân thành ngăn bởi tường, nửa số sân là vũng triều, phố giữa các sân. Vật mốc: cổng thành chìm.

**Không khí khu:** sàn đá lát phủ cát ướt, rong khô, vỏ sò; triều rút, nắng xuyên lỗ trần, ẩm.

**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_coast_sunken.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `ket-qua/khu-moi/thanh_chim/khoa-phong-cach.png` (vẽ ở giai đoạn 5, phải có trước khi vẽ map này) | **bảng màu, chất đất và cách vẽ chỗ đi / chặn / nước** đã chốt của khu | không lấy bố cục (tranh khóa chỉ một màn hình) |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| nâu đậm | vách, mép đứng của cao nguyên (mặt đứng thấy được) | không |
| xanh rêu xám | tường thành chìm phủ hà | không |
| xanh dương | vũng triều xanh ngọc giữa sân | không |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

- **mép bắc:** ngoài đại bản đồ (vùng chưa khám phá). Khối tường thành chìm phủ hà kín, trừ lối ra ghi ở dưới.
- **mép đông:** ngoài đại bản đồ (vùng chưa khám phá). Khối tường thành chìm phủ hà kín, trừ lối ra ghi ở dưới.
- **mép nam, cột 0–19:** giáp **Bờ Mai Nứt** (`map_turtle_shore`). Ô nước (cột) 0–2, 5–19. Ô đường (cột) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.
- **mép nam, cột 20–71:** giáp **Sống Lưng Rùa** (`map_turtle_ridge`). Ô nước (cột) 20. Ô đường (cột) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.
- **mép tây, hàng 0–39:** giáp **Rạn San Hô** (`map_coast_reef`). Ô nước (hàng) 19–39. Ô đường (hàng) 13–18. Nối đường sang đúng dải ô trên.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_coast_reef` (shore) | 0, 13 (1×4) | bờ cát / bến chạm mép |
| khu ẩn (roof) | 7, 24 (6×4) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| khu ẩn (roof) | 17, 3 (6×3) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Cổng thành chìm | 64, 18 (5×5) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |
| sân subboss | quanh 56, 35 (bán kính 3 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| sân mutant | quanh 21, 13 (bán kính 2 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 7, 19 | nền phẳng |
| suối hồi | 18, 15 | nền phẳng 1 ô quanh |
| bia kể chuyện | 43, 7 | nền phẳng 1 ô quanh |
| bia kể chuyện | 62, 24 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 72:40 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4608 × 2560** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_coast_sunken/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4608.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
