# 089 — Quái tha hóa và sân trận mới

> 2026-11-28: phần cỡ ở mục 3 đã được thay bằng decision 090.

**Ngày:** 2026-11-27 · **Trạng thái:** đã duyệt (chủ dự án, 2026-11-28)

**Thay một phần:** 082 (nét quái trên bản đồ và sân trận) và 086 (nền sân trận), **chỉ ở những khu đã thay art**. Tính đến 2026-11-28: Rừng, Núi, Bờ Biển Muối. Tàn Tích giữ 082 và 086 đến đợt của khu.

## Bối cảnh
Quái cũ có mắt to, má hồng; nền trận là đồng cỏ nắng. Chủ dự án muốn quái tha hóa nguy hiểm, hung hăng, tha hóa rõ, trùm khu to và đáng sợ, nền trận cho thấy vùng đất đang bị chiếm. Lộ trình làm theo `docs/ADVENTURE_UPDATE_PLAN.md` mục 4 (đã duyệt 2026-11-27).

## Quyết định

### 1. Nét quái tha hóa
- Với quái, bỏ hướng "bị tha hóa thì buồn hơn đáng sợ" và "mắt to, má hồng" (`docs/animation/COMBAT_ART_GUIDE.md`). Heo, thú đồng hành và nhân vật không đổi.
- Vẫn giữ: nét vẽ tay mềm, hợp mọi lứa tuổi (không máu, vết thương hở, xác), thiết kế gốc (048).
- Dấu tha hóa: mắt magenta sáng, mí nặng; đá đen nhọn mọc lệch một bên; vết nứt magenta lan từ chỗ đá mọc; dáng hạ đầu, đe dọa; **hình khối đổi thật** (tô đen toàn bộ vẫn thấy nguy hiểm hơn dạng thanh tẩy). Chỉ nhuộm tím và thêm mắt sáng là không đạt. Màu nhấn vẫn cho biết hệ.
- Mức tha hóa và cỡ vẽ so heo đội tăng theo hạng: thường 1×, mạnh 1,5×, chimera 2×, cận vệ 2,5×, trùm khu 2,5–3×, trùm cuối 3,5×.
- Chuẩn chất vẽ là **MASTER lượt đầu** của Sói Đêm (quái nhỏ) và Cổ Thụ (trùm): nhiều chi tiết, không giản lược thành mảng phẳng. Các bản `-sua` bị loại.
- Lớp đá tím và vết nứt game phủ thêm (045) **giữ nguyên** trên art mới.

### 2. Quy ước ảnh
- Quay phải, 3/4; game lật khi cần. Nền trong suốt sau khi cắt, không bóng đổ, không hiệu ứng skill bay xa.
- Mọi tư thế của một con, kể cả các pha trùm, cùng một tỷ lệ thân; giữ đúng giải phẫu, vị trí đá và vết nứt.
- Thứ tự duyệt: thanh tẩy (nếu có) và MASTER → duyệt → tư thế → duyệt → thử trong game.

### 3. Vào game
- Giữ nguyên id quái; không đổi save và luật chiến đấu. Nhập bằng `scripts/art/monsters/`.
- Game dùng 6 tư thế trận (idle, attack, cast, hurt, ko, victory); ảnh map lấy từ tư thế idle, lật sang trái, để quái đứng trên map giống đứng yên trong trận (chủ dự án đổi 2026-11-28; trước đó lấy từ prowl). Tư thế ngủ và dạng thanh tẩy đã vẽ hoặc sẽ vẽ **chưa được game dùng**; chỉ vẽ thêm khi sắp có chỗ dùng.
- Rig: thân mới thở và nghiêng như một khối (bỏ vùng đầu cũ). Chỉ Sói Đêm giữ vùng đầu.
- Cỡ trên map và trong trận theo bậc nhóm quái: decision 090 (thay các số cỡ chỉnh tay của bản thảo này).
- Trùm khu đổi hình theo pha bằng `phases`.
- Rương Giả Rừng, Núi, Biển có id art riêng. Rương Giả Tàn Tích dùng `enemy_mimic` đến khi có art riêng.

### 4. Sân trận
- Mỗi khu có sân thường và sân trùm 1600×900. Khai ở `zones.json` → `arena {normal, boss, maps?}`; `maps` cho phép một map có sân thường riêng. Sân trùm dùng cho trận trùm khu.
- Không khí: vùng đất đang bị Umbraflux chiếm và sắp có trận đánh (trời nặng, đá đen và mạch nứt magenta ở xa và hai mép, dấu giao chiến). Không máu, xác, chữ, sinh vật.
- Dễ đọc trước: nền ít tương phản và ít bão hòa hơn quái và heo; mặt đất phẳng ở hai chỗ đứng; sương sáng, ít chi tiết sau lưng trùm; dải trên và dưới đơn giản vì giao diện che.
- `backdrop` cũ vẫn dùng khi đi map, trên thẻ khu và bảng tổng kết chuyến. Vết Nứt và khu chưa khai `arena` giữ như cũ.
- Nền trận nhìn ngang, không cắt làm asset map. Nó chỉ làm mốc bảng màu cho map sau này.

## Lý do
- Quái và nền cùng một giọng thì trận mới có cảm giác nguy hiểm; chỉ đổi quái thì nền nắng làm mất giọng đó.
- Giữ id và để cỡ trong dữ liệu: thay art không đụng save, chỉnh cỡ không phải vẽ lại.
- Chỉ thay luật ở khu đã có art, để bốn khu không bị nửa cũ nửa mới trong cùng một khu.

## Hệ quả
- Rừng và ba khu còn lại khác nét nhau cho đến khi xong đợt 1.
- `art_inbox/` (ảnh gốc, MASTER, prompt đầy đủ) không được git theo dõi: chủ dự án cần sao lưu.
- Khu sau lấy MASTER chuẩn và hai nền Rừng đã duyệt làm tham chiếu.

## Đã được chủ dự án duyệt hoặc yêu cầu
- Mẫu gói 00 và MASTER lượt đầu làm chuẩn; mẫu và tư thế tha hóa quái cũ Rừng (ghi nhận trong `TIEN-DO.md` của Codex).
- Giữ lớp đá tím phủ thêm.
- Sói Đêm và Sói Đầu Đàn phải to hơn.
- Lộ trình đợt 1.

## Đã duyệt ở cổng 1A (2026-11-28)
Phần cỡ đã thuộc decision 090, không duyệt ở đây.

- [x] Nét quái trong game.
- [x] Hai sân trận Rừng. Giữ sân trùm với mép sân ở y 440–445 (thấp hơn yêu cầu y 380–430).
- [x] Suối hồi máu ở Lõi Rừng sát vùng chạm của Cổ Thụ: giữ như đang chạy.
- [x] Lá bay và đốm vàng của không khí Rừng: giữ như đang chạy.

## Chưa kiểm
Tư thế gục và thắng trong trận, màn thấp, bản 2D cổ điển với Cổ Thụ cỡ lớn, FPS, bản desktop. Chưa chạy rà bản quyền theo `docs/IP_AUDIT_PROMPT.md` cho art mới (mới có phần tự chấm của Codex). Biến thể sân thường cho map gần nước chưa làm.
