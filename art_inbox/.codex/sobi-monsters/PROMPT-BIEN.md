# Lượt trọn gói khu Biển

Bạn vẽ TRỌN GÓI khu Biển cho Sobi World trong một lượt: 2 nền trận và 8 quái cũ.

ĐỌC (trong art_inbox/.codex/monsters/): PROMPT.md, PROMPT-NEN-TRAN.md, goi/goi-03-bien.md, phần mimic_coast trong goi/goi-11-ruong_gia.md, TIEN-DO.md. Chỗ nào file này khác các file trên thì làm theo file này.

PHẠM VI GHI: chỉ ghi vào art_inbox/.codex/monsters/. Không sửa code, content, manifest, public/. Không commit. Trả lời và ghi tài liệu bằng tiếng Việt.

CỔNG DUYỆT: làm liền một mạch, không dừng chờ duyệt. Thay bằng cổng TỰ CHẤM: ảnh trước tự chấm ĐẠT mới được dùng làm tham chiếu cho ảnh sau. Tự chấm không phải chủ dự án đã duyệt, đừng ghi "đã duyệt".

KHÔNG VẼ: bell_angler (quái mới), chimera, quái khu khác, sheet tư thế thanh tẩy, và HAI TƯ THẾ prowl, sleep (game không dùng). Không vẽ ảnh map riêng cho trùm: game lấy ảnh map từ tư thế idle.

## Thứ tự

### Phần 1. Nền trận
- nen_coast_thuong.png và nen_coast_trum.png, đúng 1600x900, lưu bản chọn trong nen/chon/.
- Làm theo PROMPT-NEN-TRAN.md; tham chiếu chất vẽ và độ đọc: nen/chon/nen_forest_thuong.png, nen_mountain_thuong.png, nen_mountain_trum.png, cùng public/assets/environment/bg_adventure_coast.png. Không chép cảnh khu khác.
- Mép sau của sân nằm trong y 380-430. Magenta ở nền mờ và thưa hơn trên quái.
- Quái Biển màu lạnh (xanh lam, ngọc), nền phải ít bão hòa và sáng tối đủ khác để quái không chìm vào nước và trời.
- Ghép thử với heo và quái ở 1600x900 và 640x360.

### Phần 2. Quái thường và mạnh, xong từng con mới sang con sau
reef_crab, salt_gull, coral_eel, drift_jelly, brine_wraith, shell_knight, mimic_coast.
Mỗi con:
a) 1 ảnh thanh tẩy dáng đứng yên (mimic_coast bỏ bước này).
b) 1 MASTER tha hóa.
c) 6 tư thế tha hóa: idle, attack, cast, hurt, ko, victory. Mọi tư thế tham chiếu MASTER.
Lưu ý: tư thế idle cũng là ảnh trên bản đồ, phải đứng yên, gọn, đọc rõ khi thu nhỏ.

### Phần 3. Trùm abyss_kraken
a) 1 ảnh gồm 4 phương án bóng đen khác hẳn nhau về dáng. Tự chọn phương án đáng sợ và dễ đọc nhất, ghi lý do, giữ cả 4.
b) 1 ảnh thanh tẩy dáng đứng yên, rồi MASTER pha 1.
c) Pha 1: idle, intro, attack, cast, hurt, ko.
d) MASTER pha 2, rồi pha 2: transform, idle, attack, cast, hurt.
Hai pha phải khác nhau RÕ ở bóng dáng, không chỉ khác màu hay độ sáng (đây là điểm yếu của trùm khu trước).
Xúc tu gọn trong khung, không trải quá rộng: hình phải rộng không quá 1,8 lần cao.

## Chuẩn chất vẽ
Luôn đính kèm chuan/forest_wolf_corr_master.png cho quái nhỏ, chuan/old_treant_corr_p1_master.png cho trùm. Giữ mức chi tiết như quái trong ket-qua/01 và ket-qua/02. Không giản lược thành mảng phẳng. Ảnh quái cũ trong public/assets/props/ chỉ để giữ nhận diện.

## Bản quyền
Thiết kế gốc. Không để bộ đặc điểm của bất kỳ con nào gợi tới một nhân vật hay sinh vật nổi tiếng của phim, game, hoạt hình (xét cả dáng, bảng màu, và dấu hiệu đặc trưng). Con nào tự thấy gợi tới thì ghi rõ trong báo cáo, nêu giống gì.

## Cắt khung (bắt buộc, game nhập tự động)
- PNG RGBA trong suốt. Tách nền kể cả khe kín giữa chân, càng, xúc tu, lông, bọt. Lỗi từng gặp: mảng xám nền kẹt giữa các túm lông. Sau khi cắt, đặt từng ảnh lên nền TỐI và lên nền ĐỎ, phóng to kiểm từng khe, còn mảng xám thì cắt lại.
- Phần trong mờ (sứa, hồn nước, bọt) giữ độ trong thật, không để quầng xám của nền gốc.
- Quái thường, mạnh, rương giả: 512x512, đường chân y = 492. Trùm: 1024x1024, đường chân y = 960.
- Mọi tư thế của một con (cả hai pha trùm) cùng MỘT tỷ lệ thân; lấy dáng rộng hoặc cao nhất để chọn tỷ lệ.
- Con bay và con trôi giữ tâm thân cùng độ cao ở các dáng đang bay; ko đặt trên đường chân.
- Không dáng nào chạm mép khung. Quay phải. Không vẽ tia, sóng, nước bắn bay xa.
- Tên file: <key>_corr_<tư thế>.png; trùm: <key>_corr_p1_<tư thế>.png, <key>_corr_p2_<tư thế>.png.
- Lưu ở ket-qua/03/<key>/ gồm goc/ (giữ mọi lần, không ghi đè), cat/, prompt-da-dung.txt. mimic_coast lưu ở ket-qua/11/mimic_coast/.

## Khi lỗi và chống mất việc
- Tối đa 3 lần vẽ mỗi ảnh. Vẫn lỗi thì ghi BỊ CHẶN và lý do, làm tiếp con khác. MASTER hỏng thì bỏ cả con.
- Cập nhật TIEN-DO.md sau mỗi con và mỗi nền. Khi được bảo "tiếp tục": đọc TIEN-DO.md và ket-qua/, chỉ làm phần thiếu, không vẽ lại ảnh đã đạt.

## Báo cáo cuối, trong bao-cao/
- Ảnh tổng hợp MASTER trên nen_coast_thuong.png kèm 1 heo chiến binh đúng tỷ lệ và hàng bóng đen.
- Bảng đủ tư thế từng con có vẽ đường chân; ảnh kiểm tra nền tối, nền đỏ và cỡ 96 px (trùm 256 px).
- Bảng tự chấm: đạt hay bị chặn, số lần tạo, cỡ ảnh gốc, mục bản quyền, điều cần chủ dự án quyết.
Xong thì DỪNG. Không làm khu Tàn Tích.
