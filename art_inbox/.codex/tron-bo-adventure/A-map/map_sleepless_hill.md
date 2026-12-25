# Đồi Đồng Hồ Cát (`map_sleepless_hill`)

Khu **Thung Lũng Không Ngủ** · 48 × 27 ô · tha hóa 75% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Đồi Đồng Hồ Cát, hang ổ trùm khu: đồi ba vòng thềm, mỗi vòng một cửa bậc so le; suối đen dải nam. Vật mốc: đá đồng hồ cát.

**Không khí khu:** rừng tím chàm, đất tím xám, rêu chàm, lá khô bạc; chiều tà kéo dài ánh hồng tím, KHÔNG tối đen, đường vẫn đọc rõ.

**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_sleepless_hill.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `ket-qua/khu-moi/thung_khong_ngu/khoa-phong-cach.png` (vẽ ở giai đoạn 5, phải có trước khi vẽ map này) | **bảng màu, chất đất và cách vẽ chỗ đi / chặn / nước** đã chốt của khu | không lấy bố cục (tranh khóa chỉ một màn hình) |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xanh ô liu nhạt | cao nguyên, nền cao hơn | được |
| cam | dốc / bậc đất đá lên xuống cao nguyên | được |
| nâu đậm | vách, mép đứng của cao nguyên (mặt đứng thấy được) | không |
| tím than | rừng rậm tối, rễ trồi, đá phủ rêu (cây lớn đặt sau thành ảnh riêng) | không |
| tím lam | suối tĩnh đen ánh tím, mặt nước như gương | không |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

- **mép bắc:** ngoài đại bản đồ (vùng chưa khám phá). Khối rừng rậm tối, rễ trồi, đá phủ rêu kín, trừ lối ra ghi ở dưới.
- **mép đông:** ngoài đại bản đồ (vùng chưa khám phá). Khối rừng rậm tối, rễ trồi, đá phủ rêu kín, trừ lối ra ghi ở dưới.
- **mép nam:** ngoài đại bản đồ (vùng chưa khám phá). Khối rừng rậm tối, rễ trồi, đá phủ rêu kín, trừ lối ra ghi ở dưới.
- **mép tây, hàng 0–26:** giáp **Bãi Khung Dệt** (`map_sleepless_loom`). Ô nước (hàng) 23–26. Ô đường (hàng) 14–19. Nối đường sang đúng dải ô trên.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_sleepless_loom` (trail) | 0, 15 (1×4) | đường đất chạm mép |
| khu ẩn (canopy) | 1, 19 (5×4) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Đá đồng hồ cát | 21, 8 (4×4) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |
| sân boss | quanh 30, 16 (bán kính 5 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 4, 11 | nền phẳng |
| suối hồi | 6, 21 | nền phẳng 1 ô quanh |
| bia kể chuyện | 10, 15 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 48:27 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **3072 × 1728** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_sleepless_hill/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-3072.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
