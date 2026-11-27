# Thưởng theo canh giữ: số nháp và mô phỏng (bước E, phần rương)

**Ngày:** 2026-11-28 · **Trạng thái:** bản nháp để chọn hướng, **chưa phải quyết định**. Chưa đổi dữ liệu game.
Mảnh nguyên tố (phần còn lại của bước E) chưa nằm trong file này.

## 1. Cách tính
- Rương đang có và bảng rơi lấy từ `maps.json`, `zones.json`.
- Tiền mỗi rương = tiền trung bình rương Gỗ của khu × hệ số **Gỗ 1 · Bạc 2 · Vàng 4 · Cổ Đại 8**. Bảng rơi đang có
  đã đúng tỷ lệ 1 : 2 : 4.
- Rương Bạc, Vàng, ẩn đang có được dùng trước cho chỗ của quái canh (giữ id: đã mở vẫn là đã mở). Thiếu thì thêm
  mới. Rương Gỗ giữ nguyên, nằm ở chỗ đi lại tự do.
- Rương đặt tay chỉ mở một lần, nên mọi con số là tổng **cả đời chơi**.
- Kinh nghiệm (đề xuất): Gỗ không có; Bạc 35% một sách nhỏ (300); Vàng một sách nhỏ; Cổ Đại một sách vừa (1.200).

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
| Kinh nghiệm từ sách mới | 0 | 33.420 | **22.185** |

Tiền theo khu (Gọn): Rừng 4.050 · Núi 4.562 · Tàn Tích 4.250 · Biển 3.410.

**Đặt cạnh các nguồn khác**
- Quà đăng nhập: 3.150 mỗi vòng 7 ngày (`npm run sim:economy`). Phần tiền tăng thêm của phương án Gọn (7.434) bằng
  khoảng 17 ngày quà; phương án Đầy đủ (14.070) khoảng 31 ngày.
- Kinh nghiệm để **một** thú từ cấp 1: cấp 10 cần 4.439, cấp 16 cần 15.116, cấp 22 cần 34.271, cấp 30 cần 75.598.
  Sách từ rương của phương án Đầy đủ đủ đưa một thú tới gần cấp 22; Gọn khoảng cấp 18.
- **Chưa so** với kinh nghiệm nhận từ đánh trận trong một lượt chơi thật, nên chưa biết sách rương làm nhanh tiến độ
  bao nhiêu. Đây là việc phải làm trước khi chốt (thêm số đo vào `sim:adventure`).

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
- [ ] Số rương: **Gọn** (đề xuất) hay Đầy đủ.
- [ ] Đợt đầu không có Huyền thoại.
- [ ] Rương cũ được nâng bậc và tính vào chỗ canh (Y7). Người đã mở rồi không được mở lại.

Số tiền và kinh nghiệm chỉ chốt sau khi có phép so với kinh nghiệm đánh trận.
