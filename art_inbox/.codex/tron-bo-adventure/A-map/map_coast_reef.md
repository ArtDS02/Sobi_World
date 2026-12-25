# Rạn San Hô (`map_coast_reef`)

Khu **Bờ Biển Muối** · 72 × 40 ô · tha hóa 50% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Rạn San Hô: các đảo rạn giữa biển, nối bằng cầu ván (cầu là ảnh riêng). Vật mốc: vòm mai rùa. Trai đố (đặt sau).

**Không khí khu:** cát ấm, đá bờ, rong khô, nước biển xanh xám dưới trời bão nhẹ; muối và gió.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_coast_reef.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `tham-chieu/nen-tran-coast.png` | **bảng màu và không khí** của khu (map sáng hơn nền trận, cùng tông) | không lấy góc nhìn (nền trận nhìn ngang), không vẽ tha hóa |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xanh rêu xám | bãi triều đá, gờ đá bờ, bụi cây bờ biển rậm không đi được (cọ, đá cao đặt sau thành ảnh riêng) | không |
| xanh dương | biển | không |
| xanh dương (nằm trong nước) | chỗ đặt cầu (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

- **mép bắc:** ngoài đại bản đồ (vùng chưa khám phá). Khối bãi triều đá, gờ đá bờ, bụi cây bờ biển rậm không đi được kín, trừ lối ra ghi ở dưới.
- **mép đông, hàng 0–39:** giáp **Thành Chìm** (`map_coast_sunken`). Ô nước (hàng) 19–39. Ô đường (hàng) 13–18. Nối đường sang đúng dải ô trên.
- **mép nam, cột 0–27:** giáp **Vịnh Đắm Tàu** (`map_coast_cove`). Ô nước (cột) 0–16, 22–27. Ô đường (cột) 17–21. Nối đường sang đúng dải ô trên.
- **mép nam, cột 28–71:** giáp **Bờ Mai Nứt** (`map_turtle_shore`). Ô nước (cột) 28–34, 38–71. Ô đường (cột) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.
- **mép tây, hàng 0–39:** giáp **Bãi Vỏ Sò** (`map_coast_beach`). Ô nước (hàng) 0–12, 18–19, 22–39. Ô đường (hàng) 13–17. Nối đường sang đúng dải ô trên.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_coast_beach` (shore) | 0, 13 (1×4) | bờ cát / bến chạm mép |
| lối ra → `map_coast_cove` (shore) | 17, 39 (4×1) | bờ cát / bến chạm mép |
| lối ra → `map_coast_sunken` (shore) | 71, 13 (1×4) | bờ cát / bến chạm mép |
| chỗ đặt cầu | 13–16, 12–16 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 32–33, 12–16 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 48–51, 22–26 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 15–17, 24–28 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố EARTH | 48, 22 (1×5) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (rock) | 56, 4 (12×10) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Vòm mai rùa | 39, 20 (3×3) | nền phẳng, chừa chỗ |
| sân subboss | quanh 58, 25 (bán kính 3 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| sân mutant | quanh 60, 8 (bán kính 2 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 1, 18 | nền phẳng |
| suối hồi | 8, 20 | nền phẳng 1 ô quanh |
| bia kể chuyện | 25, 28 | nền phẳng 1 ô quanh |
| vật đố | 40, 19 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 72:40 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4608 × 2560** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_coast_reef/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4608.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
