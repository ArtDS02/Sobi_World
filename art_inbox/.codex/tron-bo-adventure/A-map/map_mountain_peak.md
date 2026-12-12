# Đỉnh Dung Nham (`map_mountain_peak`)

Khu **Núi Đá Vọng** · 48 × 27 ô · tha hóa 50% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Đỉnh Dung Nham, hang ổ trùm Rồng Dung Nham: hồ dung nham giữa map có cầu, cao nguyên đá phía đông là sân trùm. Vật mốc: sọ rồng cổ.

**Không khí khu:** núi đá xám tím, đá phiến, sỏi, bụi tro mỏng, ánh ấm hắt từ dung nham; khô, gió, không có cỏ xanh tươi.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_mountain_peak.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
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

- **mép bắc:** ngoài đại bản đồ (vùng chưa khám phá). Khối khối đá núi, sườn đá lởm chởm không đi được kín, trừ lối ra ghi ở dưới.
- **mép đông:** ngoài đại bản đồ (vùng chưa khám phá). Khối khối đá núi, sườn đá lởm chởm không đi được kín, trừ lối ra ghi ở dưới.
- **mép nam, cột 0–47:** giáp **Cổng Tàn Tích** (`map_ruins_gate`). Lối nối ở cột 40–43: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép tây, hàng 0–26:** giáp **Đèo Gió** (`map_mountain_pass`). Lối nối ở hàng 17–20: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_mountain_mine` (trail) | 0, 13 (1×2) | đường đất chạm mép |
| lối ra → `map_mountain_pass` (trail) | 0, 17 (1×4) | đường đất chạm mép |
| lối ra → `map_ruins_gate` (trail, khóa sau trùm) | 40, 26 (4×1) | đường đất chạm mép |
| chỗ đặt cầu | 20–20, 12–12 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 24–24, 12–12 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 30–30, 13–15 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 13–14, 14–15 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 18–25, 14–20 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố EARTH | 21, 16 (2×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (rock) | 6, 0 (7×5) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Sọ rồng cổ | 27, 8 (3×2) | nền phẳng, chừa chỗ |
| sân boss | quanh 41, 11 (bán kính 5 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 4, 12 | nền phẳng |
| suối hồi | 33, 22 | nền phẳng 1 ô quanh |
| bia kể chuyện | 26, 19 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 48:27 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **3072 × 1728** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_mountain_peak/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-3072.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
