# Hang Xoáy Nước (`map_coast_whirl`)

Khu **Bờ Biển Muối** · 72 × 40 ô · tha hóa 60% · **map ngầm** (không nằm trên đại bản đồ mặt đất)

Hang Xoáy Nước, khu thử thách của Biển, MAP NGẦM vào từ miệng hang ở Vịnh Đắm Tàu: vách hang, hồ xoáy tròn giữa, gờ vòng quanh hồ, ba hốc bên. Vật mốc: vòm đá xoáy ốc.

**Không khí khu:** đá bờ ướt đen lam, cát hang; ánh xanh hắt từ mặt nước.

**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_coast_whirl.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `ket-qua/khu-moi/hang_xoay_nuoc/khoa-phong-cach.png` (vẽ ở giai đoạn 5, phải có trước khi vẽ map này) | **bảng màu, chất đất và cách vẽ chỗ đi / chặn / nước** đã chốt của khu | không lấy bố cục (tranh khóa chỉ một màn hình) |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xanh rêu xám | vách hang đá vôi biển | không |
| xanh dương | hồ xoáy (vẽ tĩnh, game làm xoáy) | không |
| xanh dương (nằm trong nước) | chỗ đặt cầu / ván (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

Map ngầm không có mép chung trên đại bản đồ. Giữ các miệng hầm và địa hình sát mép theo sơ đồ.
- **mép bắc** Ô nước (cột) không. Ô đường (cột) không.
- **mép đông** Ô nước (hàng) không. Ô đường (hàng) không.
- **mép nam** Ô nước (cột) không. Ô đường (cột) không.
- **mép tây** Ô nước (hàng) không. Ô đường (hàng) 18–22.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_coast_cove` (tunnel) | 0, 18 (1×4) | miệng hầm: nền đá có hõm tối trong vách, nền trước miệng phẳng |
| chỗ đặt cầu | 34–38, 24–29 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| khu ẩn (rock) | 11, 5 (5×3) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| khu ẩn (rock) | 11, 32 (5×3) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Vòm đá xoáy ốc | 34, 4 (5×4) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |
| sân subboss | quanh 36, 34 (bán kính 3 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| sân mutant | quanh 12, 33 (bán kính 2 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 6, 19 | nền phẳng |
| suối hồi | 59, 25 | nền phẳng 1 ô quanh |
| bia kể chuyện | 9, 7 | nền phẳng 1 ô quanh |
| bia kể chuyện | 66, 18 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 72:40 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4608 × 2560** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_coast_whirl/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4608.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
