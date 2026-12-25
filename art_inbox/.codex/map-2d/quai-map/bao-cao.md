# Ba dáng quái trên bản đồ 2D Rừng Sâu

Đã xuất ba sprite thử để chủ dự án duyệt. Ảnh được vẽ riêng bằng ImageGen, mỗi lượt đính kèm cảnh toàn, cảnh cận và đúng ảnh nhận dạng của quái.

| Quái | Số lần tạo | Bản chọn | Ảnh gốc mỗi lần | PNG xuất |
|---|---:|---|---|---|
| Sói Đêm | 2 | Lần 2 | 1536 × 1024 | [640 × 526](chon/forest_wolf_map.png) |
| Heo Rừng Gai | 1 | Lần 1 | 1536 × 1024 | [640 × 461](chon/bramble_boar_map.png) |
| Cổ Thụ Giận Dữ, pha 1 | 2 | Lần 2 | 1536 × 1024 | [1024 × 972](chon/old_treant_map.png) |

## Cũ và mới trên cảnh

Nửa trên là ảnh chiến đấu đang dùng. Nửa dưới là dáng map mới. Hai bản dùng chung điểm tiếp đất, công thức cỡ và bóng mềm cho từng con. Ảnh cũ của Heo Rừng và Cổ Thụ được lật để đối chiếu cùng hướng.

![Ảnh cũ ở trên, ảnh mới ở dưới](kiem/cu-moi-1920.png)

## Cận cảnh 200%

Cũ bên trái, mới bên phải. Từ trên xuống là Sói Đêm, Heo Rừng Gai và Cổ Thụ.

![Ba cặp ảnh cũ và mới phóng 200 phần trăm](kiem/can-canh.png)

## Đối chiếu nhận dạng

Ảnh nhận dạng bên trái, dáng map mới bên phải.

![Ảnh nhận dạng và sprite map trên nền xám](kiem/nhan-dang.png)

## Tự chấm

| Tiêu chí | Sói Đêm | Heo Rừng Gai | Cổ Thụ Giận Dữ |
|---|---|---|---|
| 1. Nét, màu và độ chi tiết hòa với cảnh | **ĐẠT**. Ánh ấm trên lưng hòa với nắng ở bìa rừng. | **ĐẠT**. Sắc nâu đỏ và gai gỗ gần vật liệu trong cảnh. | **ĐẠT**. Nâu gỗ ấm và bóng tím ở rễ cùng họ với các cây mẫu. |
| 2. Giữ nhận dạng | **ĐẠT**. Còn trăng khuyết, mắt magenta, tinh thể vai và đuôi lửa. | **ĐẠT**. Còn mũi, ngà, bờm cam và các vòng gai lớn. | **ĐẠT**. Chữ V, đầu có mặt, móng, rễ và lõi vẫn rõ. |
| 3. Góc 3/4 và tiếp đất | **ĐẠT**. Thấy đỉnh đầu, phần lưng và bốn chân ở hai độ sâu. | **ĐẠT**. Thấy lưng và bốn móng, hai móng xa ở cao hơn. | **ĐẠT**. Tay xa cao hơn, mặt trên của rễ gần và rễ xa tách lớp. |
| 4. Hướng sáng | **ĐẠT**. Tai, lưng, đuôi và mặt tinh thể bắt sáng phía trên trái. | **ĐẠT**. Bờm, ngà và gai bắt sáng trên trái. Gầm bụng và móng xa sẫm. | **ĐẠT**. Cành, móng và rễ bắt sáng trên trái. Khe vỏ và mặt dưới rễ sẫm. |
| 5. Đọc được ở 960 × 540 | **ĐẠT**. Đầu hướng phải, đuôi dựng và bốn chân đọc được. | **ĐẠT**. Mũi và ngà chỉ trái, cụm vòng gai vẫn tách khỏi lưng. | **ĐẠT**. Dáng chữ V và mặt quay trái còn rõ, lõi là điểm sáng nhỏ. |
| 6. Alpha và hiệu ứng | **ĐẠT**. Khe chân và các hõm đuôi thoáng. | **ĐẠT**. Các lỗ vòng gai và khe chân trong suốt. | **ĐẠT**. Khe cành, móng và rễ trong suốt. |
| 7. Nhận diện bên thứ ba | **ĐẠT**. Không thấy đặc điểm nhận diện cụ thể trùng với bên thứ ba. | **ĐẠT**. Không thấy đặc điểm nhận diện cụ thể trùng với bên thứ ba. | **ĐẠT**. Không thấy đặc điểm nhận diện cụ thể trùng với bên thứ ba. |

Cả ba sprite đều không có bóng đổ, đế đất, quầng hoặc hạt. Đã kiểm toàn thân trên nền tối và đỏ, rồi soi mẫu mép và khe ở 400%. Khi xuất, script bỏ nhiễu alpha 1–7/255 ngoài mép, giữ chuyển tiếp khử răng cưa và giữ màu gốc. PNG giữ lề trong suốt 8 px và được thu từ ảnh gốc. Điểm và bề ngang tiếp đất trong [hồ sơ](ho-so.json) được ước lượng tại chân hoặc rễ trên sprite xuất.

## Điểm còn lệch

- **Sói Đêm** có bờm và đuôi đậm nét hơn các mảng cây quanh nó. Góc nhìn thân gần ngang hơn Heo Rừng, dù vẫn thấy mặt lưng và chênh độ cao giữa chân xa, chân gần. Ở 960 × 540, cụm tinh thể vai chìm vào bờm.
- **Heo Rừng Gai** còn một mảng cam khá sáng trên bờm. Bàn chân trước giống móng chẻ hơn bộ vuốt dài trong ảnh chiến đấu. Vòng gai lớn dễ đọc nhưng những khe nhỏ nhất khép lại khi xem ở 960 × 540.
- **Cổ Thụ** có vỏ cây sáng và gân gỗ sâu hơn các thân cây trong cảnh. Mõm vỏ cây hơi nhô và nét mặt dữ giảm khi khép miệng. Nắng trên đầu móng và rễ gần vẫn sáng hơn trên cây mẫu.

## Prompt và ảnh kiểm

- Sói Đêm lần 2 thêm yêu cầu làm sạch alpha để xử lý quầng nhìn thấy trên preview gốc. Xem nguyên văn [lần 1](goc/forest_wolf-1.txt) và [lần 2](goc/forest_wolf-2.txt).
- Heo Rừng Gai dùng một [prompt](goc/bramble_boar-1.txt).
- Cổ Thụ lần 2 nhấn góc nhìn của thân và rễ. Xem nguyên văn [lần 1](goc/old_treant-1.txt) và [lần 2](goc/old_treant-2.txt).
- Thử ở cỡ màn hình và trên nền kiểm alpha. [Cảnh 960 × 540](kiem/moi-960.png) · [Bóng đen](kiem/bong-den.png) · [Alpha toàn thân](kiem/alpha.png) · [Trích mép 400%](kiem/alpha-400.png).
