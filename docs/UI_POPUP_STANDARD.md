# Chuẩn giao diện popup — Sobi World (bản 1, chủ dự án duyệt 2026-11-25)

Tài liệu để **code theo**. `docs/ui-popups/cozy_fantasy_kawaii_popup_style_guide.md` giữ vai trò định hướng cảm giác;
khi hai bên khác nhau về **số đo, màu, nút, hành vi** thì file này thắng.

Ảnh AI trong `docs/ui-popups/_ai/` chỉ quyết **hình thức**. Chữ, số, tên vật phẩm, tab, bộ lọc và nút chức năng lấy từ game
đang chạy. Không chép gì từ ảnh AI vào i18n hay content (ảnh đã sai tên nguyên liệu và tự thêm chức năng).

## 1. Cỡ popup

| Cỡ | Rộng tối đa | Dùng cho (nhóm trong `NHOM_POPUP.md`) |
|---|---|---|
| S | 32rem | 01 hộp thoại nhỏ, 02 công trình, 13 tóm tắt, 15 mini-game, 16 kết quả |
| M | 40rem | 03 nâng cấp, 06 lai giống, 10 NPC, 11 danh sách, 12 đơn hàng, 14 cài đặt |
| L | 64rem | 04 cửa hàng, 05 chế tạo, 07 kho đồ, 08 thẻ sinh vật, 09 hồ sơ chiến binh |

- Cao tối đa 86vh. Chỉ thân popup cuộn; tiêu đề, tab và chân popup đứng yên. Không cuộn ngang cả popup.
- 08 và 09 đổi từ hộp hẹp phải cuộn sang cỡ L hai cột.
- 17 (Trại Phiêu Lưu) và 18 (trong trận) **không dùng khung popup**: chỉ dùng chung màu, chữ, nút, chip, thanh.
- Mọi kích thước viết bằng `rem` để 3 cỡ chữ trong Cài đặt phóng được cả giao diện.

## 2. Màu

Số trong ngoặc là độ tương phản với nền ghi cạnh nó. Ngưỡng: chữ thường ≥ 4,5; chữ lớn (≥ 1.2rem đậm) ≥ 3.

| Token | Mã | Dùng cho |
|---|---|---|
| `paper` | `#FFF2D9` | Nền popup |
| `ivory` | `#FFF9EC` | Card, hàng, ô nhập |
| `line` | `#F7D9A6` | Viền card, đường phân cách |
| `honey` | `#D99A55` | Viền ngoài popup |
| `wood` / `wood-deep` | `#B87943` / `#A96B38` | Bảng tiêu đề (chữ trắng ≥ 1.35rem đậm: 3,6 / 4,3) |
| `chestnut` | `#75452D` | Viền bảng gỗ, bóng chữ tiêu đề |
| `ink` | `#68432E` | Chữ chính (paper 7,8) |
| `ink-soft` | `#83604A` | Chữ phụ (paper 5,1). **Đổi** từ `#9B765D` (3,7) |
| `action` / `action-deep` | `#E04468` / `#B82E52` | Nút chính; chữ trắng ≥ 1.2rem đậm (4,0). **Đậm hơn** `#F05C7A` (3,2) |
| `action-small` | `#C9365A` | Nút chính nhỏ trong card (trắng 5,1) |
| `go` / `go-deep` | `#4F7F14` / `#38600B` | Nút "nhận / thu hoạch" (trắng 4,8). **Đổi** từ `#8DBD32` (2,2) |
| `good` | `#227535` | Số đủ, chỉ số tốt (paper 5,2) |
| `bad` / `bad-soft` | `#B93232` / `#FFE3E0` | Thiếu, cảnh báo (paper 5,3) |
| `reward` | `#FFE7A8` | Viên tổng kết / phần thưởng (ink 7,1) |
| `close` | `#E8586F` | Nút ✕ |

- Màu độ hiếm, nguyên tố và chế độ màu dễ nhìn giữ token hiện có (`_tokens.scss`, `_access.scss`).
  `good`, `bad` phải đi qua `--c-success`, `--c-danger` để chế độ dễ nhìn đổi được.
- Màu không bao giờ là dấu hiệu duy nhất: kèm ✓ / !, chữ hoặc số.
- Khu (Farm, Vườn, Mây, Thủy cung, Phiêu lưu) **không đổi màu nút**. Khác nhau ở icon tiêu đề và trang trí.

## 3. Chữ

Font `Sobi World Display` (đóng gói cùng game).

| Vai trò | Cỡ | Đậm |
|---|---|---|
| Tiêu đề popup | 1.5rem, tối đa 2 dòng, căn giữa | 800 |
| Số tổng kết | 1.75rem | 800 |
| Nút chân popup | 1.2rem | 800 |
| Nhãn hàng bảng tính | 1.1rem (giá trị 1.25rem) | 700 |
| Tên mục | 1rem | 700 |
| Mô tả | 0.875rem | 500 |
| Chip, chú thích | 0.8rem (nhỏ nhất được phép) | 700 |

Số căn phải, `font-variant-numeric: tabular-nums`. Hệ số viết `×1,50`.

## 4. Hình khối

| Phần | Số |
|---|---|
| Khung popup | bo 1.75rem; viền ngoài 3px `honey`; viền trong 3px `line`; đường chỉ may nét đứt cách mép 0.45rem |
| Bảng tiêu đề | bo 1.4rem; viền 3px `chestnut`; nhô lên trên khung 1.5rem; hẹp hơn khung 0.6rem mỗi bên; cao tối thiểu 4.25rem |
| Card / hàng | bo 1.1rem; viền 2px `line`; bóng `0 3px 0` `line` |
| Nút | viên nang; cao tối thiểu 3rem ở chân popup, 44px nơi khác |
| Khoảng cách | bội số 0.25rem; lề thân popup 1.25rem; giữa các nhóm 0.75rem |
| Bóng popup | `0 18px 40px` nâu 28% |
| Lớp mờ nền | nâu 45% (như hiện tại) |

Popup chồng popup: tối đa 2 lớp (hộp xác nhận mở trên thẻ sinh vật).

## 5. Khung

1. **Bảng tiêu đề gỗ** — một kiểu duy nhất cho mọi popup. Bên trái có **một ô hình** 3rem cho icon (hoặc ảnh công trình).
   Không treo bảng riêng, không đổi hình bảng theo khu.
2. **Nút ✕** — luôn tròn, màu `close`, viền trắng, góc trên phải, ≥ 44px. Không đổi màu theo popup.
3. **Thân** — vùng duy nhất được cuộn; thanh cuộn mảnh màu `honey`.
4. **Chân** — chỉ có khi cần nút.

## 6. Nút

| Loại | Hình thức | Dùng cho |
|---|---|---|
| Chính | nền `action`, chữ trắng, bóng `action-deep` | Mua, rèn, chế tạo, nâng cấp, xác nhận, tiếp tục |
| Nhận | nền `go` | Chỉ cho lấy thành quả: hứng nước, thu hoạch, nhận thưởng |
| Phụ | nền `ivory`, viền `line`, chữ `ink` | Hủy, ×10, hành động ít dùng |
| Nguy hiểm | nền `bad` | Chỉ thao tác mất dữ liệu: chơi lại từ đầu, khôi phục đè file |
| Khóa | nền xám kem, chữ `ink-soft`, không bóng | Luôn ghi lý do ngắn ngay dưới |

- Mỗi popup **một** nút chính nổi bật. Lưới thẻ (cửa hàng, lò rèn): mỗi thẻ một nút chính nhỏ.
- **Bỏ nút "Đóng"** khi nó chỉ làm đúng việc của ✕. Esc và bấm ra ngoài vẫn đóng.
- **Giữ cặp Hủy / Xác nhận** ở hộp xác nhận: Hủy (phụ) bên trái, Xác nhận (chính) bên phải, rộng bằng nhau.
- Nút bàn phím vào popup đầu tiên là nút an toàn (Hủy), không phải Xác nhận.
- Nhãn nút ≤ 2 dòng. Chi phí và mô tả nâng cấp **không** nhồi vào nút: để ở card phía trên, nút chỉ ghi hành động.

## 7. Thành phần

| Thành phần | Quy tắc | Nhóm cần |
|---|---|---|
| Hàng bảng tính (`breakdown`) | icon 2rem · nhãn · giá trị căn phải; ngăn bằng đường nét đứt | 01, 13, 16 |
| Viên tổng kết (`total`) | nền `reward`, một dòng: nhãn · số lớn `action-deep` · đơn vị | 01, 12, 16 |
| Chip chi phí | icon + "đang có / cần"; đủ: ✓ `good`; thiếu: ! `bad` trên `bad-soft` | 02, 03, 05, 12 |
| Thanh tiến độ | cao 0.75rem, viên nang, kèm số hoặc thời gian còn lại | 02, 08, 11, 15 |
| So sánh trước → sau | hai card + mũi tên; phần đổi tô `good` | 03 |
| Ô số lượng | ô nhập + "Tối đa" (như hiện tại). Không thêm nút −/+ | 01, 04 |
| Tab | viên nang một hàng; không đủ chỗ thì cuộn ngang, không xuống hàng | 04, 07, 09 |
| Nhóm chọn / công tắc | chọn nhiều giá trị: viên nang liền nhau; bật/tắt: công tắc có chữ | 14 |
| Danh sách chọn 1 | mỗi dòng có hình; dòng chọn viền `action` + ✓ | 01, 06 |
| Trạng thái trống | hình nhỏ + một câu + (nếu có) nút đi tới | 04, 07 |
| Thẻ vật phẩm | ảnh · tên · công dụng · giá / số có · hành động | 04, 05, 07 |
| Chỗ mới / khóa / đã sở hữu | chip góc thẻ, có chữ | 04, 07, 11 |

Trạng thái nút: normal, hover (sáng 6%), pressed (lún 2px), focus (viền 3px), disabled, selected, loading.

Code dùng chung: khung `useCozyFrame` (`src/ui/components/dialog.ts`, có ô hình công trình `picture`); bảng giá và viên tổng
`breakdown.ts`; thanh tiến độ, chip chi phí và thẻ nâng cấp `popupParts.ts`. Hình của vật phẩm lấy qua `itemPicture`.
Thẻ nâng cấp: nút bên trong là nút **phụ** khi popup đã có hành động chính (hứng nước, đổ máng, thay nước).

## 8. Mascot và trang trí

- Mascot chỉ là **nhân vật đã có trong game, đúng khu** (Farm: Cô Cừu Mơ; Vườn: Bác Vịt Cẩn; Mây: Cú Giả Kim;
  Thủy cung: Cô Gà; Phiêu lưu: Hiệp Sĩ). Không nhận mascot mới do AI vẽ.
- Chỉ cỡ M / L của NPC và cửa hàng khu có mascot. Cỡ S không có.
- Trang trí tối đa 2 cụm, ở góc, không đè chữ, nút, thanh cuộn.
- Decision 048: mọi hình phải là thiết kế gốc.

## 9. Làm bằng CSS và phần cần ảnh

- **CSS:** khung, viền nhiều lớp, chỉ may, bảng gỗ (gradient), card, nút, chip, thanh.
- **Cần ảnh** (ghi `docs/ASSET_TODO.md`, đi qua manifest, thiếu ảnh thì khung CSS vẫn đủ dùng): vân gỗ / đầu bảng,
  cụm lá và hoa ở góc, tia lấp lánh, mascot, icon còn thiếu.

## 10. Trợ năng và ngôn ngữ

- Chạy được ở 3 cỡ chữ (100 / 112,5 / 125%), chế độ màu dễ nhìn, giảm chuyển động, tiếng Việt và tiếng Anh.
- Chữ không bị cắt; tiêu đề dài xuống tối đa 2 dòng.
- Vùng bấm ≥ 44px. Focus bàn phím luôn nhìn thấy.
- Chuỗi mới nằm ở `src/i18n/` (vi và en).

## 11. Cách triển khai

1. Mỗi nhóm bật khung mới bằng lớp `c-dialog__panel--cozy`; popup chưa chuyển giữ nguyên.
2. Chuyển từng nhóm: chụp trước / sau, chủ dự án duyệt, rồi làm nhóm kế.
3. Khi mọi nhóm đã chuyển: đưa kiểu `cozy` thành mặc định, xóa kiểu cũ.
4. Thử nghiệm đầu tiên: popup **Xuất chuồng** (nhóm 01). `c-window` (cửa sổ lớn) làm sau khi duyệt khung.

## 12. Checklist trước khi báo xong một nhóm

- [ ] Chữ, số, chức năng giống bản cũ.
- [ ] Một nút chính; không có "Đóng" trùng ✕; nút khóa có lý do.
- [ ] Màu, cỡ chữ, bo góc đúng bảng trên (dùng token, không viết mã màu rời).
- [ ] Chữ cỡ "Rất lớn" + tiếng Anh + màu dễ nhìn không vỡ.
- [ ] Cửa sổ 1280×720 và 1600×900 không tràn.
- [ ] Ảnh chụp đặt cạnh ảnh đại diện cũ.

## Đã chốt (chủ dự án duyệt khung, 2026-11-25)

1. Bỏ nút "Đóng" trùng ✕.
2. Xanh lá chỉ cho "nhận / thu hoạch", mua dùng hồng (cửa hàng đổi khi làm nhóm 04).
3. Mascot chỉ dùng NPC đã có, đúng khu.
4. Chưa thêm nút −/+ cho ô số lượng.
5. Dùng các màu đã làm đậm ở mục 2.
