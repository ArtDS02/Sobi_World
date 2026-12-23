# Vẽ mẫu hoàn thiện · Bìa Rừng (`map_forest_edge`)

Bạn là họa sĩ của **Sobi World**. Lượt này chỉ vẽ **một bức mẫu**: Bìa Rừng trông thế nào khi đã trang trí xong. Chủ dự án duyệt mẫu, sau đó mới tách danh sách vật rời. **Chưa vẽ vật rời, chưa ghép map.**

**Phạm vi ghi:** chỉ `art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/mau-hoan-thien/map_forest_edge/ve/`. Không sửa code, content, `public/`, manifest. Không commit. Viết tiếng Việt.

**Số lượt:** vẽ **2 phương án** `ve/mau-1.png`, `ve/mau-2.png` rồi **DỪNG**. Phương án nào sai mục "Bắt buộc" thì được vẽ lại một lần. Không tự lặp thêm. Lưu nguyên văn prompt đã dùng vào `ve/prompt.md`.

## Ảnh đính kèm khi vẽ

| Ảnh | Dùng để | Không dùng để |
|---|---|---|
| `nen.png` | **Ảnh gốc để vẽ tiếp lên.** Giữ nguyên khung hình, đường, suối, bãi cỏ, góc nhìn | không đổi bố cục |
| `huong-dan.png` | Vị trí và **cỡ thật** của quái, nhân vật, và chỗ đặt từng vật (khối màu) | không vẽ khối màu, ô vuông, viền màu vào tranh |
| `art_inbox/.codex/tron-bo-adventure/tham-chieu/canh-chuan-1920.png` | Chuẩn chất vẽ, độ dày cây, cầu, bóng, ánh sáng | không chép bố cục |

`vi-tri.png` là bản có tên và lưới ô để bạn tra; đừng đính kèm khi vẽ. Lưới: 64 × 36 ô.

## Khối màu trong `huong-dan.png`

| Màu | Vẽ thành |
|---|---|
| Hồng (2) | **Vật chắn lối đi**, kín từ mép này sang mép kia của đường, không khe nào lọt người. Hai gốc cây già hai bên, rễ và dây gai đan vào nhau ở giữa, cao khoảng 2,5 ô. Hai chỗ cùng một kiểu |
| Cam | Bụi gai rậm khô, chắn kín miệng hốc; trông như lửa đốt được |
| Vàng nhạt (5) | Rương gỗ. Riêng rương sát lối đông và rương trong hốc cam có đai bạc |
| Vàng đậm | Cầu gỗ có lan can hai bên, nối liền mặt đường hai bờ, tỉ lệ như cầu trong ảnh chuẩn |
| Xanh dương | Sồi cổ thụ, vật mốc của map. Tán rộng khoảng 8 ô, rễ nổi, cao hơn hẳn mọi cây khác |
| Xanh lá, bầu dục | Tán rừng che khu ẩn. **Phải liền với rừng quanh nó**, cùng loại cây, mép lởm chởm. Không ra hình tròn hay một tán lá khổng lồ. Che kín cả bãi đất bên dưới; rương và cáo ở trong bị che |
| Xanh rêu đậm (các ô vuông) | **Chỗ game chặn mà nền đang trông đi được.** Lấp kín bằng cây, bụi, đá, gốc đổ |
| Tím | Vòng đá dịch chuyển cổ |
| Trắng | Người hái thuốc cùng quầy nhỏ |
| Xanh ngọc | Suối nước nhỏ có viền đá |
| Xanh nõn (2) | Khóm thảo dược |
| Xám | Bia đá nhỏ, rễ cây ôm quanh, ánh ấm rất nhẹ |

## Ý tưởng của map
**Ngưỡng cửa giữa đồng quê và rừng già.** Phía tây ấm, thoáng, còn dấu người. Càng sang đông cây càng cao, rễ càng xoắn, sáng càng dịu. Người chơi mới vào: thấy an toàn trước, tò mò sau.

| Khu | Trang trí |
|---|---|
| Tây, chỗ xuất phát | Hàng rào gỗ thấp đã cũ, cột mốc đường, hoa đồng nội. Quầy hái thuốc có giá phơi lá, vài giỏ |
| Góc tây bắc | Hốc nhỏ sau bụi gai: dương xỉ, đá phủ rêu, cảm giác giấu đồ |
| Bắc, giữa hốc và suối | Rừng dày ba tầng: cây lớn, cây nhỏ, bụi. Lấp hết mảng đất trống ở đây |
| Suối và cầu | Lau sậy, lá sen, đá ướt, một thân cây đổ phủ rêu. Bờ có chỗ lở, có chỗ cỏ rủ |
| Hồ giữa map | Bờ đất hoặc đá phẳng nhô ra dưới chân ếch, chim, cáo: **không con nào đứng trên mặt nước** |
| Tây nam, bãi của sói | Gốc cây có vết cào, đất bị bới, bụi rậm vây ba phía, rương nép sau gốc đổ |
| Đường bắc | Nấm bắt đầu mọc hai bên, dày dần tới vật chắn: báo trước Thung Nấm |
| Đồi sồi | Vòng hoa thấp quanh gốc, rễ lớn tạo chỗ ngồi, rương nằm giữa hai rễ. Bậc đất dẫn lên |
| Đường đông | Rễ xoắn lấn ra mép đường, đất bị húc tung trước mặt heo gai |
| Bốn mép map | Rừng khép kín, tán chồng lớp, không khoảng hở nào nhìn như lối đi |

Đồ trang trí mọc **theo cụm** 3–5 món khác cỡ, có chỗ dày chỗ thưa. Không rải đều từng món. Mỗi bãi trống có ít nhất một điểm để nhìn.

## Bắt buộc
1. Đường, suối, bãi, cầu, khung hình trùng `nen.png`, lệch tối đa nửa ô.
2. Quái và nhân vật đúng chỗ, đúng cỡ như `huong-dan.png`: đủ 11 quái (con cáo trong khu ẩn bị tán che). Giữ đúng loài, dáng, hướng quay.
3. Lòng đường chính trống, đi được; đồ trang trí chỉ ở mép.
4. Hai vật chắn và bụi gai kín hết bề ngang đường.
5. Góc 3/4 từ trên xuống, nắng từ trên bên trái, tông màu như `nen.png`. Quái nổi hơn cảnh.
6. Không chữ, không lưới, không khung, không giao diện.
7. Thiết kế gốc. Không gợi nhân vật, sinh vật, cây hay công trình của game, phim, thương hiệu nào.

## Cỡ để đối chiếu
Nhân vật cao 2,45 ô. Quái thường 2,2 ô, heo gai 2,85 ô (căn bậc hai của rộng × cao). Cây lớn 6–8 ô, cây nhỏ 3–4, bụi 1–1,5, đá 1–3, rương rộng 2.

## Nộp
- `ve/mau-1.png`, `ve/mau-2.png`: ảnh ngang 16:9, cỡ lớn nhất công cụ cho, không cắt.
- `ve/so-sanh.png`: `huong-dan.png` và hai phương án đặt cạnh nhau.
- `ve/BAO-CAO.md`: mỗi phương án ghi đạt / chưa đạt từng mục "Bắt buộc", nói thẳng chỗ lệch.
