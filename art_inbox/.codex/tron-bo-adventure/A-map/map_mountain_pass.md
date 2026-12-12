# Đèo Gió (`map_mountain_pass`)

Khu **Núi Đá Vọng** · 72 × 40 ô · tha hóa 35% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Đèo Gió, khu thử thách của Núi: đèo cao lộng gió, vách và cao nguyên nhiều tầng, rạch dung nham. Hai cột thu lôi đố (đặt sau). Vật mốc: tượng cổ.

**Không khí khu:** núi đá xám tím, đá phiến, sỏi, bụi tro mỏng, ánh ấm hắt từ dung nham; khô, gió, không có cỏ xanh tươi.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_mountain_pass.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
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

- **mép bắc, cột 0–63:** giáp **Chân Núi** (`map_mountain_foot`). Lối nối ở cột 44–47: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép đông, hàng 13–39:** giáp **Đỉnh Dung Nham** (`map_mountain_peak`). Lối nối ở hàng 30–33: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép nam, cột 56–71:** giáp **Cổng Tàn Tích** (`map_ruins_gate`). Lối nối ở cột 65–68: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép tây, hàng 0–35:** giáp **Bến Gió Lên** (`map_storm_landing`). Lối nối ở hàng 18–21: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép tây, hàng 36–39:** giáp **Quần Đảo Neo Xích** (`map_storm_isles`). Không có lối qua: mép kín, nhưng chất đất, cây, đá ở dải mép phải liền với bên kia.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_mountain_foot` (trail) | 44, 0 (4×1) | đường đất chạm mép |
| lối ra → `map_mountain_peak` (trail) | 71, 30 (1×4) | đường đất chạm mép |
| lối ra → `map_ruins_gate` (trail) | 65, 39 (4×1) | đường đất chạm mép |
| lối ra → `map_storm_landing` (trail) | 0, 18 (1×4) | đường đất chạm mép |
| chỗ đặt cầu | 32–38, 7–17 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 31–37, 21–24 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 33–37, 26–30 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố LIGHTNING | 58, 10 (1×2) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (rock) | 62, 19 (9×6) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Tượng cổ | 17, 11 (3×3) | nền phẳng, chừa chỗ |
| sân subboss | quanh 16, 9 (bán kính 3 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| sân mutant | quanh 48, 7 (bán kính 2 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 19, 35 | nền phẳng |
| suối hồi | 18, 20 | nền phẳng 1 ô quanh |
| bia kể chuyện | 49, 27 | nền phẳng 1 ô quanh |
| vật đố | 50, 10 | nền phẳng 1 ô quanh |
| vật đố | 46, 26 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 72:40 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4608 × 2560** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_mountain_pass/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4608.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
