# Lõi Rừng (`map_forest_heart`)

Khu **Rừng Thì Thầm** · 48 × 27 ô · tha hóa 30% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Lõi Rừng, hang ổ trùm Cổ Thụ Giận Dữ. Tán cây chết khép vòng, ánh sáng lọt yếu nhưng vẫn đọc rõ đường. Sân trùm rộng và phẳng. Vật mốc: cây khô khổng lồ.

**Không khí khu:** rừng đang bị Umbraflux đe dọa: đất mùn, lá mục, rêu, cỏ dày; không phải đồng cỏ nắng vui, không phải đêm.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_forest_heart.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `tham-chieu/nen-tran-forest.png` | **bảng màu và không khí** của khu (map sáng hơn nền trận, cùng tông) | không lấy góc nhìn (nền trận nhìn ngang), không vẽ tha hóa |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xanh lá tối | cỏ dày, thảm cây thấp sát đất (cây lớn đặt sau thành ảnh riêng) | không |

## Mép map và map hàng xóm

- **mép bắc, cột 0–7:** giáp **Thác Rêu** (`map_forest_falls`). Lối nối ở cột 3–6: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép bắc, cột 8–47:** giáp **Đầm Sương** (`map_forest_marsh`). Không có lối qua: mép kín, nhưng chất đất, cây, đá ở dải mép phải liền với bên kia.
- **mép đông, hàng 0–26:** giáp **Chân Núi** (`map_mountain_foot`). Lối nối ở hàng 20–23: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép nam:** ngoài đại bản đồ (vùng chưa khám phá). Khối cỏ dày, thảm cây thấp sát đất kín, trừ lối ra ghi ở dưới.
- **mép tây, hàng 0–26:** giáp **Rừng Sâu** (`map_forest_deep`). Lối nối ở hàng 6–8: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_forest_deep` (trail) | 0, 6 (1×3) | đường đất chạm mép |
| lối ra → `map_forest_falls` (trail) | 3, 0 (4×1) | đường đất chạm mép |
| lối ra → `map_mountain_foot` (trail, khóa sau trùm) | 47, 20 (1×4) | đường đất chạm mép |
| cổng nguyên tố DARK | 9, 18 (2×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (canopy) | 28, 3 (9×6) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Cây khô khổng lồ | 21, 12 (4×4) | nền phẳng, chừa chỗ |
| sân boss | quanh 41, 14 (bán kính 5 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 3, 13 | nền phẳng |
| suối hồi | 36, 14 | nền phẳng 1 ô quanh |
| bia kể chuyện | 24, 17 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 48:27 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **3072 × 1728** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_forest_heart/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-3072.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
