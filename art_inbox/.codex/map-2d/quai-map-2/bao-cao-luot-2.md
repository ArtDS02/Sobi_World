# Quái Rừng Sâu trên bản đồ 2D · Lượt 2

Cả ba bản tự chấm **ĐẠT**. Cáo Lửa và Ếch Sương áp dụng ngoại lệ tông cho chi tiết nhận dạng. Chim Sẻ Sấm đạt cả ba ngưỡng gốc ở lần 3.

| Quái | Số lần tạo | Kích thước gốc từng lần | Bản xuất |
|---|---:|---|---|
| Cáo Lửa | 1 | 1536 × 1024 | [Lần 1, 640 × 593](chon/quai/ember_fox_map.png) |
| Chim Sẻ Sấm | 3 | Lần 1 và 2 đều 1536 × 1024. Lần 3 là 1448 × 1086. | [Lần 3, 580 × 640](chon/quai/gale_sparrow_map.png) |
| Ếch Sương | 1 | 1536 × 1024 | [Lần 1, 640 × 474](chon/quai/dew_frog_map.png) |

Từng sprite được vẽ riêng bằng ImageGen. Hai cảnh ghép dọc theo đúng thứ tự để vừa giới hạn năm tệp tham chiếu. Ba mẫu đã duyệt và ảnh nhận dạng của từng con được đính kèm riêng. Khi xuất PNG RGBA, bỏ nhiễu alpha 1–7/255, thu nhỏ và giữ lề trong suốt 8 px. Điểm chân và bề ngang tiếp đất được ước lượng trên bản xuất. [Tệp tham chiếu hai cảnh](goc/tham-chieu-hai-canh.png) · [Hồ sơ sáu quái](ho-so.json)

## Ảnh kiểm

![Ba quái đặt trên cảnh chuẩn 1920 × 1080](kiem/luot-2/tren-canh-1920.png)

Ba quái đã duyệt ở hàng trên, ba quái mới ở hàng dưới. Cả hai hàng dùng cùng nền đất và công thức cỡ của từng quái trên bản đồ.

![Quái mới và ba quái đã duyệt trên nền đất](kiem/luot-2/cung-bo.png)

Ảnh nhận dạng bên trái và bản mới bên phải trong từng cặp.

![Đối chiếu nhận dạng từng quái trên nền xám](kiem/luot-2/nhan-dang.png)

Hàng trên phóng 200%, hàng dưới theo tỉ lệ màn 960 × 540. Bụi cao 52 px ở cỡ 1920.

![Ba quái đặt cạnh bụi mẫu](kiem/luot-2/canh-bui-cay.png)

[Cảnh 960 × 540](kiem/luot-2/tren-canh-960.png) · [Đen trắng](kiem/luot-2/den-trang-960.png) · [Bóng đen](kiem/luot-2/bong-den.png) · [Alpha toàn thân](kiem/luot-2/alpha.png) · [Chi tiết alpha 400%](kiem/luot-2/alpha-400-chi-tiet.png) · [Ếch Sương trên màu nước](kiem/luot-2/ech-tren-nen-nuoc.png)

## Tự chấm

| Tiêu chí | Cáo Lửa | Chim Sẻ Sấm | Ếch Sương |
|---|---|---|---|
| 1. Cùng bộ với quái đã duyệt và cảnh | **ĐẠT.** Nâu đỏ và bóng tím gần tông Heo Rừng Gai. Lông quanh má và vai hơi nhiều tầng. | **ĐẠT.** Nâu xám, vàng đất và đá tím hòa với bộ. Cánh còn nhiều lớp lông khi xem gần. | **ĐẠT.** Xanh lam xám, đá tím và viền nắng ấm hòa với bảng màu cảnh. |
| 2. Nhận dạng và vẻ dữ | **ĐẠT.** Đuôi nhiều lưỡi lửa, tai lớn, má kem, thân mảnh và mõm gằn. | **ĐẠT.** Còn tia chớp trên mào và cánh, mỏ quặp và chân vuốt. Vệt vàng sẫm hơn ảnh nhận dạng. | **ĐẠT.** Mí nặng, lưng có đốm, thân lùn bè và túi cổ xanh ngọc. |
| 3. Góc 3/4, quay phải và tiếp đất | **ĐẠT.** Thấy đỉnh đầu, mặt lưng và bốn chân. Chân trước duỗi nhẹ nên dáng hơi chồm. | **ĐẠT.** Thấy đỉnh mào và mặt trên cánh gần. Cánh gần hé ở vai, áp dọc sườn. Cánh xa khuất nhiều, hai chân bám đất rõ. | **ĐẠT.** Thấy đỉnh đầu, lưng và chân gần, chân xa. Dáng ngồi thấp và vững. |
| 4. Hướng sáng | **ĐẠT.** Lưng và mép trên đuôi ấm. Bụng và mặt trong chân tối mát. | **ĐẠT.** Mép trên trái của mào và cánh ấm, bụng và dưới cánh tối. | **ĐẠT.** Ánh ấm ở lưng trên trái, bụng dưới và giữa chân tím mát. |
| 5. Độ đọc ở 960 × 540 | **ĐẠT.** Tai, đuôi, mắt và dáng tách khỏi đất và bụi. Chân xa mảnh và tối hơn. | **ĐẠT.** Mào, mỏ và chân phân biệt được. Mắt chỉ còn một điểm magenta nhỏ, vệt vàng trên cánh đọc nhẹ hơn trên mào. | **ĐẠT.** Đầu, mắt và túi cổ còn rõ khi thử trên đất, cạnh bụi và trên màu nước. Các ngón chân xa có tương phản thấp hơn trên nước. |
| 6. Alpha, hiệu ứng và tông | **ĐẠT theo ngoại lệ đuôi lửa.** Khe chân và giữa các lưỡi đuôi trong suốt. | **ĐẠT.** Khe chân và ngọn lông sạch, cả ba số tông nằm trong ngưỡng gốc. | **ĐẠT theo ngoại lệ túi cổ.** Khe chân trong suốt, dáng sạch khi đặt trên đỏ và nền tối. |
| 7. Nhận diện bên thứ ba | **ĐẠT.** Soát bằng mắt, chưa thấy chi tiết nhận diện cụ thể trùng với bên thứ ba. | **ĐẠT.** Soát bằng mắt, chưa thấy chi tiết nhận diện cụ thể trùng với bên thứ ba. | **ĐẠT.** Soát bằng mắt, chưa thấy chi tiết nhận diện cụ thể trùng với bên thứ ba. |

Không thấy bóng đổ, đế, quầng hay hạt trên ba PNG. Bóng bầu dục mềm là lớp riêng trong ảnh kiểm trên cảnh và trên đất. Kết quả trên là tự chấm, chờ chủ dự án duyệt.

## Đo tông

```text
ground  median=87 p90=132 saturation=65
quai/ember_fox_map.png             creature (90, 152, 108) -> (83, 141, 104)  ok
quai/gale_sparrow_map.png          creature (80, 121, 69) -> (80, 121, 69)  ok
quai/dew_frog_map.png              creature (95, 142, 69) -> (87, 130, 69)  ok
3 files, 0 failing
```

Lấy số trước mũi tên để chấm. Với nền 87 / 132 / 65, giới hạn gốc là 87 / 142,56 / 104. Sau dung sai 5%, các ngưỡng là 91,35 / 149,69 / 109,20.

- **Cáo Lửa.** Trung vị vượt giới hạn gốc 3,45% và bão hòa vượt 3,85%, đều trong dung sai. P90 là 152, vượt giới hạn gốc 6,62%. Khoanh gần đúng vùng đuôi lửa rồi đo riêng thân còn lại được 87 / 144 / 92. P90 phần thân chỉ vượt 1,01%, nằm trong dung sai. Giữ đuôi theo ngoại lệ nhận dạng.
- **Chim Sẻ Sấm.** 80 / 121 / 69. Đạt cả ba giới hạn gốc.
- **Ếch Sương.** Trung vị 95 vượt giới hạn gốc 9,20%. Khoanh gần đúng vùng túi cổ sáng rồi đo riêng phần còn lại được 90 / 135 / 70. Trung vị phần còn lại chỉ vượt 3,45%, nằm trong dung sai. Giữ túi cổ theo ngoại lệ nhận dạng.

Phép tách vùng đuôi và túi cổ chỉ dùng để đo. Màu trên PNG xuất giữ theo ảnh tạo.

## Prompt đã đổi

- **Cáo Lửa và Ếch Sương.** Dùng một prompt mỗi con. [Cáo Lửa](goc/ember_fox-1.prompt.txt) · [Ếch Sương](goc/dew_frog-1.prompt.txt)
- **Chim Sẻ Sấm.** Lần 2 thu cánh về sát sườn để ra dáng đứng canh. Lần 3 hạ sáng toàn bộ lông theo bảng nâu xám, giữ tia chớp vàng đất. [Lần 1](goc/gale_sparrow-1.prompt.txt) · [Lần 2](goc/gale_sparrow-2.prompt.txt) · [Lần 3](goc/gale_sparrow-3.prompt.txt)
