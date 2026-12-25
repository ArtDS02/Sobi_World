# Hầm Mộ Rune (`map_ruins_crypt`)

Khu **Tàn Tích Cổ** · 72 × 40 ô · tha hóa 80% · **map ngầm** (không nằm trên đại bản đồ mặt đất)

Hầm Mộ Rune, MAP NGẦM, khu bí mật của Tàn Tích: hầm mộ dưới đền, hành lang và phòng mộ. Hai phiến sáng đố (đặt sau). Vật mốc: bức tường cổ.

**Không khí khu:** đền đá cổ màu sa thạch hồng xám, nền lát đá vỡ, rêu khô, cát bụi; trang nghiêm và đang suy tàn.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_ruins_crypt.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `tham-chieu/nen-tran-ruins.png` | **bảng màu và không khí** của khu (map sáng hơn nền trận, cùng tông) | không lấy góc nhìn (nền trận nhìn ngang), không vẽ tha hóa |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xám nâu | đống đá đổ, nền đá vỡ chất cao, chân tường đổ thấp (tường, cột, tượng cao đặt sau thành ảnh riêng) | không |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

Map ngầm không có mép chung trên đại bản đồ. Giữ các miệng hầm và địa hình sát mép theo sơ đồ.
- **mép bắc** Ô nước (cột) không. Ô đường (cột) 29–33.
- **mép đông** Ô nước (hàng) không. Ô đường (hàng) 29–33.
- **mép nam** Ô nước (cột) không. Ô đường (cột) không.
- **mép tây** Ô nước (hàng) không. Ô đường (hàng) 19–23.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_ruins_gate` (trail) | 0, 20 (1×2) | đường đất chạm mép |
| lối ra → `map_ruins_hall` (stairs) | 30, 0 (2×1) | đầu bậc xuống: nền phẳng quanh, bậc là ảnh riêng |
| lối ra → `map_ruins_sanctum` (stairs) | 71, 30 (1×2) | đầu bậc xuống: nền phẳng quanh, bậc là ảnh riêng |
| cổng nguyên tố LIGHT | 17, 30 (1×6) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (roof) | 7, 27 (13×11) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Bức tường cổ | 29, 19 (4×3) | nền phẳng, chừa chỗ |
| sân subboss | quanh 20, 31 (bán kính 3 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| sân mutant | quanh 56, 26 (bán kính 2 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 3, 19 | nền phẳng |
| suối hồi | 30, 8 | nền phẳng 1 ô quanh |
| bia kể chuyện | 27, 21 | nền phẳng 1 ô quanh |
| vật đố | 30, 17 | nền phẳng 1 ô quanh |
| vật đố | 59, 31 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 72:40 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4608 × 2560** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_ruins_crypt/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4608.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
