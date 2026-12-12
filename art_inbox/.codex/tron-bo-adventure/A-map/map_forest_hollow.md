# Thung Nấm (`map_forest_hollow`)

Khu **Rừng Thì Thầm** · 64 × 36 ô · tha hóa 15% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Thung Nấm, khu bí mật của Rừng: theo dấu nấm phát sáng. Thung lũng ẩm, nhiều nước và một cao nguyên. Hai lò lửa đố (đặt sau). Vật mốc: nấm khổng lồ.

**Không khí khu:** rừng đang bị Umbraflux đe dọa: đất mùn, lá mục, rêu, cỏ dày; không phải đồng cỏ nắng vui, không phải đêm.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_forest_hollow.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `tham-chieu/nen-tran-forest.png` | **bảng màu và không khí** của khu (map sáng hơn nền trận, cùng tông) | không lấy góc nhìn (nền trận nhìn ngang), không vẽ tha hóa |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xanh ô liu nhạt | cao nguyên, nền cao hơn | được |
| cam | dốc / bậc đất đá lên xuống cao nguyên | được |
| nâu đậm | vách, mép đứng của cao nguyên (mặt đứng thấy được) | không |
| xanh lá tối | cỏ dày, thảm cây thấp sát đất (cây lớn đặt sau thành ảnh riêng) | không |
| xanh dương | suối, ao, nước đầm | không |
| xanh dương (nằm trong nước) | chỗ đặt cầu (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

- **mép bắc:** ngoài đại bản đồ (vùng chưa khám phá). Khối cỏ dày, thảm cây thấp sát đất kín, trừ lối ra ghi ở dưới.
- **mép đông, hàng 0–35:** giáp **Thác Rêu** (`map_forest_falls`). Lối nối ở hàng 13–16: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép nam, cột 0–63:** giáp **Bìa Rừng** (`map_forest_edge`). Lối nối ở cột 37–40: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép tây:** ngoài đại bản đồ (vùng chưa khám phá). Khối cỏ dày, thảm cây thấp sát đất kín, trừ lối ra ghi ở dưới.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_forest_edge` (trail) | 37, 35 (4×1) | đường đất chạm mép |
| lối ra → `map_forest_falls` (trail) | 63, 13 (1×4) | đường đất chạm mép |
| chỗ đặt cầu | 20–26, 16–18 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 22–26, 20–24 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 21–21, 23–23 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố FIRE | 54, 27 (3×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (canopy) | 6, 17 (14×9) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Nấm khổng lồ | 38, 18 (3×3) | nền phẳng, chừa chỗ |
| sân subboss | quanh 17, 5 (bán kính 3 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| sân mutant | quanh 55, 19 (bán kính 2 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 39, 31 | nền phẳng |
| suối hồi | 16, 15 | nền phẳng 1 ô quanh |
| bia kể chuyện | 34, 16 | nền phẳng 1 ô quanh |
| vật đố | 47, 28 | nền phẳng 1 ô quanh |
| vật đố | 55, 15 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 64:36 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4096 × 2304** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_forest_hollow/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4096.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
