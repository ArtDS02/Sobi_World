# Xếp nhóm popup — chuẩn bị làm lại giao diện (2026-11-25)

Nguồn: 96 ảnh trong thư mục này (chụp 2026-11-16, xem `README.md`). Mỗi nhóm là **một khuôn bố cục**: làm đẹp ảnh đại diện thì
mọi popup trong nhóm dùng lại cùng khuôn đó (khác nhau ở nội dung, không khác ở cấu trúc).

- `_dai-dien/` — 18 ảnh đại diện (một ảnh / nhóm, tên theo nhóm). **Đây là ảnh đưa cho AI.**
- `_nhom/` — 19 tờ ghép, mỗi tờ là toàn bộ popup của một nhóm (ảnh đại diện ghi chữ đỏ). Đưa kèm nếu muốn AI biết khuôn phải chứa
  được những biến thể nào.

## Cách đưa cho AI để 18 nhóm ra cùng một phong cách

1. **Làm nhóm 01 trước** (hộp thoại nhỏ, đơn giản nhất), sửa tới khi ưng. Ảnh này thành **ảnh neo phong cách**.
2. Các nhóm sau: đính kèm **ảnh neo + ảnh đại diện của nhóm** (và tờ `_nhom/` nếu cần), dặn "giữ đúng phong cách ảnh neo".
   Không làm thế thì mỗi ảnh AI vẽ một kiểu, ghép vào game lại rối như cũ.
3. Mỗi nhóm chỉ cần **1 ảnh kết quả** ở cỡ 1600 × 900 (cùng khung hình game). Bỏ vào **`docs/ui-popups/_ai/`**, đặt **trùng tên
   ảnh đại diện** trong `_dai-dien/` (ví dụ `_ai/01-hop-thoai-nho.png`). Muốn gửi thêm phương án phụ thì thêm hậu tố
   `-b`, `-c` (ví dụ `04-cua-hang-b.png`); file không hậu tố là bản chính.

### Câu lệnh chung (dán đầu mỗi lần)

> Đây là ảnh chụp một popup trong game nông trại cozy (phong cách hoạt hình mềm, màu kem, gỗ ấm, hồng phấn). Hãy thiết kế lại
> **chỉ phần popup** cho đẹp, gọn và dễ dùng hơn, giữ nguyên nền game phía sau và giữ nguyên nội dung chữ tiếng Việt, số liệu, các
> nút chức năng. Yêu cầu: tiêu đề rõ có icon; chia nội dung thành nhóm có khoảng thở; **mỗi popup chỉ một nút chính nổi bật**, nút
> phụ nhẹ hơn, nút bị khóa ghi lý do ngắn ngay dưới; chi phí hiện dạng chip "icon + đang có / cần", thiếu thì tô đỏ; số lớn dùng
> thanh tiến độ hoặc icon thay chữ dài; không có nút "Đóng" trùng với nút ✕; chữ tối thiểu dễ đọc ở 1600 × 900; không thêm logo,
> nhân vật hay thương hiệu nào khác. Ảnh 1600 × 900.

## 19 nhóm

| # | Nhóm | Ảnh đại diện | Thành viên (số ảnh) | Khuôn phải chứa được / lỗi cần sửa |
|---|---|---|---|---|
| 01 | **Hộp thoại nhỏ** (xác nhận, nhập, chọn 1) | `2-nong-trai/08-farm-heo-xuat-chuong` | 1-chung/19, 20, 21 · 2-nong-trai/08, 09, 11, 12 · 3-vuon/02 · 4-may/01 · 5-thuy-cung/09 · 6-phieu-luu/14 (11) | Có / không kèm bảng tính tiền; ô nhập tên; ô số lượng + "Tối đa"; danh sách chọn 1 (chọn heo giao đơn, chọn cổng). Lỗi: chữ trôi, chi tiết giá như văn bản thô, nút Hủy / Xác nhận ngang hàng |
| 02 | **Công trình & ô trồng** (trạng thái + hành động) | `4-may/08-may-suoi-may` | 2-nong-trai/03, 04 · 3-vuon/09, 10, 11, 12 · 4-may/08, 09, 10 · 5-thuy-cung/01 (10) | Máy làm theo mẻ (tiến độ, nhận), nâng cấp ngay trong hộp, ô đất / ô hoa (tiến độ lớn, nút chăm). Lỗi: không có thanh tiến độ, không icon thành phẩm, nút nâng cấp là câu dài nhồi trong nút, "Đóng" trùng ✕ |
| 03 | **Nâng cấp** (trước → sau + chi phí) | `3-vuon/03-vuon-nang-cap-khu` (phụ: `1-chung/12-cong-nghe`) | 3-vuon/03 · 4-may/02 · 1-chung/12 (3) | Một mục (khu, tầng) và danh sách nhiều mục (công nghệ). Lỗi: "10.393.899/15.000" khó hiểu, vật liệu không icon, công nghệ toàn chữ |
| 04 | **Cửa hàng** (lưới mua, số lượng) | `3-vuon/05-vuon-cua-hang` | 1-chung/04, 05, 06, 07, 15 · 3-vuon/05 · 4-may/04 · 5-thuy-cung/02 · 6-phieu-luu/03 (9) | Có tab; thẻ hàng (ảnh, tên, công dụng, giá, đang có, ô số lượng + Tối đa, nút mua); trạng thái trống ("Đã mở hết chuồng", thương nhân vắng). Lỗi: thẻ nhỏ chữ li ti, mỗi khu một màu nút |
| 05 | **Chế tạo & đúc khuôn** (công thức, vật liệu) | `6-phieu-luu/04-phieu-luu-lo-ren` (phụ: `3-vuon/04-vuon-xuong-duc-khuon`) | 3-vuon/04 · 4-may/03 · 6-phieu-luu/04 (3) | Công thức nhiều vật liệu (có / cần), làm ×1 / ×10; mẫu khuôn trả xu hoặc Gems, điều kiện mở. Lỗi: dày đặc, hai lựa chọn giá chen nhau |
| 06 | **Lai giống** (chọn cha mẹ → kết quả) | `3-vuon/08-vuon-lai-giong` (phụ: `2-nong-trai/07-farm-heo-phoi-giong`) | 2-nong-trai/07 · 3-vuon/08 · 4-may/07 · 5-thuy-cung/07 (4) | Hai ô cha mẹ + ô kết quả, danh sách công thức đã biết, chọn hoa tăng đột biến. Lỗi: phối giống heo là cột chip dài không có hình |
| 07 | **Kho đồ** (lưới vật phẩm có lọc) | `1-chung/22-vat-pham` | 1-chung/22 · 3-vuon/06 · 4-may/05 · 5-thuy-cung/03, 06 · 6-phieu-luu/05 (6) | Tab khu, tìm kiếm, sắp xếp, chip loại, thẻ vật phẩm có nút dùng / bán; "Cá trong túi" là danh sách có nút thả / bán. Lỗi: 3 hàng lọc chồng nhau |
| 08 | **Thẻ sinh vật** (heo, cá) | `2-nong-trai/05-farm-heo` | 2-nong-trai/05, 06, 10 · 5-thuy-cung/08 (4) | Ảnh + tên + nhãn, chỉ số dạng thanh, thân thiết, tính trạng, mục đích nuôi, nhóm nút (chăm sóc / chữa / phối / bán), phả hệ. Lỗi lớn nhất game: ~12 nút hồng lộn xộn, chữ xuống 3 dòng, phải cuộn |
| 09 | **Hồ sơ chiến binh** (có tab) | `6-phieu-luu/06-phieu-luu-ho-so` | 6-phieu-luu/06, 07, 08, 09, 10 (5) | 5 tab: Chỉ số, Kỹ năng, Cây kỹ năng, Trang bị, Đền Huấn Luyện. Lỗi: hộp hẹp dài phải cuộn, tab xuống 2 hàng |
| 10 | **NPC** (lời chào + chủ đề) | `2-nong-trai/01-farm-npc-co-cuu-mo` | 1-chung/11 · 2-nong-trai/01 · 3-vuon/07 · 4-may/06 · 5-thuy-cung/04 · 6-phieu-luu/02 (6) | Chân dung NPC, bong bóng lời, gợi ý việc cần làm, chip chủ đề, tin đồn (Nhà lai giống) |
| 11 | **Danh sách & tiến độ** | `1-chung/16-thanh-tich` (phụ: `1-chung/02-sanh-bo-suu-tap`) | 1-chung/02, 16, 17 (3) | Mục tiêu có thanh tiến độ + thưởng + "Đã nhận"; mốc bộ sưu tập + lưới sinh vật; lịch sử giao dịch. Lỗi: dòng mảnh, khó quét mắt |
| 12 | **Đơn hàng** | `1-chung/10-don-hang-cua-trai` | 1-chung/09, 10 (2) | Thẻ đơn: cần gì (có / cần), thưởng, giờ còn lại, nút giao, đổi đơn bằng Ngọc; 2 tab Sảnh / trại |
| 13 | **Bảng tin & tóm tắt** | `1-chung/25-trong-luc-vang-mat` (phụ: `1-chung/08-cho`) | 1-chung/08, 13, 14, 23, 24, 25 (6) | Tóm tắt theo khu có nút đi tới; thông báo chuông; thời tiết hôm nay / mai; sự kiện; bảng giá chợ. Lỗi: chợ là khối chữ dày đặc |
| 14 | **Menu & cài đặt** | `1-chung/18-cai-dat` (phụ: `1-chung/03-menu`) | 1-chung/03, 18 · 2-nong-trai/02 · 3-vuon/01 (4) | Nhóm cài đặt (âm thanh, trợ năng, ngôn ngữ, file lưu) với công tắc / nút chọn; menu chính; menu tròn bên phải. Lỗi: menu là 12 thanh hồng giống hệt nhau |
| 15 | **Mini-game** | `5-thuy-cung/12-thuy-cung-cau-ca-giat-can` | 3-vuon/13 · 5-thuy-cung/05, 10, 11, 12 (5) | Thanh bước (Quăng → Chờ → Kéo), khung chơi, một nút hành động to, tỉ lệ cá thu gọn |
| 16 | **Kết quả & phần thưởng** | `6-phieu-luu/22-tran-dau-ket-qua` | 5-thuy-cung/13 · 6-phieu-luu/11, 22, 23 (4) | Thắng / về trại / đi nhanh / câu hụt: tiêu đề cảm xúc, phần thưởng dạng icon, KN từng thành viên, một nút tiếp tục |
| 17 | **Trại Phiêu Lưu** (màn lớn) | `6-phieu-luu/01-phieu-luu-trai` | 6-phieu-luu/01 (1) | Chọn vùng, lọc và chọn đồng hành, khẩu phần, đội hình, Lên đường. Màn dày nhất game |
| 18 | **Trong trận** (lớp điều khiển) | `6-phieu-luu/18-tran-dau-ky-nang-chinh` | 6-phieu-luu/17, 18, 19, 20, 21 (5) | Thanh lượt, HUD đội, khay kỹ năng chính / phụ / vật phẩm, nhật ký. ⚠ Ảnh chụp trước decision 062 (HUD trận đã đổi): **chụp lại trước khi gửi AI** |
| 19 | Lớp phủ nhỏ — **không cần gửi AI** | — | 1-chung/01 · 6-phieu-luu/12, 13, 15, 16 (5) | Màn tải, mẹo, bản đồ nhỏ, bong bóng NPC, nhãn quái: tự theo màu / chữ của chuẩn chung khi triển khai |

Tổng 96 ảnh, mỗi ảnh đúng một nhóm.

## Sau khi có ảnh AI

Gửi 18 ảnh kết quả (hoặc từng đợt). Mình sẽ: rút ra bảng màu, cỡ chữ, khoảng cách, kiểu nút thành `docs/UI_POPUP_STANDARD.md`;
dựng component chung; chuyển từng nhóm popup sang khuôn mới, chụp trước / sau để duyệt. Chữ, số liệu và chức năng giữ nguyên
(ảnh AI chỉ quyết hình thức, không đổi luật chơi).
