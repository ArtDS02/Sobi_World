# Thác Rêu (`map_forest_falls`)

Khu **Rừng Thì Thầm** · 72 × 40 ô · tha hóa 20% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Thác Rêu, khu thử thách của Rừng: cao nguyên giữa map có thác đổ xuống ao, hang sau thác. Bậc đá hai bên thác. Vật mốc: gốc cây cổ. **Suối từ hồ chảy xuống mép nam và chạm mép ở cột 38–40, nối liền suối của tranh Rừng Sâu đã chốt** (trên sơ đồ suối dừng cách mép 1–2 ô vì viền khối chặn của dữ liệu; tranh vẽ suối chạm hẳn mép, khớp `tham-chieu/nen-rung-sau.png`).

**Không khí khu:** rừng đang bị Umbraflux đe dọa: đất mùn, lá mục, rêu, cỏ dày; không phải đồng cỏ nắng vui, không phải đêm.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_forest_falls.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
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
| xanh rất nhạt | thác: mặt nước rơi xuống | không |
| xanh dương (nằm trong nước) | chỗ đặt cầu (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

- **mép bắc:** ngoài đại bản đồ (vùng chưa khám phá). Khối cỏ dày, thảm cây thấp sát đất kín, trừ lối ra ghi ở dưới.
- **mép đông, hàng 0–39:** giáp **Đầm Sương** (`map_forest_marsh`). Lối nối ở hàng 24–27: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép nam, cột 0–63:** giáp **Rừng Sâu** (`map_forest_deep`). Không có lối qua: mép kín, nhưng chất đất, cây, đá ở dải mép phải liền với bên kia.
- **mép nam, cột 64–71:** giáp **Lõi Rừng** (`map_forest_heart`). Lối nối ở cột 67–70: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép tây, hàng 4–39:** giáp **Thung Nấm** (`map_forest_hollow`). Lối nối ở hàng 17–20: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_forest_hollow` (trail) | 0, 17 (1×4) | đường đất chạm mép |
| lối ra → `map_forest_heart` (trail) | 67, 39 (4×1) | đường đất chạm mép |
| lối ra → `map_forest_marsh` (trail) | 71, 24 (1×4) | đường đất chạm mép |
| chỗ đặt cầu | 37–38, 6–6 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 37–38, 8–10 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 39–44, 23–29 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 43–47, 27–29 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| thác | 37–38, 12–16 | đỉnh thác, mặt nước rơi xuống, vùng bọt ở chân thác nối liền ao bên dưới; nước đổ từ trên xuống |
| cổng nguyên tố EARTH | 8, 29 (3×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (canopy) | 53, 5 (13×4) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Gốc cây cổ | 26, 31 (3×3) | nền phẳng, chừa chỗ |
| sân subboss | quanh 45, 7 (bán kính 3 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| sân mutant | quanh 55, 28 (bán kính 2 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 3, 22 | nền phẳng |
| suối hồi | 42, 7 | nền phẳng 1 ô quanh |
| bia kể chuyện | 36, 22 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 72:40 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4608 × 2560** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_forest_falls/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4608.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
