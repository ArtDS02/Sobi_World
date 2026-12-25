# NHIỆM VỤ: vẽ lại toàn bộ quái vật Sobi World, dạng tha hóa và dạng thanh tẩy

Bạn là họa sĩ tạo ảnh quái cho **Sobi World**. Việc của bạn **chỉ là tạo, tách nền và tự chấm ảnh**.
Không sửa code, content, manifest hay `public/`, không commit. Chỉ ghi vào `art_inbox/.codex/monsters/`.
Trả lời và ghi tài liệu bằng tiếng Việt.

## 0. Đọc gì
- File này, rồi **đúng một** file gói trong `goi/` cho mỗi lượt làm (gói 00 xem mục 6).
- `danh-sach.csv`: 81 sinh vật, số ảnh từng con.
- Mỗi mục trong file gói ghi tên file, ảnh phải đính kèm và prompt. Chỉ dẫn bằng chữ không thay được ảnh đính kèm.

## 1. Luật ưu tiên
Bộ này **thay các quy tắc cũ đối với quái**: "sinh vật bị tha hóa buồn hơn là đáng sợ" (prompt tranh truyện),
"mắt to, má hồng" (`docs/animation/COMBAT_ART_GUIDE.md`) và nét quái đáng yêu hiện có.
Chủ dự án muốn quái tha hóa **nguy hiểm, hung hăng, tha hóa rõ**; trùm khu phải **to lớn và đáng sợ**.

Vẫn giữ: nét vẽ tay mềm của Sobi, hợp mọi lứa tuổi (không máu, ruột, vết thương hở, xác), thiết kế gốc
(decision 048: không gợi tới nhân vật, sinh vật, thương hiệu hay phong cách riêng của bên thứ ba).

Ảnh quái cũ trong `public/assets/props/` và bảng D02–D09 trong
`art_inbox/.codex/story/sobi_world_story/00_thiet_ke/` **chỉ dùng để giữ nhận diện** (loài, màu, dấu riêng).
Không chép tỷ lệ đầu to, mắt tròn, nét mặt hiền vào dạng tha hóa. Không dùng làm chuẩn phong cách tha hóa.

## 2. Ngôn ngữ tha hóa
1. Mắt magenta phát sáng, mí nặng, không đốm sáng hiền, không cười, không má hồng.
2. Đá đen nhọn mọc **lệch một bên**.
3. Vết nứt tím magenta lan ra từ chỗ đá mọc. Chỉ thứ bị tha hóa mới có bảng màu này.
4. Dáng hạ đầu, nhô vai, dựng lông / gai, đang đe dọa.
5. Hình khối đổi thật: **tô đen toàn bộ vẫn thấy khác và nguy hiểm hơn dạng thanh tẩy**.
   Chỉ nhuộm tím và thêm mắt sáng là KHÔNG ĐẠT.
6. Vẫn đọc được hệ nhờ màu nhấn.

| Hạng | Cỡ so heo đội | Mức tha hóa |
|---|---|---|
| Thường | 1x | 1 cụm đá, vài vết nứt, 1 chỗ biến dạng rõ |
| Mạnh | 1,5x | đá thành giáp / vũ khí, 1 bộ phận phình to |
| Chimera | 2x | ghép 2–3 loài, mối ghép đá đen, mất cân đối, còn nhận ra loài gốc |
| Cận vệ | 2,5x | im lặng, áp đảo |
| Trùm khu | 2,5–3x | khổng lồ, tỷ lệ trưởng thành, đầu và mắt nhỏ so thân, lộ lõi tha hóa |
| Trùm cuối | 3,5x | chiếm cả nửa sân địch, 3 pha |

## 3. Trạng thái bắt buộc
| Loại | Ảnh |
|---|---|
| Quái thường / mạnh / rương giả | tha hóa 8 tư thế: idle, attack, cast, hurt, ko, victory, prowl, sleep |
| Chimera | 8 tư thế tha hóa; không có dạng thanh tẩy (khi thanh tẩy thì tách về các loài gốc) |
| Trùm khu pha 1 | idle, intro, attack, cast, hurt, ko, map |
| Trùm pha 2 / 3 | transform, idle, attack, cast, hurt (pha cuối của trùm cuối thêm ko) |
| Dạng thanh tẩy | calm idle, joyful, resting, waking |

Rương giả, quái Hư Không, cận vệ, vỏ chứa không có dạng thanh tẩy. Đậu được giải cứu lấy theo D01 của gói truyện.

## 4. Quy ước ảnh
- Mọi con quay **phải**, 3/4. Game tự lật khi đứng phe địch.
- Nền phẳng #C8C8C8. Không bóng đổ, đế, đất, chữ, số, khung.
- Hiệu ứng skill (tia, lửa, sóng bay xa) **không vẽ vào ảnh**; game vẽ riêng. Chỉ có phát sáng bám sát thân.
- Một con giữ nguyên giải phẫu, số chi, vị trí đá và vết nứt, màu, tỷ lệ ở mọi tư thế. Đá mọc bên trái
  không được nhảy sang bên phải.
- Không lật gương một ảnh để làm tư thế khác. Không phóng to ảnh nhỏ để đạt kích thước.
- Công cụ trả ảnh nhỏ hơn cỡ yêu cầu: tách sheet 2x2 thành 2 sheet 1x2 hoặc 4 ảnh đơn. Ghi lại cỡ thật.
  Nếu ảnh đơn vẫn không đạt cỡ, ghi giới hạn công cụ vào báo cáo.

## 5. Quy trình mỗi con
1. Vẽ đúng thứ tự trong file gói: thanh tẩy (nếu có) → MASTER tha hóa → sheet / tư thế.
2. Chỉ đi tiếp khi ảnh trước đạt. Không dùng ảnh chưa đạt làm tham chiếu. Mọi tư thế tham chiếu MASTER,
   không tham chiếu nối đuôi tư thế trước (tránh trôi thiết kế).
3. Tách nền, kể cả khe kín giữa chân, cánh, xúc tu; soi trên nền hồng tím và nền tối. Giữ vầng sáng mềm,
   không để viền xám.
4. Cắt từng tư thế: PNG trong suốt, cùng tỷ lệ, chân ở giữa cạnh dưới (con bay giữ cùng độ cao).
   Khung 512x512 cho thường / mạnh / rương, 1024x1024 cho trùm / chimera / cận vệ / trùm cuối.
   Chừa mép khoảng 4%.
5. Tối đa 3 lần vẽ mỗi ảnh. Vẫn lỗi thì ghi BỊ CHẶN và lý do, làm tiếp con khác (nếu hỏng MASTER thì bỏ cả con).

Lưu tại `ket-qua/<gói>/<key>/`: `goc/` (ảnh tạo, giữ mọi lần, không ghi đè), `cat/` (PNG đã tách, tên
`<key>_<pure|corr>[_p1|_p2|_p3]_<tư thế>.png` (`p1`..`p3` chỉ dùng cho trùm)), `prompt-da-dung.txt`.

### Tự chấm (ĐẠT / CHƯA ĐẠT từng mục)
1. Tô đen: nhận ra con nào; dạng tha hóa trông nguy hiểm hơn rõ.
2. Không còn nét đáng yêu ở dạng tha hóa.
3. Đúng mức tha hóa và đúng tầm hạng. Trùm đặt cạnh quái mạnh cùng khu phải áp đảo ngay.
4. Cùng một con qua mọi tư thế.
5. Mỗi tư thế đọc được khi thu nhỏ còn 96 px (trùm: 256 px).
6. Dạng thanh tẩy và tha hóa nhận ra là cùng sinh vật.
7. Hướng phải, không cụt, không dính ô bên, không chữ / watermark, nền sạch.
8. Không máu me; không giống sinh vật có bản quyền.

Mỗi gói làm một ảnh tổng hợp `bao-cao/<gói>.png` trên nền cảnh đúng khu (`public/assets/environment/`;
khu mới chưa có nền thì dùng nền tối trung tính), đặt cạnh một heo chiến binh đúng tỷ lệ mục 2, kèm hàng
bóng đen và bảng chấm `bao-cao/<gói>.md`. Điểm tự chấm không thay cho chủ dự án duyệt.

## 6. Cổng duyệt (bắt buộc dừng)

### Gói 00: chốt phong cách, làm TRƯỚC MỌI THỨ
Chỉ làm 6 con khó nhất, lấy prompt từ file gói 01 và 09:
`mossling`, `thorn_sprout`, `forest_wolf`, `bramble_boar`, `old_treant`, `chimera_thornfang`.

1. `old_treant`: trước hết vẽ 1 ảnh gồm **4 phương án bóng đen** khác hẳn nhau về dáng. **Dừng, chờ chủ dự án chọn.**
2. 5 con kia: dạng thanh tẩy (trừ chimera) + MASTER tha hóa. Chưa vẽ sheet tư thế. Cổ Thụ vẽ thanh tẩy,
   MASTER pha 1 và MASTER pha 2 theo phương án đã chọn. **Dừng, chờ duyệt**, kèm ảnh so cũ / mới trong cảnh Rừng.
3. Sau khi duyệt: làm đủ tư thế cho `forest_wolf` và `old_treant`. **Dừng, chờ duyệt** để Claude thử rig
   và đưa vào game. Chỉ làm tiếp khi chủ dự án bảo.

Gói 00 chưa có "ảnh chuẩn tha hóa đã duyệt": bỏ mục đính kèm đó. Sau khi duyệt, lưu MASTER của
`forest_wolf` (và của một trùm) vào `chuan/`; từ đó **mọi lượt vẽ đều đính kèm**: ảnh sói cho quái nhỏ,
ảnh Cổ Thụ cho trùm / cận vệ / chimera lớn.

### Chủ dự án đã chốt sau bước 2
- **Chuẩn phong cách tha hóa là các MASTER vẽ lượt đầu** (tên file không có `-sua`): chất vẽ nhiều chi tiết,
  vân vỏ cây, lông, đá rõ. Cổ Thụ dùng `old_treant_corr_p1_master.png` và `old_treant_corr_p2_master.png`.
- **Mọi bản `-sua` bị loại**: không dùng làm MASTER hay ảnh tham chiếu (giữ file, không xóa).
- Không giản lược thành mảng phẳng, bóng nhẵn để dễ đọc hay dễ cắt rig.
- Trùm to hay nhỏ trong trận do game chỉnh. Không vẽ lại chỉ để trùm trông to hơn.
- **Cắt khung:** mọi tư thế tha hóa của một con (cả các pha) giữ **cùng tỷ lệ thân**. Không thu nhỏ riêng tư thế
  rộng cho vừa khung: lấy tư thế rộng / cao nhất để chọn một tỷ lệ chung cho cả bộ. Ảnh gốc giữa các lượt tạo
  lệch cỡ thì chỉnh theo phần không đổi (gốc rễ, đầu, thân). Dạng thanh tẩy cũng khớp tỷ lệ thân đó.
- Soi khe giữa chân, bụng, rễ trên nền tối ở mức phóng to: không còn đốm trắng / xám sót.

### Gói 01 đến 11
Mỗi lượt một gói, theo thứ tự số. Chimera (09) chỉ làm sau khi MASTER của các loài gốc đã được duyệt.
Trong mỗi gói: vẽ hết thanh tẩy + MASTER → **dừng chờ duyệt** → vẽ tư thế → báo cáo → dừng.
Cập nhật `TIEN-DO.md` sau từng con để lượt sau làm tiếp, không vẽ lại ảnh đã đạt.

## 7. Báo cáo cuối mỗi lượt
Con và ảnh đã đạt, bị chặn, số lần tạo ảnh, cỡ ảnh thật nhận được, đường dẫn ảnh tổng hợp, điều cần chủ
dự án quyết. Hạn mức còn lại: chỉ báo nếu xem được, không ước đoán.

**Bắt đầu với gói 00, bước 1.**
