# Mỏ Quặng Bỏ Hoang (`map_mountain_mine`)

Khu **Núi Đá Vọng** · 64 × 36 ô · tha hóa 40% · **map ngầm** (không nằm trên đại bản đồ mặt đất)

Mỏ Quặng Bỏ Hoang, MAP NGẦM: lòng mỏ trong núi nhìn từ trên, khối đá hang tối, kênh dung nham chảy qua có cầu. Vật mốc: tháp nâng mỏ.

**Không khí khu:** núi đá xám tím, đá phiến, sỏi, bụi tro mỏng, ánh ấm hắt từ dung nham; khô, gió, không có cỏ xanh tươi.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_mountain_mine.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `tham-chieu/nen-tran-mountain.png` | **bảng màu và không khí** của khu (map sáng hơn nền trận, cùng tông) | không lấy góc nhìn (nền trận nhìn ngang), không vẽ tha hóa |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xám tím | khối đá núi, sườn đá lởm chởm không đi được (vách cao, cột đá đặt sau thành ảnh riêng) | không |
| cam đỏ | dung nham (chảy chậm, sáng cam đỏ, mép nguội sẫm) | không |
| xanh dương (nằm trong nước) | chỗ đặt cầu (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

Map ngầm không có mép chung trên đại bản đồ. Giữ các miệng hầm và địa hình sát mép theo sơ đồ.
- **mép bắc** Ô nước (cột) 43–44. Ô đường (cột) không.
- **mép đông** Ô nước (hàng) không. Ô đường (hàng) 19–23.
- **mép nam** Ô nước (cột) 40–41. Ô đường (cột) 33–37.
- **mép tây** Ô nước (hàng) không. Ô đường (hàng) 9–13.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_mountain_foot` (tunnel) | 0, 10 (1×2) | miệng hầm: nền đá có hõm tối trong vách, nền trước miệng phẳng |
| lối ra → `map_mountain_peak` (tunnel, khóa sau trùm) | 63, 20 (1×2) | miệng hầm: nền đá có hõm tối trong vách, nền trước miệng phẳng |
| lối ra → `map_mountain_tunnels` (tunnel) | 34, 35 (2×1) | miệng hầm: nền đá có hõm tối trong vách, nền trước miệng phẳng |
| chỗ đặt cầu | 40–44, 4–8 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 38–41, 18–22 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố LIGHTNING | 54, 30 (5×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| cổng nguyên tố WATER | 10, 22 (5×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (rock) | 27, 2 (8×6) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Tháp nâng mỏ | 24, 20 (3×3) | nền phẳng, chừa chỗ |
| cổng dịch chuyển | 5, 11 | nền phẳng |
| suối hồi | 51, 7 | nền phẳng 1 ô quanh |
| bia kể chuyện | 35, 27 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 64:36 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4096 × 2304** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_mountain_mine/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4096.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
