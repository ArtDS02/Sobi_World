# Xưởng Tượng (`map_ruins_workshop`)

Khu **Tàn Tích Cổ** · 72 × 40 ô · tha hóa 55% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Xưởng Tượng, khu thử thách của Tàn Tích, xuống bậc từ Hành Lang Rune: bốn sân xưởng chữ nhật nối dốc ngắn hình chữ Z, kênh làm nguội có hai cầu. Vật mốc: tượng khổng lồ dang dở.

**Không khí khu:** sàn sa thạch, bụi đá trắng, mạt đá; nắng gắt, bụi lơ lửng nhẹ.

**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_ruins_workshop.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `ket-qua/khu-moi/xuong_tuong/khoa-phong-cach.png` (vẽ ở giai đoạn 5, phải có trước khi vẽ map này) | **bảng màu, chất đất và cách vẽ chỗ đi / chặn / nước** đã chốt của khu | không lấy bố cục (tranh khóa chỉ một màn hình) |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| cam | dốc / bậc đất đá lên xuống cao nguyên | được |
| nâu đậm | vách, mép đứng của cao nguyên (mặt đứng thấy được) | không |
| xám nâu | khối đá thô chưa đẽo, tường xưởng đổ | không |
| xanh dương | kênh dẫn nước làm nguội đá | không |
| xanh dương (nằm trong nước) | chỗ đặt cầu / ván (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

- **mép bắc, cột 0–63:** giáp **Hành Lang Rune** (`map_ruins_hall`). Ô nước (cột) không. Ô đường (cột) 31–36, 55–59. Nối đường sang đúng dải ô trên.
- **mép đông:** ngoài đại bản đồ (vùng chưa khám phá). Khối khối đá thô chưa đẽo, tường xưởng đổ kín, trừ lối ra ghi ở dưới.
- **mép nam:** ngoài đại bản đồ (vùng chưa khám phá). Khối khối đá thô chưa đẽo, tường xưởng đổ kín, trừ lối ra ghi ở dưới.
- **mép tây:** ngoài đại bản đồ (vùng chưa khám phá). Khối khối đá thô chưa đẽo, tường xưởng đổ kín, trừ lối ra ghi ở dưới.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_ruins_hall` (stairs) | 31, 0 (4×1) | đầu bậc xuống: nền phẳng quanh, bậc là ảnh riêng |
| chỗ đặt cầu | 38–42, 20–21 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 60–64, 20–21 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| khu ẩn (roof) | 9, 32 (6×4) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| khu ẩn (roof) | 59, 15 (6×3) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Tượng khổng lồ dang dở | 60, 30 (6×6) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |
| sân subboss | quanh 58, 33 (bán kính 3 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| sân mutant | quanh 26, 30 (bán kính 2 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 10, 6 | nền phẳng |
| suối hồi | 38, 31 | nền phẳng 1 ô quanh |
| bia kể chuyện | 10, 12 | nền phẳng 1 ô quanh |
| bia kể chuyện | 54, 24 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 72:40 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4608 × 2560** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_ruins_workshop/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4608.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
