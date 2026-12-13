# Đầm Sương (`map_forest_marsh`)

Khu **Rừng Thì Thầm** · 80 × 45 ô · tha hóa 35% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Đầm Sương, đường nối từ Rừng sang Biển: đầm lầy rộng, sương thấp, nhiều mặt nước nông và bãi bùn đi được. Mép đông chuyển dần sang cát bờ biển. Vật mốc: chòi đổ nát.

**Không khí khu:** rừng đang bị Umbraflux đe dọa: đất mùn, lá mục, rêu, cỏ dày; không phải đồng cỏ nắng vui, không phải đêm.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_forest_marsh.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `tham-chieu/nen-tran-forest.png` | **bảng màu và không khí** của khu (map sáng hơn nền trận, cùng tông) | không lấy góc nhìn (nền trận nhìn ngang), không vẽ tha hóa |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xanh lá tối | cỏ dày, thảm cây thấp sát đất (cây lớn đặt sau thành ảnh riêng) | không |
| xanh dương | suối, ao, nước đầm | không |
| xanh dương (nằm trong nước) | chỗ đặt cầu (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

**Giữ tranh ĐẠT và địa hình khóa U6.** Quy ước bề rộng và sọc U7 chỉ áp dụng phía map chưa khóa.

- **mép bắc:** ngoài đại bản đồ (vùng chưa khám phá). Khối cỏ dày, thảm cây thấp sát đất kín, trừ lối ra ghi ở dưới.
- **mép đông, hàng 0–39:** giáp **Bãi Vỏ Sò** (`map_coast_beach`). Ô nước (hàng) 36–39. Ô đường (hàng) 15–19. Nối đường sang đúng dải ô trên.
- **mép nam, cột 0–39:** giáp **Lõi Rừng** (`map_forest_heart`). Ô nước (cột) không. Ô đường (cột) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.
- **mép nam, cột 40–79:** giáp **Chân Núi** (`map_mountain_foot`). Ô nước (cột) không. Ô đường (cột) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.
- **mép tây, hàng 5–44:** giáp **Thác Rêu** (`map_forest_falls`). Ô nước (hàng) không. Ô đường (hàng) 29–33. Nối đường sang đúng dải ô trên.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_forest_falls` (trail) | 0, 29 (1×4) | đường đất chạm mép |
| lối ra → `map_coast_beach` (shore) | 79, 15 (1×4) | bờ cát / bến chạm mép |
| chỗ đặt cầu | 37–38, 29–31 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 41–41, 29–29 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 44–45, 30–31 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 37–37, 33–33 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 39–42, 33–38 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 45–45, 33–33 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố WATER | 40, 35 (2×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (canopy) | 28, 8 (8×7) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Chòi đổ nát | 51, 39 (3×3) | nền phẳng, chừa chỗ |
| sân subboss | quanh 41, 31 (bán kính 3 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| sân mutant | quanh 49, 22 (bán kính 2 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 4, 27 | nền phẳng |
| suối hồi | 44, 38 | nền phẳng 1 ô quanh |
| bia kể chuyện | 45, 17 | nền phẳng 1 ô quanh |
| vật đố | 45, 21 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 80:45 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **5120 × 2880** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_forest_marsh/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-5120.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
