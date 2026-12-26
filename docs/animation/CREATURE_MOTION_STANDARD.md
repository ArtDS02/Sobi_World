# Chuẩn chuyển động sinh vật Sobi World

Áp dụng khi thiết kế sinh vật mới hoặc thay hình cho sinh vật đã có chuyển động. Các mẫu trong Aquarium minh họa cách dựng nhịp theo cơ thể của từng loài. Với hành động trong trận Adventure, dùng thêm [hướng dẫn art combat](COMBAT_ART_GUIDE.md) và [quy trình rig](rig/README.md).

## 1. Duyệt hình tĩnh ở cỡ chơi

- Đặt bản mới cạnh hình hiện hành trên cùng nền, ở đúng cỡ hiển thị trong game. Với sinh vật mới, dùng hình tham chiếu đã chốt để đối chiếu.
- Kiểm màu, lớp sáng tối, dáng tổng thể, tỷ lệ và các chi tiết nhận diện như bờm, vệt lông, vây hay xúc tu. Dùng viền mảnh theo màu vật liệu. Có thể bỏ viền ở cạnh đã đọc rõ nhờ tương phản màu hoặc ánh sáng.
- Chốt hình trước khi chia mảnh hoặc đặt khớp. Định dạng và kích thước bàn giao theo [tiêu chuẩn sản xuất asset](../../asset/ASSET_PRODUCTION_STANDARD_v1.md).

## 2. Dựng nhịp theo cách sinh vật tạo lực

- Xác định bộ phận tạo lực, phần chuyển động theo sau và phần giữ dáng để người chơi nhận ra sinh vật trong cả vòng.
- Với bơi, dựng ba tư thế để duyệt **gom hoặc lấy đà → đẩy → lướt hoặc hồi về**. Cho vận tốc tăng theo cú đẩy rồi giảm dần khi lướt. Thời lượng và biên độ theo từng loài.
- Cho đầu nhún hoặc nghiêng nhẹ khi cơ thể có phản lực. Mắt, miệng và chi tiết trên mặt đi cùng đầu. Với hành động có biểu cảm riêng, duyệt biểu cảm ở đúng tư thế đó, chẳng hạn mặt nhăn khi trúng đòn.

## 3. Giữ khớp liền qua cả vòng

- Với xúc tu và phần mềm, ưu tiên uốn trên một lớp hình để giữ liên tục vùng màu và bóng ở gốc. Dùng khoảng ba khớp dẫn hướng cho mỗi xúc tu khi cần. Cho chuyển động lan từ gốc ra ngọn, biên độ tăng dần và lệch pha nhẹ giữa các xúc tu. Giữ thể tích và dáng đã duyệt khi uốn.
- Với rig cắt mảnh, vẽ đủ phần gốc nằm dưới thân và tạo vùng chồng ở khớp. Kiểm thứ tự lớp và độ phủ ở tư thế co, xòe hoặc xoay hết biên độ.
- Khi thay hình cho loài đã có chuyển động đạt, đặt lại khớp, vùng uốn hoặc tư thế vây trên hình mới. Giữ nhịp, thứ tự tư thế và kiểu tạo lực đã duyệt.

## 4. Duyệt và nghiệm thu

| Mốc | Kiểm tra |
| --- | --- |
| Hình tĩnh | So hình cạnh bản hiện hành hoặc tham chiếu ở cỡ chơi. Chủ dự án duyệt hình rồi mới làm chuyển động. |
| Tư thế chính | Đọc rõ lấy đà, đẩy và hồi ở cỡ chơi. Giữ nhận diện, biểu cảm và dáng khớp. |
| GIF | Xem ở đúng cỡ hiển thị trên nền khu tương ứng. Soát từng khung, ưu tiên gốc khớp, biên độ lớn nhất và đoạn nối cuối vòng về đầu. Kiểm khe hở, đứt phần mềm, méo dáng, nhảy lớp và viền đổi độ dày. Chủ dự án duyệt GIF trước khi tích hợp. |
| Trong game | Chạy bản Electron qua luồng chơi thực tế. Kiểm kiểu di chuyển của loài khi chậm, tăng tốc và đổi hướng nếu có. Bật giảm chuyển động để kiểm tư thế tĩnh. Gửi GIF hoặc ảnh trong game kèm cỡ hiển thị, thời lượng vòng, số khung nếu dùng atlas và các trường hợp đã kiểm. |

## Mẫu đã kiểm trong Aquarium

| Loài | Nhịp và cách triển khai |
| --- | --- |
| Bạch Tuộc Con | Gom tám xúc tu, mở lệch nhịp để đẩy nước, rồi chậm dần khi lướt. Đầu hơi ngả rồi nhích tới. Uốn một lớp hình, 48 khung trong 2,6 giây. |
| Sứa Kẹo Bông | Chuông co nhẹ, thân nhô lên rồi hạ chậm. Các xúc tu liền thân và uốn với độ trễ riêng. Uốn một lớp hình, 44 khung trong 2,2 giây. |
| Rùa Biển Con | Quạt chân, thu chân, lướt rồi vươn chân cho nhịp sau. Vòng 3,2 giây. Khi thay hình, chuyển nhịp quạt sang các gốc chân trên hình mới. |
| Cá Betta Lụa | Đuôi xòe rồi thu, vây lưng và vây bụng theo sau. Giữ ba tư thế vẫy vây và hòa chuyển theo nhịp bơi khi thay hình. |

Xem [tài liệu Aquarium](../../src/areas/aquarium/README.md) để tra phần triển khai trong game.
