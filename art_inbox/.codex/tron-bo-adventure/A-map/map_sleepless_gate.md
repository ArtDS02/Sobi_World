# Cửa Thung Mộng (`map_sleepless_gate`)

Khu **Thung Lũng Không Ngủ** · 64 × 36 ô · tha hóa 60% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Cửa Thung Mộng, map đầu của Thung Lũng Không Ngủ, vào từ Điện Phong Ấn: rừng rậm, suối đen uốn từ bắc xuống nam qua giữa, hai cầu gỗ. Vật mốc: gốc cây mộng rỗng.

**Không khí khu:** rừng tím chàm, đất tím xám, rêu chàm, lá khô bạc; chiều tà kéo dài ánh hồng tím, KHÔNG tối đen, đường vẫn đọc rõ.

**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_sleepless_gate.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `ket-qua/khu-moi/thung_khong_ngu/khoa-phong-cach.png` (vẽ ở giai đoạn 5, phải có trước khi vẽ map này) | **bảng màu, chất đất và cách vẽ chỗ đi / chặn / nước** đã chốt của khu | không lấy bố cục (tranh khóa chỉ một màn hình) |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| tím than | rừng rậm tối, rễ trồi, đá phủ rêu (cây lớn đặt sau thành ảnh riêng) | không |
| tím lam | suối tĩnh đen ánh tím, mặt nước như gương | không |
| tím lam (nằm trong nước) | chỗ đặt cầu / ván (cầu là ảnh riêng, KHÔNG vẽ) | được |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

- **mép bắc:** ngoài đại bản đồ (vùng chưa khám phá). Khối rừng rậm tối, rễ trồi, đá phủ rêu kín, trừ lối ra ghi ở dưới.
- **mép đông, hàng 0–35:** giáp **Làng Mộng** (`map_sleepless_village`). Ô nước (hàng) không. Ô đường (hàng) 6–10. Nối đường sang đúng dải ô trên.
- **mép nam, cột 0–63:** giáp **Bãi Khung Dệt** (`map_sleepless_loom`). Ô nước (cột) 37–42. Ô đường (cột) 28–32. Nối đường sang đúng dải ô trên.
- **mép tây, hàng 4–30:** giáp **Điện Phong Ấn** (`map_ruins_sanctum`). Ô nước (hàng) không. Ô đường (hàng) 16–20. Nối đường sang đúng dải ô trên.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_ruins_sanctum` (trail) | 0, 16 (1×4) | đường đất chạm mép |
| lối ra → `map_sleepless_loom` (trail, khóa sau trùm) | 28, 35 (4×1) | đường đất chạm mép |
| lối ra → `map_sleepless_village` (trail) | 63, 6 (1×4) | đường đất chạm mép |
| chỗ đặt cầu | 34–39, 4–8 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 27–32, 15–19 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố DARK | 51, 28 (5×2) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (canopy) | 10, 21 (6×4) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| khu ẩn (canopy) | 42, 26 (6×4) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Gốc cây mộng rỗng | 44, 20 (5×5) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |
| cổng dịch chuyển | 7, 22 | nền phẳng |
| suối hồi | 14, 22 | nền phẳng 1 ô quanh |
| bia kể chuyện | 6, 16 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 64:36 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4096 × 2304** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_sleepless_gate/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4096.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
