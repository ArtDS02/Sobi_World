# Chân Núi (`map_mountain_foot`)

Khu **Núi Đá Vọng** · 64 × 36 ô · tha hóa 30% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Chân Núi, map đầu của Núi: đường mòn đá dưới chân vách, cao nguyên, vài rạch dung nham nhỏ. Mép tây chuyển từ rừng sang núi. Vật mốc: lán thợ mỏ.

**Không khí khu:** núi đá xám tím, đá phiến, sỏi, bụi tro mỏng, ánh ấm hắt từ dung nham; khô, gió, không có cỏ xanh tươi.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_mountain_foot.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `tham-chieu/nen-tran-mountain.png` | **bảng màu và không khí** của khu (map sáng hơn nền trận, cùng tông) | không lấy góc nhìn (nền trận nhìn ngang), không vẽ tha hóa |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xanh ô liu nhạt | cao nguyên, nền cao hơn | được |
| cam | dốc / bậc đất đá lên xuống cao nguyên | được |
| nâu đậm | vách, mép đứng của cao nguyên (mặt đứng thấy được) | không |
| xám tím | khối đá núi, sườn đá lởm chởm không đi được (vách cao, cột đá đặt sau thành ảnh riêng) | không |
| cam đỏ | dung nham (chảy chậm, sáng cam đỏ, mép nguội sẫm) | không |
| xanh dương (nằm trong nước) | chỗ đặt cầu (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

- **mép bắc, cột 0–39:** giáp **Đầm Sương** (`map_forest_marsh`). Ô nước (cột) không. Ô đường (cột) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.
- **mép đông:** ngoài đại bản đồ (vùng chưa khám phá). Khối khối đá núi, sườn đá lởm chởm không đi được kín, trừ lối ra ghi ở dưới.
- **mép nam, cột 0–63:** giáp **Đèo Gió** (`map_mountain_pass`). Ô nước (cột) 20–21, 34–37. Ô đường (cột) 44–48. Nối đường sang đúng dải ô trên.
- **mép tây, hàng 0–26:** giáp **Lõi Rừng** (`map_forest_heart`). Ô nước (hàng) không. Ô đường (hàng) 20–24. Nối đường sang đúng dải ô trên.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_forest_heart` (trail) | 0, 20 (1×4) | đường đất chạm mép |
| lối ra → `map_mountain_mine` (trail, khóa sau trùm) | 63, 8 (1×2) | đường đất chạm mép |
| lối ra → `map_mountain_pass` (trail) | 44, 35 (4×1) | đường đất chạm mép |
| chỗ đặt cầu | 39–39, 6–10 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 26–26, 23–27 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố METAL | 6, 5 (1×5) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (rock) | 25, 30 (8×6) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Lán thợ mỏ | 27, 14 (3×3) | nền phẳng, chừa chỗ |
| cổng dịch chuyển | 3, 27 | nền phẳng |
| suối hồi | 8, 32 | nền phẳng 1 ô quanh |
| NPC | 16, 24 | nền phẳng 1 ô quanh |
| bia kể chuyện | 49, 17 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 64:36 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4096 × 2304** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_mountain_foot/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4096.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
