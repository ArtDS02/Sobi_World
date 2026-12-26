# Chuẩn vẽ sinh vật Aquarium

Ghi chú thiết kế rút từ 10 sinh vật dưới nước chủ dự án đã duyệt để đưa vào Sobi Adventure. Dùng khi phát triển mẫu mới theo cùng phong cách Aquarium.

## 1. Phong cách hình

- Bắt đầu từ ảnh sinh vật Aquarium đã duyệt. Giữ khối tròn, gọn, sáng tối mềm và chất bề mặt mờ. Ánh sáng dịu từ trên trái. Tách vùng sáng, màu thân và bóng bằng chuyển sắc nhẹ.
- Biên sạch, đọc bằng chênh lệch màu hoặc sáng tối. Bộ 10 mẫu dùng biên mềm, bỏ viền sáng chạy quanh hình và quầng sáng ngoài thân. Các đường phân cách bên trong như nếp vây, miệng và mép mai giữ được độ rõ ở cỡ chơi.
- Cá nhìn ngang sang phải. Chọn góc ngang hoặc ba phần tư sang phải cho các loài khác tùy dáng đã duyệt. Giữ trọn hình trong khung và dành khoảng trống quanh vây, tua, mai.
- Dùng màu theo loài và chất liệu. Giữ một màu thân chủ đạo cùng vài điểm nhấn có chức năng nhận diện. Giữ chi tiết vừa đủ để mắt, vây và đặc điểm nhận diện còn rõ khi thu nhỏ.

## 2. Dáng và cấu tạo

- Chọn sinh vật đa dạng về họ và dáng, chẳng hạn rùa, hải cẩu, hải quỳ, hải sâm, cá ngựa, bạch tuộc, mực và sứa. Với combat animal mới, xây sinh vật gốc và dùng các mẫu Aquarium hiện có làm mốc phong cách.
- Ưu tiên thân gọn và tư thế dễ đọc. Hạn chế thân thon dài uốn lượn và tua dài giao nhau. Chừa khoảng hở giữa các phần chuyển động để nhìn rõ hình và dễ đặt khớp.
- Cho mỗi con một điểm nhận diện chính đọc được từ hình bao. Cá Trán Đe có trán dày, Rùa Mai Bậc có mai xếp tầng, Bạch Tuộc Mỏ Neo có hai tua trước cuộn như móc neo. Hải Quỳ Miện Đá có các tua dày, so le và hướng khác nhau quanh vành.
- Xác định bộ phận tạo lực ngay từ concept. Vẽ rõ gốc vây, gốc tua và bản lề. Nếu cần tách lớp, chuẩn bị phần thân phía dưới và vùng chồng tại gốc khớp để hình vẫn liền ở hết biên độ.

## 3. Dấu hiệu class và nguyên tố cho combat animal

| Class | Dấu hiệu gợi ý ngay trên dáng tĩnh |
| --- | --- |
| Chống chịu | Dáng vững, khối mai hoặc giáp dày, điểm tựa rõ, biểu cảm điềm tĩnh. |
| Chiến đấu | Đường nét hướng tới trước, bộ phận ra lực rõ, ánh mắt quyết đoán. |
| Hỗ trợ | Khối bo tròn, tư thế mở, ánh mắt và biểu cảm hiền. |

Thể hiện nguyên tố ngay trên cơ thể bằng hoa văn, màu nhấn hoặc chất liệu có sẵn trong concept. Hải Cẩu Dội Triều Dáng 1 có vệt sóng trên thân, Hà Đá Họng Lò có ánh nóng trong khe vỏ. Điểm nhấn cần đọc được khi xem ảnh tĩnh, trước khi thêm hiệu ứng.

## 4. Trình duyệt và chuyển sang animation

1. Đặt concept mới cạnh vài sinh vật Aquarium đã duyệt, cùng nền, góc nhìn tương đương và cùng cỡ hiển thị. Với bộ 10 mẫu, mốc kiểm là 96 px trên nền Aquarium.
2. Duyệt hình tĩnh trước. So hình bao, khối thân, biểu cảm, biên, điểm nhận diện và khả năng đọc class hoặc nguyên tố theo brief. Nếu là sheet concept cần tách nền, dùng nền xám phẳng `#C8C8C8` theo brief. Asset bàn giao cho game dùng PNG trong suốt theo định dạng của pipeline.
3. Duyệt ba tư thế gom đà, đẩy, lướt hoặc hồi. Mỗi loài có nhịp riêng. Giữ dáng đầu và thân, giữ lớp màu liền ở gốc vây hoặc tua, giữ hoa văn và giác hút theo đúng phần hình đang chuyển động.
4. Duyệt vòng GIF ở cỡ chơi. Xem gốc khớp khi thu và mở hết biên độ, rồi xem điểm nối vòng. Dùng khớp xoay cho phần cứng như phiến đá, chuyển động mềm có kiểm soát cho ngọn tua. Giữ các bản duyệt cùng với thông tin nhịp và điểm neo khi bàn giao.

## Mẫu và tài liệu đối chiếu

- Bộ mẫu đối chiếu nằm trong `art_inbox/.codex/aquarium-art-review/`. Bảng 10 mẫu đã duyệt nằm trong `art_inbox/.codex/ban-giao-chuyen-dong-sobi-adventure/preview/xem-chuyen-dong.html` ở workspace có gói art.
- [Định hướng art dự án](GAME_ART_DIRECTION.md), [ghi chú hiện có về nét vẽ Aquarium](../docs/decisions/072-aquarium-creature-style.md) và [chuẩn định dạng asset](ASSET_PRODUCTION_STANDARD_v1.md).
- [Chuẩn chuyển động sinh vật Sobi World](../docs/animation/CREATURE_MOTION_STANDARD.md).
