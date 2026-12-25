# Rừng Sâu · Chặng 2 · Sửa phương án B

Sửa 16 mảnh bằng ImageGen tích hợp, mỗi mảnh một lượt. Mọi lượt dùng [tranh B](../chang-1/chon/tranh-chuan-B.png). [Phiên bản cũ của các PNG được sửa](goc/truoc-dot-sua-B/) và [nguồn mới kèm nguyên văn prompt](goc/dot-sua-B/) đều đã lưu. Hàng cây phía nam dùng lại asset hiện có với bố cục mới.

## Tự kiểm

| Hạng mục | Kết quả |
|---|---|
| Nước và bờ sông | Đạt. Thêm vệt sáng, gợn nhỏ theo chiều chảy và uốn luồng nước theo lòng sông. Khoảng P05–P95 của độ sáng xám tăng từ 4 lên 58 mức trên thang 255. Bốn cặp cạnh ghép của texture nước và ba texture đất/cỏ có pixel khớp. Bờ dày hơn, có đá và các dải bọt ngắt quãng. |
| Cầu | Đạt. Bề mặt đi 640 × 320 px, tương ứng 8 × 4 ô nguồn. Hai đầu nối thẳng vào lối đi rộng 320 px. Mép dưới có dầm 44 px. Hai lan can cao khoảng 118 px, gần 1,5 ô, mỗi lan can có hai cột đỡ giữa nhịp. |
| Mép và nền | Đạt trong bản dựng. Biên đất/cỏ dùng mặt nạ rõ cạnh. Cỏ, sỏi, đá và các viền mới phủ đường nối. Nền có vệt đất/cỏ và sỏi nhỏ. Trung vị xám của đất là 135/255, cỏ 84–89/255. |
| Phong ấn | Đạt. Hai mẫu nguyên cao 238 px, gần 3 ô, cao hơn heo 124 px và hình nhân vật mẫu 196 px. Mặt sau nhìn xuyên qua khe alpha 0. Bản vỡ giữ hai trụ nghiêng cùng rễ đứt và sợi tối rủ hai bên. Thử mở đúng một đoạn trong bản dựng. |
| Hàng cây dưới | Đạt ở 960 × 540. Đổi thứ tự cây lớn/cây nhỏ, kích thước và độ lùi. Hai gốc nghiêng được lật ngang còn tán tương ứng giữ hướng sáng. |
| Gói game | Đạt. Đọc lại đúng ba file trong `game/` cùng ảnh từ `asset/` và ghép khớp từng pixel với bản dựng chính ở 3840 × 2160. Năm trạng thái kiểm khớp với bản dựng ở 1920 × 1080. Lối qua cổng hẹp nhất 306 px nguồn, khoảng 3,83 ô. |

[Đặt cạnh tranh B](kiem/dot-sua-B/tranh-B-va-ban-sua-960.png) · [Đen trắng 960 × 540](kiem/dot-sua-B/den-trang-960.png) · [Cận cảnh cầu và phong ấn](kiem/dot-sua-B/chi-tiet-cau-va-phong-an.png)

[Đội đứng sau](kiem/dot-sua-B/dung-sau-960.png) · [Đội đứng trước](kiem/dot-sua-B/dung-truoc-960.png) · [Khu ẩn mở và phong ấn vỡ](kiem/dot-sua-B/dung-mo-khong-doi-960.png) · [Ô nền ghép 3 × 3](kiem/dot-sua-B/nen-lap-3x3-dot-sua.png) · [Alpha tối/đỏ, trích kiểm 400%](kiem/dot-sua-B/alpha-toi-do-400-dot-sua.png)

## Gói xuất cho game

- [nen.png](game/nen.png) · 3840 × 2160, 80 px/ô, gồm lớp 0–1. Mặt cầu và dầm ở đây. Lan can dựng từ danh sách vật đứng.
- [bo-cuc.json](game/bo-cuc.json) · 128 vật lớp 2–4 với file, điểm chân, neo ảnh, kích thước, lật và nhóm. Có hai vị trí rương và quy tắc hiện/ẩn. Các điểm chân nằm trên hệ tọa độ nguồn 3840 × 2160. Sắp theo lớp, sau đó theo y của chân. Mục `anh_kiem` chứa đội và quái dùng cho ảnh thử.
- [di-duoc.png](game/di-duoc.png) · 3840 × 2160, đúng hai giá trị 0 và 255. Mặc định khu ẩn đóng và bốn đoạn phong ấn còn nguyên. Đường nối hai bờ qua cầu và từ đường qua cổng vào sân đều thông. Các vùng kích hoạt, vùng chặn và các dải pixel sẽ chuyển trắng khi mở lưu sẵn trong bố cục. Mỗi dải ghi dòng y và các cặp x đầu/cuối, với x cuối nằm ngoài dải. [Kiểm trạng thái đóng/mở](kiem/dot-sua-B/di-duoc-dong-va-mo-960.png).
- [Script ghép từ gói game](cong-cu/ghep-tu-goi-game.py) · [Ảnh ghép lại 3840 × 2160](kiem/dot-sua-B/ghep-tu-game-3840.png) · [Script và kết quả kiểm](cong-cu/kiem-goi-game-B.py) · [Số liệu kiểm](kiem/dot-sua-B/ket-qua-kiem.json).

## Những chỗ vẫn kém tranh B

Vệt sáng trên sông mạnh và có nhịp lặp dễ thấy hơn tranh B dù mối ghép khớp về pixel. Các bãi đất lớn còn ít biến thiên nhỏ và chuyển tiếp cỏ/đất sắc hơn tranh vẽ liền. Bờ ghép từ nhiều đoạn nên vẫn có vài chỗ đổi nhịp khi nhìn gần. Cầu và lan can có hình khối đều hơn nét tay trong B. Hàng cây đã đa dạng bố cục nhưng chất lá vẫn dễ nhận ra là dùng lại cùng hai họ tán.

## Danh sách sửa

| Asset | Lượt | Nguồn mới | Cỡ nguồn | Cỡ xuất |
|---|---:|---|---:|---:|
| [nen_nuoc.png](asset/nen_nuoc.png) | 1 | [nen_nuoc-lan-1.png](goc/dot-sua-B/nen_nuoc-lan-1.png) | 1254 × 1254 | 640 × 640 |
| [nen_duong.png](asset/nen_duong.png) | 1 | [nen_duong-lan-1.png](goc/dot-sua-B/nen_duong-lan-1.png) | 1254 × 1254 | 640 × 640 |
| [nen_co_a.png](asset/nen_co_a.png) | 1 | [nen_co_a-lan-1.png](goc/dot-sua-B/nen_co_a-lan-1.png) | 1254 × 1254 | 640 × 640 |
| [nen_co_b.png](asset/nen_co_b.png) | 1 | [nen_co_b-lan-1.png](goc/dot-sua-B/nen_co_b-lan-1.png) | 1254 × 1254 | 640 × 640 |
| [vien_bo_song_a.png](asset/vien_bo_song_a.png) | 1 | [vien_bo_song_a-lan-1.png](goc/dot-sua-B/vien_bo_song_a-lan-1.png) | 2172 × 724 | 496 × 176 |
| [vien_bo_song_b.png](asset/vien_bo_song_b.png) | 1 | [vien_bo_song_b-lan-1.png](goc/dot-sua-B/vien_bo_song_b-lan-1.png) | 2172 × 724 | 496 × 176 |
| [vien_bo_song_c.png](asset/vien_bo_song_c.png) | 1 | [vien_bo_song_c-lan-1.png](goc/dot-sua-B/vien_bo_song_c-lan-1.png) | 2172 × 724 | 496 × 176 |
| [vien_duong_a.png](asset/vien_duong_a.png) | 1 | [vien_duong_a-lan-1.png](goc/dot-sua-B/vien_duong_a-lan-1.png) | 2172 × 724 | 496 × 176 |
| [vien_duong_b.png](asset/vien_duong_b.png) | 1 | [vien_duong_b-lan-1.png](goc/dot-sua-B/vien_duong_b-lan-1.png) | 2172 × 724 | 496 × 176 |
| [vien_duong_c.png](asset/vien_duong_c.png) | 1 | [vien_duong_c-lan-1.png](goc/dot-sua-B/vien_duong_c-lan-1.png) | 2172 × 724 | 496 × 176 |
| [cau_mat.png](asset/cau_mat.png) | 1 | [cau_mat-lan-1.png](goc/dot-sua-B/cau_mat-lan-1.png) | 1774 × 887 | 656 × 380 |
| [cau_lan_can_sau.png](asset/cau_lan_can_sau.png) | 1 | [cau_lan_can_sau-lan-1.png](goc/dot-sua-B/cau_lan_can_sau-lan-1.png) | 2172 × 724 | 656 × 136 |
| [cau_lan_can_truoc.png](asset/cau_lan_can_truoc.png) | 1 | [cau_lan_can_truoc-lan-1.png](goc/dot-sua-B/cau_lan_can_truoc-lan-1.png) | 2172 × 724 | 656 × 136 |
| [phong_an_doan_a.png](asset/phong_an_doan_a.png) | 1 | [phong_an_doan_a-lan-1.png](goc/dot-sua-B/phong_an_doan_a-lan-1.png) | 1312 × 1199 | 256 × 256 |
| [phong_an_doan_b.png](asset/phong_an_doan_b.png) | 1 | [phong_an_doan_b-lan-1.png](goc/dot-sua-B/phong_an_doan_b-lan-1.png) | 1254 × 1254 | 256 × 256 |
| [phong_an_vo.png](asset/phong_an_vo.png) | 1 | [phong_an_vo-lan-1.png](goc/dot-sua-B/phong_an_vo-lan-1.png) | 2172 × 724 | 256 × 256 |

Dừng sau lượt sửa Chặng 2.
