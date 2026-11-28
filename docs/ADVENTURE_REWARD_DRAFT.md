# Thưởng theo canh giữ: số nháp và mô phỏng (bước E, phần rương)

**Ngày:** 2026-11-28 · **Trạng thái:** đã chốt các mục ở mục 5 (decision 092). Chưa đổi dữ liệu game.
Mảnh nguyên tố (phần còn lại của bước E) chưa nằm trong file này.

## 1. Cách tính
- Rương đang có và bảng rơi lấy từ `maps.json`, `zones.json`.
- Tiền mỗi rương = tiền trung bình rương Gỗ của khu × hệ số **Gỗ 1 · Bạc 2 · Vàng 4 · Cổ Đại 8**. Bảng rơi đang có
  đã đúng tỷ lệ 1 : 2 : 4.
- Rương Bạc, Vàng, ẩn đang có được dùng trước cho chỗ của quái canh (giữ id: đã mở vẫn là đã mở). Thiếu thì thêm
  mới. Rương Gỗ giữ nguyên, nằm ở chỗ đi lại tự do.
- Rương đặt tay chỉ mở một lần, nên mọi con số là tổng **cả đời chơi**.
- Kinh nghiệm: **sách nhẹ** (chủ dự án chọn 2026-11-28): Bạc không có; Vàng 35% một sách nhỏ (300); Cổ Đại một sách
  nhỏ. Rương Gỗ giữ như đang chạy (có sách nhỏ). Mức cũ (Bạc 35% sách nhỏ, Vàng một sách nhỏ, Cổ Đại một sách vừa 1.200) chỉ còn
  dùng để so sánh.

## 2. Hai phương án số rương

| Quái canh | Đầy đủ (bảng ở đề xuất bậc quái) | **Gọn (đề xuất)** |
|---|---|---|
| Trùm | 1 Cổ Đại + 2 Vàng + 2 Bạc | 1 Cổ Đại + 1 Vàng + 2 Bạc |
| Trùm Phụ | 1 Vàng + 2 Bạc | 1 Vàng + 1 Bạc |
| Kỳ Dị | 1 Cổ Đại + 1 Vàng | 1 Cổ Đại |
| Rương Giả (Kỳ Dị) | 1 Cổ Đại + 1 Vàng | 1 Vàng |
| Tinh Anh | 1 Bạc | 1 Bạc |

## 3. Kết quả

| | Hiện tại | Đầy đủ | Gọn |
|---|---:|---:|---:|
| Tổng rương | 73 | 116 | **92** |
| trong đó Cổ Đại | 0 | 17 | **11** |
| id rương phải thêm | 0 | 43 | **19** |
| Tổng tiền từ rương | 8.838 | 22.908 (×2,6) | **16.272 (×1,8)** |
| Gem trung bình | 34 | 105 | 72 |
| Kinh nghiệm từ sách mới, mức cũ | 0 | 33.420 | 22.185 |
| Kinh nghiệm từ sách mới, sách nhẹ | 0 | chưa tính | **5.085** |

Tiền theo khu (Gọn): Rừng 4.050 · Núi 4.562 · Tàn Tích 4.250 · Biển 3.410.

**Đặt cạnh các nguồn khác**
- Quà đăng nhập: 3.150 mỗi vòng 7 ngày (`npm run sim:economy`). Phần tiền tăng thêm của phương án Gọn (7.434) bằng
  khoảng 17 ngày quà; phương án Đầy đủ (14.070) khoảng 31 ngày.
- Kinh nghiệm để **một** thú từ cấp 1: cấp 10 cần 4.439, cấp 16 cần 15.116, cấp 22 cần 34.271, cấp 30 cần 75.598.
  Theo mức sách cũ, sách từ rương của phương án Đầy đủ đủ đưa một thú tới gần cấp 22; Gọn khoảng cấp 18. Sách nhẹ
  (Gọn) đủ đưa một thú tới khoảng cấp 10.
- Các mức cấp trên là khi **một thú dùng hết** sách. So với đánh trận: mục 3b.

## 3b. So với kinh nghiệm đánh trận (phương án Gọn)

Đo bằng `npx tsx scripts/measure/adventureXp.ts`: tính giá trị trung bình theo dữ liệu và công thức thưởng của game,
không đánh trận thật. Kinh nghiệm trận cộng đủ cho cả 3 thú; sách chỉ vào một thú, nên "mỗi thú" là sách chia 3.

**Dọn sạch một lần cả 4 khu** (mọi map, mọi nhóm quái đánh một lần), cộng dồn cho mỗi thú:

| Nguồn | Mỗi thú | Cấp đạt được |
|---|---:|---:|
| Đánh trận và sự kiện | 3.146 | 8,8 |
| + sách quà quái canh (đang có, tổng 65.400) | 21.800 | 19,4 |
| + sách rương Gỗ (đang có, trung bình 2.701) | 900 | 19,7 |
| + sách rương theo bản nháp (22.185) | 7.395 | 21,7 |

**Cấp sau mỗi khu** (dọn sạch lần lượt, chia đều sách):

| Khu | Dải cấp của khu | Hiện tại | Bản nháp | Sách nhẹ |
|---|---|---:|---:|---:|
| Rừng | 1–10 | 10,5 | 12,3 | 11,0 |
| Núi | 7–16 | 14,7 | 16,6 | 15,2 |
| Tàn Tích | 12–22 | 19,1 | 20,8 | 19,5 |
| Biển | 14–24 | 19,7 | 21,7 | 20,2 |

**Sách thêm bằng mấy chuyến đi lại** (chuyến đánh hết nhóm quái hồi lại trên mọi map của khu; mỗi chuyến 30 năng lượng):

| | Rừng | Núi | Tàn Tích | Biển |
|---|---:|---:|---:|---:|
| Kinh nghiệm một chuyến | 145 | 324 | 711 | 383 |
| Bản nháp (+7.395 mỗi thú) | 51 | 23 | 10 | 19 |
| Sách nhẹ (+1.695 mỗi thú) | 12 | 5 | 2 | 4 |

**Nhận xét**
- Lần dọn đầu, sách là nguồn chính: quà quái canh gấp khoảng 7 lần kinh nghiệm trận. Đi lặp mới là nơi đánh trận góp
  nhiều. Đặc tả gameplay đặt nhịp cấp 30 sau khoảng 25 ngày chơi đều; phép đo này chưa mô phỏng theo ngày.
- Quà quái canh đã giữ cấp đội sát dải cấp của khu. Bản nháp đẩy thêm khoảng 2 cấp: hết Rừng ở 12,3, vượt trần 10.
- **Sách nhẹ:** Cổ Đại một sách nhỏ, Vàng 35% một sách nhỏ, Bạc không có. Tổng 5.085, đội chỉ hơn hiện tại khoảng
  0,5 cấp. Tính trên đúng số rương của phương án Gọn.
- Biển: trùm không có sách quà, nên đội hiện chỉ lên 0,6 cấp ở khu này.
- Mục 1 ghi rương Gỗ không có kinh nghiệm, nhưng bảng rơi `chest_wood_*` đang chạy **có** sách nhỏ. Bảng trên tính
  theo hướng giữ nguyên; bỏ đi thì mỗi thú mất 900.

**Tiền:** dọn sạch một lần cả 4 khu được khoảng 2.317 xu từ đánh trận (chưa kể bảng rơi của trùm). Phần tăng của
phương án Gọn (7.434) gấp khoảng 3,2 lần số đó, bằng khoảng 19 chuyến đi lại ở Tàn Tích (387 xu mỗi chuyến).

**Giới hạn:** nhóm quái biến thể vàng tính là bắt được; không trừ nửa kinh nghiệm của thú gục; không tính Đi nhanh,
Vết Nứt, thanh tẩy sau khi hạ trùm, sách mua ở cửa hàng hay rèn.

## 4. Thiếu vật phẩm theo độ hiếm

Số vật phẩm khác nhau trong bảng rơi Phiêu lưu hiện nay:

| Khu | Phổ thông | Không phổ biến | Hiếm | Sử thi | Huyền thoại |
|---|---:|---:|---:|---:|---:|
| Rừng | 2 | 6 | 5 | **1** | **0** |
| Núi | 1 | 2 | 13 | **2** | **0** |
| Tàn Tích | 0 | 2 | 7 | 7 | **0** |
| Biển | 0 | 3 | 7 | 7 | **0** |

- Cả game chỉ có 3 vật phẩm Huyền thoại, đều của Aquarium và Cloud.
- Rương Cổ Đại cần ít nhất một món Sử thi, và 5% Huyền thoại.
- **Đề xuất:** đợt đầu **không có Huyền thoại** (5% dồn vào Sử thi). Huyền thoại đến cùng Bí Kíp ở đợt cuối.
  Để mỗi khu có ít nhất 3 món Sử thi thì Rừng cần thêm 2, Núi thêm 1; đều là thiết kế gốc, mỗi món cần một icon.

Tỷ lệ mỗi lượt quay (khung đã duyệt, bỏ Huyền thoại ở đợt đầu):

| Rương | Phổ thông | Không phổ biến | Hiếm | Sử thi | Số lượt |
|---|---:|---:|---:|---:|---:|
| Gỗ | 75% | 22% | 3% | 0% | 1 |
| Bạc | 45% | 38% | 15% | 2% | 2 |
| Vàng | 15% | 35% | 38% | 12% | 3 |
| Cổ Đại | 0% | 20% | 45% | 35% | 4, chắc chắn ≥ 1 Sử thi |

Vài mức chưa dùng được ở vài khu (Tàn Tích, Biển không có Phổ thông; Núi chỉ có 1). Khi lập danh sách: mức nào
khu không có thì dùng vật liệu chung (thảo dược, quặng, thuốc) làm Phổ thông.

## 5. Cần chủ dự án chọn
- [x] Số rương: **Gọn**.
- [x] Đợt đầu không có Huyền thoại.
- [x] Rương cũ được nâng bậc và tính vào chỗ canh (Y7). Người đã mở rồi không được mở lại.
- [x] Sách trong rương: **nhẹ** (mục 3b).
- [x] Rương Gỗ giữ sách nhỏ như đang chạy.

Chủ dự án chốt cả năm mục ngày 2026-11-28 (decision 092). Chưa đưa vào game.
