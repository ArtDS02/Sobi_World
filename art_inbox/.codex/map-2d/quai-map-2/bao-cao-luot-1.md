# Quái Rừng Sâu trên bản đồ 2D · Lượt 1

Sói Đầu Đàn và Mầm Gai tự chấm **ĐẠT**. Rêu Con **BỊ CHẶN** ở ngưỡng sáng sau ba lần tạo. Bản Rêu Con lần 3 được xuất để đối chiếu và chờ chủ dự án quyết định.

| Quái | Số lần tạo | Kích thước gốc từng lần | Bản xuất |
|---|---:|---|---|
| Sói Đầu Đàn | 2 | 1536 × 1024 ở cả hai lần | [Lần 2, 640 × 466](chon/quai/wolf_alpha_map.png) |
| Mầm Gai | 2 | 1312 × 1199 ở cả hai lần | [Lần 2, 626 × 640](chon/quai/thorn_sprout_map.png) |
| Rêu Con | 3 | 1254 × 1254 ở cả ba lần | [Lần 3, 435 × 640, bản đối chiếu](chon/quai/mossling_map.png) |

Tạo riêng từng quái bằng ImageGen tích hợp. Giới hạn năm tệp đính kèm nên hai ảnh cảnh được ghép dọc đúng thứ tự vào một [tệp tham chiếu](goc/tham-chieu-hai-canh.png). Ba quái đã duyệt và ảnh nhận dạng của từng con được đính kèm riêng. Toàn bộ ảnh gốc và prompt nằm trong [thư mục gốc](goc/). Khi xuất, bỏ nhiễu alpha 1–7/255, cắt sát, thu nhỏ và chừa lề trong suốt 8 px. Điểm chân và bề ngang tiếp đất được ước lượng bằng mắt trên PNG xuất. Xem [hồ sơ](ho-so.json).

## Ảnh kiểm

![Ba quái trên cảnh chuẩn 1920 × 1080](kiem/luot-1/tren-canh-1920.png)

Ba quái đã duyệt ở hàng trên, ba quái mới ở hàng dưới. Cùng công thức cỡ trên bản đồ và cùng nền đất.

![Sáu quái trên nền đất của cảnh](kiem/luot-1/cung-bo.png)

Ảnh nhận dạng bên trái, dáng bản đồ ở bên phải trong mỗi cặp.

![Ba cặp đối chiếu nhận dạng](kiem/luot-1/nhan-dang.png)

Hàng trên phóng 200%. Hàng dưới dùng đúng tỉ lệ trên màn 960 × 540. Bụi mẫu cao 52 px trước khi đổi tỉ lệ.

![Ba quái đặt sát bụi cây](kiem/luot-1/canh-bui-cay.png)

[Cảnh 960 × 540](kiem/luot-1/tren-canh-960.png) · [Đen trắng ở 960](kiem/luot-1/den-trang-960.png) · [Bóng đen](kiem/luot-1/bong-den.png) · [Alpha toàn thân](kiem/luot-1/alpha.png) · [Chi tiết alpha 400%](kiem/luot-1/alpha-400-chi-tiet.png)

## Tự chấm

| Tiêu chí | Sói Đầu Đàn | Mầm Gai | Rêu Con |
|---|---|---|---|
| 1. Cùng bộ với quái đã duyệt và cảnh | **ĐẠT.** Bóng tím và sắc đá hòa với Sói Đêm, cụm lông còn nhiều lớp hơn. | **ĐẠT.** Lá ô liu xỉn và cụm đá gần tông cây, đá của cảnh. | **ĐẠT.** Lọn rêu vàng nâu và bóng mát cùng tông cảnh, nhiều lớp rêu nhỏ hơn bộ mẫu. |
| 2. Nhận dạng và vẻ dữ | **ĐẠT.** Thân vạm vỡ, bờm bạc, giáp chân và đuôi lông phân biệt được với Sói Đêm. Mõm gằn rõ. | **ĐẠT.** Thân tròn trơn, dây gai cuộn, lõi vàng ở hông và mặt cau có răng. | **ĐẠT.** Hai mầm cong, cụm rêu rủ, mắt xếch, miệng rộng tối và hai chân rễ rõ. |
| 3. Góc 3/4, quay phải và tiếp đất | **ĐẠT.** Thấy đỉnh đầu và sống lưng, chân xa cao hơn. Dáng vẫn hơi nghiêng về góc ngang. | **ĐẠT.** Mặt lệch phải, thấy mặt trên lá và thân, hai bàn chân chênh độ cao. | **ĐẠT.** Mặt lệch phải, thấy mặt trên cụm rêu và mầm. Hai chùm móng chênh nhẹ. |
| 4. Hướng sáng | **ĐẠT.** Mặt trên bờm và tinh thể nhận sáng. Bụng và chân phía trong sẫm. | **ĐẠT.** Mép lá trên trái ấm, bụng và phía dưới lá tím nâu. | **ĐẠT.** Mép lọn rêu trên trái ấm, bên dưới lọn và vùng chân tối. |
| 5. Độ đọc ở 960 × 540 | **ĐẠT.** Bờm, mắt magenta, mõm và chân trước còn nhận ra. | **ĐẠT.** Tán lá, thân tròn, lõi và mắt nổi cạnh bụi. Răng nhỏ gộp vào miệng. | **ĐẠT.** Hai mầm và miệng tối tách khỏi bụi tròn. Mắt xa và móng nhỏ mờ hơn ở cỡ 960. |
| 6. Alpha, hiệu ứng và tông | **ĐẠT.** Khe chân thoáng, mép lông sạch trên đỏ và nền tối, đạt cả ba ngưỡng. | **ĐẠT.** Khe lá và vòng dây thoáng, đạt cả ba ngưỡng. | **CHƯA ĐẠT.** Khe mầm, rêu và chân thoáng. Độ sáng trung vị 88, vượt nền 87 đúng 1 điểm. |
| 7. Nhận diện bên thứ ba | **ĐẠT.** Soát bằng mắt, chưa thấy chi tiết nhận diện cụ thể trùng bên thứ ba. | **ĐẠT.** Soát bằng mắt, chưa thấy chi tiết nhận diện cụ thể trùng bên thứ ba. | **ĐẠT.** Soát bằng mắt, chưa thấy chi tiết nhận diện cụ thể trùng bên thứ ba. |

Cả ba PNG không có bóng đổ, đế, quầng hoặc hạt bay. Bóng bầu dục chỉ nằm trong ảnh ghép kiểm. Tự chấm để chủ dự án xét duyệt.

## Đo tông

```text
ground  median=87 p90=132 saturation=65
quai/wolf_alpha_map.png            creature (75, 130, 75) -> (75, 130, 75)  ok
quai/thorn_sprout_map.png          creature (86, 138, 83) -> (86, 138, 83)  ok
quai/mossling_map.png              creature (88, 136, 88) -> (87, 134, 88)  ok
3 files, 0 failing
```

Bảng tự chấm dùng số trước mũi tên. Với Rêu Con, ba tỉ lệ lần lượt là 1,0115 / 1,0303 / 1,3538. Ngưỡng lần lượt là 1,0 / 1,08 / 1,6. Dòng `ok` của công cụ áp dụng cho kết quả mô phỏng trong bộ nhớ sau mũi tên. Màu trên PNG xuất giữ theo ảnh tạo.

## Prompt đã đổi

- Sói Đầu Đàn lần 2 hạ tông, giữ bờm bạc bằng tương phản với thân tím. [Lần 1](goc/wolf_alpha-1.prompt.txt) · [Lần 2](goc/wolf_alpha-2.prompt.txt)
- Mầm Gai lần 2 hạ tông ô liu, giới hạn mắt và lõi ở vùng sáng nhỏ. [Lần 1](goc/thorn_sprout-1.prompt.txt) · [Lần 2](goc/thorn_sprout-2.prompt.txt)
- Rêu Con lần 2 hạ tông vàng nâu. Lần 3 bám vào bảng màu đất khô với các sắc cụ thể. [Lần 1](goc/mossling-1.prompt.txt) · [Lần 2](goc/mossling-2.prompt.txt) · [Lần 3](goc/mossling-3.prompt.txt)

Đã dừng ở lượt 1. Rêu Con lần 3 chờ chủ dự án quyết định có chấp nhận độ sáng chênh 1 điểm hay không.
