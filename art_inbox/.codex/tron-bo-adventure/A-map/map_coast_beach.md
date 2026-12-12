# Bãi Vỏ Sò (`map_coast_beach`)

Khu **Bờ Biển Muối** · 72 × 40 ô · tha hóa 40% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Bãi Vỏ Sò, map đầu của Biển: bãi cát, đụn cát, vách thấp, biển ở phía đông và nam, bậc gỗ xuống bãi. Mép tây chuyển từ đầm sang cát. Vật mốc: hải đăng cũ.

**Không khí khu:** cát ấm, đá bờ, rong khô, nước biển xanh xám dưới trời bão nhẹ; muối và gió.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_coast_beach.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `tham-chieu/nen-tran-coast.png` | **bảng màu và không khí** của khu (map sáng hơn nền trận, cùng tông) | không lấy góc nhìn (nền trận nhìn ngang), không vẽ tha hóa |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xanh ô liu nhạt | cao nguyên, nền cao hơn | được |
| cam | dốc / bậc đất đá lên xuống cao nguyên | được |
| nâu đậm | vách, mép đứng của cao nguyên (mặt đứng thấy được) | không |
| xanh rêu xám | bãi triều đá, gờ đá bờ, bụi cây bờ biển rậm không đi được (cọ, đá cao đặt sau thành ảnh riêng) | không |
| xanh dương | biển | không |
| xanh dương (nằm trong nước) | chỗ đặt cầu (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

- **mép bắc:** ngoài đại bản đồ (vùng chưa khám phá). Khối bãi triều đá, gờ đá bờ, bụi cây bờ biển rậm không đi được kín, trừ lối ra ghi ở dưới.
- **mép đông, hàng 0–39:** giáp **Rạn San Hô** (`map_coast_reef`). Lối nối ở hàng 14–17: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép nam, cột 36–71:** giáp **Vịnh Đắm Tàu** (`map_coast_cove`). Lối nối ở cột 52–55: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép tây, hàng 0–39:** giáp **Đầm Sương** (`map_forest_marsh`). Lối nối ở hàng 15–18: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_forest_marsh` (trail) | 0, 15 (1×4) | đường đất chạm mép |
| lối ra → `map_coast_reef` (trail) | 71, 14 (1×4) | đường đất chạm mép |
| lối ra → `map_coast_cove` (shore) | 52, 39 (4×1) | bờ cát / bến chạm mép |
| chỗ đặt cầu | 52–58, 36–39 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố EARTH | 61, 22 (7×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (canopy) | 3, 24 (12×8) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Hải đăng cũ | 13, 3 (3×4) | nền phẳng, chừa chỗ |
| cổng dịch chuyển | 2, 12 | nền phẳng |
| suối hồi | 8, 17 | nền phẳng 1 ô quanh |
| NPC | 58, 26 | nền phẳng 1 ô quanh |
| bia kể chuyện | 22, 26 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 72:40 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4608 × 2560** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_coast_beach/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4608.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
