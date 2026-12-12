# Lượt trọn gói khu Tàn Tích

Bạn vẽ TRỌN GÓI khu Tàn Tích Cổ cho Sobi World trong một lượt: 2 nền trận và 7 quái cũ.

ĐỌC (trong art_inbox/.codex/monsters/): PROMPT.md, PROMPT-NEN-TRAN.md, goi/goi-04-tan_tich.md, phần mimic_ruins trong goi/goi-11-ruong_gia.md, TIEN-DO.md, bao-cao/03-bien.md. Chỗ nào file này khác các file trên thì làm theo file này.

PHẠM VI GHI: chỉ ghi vào art_inbox/.codex/monsters/. Không sửa code, content, manifest, public/. Không commit. Trả lời và ghi tài liệu bằng tiếng Việt.

CỔNG DUYỆT: làm liền một mạch, không dừng chờ duyệt. Thay bằng cổng TỰ CHẤM: ảnh trước tự chấm ĐẠT mới được dùng làm tham chiếu cho ảnh sau. Tự chấm không phải chủ dự án đã duyệt, đừng ghi "đã duyệt".

KHÔNG VẼ: chain_censer (Lư Xích, quái mới), chimera, quái khu khác, sheet tư thế thanh tẩy 4 ô, và HAI TƯ THẾ prowl, sleep (game không dùng). Không vẽ p1_map hay ảnh map riêng cho trùm: game lấy ảnh map từ tư thế idle. Câu nào trong goi/ nhắc các tư thế này thì bỏ.

Nếu ket-qua/04/ hoặc nen/chon/ đã có sẵn ảnh của khu này, chỉ vẽ phần thiếu.

## Thứ tự

### Phần 1. Nền trận
- nen_ruins_thuong.png và nen_ruins_trum.png, đúng 1600x900, lưu bản chọn trong nen/chon/. Cảnh theo hàng "D · Tàn Tích" trong PROMPT-NEN-TRAN.md.
- Bỏ mục 7 của PROMPT-NEN-TRAN.md (cổng chờ duyệt gói A).
- Tham chiếu địa danh và góc máy: public/assets/environment/bg_adventure_ruins.png. Tham chiếu chất vẽ và độ đọc: nen/chon/nen_coast_thuong.png, nen_coast_trum.png, nen_mountain_trum.png. Không chép cảnh khu khác.
- Mép sau của sân nằm trong y 380-430. Magenta ở nền mờ và thưa hơn trên quái.
- Quái Tàn Tích gồm đá hổ phách, thép lạnh, chàm tím tối và lửa cam. Mặt sân sáng vừa, ít bão hòa, để cả quái chàm tối và heo hồng đều nổi. Không đặt đá lơ lửng hay rune sáng sau hai hàng đứng.
- Ghép thử với heo và quái ở 1600x900 và 640x360. Sau khi có MASTER trùm, ghép lại nền trùm bằng chính trùm mới, không dùng ảnh trùm cũ.

### Phần 2. Quái thường và mạnh, xong từng con mới sang con sau
stone_sentinel, rune_wisp, tide_wraith, ember_idol, shadow_priest, mimic_ruins.
Mỗi con:
a) 1 ảnh thanh tẩy dáng đứng yên (mimic_ruins bỏ bước này).
b) 1 MASTER tha hóa.
c) 6 tư thế tha hóa: idle, attack, cast, hurt, ko, victory. Mọi tư thế tham chiếu MASTER.
Tư thế idle cũng là ảnh trên bản đồ, phải đứng yên, gọn, đọc rõ khi thu nhỏ.

### Phần 3. Trùm ancient_guardian
a) 1 ảnh gồm 4 phương án bóng đen khác hẳn nhau về dáng. Tự chọn phương án đáng sợ và dễ đọc nhất, ghi lý do, giữ cả 4.
b) 1 ảnh thanh tẩy dáng đứng yên, rồi MASTER pha 1.
c) Pha 1: idle, intro, attack, cast, hurt, ko.
d) MASTER pha 2, rồi pha 2: transform, idle, attack, cast, hurt.
Hai pha khác nhau RÕ ở bóng dáng, không chỉ khác màu hay độ sáng. Hình rộng không quá 1,8 lần cao.

## Tránh trùng nhau trong game
- tide_wraith: goi-04 tả "hồn nước trùm mũ, có rong", gần trùng Hồn Nước Mặn (brine_wraith) vừa vẽ. Đính kèm ket-qua/03/brine_wraith/cat/brine_wraith_corr_master.png làm ảnh CẦN KHÁC. Hai con phải khác nhau ngay ở bóng đen 96 px. Gợi ý: tide_wraith cao, gầy, dáng thẳng đứng, màu chủ đạo chàm tím đậm, thân dưới là cột nước xoắn, hai tay rất dài buông thấp; không có mái rong dày xanh lục. Giữ nhận diện "hồn nước trùm mũ" từ ảnh cũ.
- stone_sentinel và ancient_guardian đều canh giữ và có khiên. Lính gác nhỏ, thẳng, một khiên liền tay và một kích. Hộ Pháp đồ sộ, vai rất rộng, bóng dáng bất cân xứng. Không để trùm trông như lính gác phóng to.
- mimic_ruins phải khác ba Rương Giả đã vẽ (rừng, núi, biển) ở dáng nắp, chân và răng, không chỉ đổi chất liệu.

## Bài học từ gói Biển (bắt buộc kiểm trước khi tự chấm ĐẠT)
1. KO phải đọc ra ngay là gục: bóng dáng khác hẳn idle, thân sập xuống (chiều cao không quá 2/3 của idle; với con bay hay trôi thì rơi xuống đường chân), mắt tắt, vật cầm tay rơi hoặc lật. Đặt KO cạnh idle ở 96 px để so. Chỉ hạ thấp đầu hay tắt mắt là CHƯA ĐẠT.
2. Không tạo hình ngoài ý muốn ở bất kỳ tư thế nào: trái tim, mặt cười, hình dễ thương, ký hiệu. Soi bóng đen của từng khung.
3. Khe giữa tay, chân, xúc tu, khiên, mảnh đá phải trong suốt. Không lấp khe bằng xoáy sáng hay mảng hiệu ứng đặc. Ánh sáng khi niệm chiêu bám sát lõi và thân.
4. Điểm đứng không xê dịch: ở mọi tư thế, chân đế hoặc lõi nằm quanh cùng một cột ngang (giữa khung), nhất là trùm. Báo cáo ghi tọa độ x của lõi hoặc giữa hai chân cho từng khung trùm.
5. Mép cắt mịn, khử răng cưa; không để viền sáng bậc thang. Phóng to 400% trên nền đỏ để kiểm.
6. Đầu và mắt của trùm pha 2 không nhỏ hơn pha 1 và vẫn đọc được khi thu hình còn 256 px.
7. Mảnh đá hay mảnh vỡ lơ lửng phải nằm sát thân và giữ đúng vị trí tương đối giữa các tư thế. Không có đốm vụn rời xa thân.

## Chuẩn chất vẽ
Luôn đính kèm chuan/forest_wolf_corr_master.png cho quái nhỏ, chuan/old_treant_corr_p1_master.png cho trùm. Giữ mức chi tiết như quái trong ket-qua/02 và ket-qua/03. Không giản lược thành mảng phẳng. Ảnh quái cũ trong public/assets/props/ chỉ để giữ nhận diện (mimic_ruins: enemy_mimic.png).

## Bản quyền
Thiết kế gốc. Không để bộ đặc điểm của bất kỳ con nào gợi tới một nhân vật hay sinh vật nổi tiếng của phim, game, hoạt hình (xét cả dáng, bảng màu và dấu hiệu đặc trưng). Soi kỹ nhất: Hộ Pháp và Lính Gác (khổng lồ đá hay máy móc có lõi phát sáng rất dễ giống thiết kế đã có; ưu tiên chạm khắc, mặt nạ và cấu trúc riêng, tránh một mắt tròn phát sáng giữa đầu tròn), Thầy Tế Bóng Tối (áo trùm, mặt nạ đá), Hồn Rune và Tượng Lửa (linh hồn lửa, bình lửa có mặt). Con nào tự thấy gợi tới thì ghi rõ trong báo cáo, nêu giống gì.

## Cắt khung (bắt buộc, game nhập tự động)
- PNG RGBA trong suốt. Tách nền kể cả khe kín. Lỗi từng gặp: mảng xám nền kẹt giữa các túm lông. Sau khi cắt, đặt từng ảnh lên nền TỐI và lên nền ĐỎ, phóng to kiểm từng khe, còn mảng xám thì cắt lại.
- Phần trong mờ (hồn nước, lửa, khói, rune sáng) giữ độ trong thật, không để quầng xám của nền gốc. Phần trong mờ vẫn phải đọc được trên cả hai nền Tàn Tích.
- Quái thường, mạnh, rương giả: 512x512, đường chân y = 492. Trùm: 1024x1024, đường chân y = 960.
- Mọi tư thế của một con (cả hai pha trùm) cùng MỘT tỷ lệ thân; lấy dáng rộng hoặc cao nhất để chọn tỷ lệ.
- Con bay và con trôi giữ tâm thân cùng độ cao ở các dáng đang bay; ko đặt trên đường chân.
- Không dáng nào chạm mép khung. Quay phải. Không vẽ tia, sóng, lửa bay xa khỏi thân.
- Tên file: <key>_corr_<tư thế>.png; ảnh thanh tẩy: <key>_pure_calm_idle.png; trùm: <key>_corr_p1_<tư thế>.png, <key>_corr_p2_<tư thế>.png. MASTER: <key>_corr_master.png, trùm <key>_corr_p1_master.png và <key>_corr_p2_master.png.
- Lưu ở ket-qua/04/<key>/ gồm goc/ (giữ mọi lần, không ghi đè), cat/, prompt-da-dung.txt. mimic_ruins lưu ở ket-qua/11/mimic_ruins/.

## Khi lỗi và chống mất việc
- Tối đa 3 lần vẽ mỗi ảnh. Vẫn lỗi thì ghi BỊ CHẶN và lý do, làm tiếp con khác. MASTER hỏng thì bỏ cả con.
- Cập nhật TIEN-DO.md sau mỗi con và mỗi nền. Khi được bảo "tiếp tục": đọc TIEN-DO.md và ket-qua/, chỉ làm phần thiếu, không vẽ lại ảnh đã đạt. Hết hạn mức giữa chừng: ghi rõ đang dở ở ảnh nào.

## Báo cáo cuối: bao-cao/04-tan-tich.md
- Ảnh tổng hợp MASTER trên nen_ruins_thuong.png kèm 1 heo chiến binh đúng tỷ lệ và hàng bóng đen. Trong hàng bóng đen đặt thêm brine_wraith cạnh tide_wraith.
- Hai pha trùm mới ghép trên nen_ruins_trum.png.
- Bảng đủ tư thế từng con có vẽ đường chân; ảnh kiểm tra nền tối, nền đỏ và cỡ 96 px (trùm 256 px); hàng so idle với ko ở 96 px.
- Bảng tự chấm: đạt hay bị chặn, kết quả 7 mục bài học, số lần tạo, cỡ ảnh gốc, mục bản quyền, điều cần chủ dự án quyết.
Xong thì DỪNG. Không làm khu khác.
