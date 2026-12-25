# Bìa Rừng (`map_forest_edge`)

Khu **Rừng Thì Thầm** · 64 × 36 ô · tha hóa 10% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Map đầu của Rừng, sáng nhất khu (tha hóa 10%). Bìa rừng giáp thung: suối từ mép bắc chảy xuống mép nam, một cao nguyên có vách ở góc đông bắc. Vật mốc: sồi cổ thụ.

**Không khí khu:** rừng đang bị Umbraflux đe dọa: đất mùn, lá mục, rêu, cỏ dày; không phải đồng cỏ nắng vui, không phải đêm.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_forest_edge.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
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

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

**Giữ tranh ĐẠT và địa hình khóa U6.** Quy ước bề rộng và sọc U7 chỉ áp dụng phía map chưa khóa.

- **mép bắc, cột 0–63:** giáp **Thung Nấm** (`map_forest_hollow`). Ô nước (cột) 19–23. Ô đường (cột) 37–41. Nối đường sang đúng dải ô trên.
- **mép đông, hàng 0–35:** giáp **Rừng Sâu** (`map_forest_deep`). Ô nước (hàng) không. Ô đường (hàng) 19–23. Nối đường sang đúng dải ô trên.
- **mép nam, cột 40–63:** giáp **Tổ Mây** (`map_storm_nest`). Ô nước (cột) không. Ô đường (cột) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.
- **mép tây:** ngoài đại bản đồ (vùng chưa khám phá). Khối cỏ dày, thảm cây thấp sát đất kín, trừ lối ra ghi ở dưới.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_forest_deep` (trail, khóa sau trùm) | 63, 20 (1×3) | đường đất chạm mép |
| lối ra → `map_forest_hollow` (trail) | 37, 0 (4×1) | đường đất chạm mép |
| chỗ đặt cầu | 24–27, 13–15 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 25–29, 17–20 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố FIRE | 4, 6 (6×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (canopy) | 49, 23 (10×8) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Sồi cổ thụ | 46, 6 (3×3) | nền phẳng, chừa chỗ |
| cổng dịch chuyển | 2, 15 | nền phẳng |
| suối hồi | 10, 20 | nền phẳng 1 ô quanh |
| NPC | 8, 16 | nền phẳng 1 ô quanh |
| bia kể chuyện | 29, 27 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 64:36 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4096 × 2304** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_forest_edge/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4096.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
