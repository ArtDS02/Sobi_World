# Điện Phong Ấn (`map_ruins_sanctum`)

Khu **Tàn Tích Cổ** · 48 × 27 ô · tha hóa 85% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Điện Phong Ấn, hang ổ trùm Hộ Pháp Cổ Đại, tha hóa nặng nhất khu cũ (85%): bệ cao giữa điện, bậc đá hai bên. Vật mốc: đại phong ấn vỡ.

**Không khí khu:** đền đá cổ màu sa thạch hồng xám, nền lát đá vỡ, rêu khô, cát bụi; trang nghiêm và đang suy tàn.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_ruins_sanctum.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `tham-chieu/nen-tran-ruins.png` | **bảng màu và không khí** của khu (map sáng hơn nền trận, cùng tông) | không lấy góc nhìn (nền trận nhìn ngang), không vẽ tha hóa |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xanh ô liu nhạt | cao nguyên, nền cao hơn | được |
| cam | dốc / bậc đất đá lên xuống cao nguyên | được |
| nâu đậm | vách, mép đứng của cao nguyên (mặt đứng thấy được) | không |
| xám nâu | đống đá đổ, nền đá vỡ chất cao, chân tường đổ thấp (tường, cột, tượng cao đặt sau thành ảnh riêng) | không |

## Mép map và map hàng xóm

- **mép bắc:** ngoài đại bản đồ (vùng chưa khám phá). Khối đống đá đổ, nền đá vỡ chất cao, chân tường đổ thấp kín, trừ lối ra ghi ở dưới.
- **mép đông, hàng 0–26:** giáp **Cửa Thung Mộng** (`map_sleepless_gate`). Lối nối ở hàng 12–15: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép nam:** ngoài đại bản đồ (vùng chưa khám phá). Khối đống đá đổ, nền đá vỡ chất cao, chân tường đổ thấp kín, trừ lối ra ghi ở dưới.
- **mép tây, hàng 0–26:** giáp **Hành Lang Rune** (`map_ruins_hall`). Lối nối ở hàng 12–15: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_ruins_hall` (trail) | 0, 12 (1×4) | đường đất chạm mép |
| lối ra → `map_ruins_crypt` (stairs) | 24, 26 (2×1) | đầu bậc xuống: nền phẳng quanh, bậc là ảnh riêng |
| lối ra → `map_sleepless_gate` (trail, khóa sau trùm) | 47, 12 (1×4) | đường đất chạm mép |
| cổng nguyên tố METAL | 4, 5 (3×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (roof) | 2, 19 (6×5) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Đại phong ấn | 35, 11 (4×3) | nền phẳng, chừa chỗ |
| sân boss | quanh 35, 10 (bán kính 5 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 1, 15 | nền phẳng |
| suối hồi | 31, 21 | nền phẳng 1 ô quanh |
| bia kể chuyện | 12, 13 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 48:27 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **3072 × 1728** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_ruins_sanctum/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-3072.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
