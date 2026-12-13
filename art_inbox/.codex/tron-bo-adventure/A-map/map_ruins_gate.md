# Cổng Tàn Tích (`map_ruins_gate`)

Khu **Tàn Tích Cổ** · 64 × 36 ô · tha hóa 60% · nằm trên đại bản đồ (`../A-map/atlas.png`)

Cổng Tàn Tích, map đầu của Tàn Tích: sân đền lát đá rộng, lối vào uy nghi. Mép tây bắc chuyển từ đá núi sang đá đền. Vật mốc: tượng cổ vỡ.

**Không khí khu:** đền đá cổ màu sa thạch hồng xám, nền lát đá vỡ, rêu khô, cát bụi; trang nghiêm và đang suy tàn.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_ruins_gate.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `tham-chieu/nen-tran-ruins.png` | **bảng màu và không khí** của khu (map sáng hơn nền trận, cùng tông) | không lấy góc nhìn (nền trận nhìn ngang), không vẽ tha hóa |
| `ghep-mep/` dải mép của map hàng xóm đã vẽ (mục Mép) | màu, chất đất, nước tại đường mép chung | không chép vật, không chép bố cục bên trong |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xám nâu | đống đá đổ, nền đá vỡ chất cao, chân tường đổ thấp (tường, cột, tượng cao đặt sau thành ảnh riêng) | không |

## Mép map và map hàng xóm

Đường chính ≥ 5 ô; vùng sọc trên so-do-kiem là đường phụ 4 ô. Tọa độ bắt đầu từ 0, tính cả hai đầu. Bám theo dải ô đường thực tế bên dưới khi vẽ mép. Khung lối ra chỉ đánh dấu vị trí kích hoạt.

**Giữ tranh ĐẠT và địa hình khóa U6.** Quy ước bề rộng và sọc U7 chỉ áp dụng phía map chưa khóa.

- **mép bắc, cột 0–15:** giáp **Đèo Gió** (`map_mountain_pass`). Ô nước (cột) không. Ô đường (cột) 9–13. Nối đường sang đúng dải ô trên.
- **mép bắc, cột 16–63:** giáp **Đỉnh Dung Nham** (`map_mountain_peak`). Ô nước (cột) không. Ô đường (cột) 56–60. Nối đường sang đúng dải ô trên.
- **mép đông, hàng 0–35:** giáp **Hành Lang Rune** (`map_ruins_hall`). Ô nước (hàng) không. Ô đường (hàng) 12–21. Nối đường sang đúng dải ô trên.
- **mép nam:** ngoài đại bản đồ (vùng chưa khám phá). Khối đống đá đổ, nền đá vỡ chất cao, chân tường đổ thấp kín, trừ lối ra ghi ở dưới.
- **mép tây:** ngoài đại bản đồ (vùng chưa khám phá). Khối đống đá đổ, nền đá vỡ chất cao, chân tường đổ thấp kín, trừ lối ra ghi ở dưới.

Map nào vẽ sau thì **khớp theo map đã vẽ trước**: cắt dải 6 ô sát mép chung của tranh hàng xóm, đính kèm, nối liền màu, chất đất, mặt nước và đường. Nước chạm mép thì bên kia cũng có nước đúng chỗ đó.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_mountain_peak` (trail) | 56, 0 (4×1) | đường đất chạm mép |
| lối ra → `map_ruins_hall` (trail, khóa sau trùm) | 63, 12 (1×4) | đường đất chạm mép |
| lối ra → `map_ruins_crypt` (trail) | 63, 18 (1×2) | đường đất chạm mép |
| lối ra → `map_mountain_pass` (trail) | 9, 0 (4×1) | đường đất chạm mép |
| cổng nguyên tố LIGHT | 44, 1 (1×3) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (roof) | 52, 26 (9×7) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Tượng cổ | 34, 6 (3×3) | nền phẳng, chừa chỗ |
| cổng dịch chuyển | 4, 29 | nền phẳng |
| suối hồi | 8, 27 | nền phẳng 1 ô quanh |
| NPC | 34, 10 | nền phẳng 1 ô quanh |
| bia kể chuyện | 27, 25 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 64:36 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4096 × 2304** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_ruins_gate/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4096.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
