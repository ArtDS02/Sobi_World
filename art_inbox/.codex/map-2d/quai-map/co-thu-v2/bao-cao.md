# Cổ Thụ Giận Dữ pha 1, bản map 2

Chọn **lần 3** làm bản thử để chủ dự án duyệt. Sprite quay trái, xuất PNG RGBA **1024 × 864 px**, lề trong suốt 8 px. Điểm giữa vùng tiếp đất ước lượng tại **[509, 784]**, bề ngang vùng rễ **957 px**. [Sprite xuất](chon/quai/old_treant_map.png) · [Hồ sơ](ho-so.json)

## Cận cảnh

Từ trái sang phải là ảnh trận lật, bản map 1 và bản map 2.

![Đối chiếu ảnh trận lật, bản 1 và bản 2](kiem/can-canh.png)

## So sánh trên cảnh mới

Bản 1 ở trên, bản 2 ở dưới. Cả hai được ghép ở điểm (1460, 575), cỡ 7,5 ô theo căn bậc hai diện tích khung phần nhìn thấy, cùng một bóng mềm dưới rễ.

![Bản 1 và bản 2 trên cảnh ở chiều rộng 1920 px](kiem/ban1-ban2-1920.png)

[Cảnh 960 × 540](kiem/ban2-960.png) · [Đen trắng 960 × 540](kiem/den-trang-960.png) · [Alpha nền tối và đỏ](kiem/alpha.png) · [Mép và khe ở 400%](kiem/alpha-400.png)

## Tự chấm

| Tiêu chí | Kết quả |
|---|---|
| 1. Dữ và nặng như một trùm | **ĐẠT.** Chân mày sụp, hàm gằn lộ răng và tay gần vươn thủ về trái. Thân thấp và bè, bộ rễ bám rộng. |
| 2. Mặt nằm trên nhánh, không đọc ra chim hay rồng | **ĐẠT.** Khối mặt gắn vào nhánh bên phải của chữ V và nhìn sang trái. Mũi ngắn, má rộng, hàm dưới dày. |
| 3. Mắt, lõi và khe nứt đọc được ở 960 × 540 | **ĐẠT.** Thấy hai mắt, lõi và ba đường magenta lên hai nhánh và xuống rễ. Lõi rộng khoảng 8% bề ngang hình. |
| 4. Tông vỏ và độ sáng | **ĐẠT.** Vỏ nâu sẫm với mặt khuất ngả tím. Trung vị 0,805 lần nền, p90 0,894 lần nền. |
| 5. Góc 3/4, hướng sáng và chất vẽ | **ĐẠT.** Thấy mặt trên của rễ và hai tay ở hai độ sâu. Mặt gỗ trên trái đón nắng, khe vỏ và mặt dưới chuyển tím nâu. |
| 6. Alpha và hiệu ứng | **ĐẠT.** Soi khe cành, móng và rễ trên nền tối và đỏ ở 400%. Mép khử răng cưa sát hình, không thấy mảng kẹt, viền vàng, quầng, bóng đổ hay đế đất trong sprite. |
| 7. Nhận diện bên thứ ba | **ĐẠT.** Qua đối chiếu trực quan, không thấy đặc điểm nhận diện cụ thể của nhân vật bên thứ ba. |

## Đo tông

Kết quả nguyên văn từ lệnh trong brief.

```text
ground  median=87 p90=132 saturation=65
quai/old_treant_map.png            wood_creature (70, 118, 94) -> (69, 117, 88)  ok
1 files, 0 failing
```

So ngưỡng bằng số trước mũi tên. Trung vị **70/87 = 0,805**, dưới ngưỡng **0,85**. P90 **118/132 = 0,894**, dưới ngưỡng **0,95**. Script đo tông chỉ tính bản sau mũi tên trong bộ nhớ. Màu PNG xuất giữ từ lần tạo, qua bước thu ảnh và bỏ nhiễu alpha 1–7/255 quanh mép.

## Ba lần tạo bằng ImageGen

| Lần | Cỡ ảnh gốc | Nhận xét và prompt |
|---|---|---|
| 1 | 1287 × 1222 | Mặt đã nằm vào nhánh, nhưng có một điểm sáng giống mắt thứ ba. Lõi còn nhỏ. [Prompt](goc/old_treant-v2-1.txt) |
| 2 | 1292 × 1218 | Sửa về hai mắt, khe nứt rõ. Lõi vẫn hẹp. [Prompt](goc/old_treant-v2-2.txt) |
| 3 | 1386 × 1135 | Mở rộng lõi, giữ hai mắt và tông vỏ sẫm. Chọn lần này. [Prompt](goc/old_treant-v2-3.txt) |

**Điểm còn yếu.** Mắt xa chỉ là một nét rất nhỏ ở 960 × 540. Lõi đá dạng cắt mặt đều nên trông hình học hơn chất đá thô của ảnh trận. Mảng bắt nắng trên tay duỗi và rễ trái còn ấm hơn thân cây mẫu.
