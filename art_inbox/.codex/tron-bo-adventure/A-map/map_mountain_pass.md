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

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

- **mép bắc, cột 0–63:** giáp **Chân Núi** (`map_mountain_foot`). Ô nước (cột) 20–21, 34–37. Ô đường (cột) 44–48. Nối đường sang đúng dải ô trên.
- **mép đông, hàng 13–39:** giáp **Đỉnh Dung Nham** (`map_mountain_peak`). Ô nước (hàng) không. Ô đường (hàng) 25–34. Nối đường sang đúng dải ô trên.
- **mép nam, cột 56–71:** giáp **Cổng Tàn Tích** (`map_ruins_gate`). Ô nước (cột) không. Ô đường (cột) 65–69. Nối đường sang đúng dải ô trên.
- **mép tây, hàng 0–35:** giáp **Bến Gió Lên** (`map_storm_landing`). Ô nước (hàng) không. Ô đường (hàng) 18–22. Nối đường sang đúng dải ô trên.
- **mép tây, hàng 36–39:** giáp **Quần Đảo Neo Xích** (`map_storm_isles`). Ô nước (hàng) không. Ô đường (hàng) không. Không mở lối liên map. Giữ địa hình nối tiếp, kể cả nền trước lối xuống hầm.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_mountain_foot` (trail) | 44, 0 (4×1) | đường đất chạm mép |
| lối ra → `map_mountain_peak` (trail) | 71, 30 (1×4) | đường đất chạm mép |
| lối ra → `map_ruins_gate` (trail) | 65, 39 (4×1) | đường đất chạm mép |
| lối ra → `map_storm_landing` (trail) | 0, 18 (1×4) | đường đất chạm mép |
| chỗ đặt cầu | 34–35, 12–16 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 33–36, 24–28 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố LIGHTNING | 58, 9 (1×4) | dải đất phẳng đi được; cổng là ảnh riêng |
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
