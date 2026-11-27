# 089 — Quái tha hóa và sân trận mới (khu Rừng làm mẫu)

> 2026-11-28: phần cỡ ở mục 3 đã được thay bằng decision 090.

**Ngày:** 2026-11-27 · **Trạng thái:** Bản thảo, chờ chủ dự án duyệt (các điểm ở mục "Chờ duyệt")

**Thay một phần:** 082 (nét quái trên bản đồ và sân trận) và 086 (nền sân trận), **chỉ ở những khu đã thay art**. Hiện là khu Rừng. Núi, Biển, Tàn Tích giữ 082 và 086 đến đợt của từng khu.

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
- Cỡ trong trận là dữ liệu (`battle_fx.json` → `creatures.<art>.battleScale`), chọn sau khi xem trong game; quái mạnh phải trông mạnh hơn thú chiến đấu của đội. Khu Rừng: Rêu Con 1,15; Mầm Gai 1,15; Chim Sẻ Sấm 1,2; Ếch Sương 1,25; Cáo Lửa 1,35; Rương Giả 1,35; Sói Đêm 1,45; Sói Đầu Đàn 1,45; Heo Rừng Gai 1,45.
- Trùm khu: `giant` (ô lớn trong trận, quái đi cùng đứng ra mép), `phases` (đổi hình theo pha), `mapScale` (to hơn trên map), `mapReach` (vùng chạm rộng theo chân hình, để đội không đi vào trong thân). Cổ Thụ: `mapScale` 1,6; `mapReach` 0,6; pha 2 là `enemy_old_treant_p2`.
- Rương Giả Rừng có id art riêng `enemy_mimic_forest`. Ba khu kia dùng chung `enemy_mimic` đến khi có art riêng.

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

## Chờ duyệt (cổng 1A, sau khi chơi thử khu Rừng)
> 2026-11-28: lộ trình `docs/ADVENTURE_UPDATE_PLAN.md` mục 8 đã duyệt. Phần **cỡ** (mục 3 và các ô duyệt cỡ) sẽ được thay bằng chuẩn bậc quái; cổng này chỉ còn duyệt nét quái và sân trận.

- [ ] Nét quái trong game và cỡ từng con ở mục 3.
- [ ] Hai sân trận Rừng. Sân trùm có mép sân ở y 440–445, thấp hơn yêu cầu y 380–430; đề xuất: giữ, trừ khi chơi thử thấy trùm đứng sai.
- [ ] Cỡ Cổ Thụ trên map và vùng chạm của nó. Suối hồi máu ở Lõi Rừng nằm sát vùng chạm.
- [ ] Lá bay và đốm vàng của không khí Rừng trên nền u tối: giữ hay chỉnh (chưa chỉnh).

## Chưa kiểm
Tư thế gục và thắng trong trận, màn thấp, bản 2D cổ điển với Cổ Thụ cỡ lớn, FPS, bản desktop. Chưa chạy rà bản quyền theo `docs/IP_AUDIT_PROMPT.md` cho art mới (mới có phần tự chấm của Codex). Biến thể sân thường cho map gần nước chưa làm.
