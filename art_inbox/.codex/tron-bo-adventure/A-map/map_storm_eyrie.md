# Đài Chim Gió (`map_storm_eyrie`)

Khu **Đỉnh Giông Trôi** · 48 × 27 ô · tha hóa 55% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Đài Chim Gió, hang ổ trùm khu: cao nguyên nửa tây, ba đoạn bậc xoắn lên sân trùm; biển mây dải bắc và nam. Vật mốc: tượng chim đá gió.

**Không khí khu:** mảnh núi granit xám xanh treo trên biển mây, cỏ gió ngả, sỏi bạc; trời xám chì, ánh sét vàng nhạt rất xa.

**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_storm_eyrie.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `ket-qua/khu-moi/dinh_giong/khoa-phong-cach.png` (vẽ ở giai đoạn 5, phải có trước khi vẽ map này) | **bảng màu, chất đất và cách vẽ chỗ đi / chặn / nước** đã chốt của khu | không lấy bố cục (tranh khóa chỉ một màn hình) |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xanh ô liu nhạt | cao nguyên, nền cao hơn | được |
| cam | dốc / bậc đất đá lên xuống cao nguyên | được |
| nâu đậm | vách, mép đứng của cao nguyên (mặt đứng thấy được) | không |
| xám lam | vách mảnh núi, mép gãy lởm chởm (vật cao đặt sau thành ảnh riêng) | không |
| trắng xám | biển mây bên dưới (không đi được): sáng, mềm, thấy đáy mây xa | không |

## Mép map và map hàng xóm

- **mép bắc, cột 0–47:** giáp **Tổ Mây** (`map_storm_nest`). Không có lối qua: mép kín, nhưng chất đất, cây, đá ở dải mép phải liền với bên kia.
- **mép đông, hàng 0–26:** giáp **Quần Đảo Neo Xích** (`map_storm_isles`). Lối nối ở hàng 16–19: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép nam:** ngoài đại bản đồ (vùng chưa khám phá). Khối vách mảnh núi, mép gãy lởm chởm kín, trừ lối ra ghi ở dưới.
- **mép tây:** ngoài đại bản đồ (vùng chưa khám phá). Khối vách mảnh núi, mép gãy lởm chởm kín, trừ lối ra ghi ở dưới.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_storm_isles` (trail) | 47, 16 (1×4) | đường đất chạm mép |
| khu ẩn (canopy) | 30, 10 (7×5) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Tượng chim đá gió | 20, 14 (4×5) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |
| sân boss | quanh 12, 13 (bán kính 5 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 40, 12 | nền phẳng |
| suối hồi | 15, 22 | nền phẳng 1 ô quanh |
| bia kể chuyện | 3, 3 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 48:27 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **3072 × 1728** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_storm_eyrie/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-3072.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
