# Bài thử: dáng quái hiển thị trên map 2D Rừng Sâu (3 con)

Bạn là họa sĩ của **Sobi World**. Ảnh quái đang dùng trên map là ảnh chiến đấu: nhìn ngang, nét sắc, viền sáng, màu rực, nên **lạc phong cách** với map. Lượt này vẽ cho 3 con một **dáng map** cùng chất vẽ, tông màu, góc nhìn và ánh sáng với cảnh. Xong thì **DỪNG** chờ chủ dự án duyệt.

**PHẠM VI GHI:** chỉ ghi vào `art_inbox/.codex/map-2d/quai-map/`. Không sửa gì ở thư mục khác, không sửa code, content, manifest, `public/`. Không commit. Trả lời và ghi tài liệu bằng tiếng Việt.

**Chống mất việc:** cập nhật `quai-map/TIEN-DO.md` sau mỗi ảnh. Khi được bảo "tiếp tục": đọc file đó, chỉ làm phần thiếu. Giữ mọi lần tạo trong `quai-map/goc/` kèm nguyên văn prompt, không ghi đè. Tối đa **3 lần mỗi con**; vẫn lỗi thì ghi BỊ CHẶN và lý do, làm tiếp con khác.

## Tham chiếu (đính kèm khi vẽ)

Đường dẫn trong bảng tính từ `art_inbox/.codex/map-2d/`, trừ đường dẫn bắt đầu bằng `public/` hoặc `art_inbox/` (tính từ gốc dự án).

| File | Dùng để làm gì | KHÔNG dùng để làm gì |
|---|---|---|
| `nen-lien/ghep-thu/canh-chuan-1920.png` | **Chuẩn phong cách:** chất vẽ, bảng màu, độ chi tiết, hướng sáng, góc nhìn | không vẽ cảnh vào ảnh quái |
| `nen-lien/ghep-thu/canh-chuan-lum-cay.png` | Cận cảnh nét vẽ và khối sáng tối trên thân, rễ | như trên |
| Ảnh nhận dạng của từng con (mục dưới) | **Giữ đúng con quái đó:** loài, dáng người, đặc điểm, họ màu | **không lấy** nét, độ bóng, viền sáng, độ rực, góc nhìn ngang, tư thế đánh |

## Quy cách chung

### Phong cách
- Vẽ tay mềm như cây và đá trong cảnh. Mảng màu rõ, **ít tầng**, kết cấu gọn.
- Viền mảnh, đậm hơn chính mảng màu đó. Không viền đen dày, không viền sáng phát quang quanh người.
- **Chi tiết theo cỡ hiển thị:** trên màn hình quái chỉ cao khoảng 100 đến 300 px. Gom lông, gai, rễ thành **cụm lớn dễ đọc**, bỏ hoa văn li ti. Nhìn bóng đen cũng nhận ra loài.
- Bão hòa và tương phản **cao hơn nền một chút** để quái nổi, nhưng thấp hơn ảnh chiến đấu. Không dùng màu neon.
- Không ảnh chụp, không 3D bóng, không pixel art, không nét hoạt hình dễ thương bóng mịn.

### Góc nhìn
- **3/4 nhìn từ trên xuống, giống cảnh:** thấy một phần lưng và đỉnh đầu, không phải nhìn ngang như ảnh chiến đấu.
- Bốn chân (hoặc bộ rễ) đặt trên **cùng một mặt đất**: chân phía xa nằm cao hơn chân phía gần một chút. Không nhón, không bay, không nhảy.

### Ánh sáng (bắt buộc, vẽ ngay trên con vật)
- **Nắng từ phía trên bên trái**, kể cả khi con vật quay trái.
- Mặt trên và mặt trái đón nắng ấm nhẹ.
- Mặt phải, dưới bụng, dưới hàm, mặt trong chân, dưới các mảng che nhau là **mặt tối**, ngả tím mát (không đen).
- Từng khối nhỏ cũng theo quy tắc này: mỗi gai, tinh thể, chân, rễ có mép sáng ở trên trái và mép tối ở dưới phải.
- Chỗ chân hoặc rễ sát đất tối hơn.
- **Không vẽ bóng đổ xuống đất, không đế đất, không cỏ, không đá dưới chân.** Bóng đổ do game tạo.

### Tha hóa
- Giữ dấu tha hóa như ảnh nhận dạng (mảng đá đen, vết nứt magenta) nhưng **dịu hơn**: ánh magenta chỉ ở mắt, khe nứt và lõi, vùng phát sáng nhỏ.
- Không vẽ sương, quầng, hạt bay quanh người. Quầng tím do game phủ.

### Tư thế
- **Đứng canh trên map:** cảnh giác, vững, đầu hướng về đối thủ. Không lao tới, không gầm há to, không vung đòn.
- Dáng gọn để game làm chuyển động thở. Chi vươn dài không được che mặt.

## Ba con

| Id | Con | Ảnh nhận dạng | Hướng quay | Cỡ trên map (ô) | Cạnh dài khi xuất |
|---|---|---|---|---|---|
| `forest_wolf` | Sói Đêm | `art_inbox/.codex/monsters/chuan/forest_wolf_corr_master.png` | **sang phải** | 2,2 | 640 px |
| `bramble_boar` | Heo Rừng Gai | `public/assets/props/combat/cb_enemy_bramble_boar_idle.png` | **sang trái** | 2,85 | 640 px |
| `old_treant` | Cổ Thụ Giận Dữ, pha 1 | `art_inbox/.codex/monsters/ket-qua/00/old_treant/cat-b3-lan-2/old_treant_corr_p1_idle.png` | **sang trái** | 7,5 | 1024 px |

- **Sói Đêm:** giữ lông tím sẫm, đuôi xù như lửa, dấu trăng khuyết trên trán, cụm tinh thể đen ở vai, mắt magenta. Hiện nó là một mảng tím phẳng và chìm: **tách rõ đầu, bờm, thân, bốn chân, đuôi bằng sáng tối**, không chỉ đổi màu.
- **Heo Rừng Gai:** giữ thân nâu đỏ, bờm cam, vòng gai cong trên lưng, ngà lớn, mảng đá đen, vết nứt magenta. Gai phải đọc thành vài vòng lớn, không rối thành một đám.
- **Cổ Thụ:** giữ thân chẻ chữ V, đầu có mặt ở một nhánh, tay móng dài, cành khô như gạc, bộ rễ rộng, lõi tinh thể giữa ngực. **Chất vỏ và rễ cùng họ với cây trong cảnh** để trông như mọc từ khu rừng này, nhưng bóng dáng và dấu tha hóa vẫn khiến nó khác hẳn cây thường. Bỏ viền vàng.

Ảnh nhận dạng quay sang phải. Con nào cần **quay sang trái** thì **vẽ mới theo hướng đó**, không lật ảnh, để nắng vẫn từ trên bên trái.

**Bản quyền:** thiết kế gốc của dự án. Không đưa vào nét nhận diện của game, phim, họa sĩ hay thương hiệu nào. Soi kỹ Cổ Thụ và Sói Đêm; thấy gợi tới thứ đã có thì vẽ lại và ghi trong báo cáo.

## Xuất ảnh
- Mỗi con một ảnh, một lần vẽ riêng. Không chữ, không khung, không bảng nhiều tư thế.
- PNG RGBA **nền trong suốt**. Tách cả khe kín giữa chân, cành, gai, rễ. Kiểm trên nền TỐI và nền ĐỎ ở 400%: không mảng kẹt, không viền sáng, mép khử răng cưa.
- Cắt sát phần nhìn thấy, chừa lề trong suốt 8 px, thu nhỏ sao cho cạnh dài đúng bảng trên. Không phóng to ảnh nhỏ hơn cỡ đích. Ghi cỡ gốc thật nhận được.
- Lưu: `quai-map/chon/<id>_map.png`.
- `quai-map/ho-so.json`: mỗi con một mục `{ "id", "file", "huong", "chan": [x, y], "be_ngang_chan" }` (`chan` là điểm giữa vùng tiếp đất, tính bằng px trên ảnh xuất).

## Ảnh kiểm (lưu `quai-map/kiem/`, dựng bằng script, không vẽ lại)

Đặt quái lên `canh-chuan-1920.png` (1 ô = 40 px). Cỡ hiển thị = cỡ ô × 40 px, tính theo **căn bậc hai của rộng × cao phần nhìn thấy**. Điểm giữa vùng tiếp đất, tọa độ trên ảnh 1920: Sói Đêm (220, 668), Heo Rừng Gai (1250, 815), Cổ Thụ (1460, 575).

**Không** chỉnh màu, độ sáng hay tô khối lên ảnh quái mới. Chỉ được thêm một bóng bầu dục mềm dưới chân, giống nhau cho bản cũ và bản mới.

| File | Nội dung |
|---|---|
| `cu-moi-1920.png` | trên: ảnh cũ trên cảnh (Sói: `public/assets/props/combat/cb_enemy_forest_wolf_idle.png`; hai con kia: ảnh nhận dạng; lật ảnh cũ nếu cần đúng hướng) · dưới: ảnh mới, cùng chỗ, cùng cỡ |
| `moi-960.png` | bản mới thu còn 960 × 540 |
| `can-canh.png` | từng con: cũ và mới trên cảnh, cắt gần, phóng 200% |
| `nhan-dang.png` | từng con: ảnh nhận dạng đặt cạnh ảnh mới trên nền xám |
| `bong-den.png` | bóng đen của 3 con ở đúng cỡ hiển thị 960 |
| `alpha.png` | 3 con trên nền tối và đỏ |

## Tự chấm từng con: ĐẠT / CHƯA ĐẠT, kèm chỗ cụ thể
1. Nhìn như được vẽ cùng bộ với cảnh (nét, màu, độ chi tiết).
2. Nhận ra ngay vẫn là con quái đó.
3. Đúng góc nhìn 3/4, chân đứng trên cùng một mặt đất.
4. Mặt sáng và mặt tối đúng hướng, rõ ở cả khối lớn lẫn khối nhỏ.
5. Đọc rõ loài, đầu và hướng quay ở 960 × 540; nổi khỏi nền mà không chói.
6. Không có bóng đổ, đế đất, quầng hay hạt bay; alpha sạch.
7. Không gợi tới nhận diện của bên thứ ba.

Tự chấm không phải chủ dự án duyệt; đừng ghi "đã duyệt".

## Báo cáo `quai-map/bao-cao.md`
Nhúng `cu-moi-1920.png`, `can-canh.png`, `nhan-dang.png`; bảng tự chấm; số lần tạo; cỡ ảnh gốc; những chỗ còn lạc phong cách hoặc mất nhận dạng (ghi thẳng, kể cả khi bạn chấm đạt).

**DỪNG.** Không vẽ quái khác, không vẽ heo đội hay Sobi, không vẽ tư thế khác.
