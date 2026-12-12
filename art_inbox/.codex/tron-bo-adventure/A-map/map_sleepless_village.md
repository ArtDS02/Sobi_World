# Làng Mộng (`map_sleepless_village`)

Khu **Thung Lũng Không Ngủ** · 72 × 40 ô · tha hóa 70% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Làng Mộng, khu bí mật: hồ gương phủ giữa-nam, các đảo chòi nối bằng ván; bờ bắc rừng chòi treo. Vật mốc: chòi ngủ treo.

**Không khí khu:** rừng tím chàm, đất tím xám, rêu chàm, lá khô bạc; chiều tà kéo dài ánh hồng tím, KHÔNG tối đen, đường vẫn đọc rõ.

**Map mới, bố cục nháp** (`docs/maps/atlas/maps_new.json`, tên map là tên tạm): vẽ đúng sơ đồ như map cũ. Bố cục có thể còn chỉnh nhỏ khi đưa vào game; nếu sơ đồ trong `A-map/so-do/` đổi thì vẽ lại theo sơ đồ mới.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_sleepless_village.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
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

- **mép bắc:** ngoài đại bản đồ (vùng chưa khám phá). Khối rừng rậm tối, rễ trồi, đá phủ rêu kín, trừ lối ra ghi ở dưới.
- **mép đông:** ngoài đại bản đồ (vùng chưa khám phá). Khối rừng rậm tối, rễ trồi, đá phủ rêu kín, trừ lối ra ghi ở dưới.
- **mép nam:** ngoài đại bản đồ (vùng chưa khám phá). Khối rừng rậm tối, rễ trồi, đá phủ rêu kín, trừ lối ra ghi ở dưới.
- **mép tây, hàng 0–35:** giáp **Cửa Thung Mộng** (`map_sleepless_gate`). Lối nối ở hàng 6–9: đường chạm mép đúng chỗ này, rộng như sơ đồ (miệng ≈ 5 ô, ít nhất 4,5 ô), để bên kia nối thẳng sang.
- **mép tây, hàng 36–39:** giáp **Bãi Khung Dệt** (`map_sleepless_loom`). Không có lối qua: mép kín, nhưng chất đất, cây, đá ở dải mép phải liền với bên kia.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_sleepless_gate` (trail) | 0, 6 (1×4) | đường đất chạm mép |
| chỗ đặt cầu | 34–38, 12–19 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 23–33, 22–26 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 39–49, 23–27 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| chỗ đặt cầu | 6–16, 25–29 | vẽ nước liền bên dưới; hai bờ đầu cầu phẳng, thẳng hàng với đường, không đá nhô, không lau sậy |
| cổng nguyên tố DARK | 35, 27 (3×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (canopy) | 22, 3 (6×4) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| khu ẩn (canopy) | 44, 3 (6×4) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| khu ẩn (canopy) | 52, 8 (6×3) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Chòi ngủ treo | 36, 6 (5×4) | nền phẳng, chừa chỗ (vật mốc là ảnh riêng) |
| sân subboss | quanh 60, 30 (bán kính 3 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| sân mutant | quanh 63, 14 (bán kính 2 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 13, 6 | nền phẳng |
| suối hồi | 30, 9 | nền phẳng 1 ô quanh |
| NPC | 24, 9 | nền phẳng 1 ô quanh |
| NPC | 50, 9 | nền phẳng 1 ô quanh |
| bia kể chuyện | 8, 12 | nền phẳng 1 ô quanh |
| bia kể chuyện | 65, 18 | nền phẳng 1 ô quanh |
| vật đố | 20, 29 | nền phẳng 1 ô quanh |
| vật đố | 53, 29 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 72:40 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4608 × 2560** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_sleepless_village/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4608.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
