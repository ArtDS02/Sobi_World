# Chuẩn chuyển động trận: 11 hành động, vòng phép

Chuẩn này bắt buộc cho mọi bộ trận trong `QUAI.md`. Nó thay bảng "8 tư thế" ở §3 của `sobi-monsters/PROMPT.md`: phần
khác của file đó (thanh tẩy, MASTER, ngôn ngữ tha hóa, quy ước ảnh, tự chấm) giữ nguyên.

Nguồn đã làm và được chủ dự án dùng làm chuẩn:
- Demo `art_inbox/.codex/combat-clip-demo/demo-combat-intermediate-roster.html`: mở offline, chọn hệ và hành động,
  xem dải khung và bảng mốc. Mẫu trọn bộ là Tê Tê Khe Rỗng (`combat-clip-demo/void-pangolin/`): 11 sheet hành động
  cộng một idle gốc.
- Tài liệu: `combat-clip-demo/HUONG-DAN-ANIMATION-COMBAT-SOBI-ADVENTURE.md` §3 và
  `E:/AI_Project/render-asset-game/QUY-CHUAN-ANIMATION-DOI-KHANG-2D.md` §2.

Đính kèm khi vẽ mỗi sheet hành động: MASTER tha hóa của đúng con, sheet cùng hành động của Tê Tê
(`void-pangolin/enemy_void_pangolin_<hành động>_sheet.png`) để lấy **nhịp tư thế**, không lấy hình.

## 1. Mỗi hành động một sheet 2 × 2, đúng 4 khung theo thứ tự

Ô 1 trên trái, ô 2 trên phải, ô 3 dưới trái, ô 4 dưới phải. "Sẵn sàng" và "về tư thế nghỉ" dùng idle gốc, không vẽ lại.

| Hành động (`<hành động>`) | Ô 1 | Ô 2 | Ô 3 | Ô 4 | Mốc game (ms) |
|---|---|---|---|---|---|
| Đứng yên (`idle`) | dáng gốc | hít vào, ngực nâng | chớp mắt | thở ra, chùng nhẹ | lặp 0–1600 |
| Tấn công (`attack`) | co người lấy đà | đạp chân lao tới | chạm đòn | ghìm đà | chạm 330, hết 620 |
| Phòng thủ (`guard`) | hạ đầu | che thân (giáp, càng, cánh, khiên) | chịu lực, thân lùi | nhả thế | chặn 360, hết 810 |
| Cast phép (`cast`) | **vào thế, mở vòng** | giữ thế vận sức | bung chiêu | thu thế | vòng 256, bung 950, chạm 1235 |
| Bị đau (`hurt`) | vừa trúng đòn | giật lùi | chống chân | hồi thế | trúng 105, hết 660 |
| Bị choáng (`stun`) | chao người | nghiêng tới | nghiêng lùi | thoát choáng | lặp ô 2 ↔ ô 3 (240–1200) |
| Né đòn (`dodge`) | hạ trọng tâm | lùi né khỏi đường đánh | chân chạm đất | lấy lại thăng bằng | hết 620 |
| Tuyệt kỹ (`ultimate`) | **vào thế, mở vòng** (mạnh hơn cast) | dâng người giữ lực | bung tuyệt kỹ | chống chân, hồi thế | vòng 510, dồn 1190, bung 1700, chạm 1920 |
| Gục (`ko`) | mất thăng bằng | chân khuỵu | chạm đất | giữ tư thế gục | giữ đến khi game đổi |
| Hi sinh (`sacrifice`) | cúi đầu | gom lực | trao lực | suy yếu | trao 650, rời sân 1010 |
| Ăn mừng (`victory`) | hạ người lấy đà | bật lên | đỉnh dáng | chạm đất | hết 1170 |

Thêm một **idle gốc** lớn (`<key>_corr_idle_master.png`): chính là MASTER tha hóa đã đạt nếu dáng đứng yên.

Hai tư thế dùng ngoài trận vẫn giữ như cũ: `prowl` (rình, đi tuần) và `sleep` (ngủ), mỗi cái một ảnh.

## 2. Hành động theo hạng

| Hạng | Hành động |
|---|---|
| Thường, mạnh, Hư Không thường / mạnh | đủ 11 (hi sinh vẽ cuối cùng; game chỉ dùng khi gameplay xác nhận) + `prowl`, `sleep` |
| Rương giả | 10, bỏ `sacrifice`; `sleep` = rương đóng nắp |
| Chimera, cận vệ | 10, bỏ `sacrifice` |
| Trùm khu pha 1 | 10, bỏ `sacrifice`; thêm `intro` (4 ô: hiện ra → vươn người → gầm → thế chiến) và `map` |
| Trùm khu pha 2 | `transform` (4 ô: nứt vỡ → biến dạng → lộ dáng mới → thế chiến), rồi `idle`, `attack`, `guard`, `cast`, `hurt`, `stun`, `ultimate`, `ko` |
| Trùm cuối | như trùm khu cho từng pha; chỉ pha cuối có `ko` |

## 3. Quy tắc vẽ khung

- **Đọc được khi không có hiệu ứng.** Tắt VFX, phát tốc độ thật vẫn hiểu từng pha. Mỗi đổi lớn về dáng, điểm chịu lực
  hay dáng chạm cần một ô rõ.
- **Chân trụ và điểm neo.** Con đứng: chân trụ ở yên đúng chỗ giữa các ô (trừ ô lao tới, lùi né). Con bay, bơi, lơ
  lửng: ghi độ cao tâm thân và giữ nguyên trong mọi ô, trừ ô gục.
- **Truyền lực theo hình thể.** Bốn chân, hai chân: lực đi qua chân trụ, hông, vai. Bay: cánh đi cùng ngực và đuôi,
  thêm ô khi cánh lộ mặt dưới. Thân mềm (sứa, lươn, xúc tu): đầu hoặc chuông dẫn, phần sau trễ theo. Mai, giáp: giữ
  thể tích phần cứng, lực thể hiện ở độ nghiêng và khớp bên dưới.
- **Hai đầu vòng lặp khớp nhau**: ô 4 của `idle` về được ô 1; ô 2 và ô 3 của `stun` nối liền hai chiều.
- **Cast và tuyệt kỹ:** ô 1 là mốc game mở **vòng phép**. Ô này phải khác rõ dáng chờ (hạ trọng tâm, nâng chi phát
  chiêu, mặt hướng mục tiêu). Tuyệt kỹ dùng dáng mạnh hơn cast thường ở cả ô 1 và ô 3.
- **Không vẽ vòng phép, rune, hạt, tia hay vệt sáng rời thân vào ảnh.** Vòng phép 9 hệ do game vẽ bằng code
  (`combat-clip-demo/cast-prelude-template-v6.js`) dưới chân và quanh thân. Chừa chỗ: không chi nào che kín vùng dưới
  chân; chi phát chiêu (miệng, càng, vũ khí, sừng) đọc rõ để game gắn điểm phát. Chỉ cho phép ánh sáng bám sát thân ở
  ô 2 (vận sức) theo màu hệ.
- Giữ nhận dạng của MASTER ở mọi ô: giải phẫu, số chi, vị trí đá và khe nứt, màu, tỷ lệ. Không lật gương một ô làm ô khác.
- Mỗi ô chừa lề quanh cánh, đuôi, sừng, vũ khí. Ô bị cắt sát mép thì vẽ lại riêng ô đó (demo gọi là `margin-frames`).

## 4. Xuất và đặt tên

- Sheet gốc: `goc/<key>_corr_<hành động>_sheet.png` (pha trùm: `<key>_corr_p2_<hành động>_sheet.png`).
- Khung cắt: `cat/<key>_corr_<hành động>_1.png` … `_4.png`, PNG RGBA, khung 512 × 512 (thường, mạnh, rương giả) hoặc
  1024 × 1024 (trùm, chimera, cận vệ, trùm cuối, Hư Không mạnh), cùng tỷ lệ thân mọi khung, đường chân y = 492 / 960.
- Ảnh kiểm của mỗi con: `kiem/<key>_day-khung.png`, mỗi hàng một hành động, 4 khung theo thứ tự, trên nền tối, kèm
  một bản thu nhỏ cỡ trong trận (khoảng 245 px cao). Dải khung phải nhìn ra trình tự như dải khung trong demo.
- Ghi `ho-so-khung.json` cạnh `cat/`: mỗi khung `{ "file", "hanh_dong", "o", "chan": [x, y] }`, con bay thêm
  `"tam_than": [x, y]`, khung phát chiêu thêm `"diem_phat": [x, y]`.

## 5. Tự chấm thêm (ngoài bảng tự chấm của `sobi-monsters/PROMPT.md`)

- [ ] Đủ số hành động theo hạng ở §2, đủ 4 ô mỗi hành động, đúng thứ tự §1.
- [ ] Dải khung đọc ra trình tự khi tắt hiệu ứng; không ô nào trùng gần y hệt ô bên cạnh.
- [ ] Chân trụ hoặc tâm thân không trôi giữa các ô; tỷ lệ thân không đổi.
- [ ] Ô 1 của `cast` và `ultimate` khác rõ dáng chờ; không có vòng, rune, tia vẽ sẵn.
- [ ] Vòng lặp `idle` và `stun` nối liền.
