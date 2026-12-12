# Dáng map cho 6 loài còn lại của Rừng Sâu (2 lượt, mỗi lượt 3 con)

Bạn là họa sĩ của **Sobi World**. Ba con đầu (Sói Đêm, Heo Rừng Gai, Cổ Thụ bản 2) đã được chủ dự án duyệt. Lượt này vẽ tiếp theo đúng phong cách đó.

- **Lượt 1:** `wolf_alpha`, `thorn_sprout`, `mossling`. Xong thì **DỪNG** chờ chủ dự án duyệt.
- **Lượt 2:** `ember_fox`, `gale_sparrow`, `dew_frog`. Chỉ làm khi chủ dự án nói "làm lượt 2".

**PHẠM VI GHI:** chỉ ghi vào `art_inbox/.codex/map-2d/quai-map-2/`. Không sửa thư mục khác, code, content, manifest, `public/`, `scripts/`. Không commit. (Một phiên Claude khác có thể đang sửa code cùng lúc: đừng đụng vào.) Trả lời và ghi tài liệu bằng tiếng Việt.

**Chống mất việc:** cập nhật `quai-map-2/TIEN-DO.md` sau mỗi ảnh; "tiếp tục" thì đọc file đó, chỉ làm phần thiếu. Giữ mọi lần tạo trong `quai-map-2/goc/` kèm nguyên văn prompt. Tối đa **3 lần mỗi con**; vẫn lỗi thì ghi BỊ CHẶN, làm tiếp con khác.

## Tham chiếu (đính kèm khi vẽ; đường dẫn tính từ `art_inbox/.codex/map-2d/`)

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `nen-lien/ghep-thu/canh-chuan-1920.png`, `canh-chuan-lum-cay.png` | chuẩn màu, nét, ánh sáng, góc nhìn | không vẽ cảnh vào ảnh quái |
| `quai-map/chon/forest_wolf_map.png`, `quai-map/chon/bramble_boar_map.png`, `quai-map/co-thu-v2/chon/quai/old_treant_map.png` | **ba con đã duyệt:** chất vẽ, độ chi tiết, độ chói của tha hóa | không chép hình dáng hay màu riêng của chúng sang con mới |
| `quai-map-2/tham-chieu/<id>.png` (nền xám) | **nhận dạng** của đúng con đang vẽ | không lấy nét sắc bóng, viền sáng, độ rực, góc nhìn ngang, tư thế đánh |

## Quy cách chung

- **Phong cách:** vẽ tay mềm; mảng rõ, ít tầng; viền mảnh đậm hơn chính mảng màu. Không viền đen dày, không viền phát sáng, không bóng 3D, không pixel art.
- **Cỡ hiển thị nhỏ** (khoảng 90–120 px trên màn 1920): gom lông, lá, gai thành **cụm lớn**. Nhìn bóng đen cũng nhận ra loài.
- **Góc nhìn 3/4 từ trên:** thấy lưng và đỉnh đầu; các chân đứng trên cùng một mặt đất, chân xa cao hơn chân gần.
- **Hướng quay: sang PHẢI** (như ảnh nhận dạng).
- **Nắng từ trên bên trái, vẽ ngay trên con vật:** trên và trái sáng ấm; phải, bụng, dưới hàm, mặt trong chân tối tím mát; từng gai, lá, tinh thể, lông có mép sáng trên-trái và mép tối dưới-phải; chỗ sát đất tối hơn.
- **Không bóng đổ xuống đất, không đế đất, cỏ hay đá dưới chân.**
- **Tư thế:** đứng canh, cảnh giác, đầu hướng sang phải. Không lao, nhảy, bay.
- **Giữ vẻ dữ** như ảnh nhận dạng: chân mày, mắt, miệng, vuốt. Giảm độ chói **không** có nghĩa là làm hiền. Mắt magenta phải còn thấy ở 960 × 540.
- **Tha hóa:** đá đen là **cụm tinh thể thô, cạnh không đều, mọc từ trong thân** (không phải viên ngọc cắt đều gắn bên ngoài); vài khe magenta lớn, liền. Chỉ mắt, khe và lõi phát sáng. Không sương, quầng, hạt bay.
- **Màu:** hợp tông cảnh: mảng đón nắng không chói hơn mảng đất sáng quanh nó nhiều; không neon. Nhưng con vật vẫn phải **nổi khỏi cả nền đất lẫn bụi cây**.
- Thiết kế gốc của dự án; không gợi tới sinh vật hay nhân vật của game, phim, truyện nào. Thấy gợi thì vẽ lại và ghi trong báo cáo.

## Từng con

### Lượt 1
| Id | Con | Cỡ (ô) | Giữ nhận dạng | Chú ý |
|---|---|---|---|---|
| `wolf_alpha` | Sói Đầu Đàn | 2,85 | lông tím với bờm và ngực **trắng bạc**, gai đá đen dọc gáy, **chân trước bọc giáp đá to có vuốt**, khe magenta ở vai và ngực, miệng gằn | phải khác hẳn Sói Đêm đã duyệt: to, vạm vỡ hơn, bờm bạc, đuôi lông thường (không phải đuôi lửa), không có dấu trăng |
| `thorn_sprout` | Mầm Gai | 2,2 | thân tròn xanh ô liu, chùm lá gai lớn trên đầu, hai tay dây leo cuộn có gai, hai chân ngắn, lõi vàng ở hông, cụm đá đen, mặt cau, răng nhọn | **dễ lẫn bụi cây:** thân phải là một khối tròn rõ, mảng mượt (không lá chồng như bụi), viền đậm, mắt và lõi đọc được; chùm lá thưa, cong, có khoảng hở |
| `mossling` | Rêu Con | 2,2 | cụm rêu xù hình trứng, hai mầm cong trên đầu, mắt magenta xếch, miệng rộng tối, hai chân như rễ có móng, cụm đá đen nhỏ | **dễ lẫn bụi cây nhất:** rêu ngả **vàng nâu** hơn lá bụi, gom thành lọn lớn rủ xuống (không phải tán lá tròn), miệng tối và mắt thật rõ, chân hở khỏi thân |

### Lượt 2
| Id | Con | Cỡ (ô) | Giữ nhận dạng | Chú ý |
|---|---|---|---|---|
| `ember_fox` | Cáo Lửa | 2,2 | thân mảnh nâu đỏ, ngực và má kem, tai rất to, **đuôi như ngọn lửa** nhiều lưỡi, cụm đá đen ở vai, khe magenta | đuôi lửa là nhận dạng: sáng hơn thân nhưng không chói thành đèn, không tàn lửa bay; chân mảnh phải đọc được trên đất nâu |
| `gale_sparrow` | Chim Sẻ Sấm | 2,2 | lông nâu xám, **vệt vàng ngoằn ngoèo hình tia chớp** trên mào và cánh, mỏ ngắn quặp, chân có vuốt, cụm đá đen trên lưng | **đứng trên đất**, cánh **khép nửa** (hơi dang đe dọa), không dang hết như ảnh trận; lông gom thành vài lớp lớn; hai chân thấy rõ |
| `dew_frog` | Ếch Sương | 2,2 | ếch xanh lam lùn bè, bụng và túi cổ màu ngọc nhạt, đốm xanh đậm trên lưng, mí mắt nặng cau có, cụm tinh thể đen tím trên đầu | màu lam dễ bị đọc là nước: hạ bão hòa cho hợp tông, giữ túi cổ sáng hơn lưng, dáng ngồi thủ thế vững; không giọt nước bay |

Cỡ trên map tính theo **căn bậc hai của rộng × cao phần nhìn thấy**, 1 ô = 40 px trên ảnh 1920 (= 80 px nguồn).

## Xuất ảnh
- PNG RGBA nền trong suốt, mỗi con một lần vẽ riêng. Tách cả khe kín giữa chân, lông, lá, gai. Kiểm trên nền tối và đỏ ở 400%.
- Cắt sát, lề trong suốt 8 px, cạnh dài **640 px**, chỉ thu nhỏ. Ghi cỡ ảnh gốc thật nhận được.
- Lưu `quai-map-2/chon/quai/<id>_map.png` (giữ đúng thư mục `quai/`).
- `quai-map-2/ho-so.json`: mảng, mỗi con `{ "id", "file": "chon/quai/<id>_map.png", "huong": "phai", "chan": [x, y], "be_ngang_chan": n }` (`chan` = điểm giữa vùng tiếp đất, px trên ảnh xuất).

## Ảnh kiểm (`quai-map-2/kiem/luot-<n>/`, dựng bằng script, không vẽ lại, không chỉnh màu con quái)
Đặt trên `canh-chuan-1920.png`, đúng cỡ hiển thị, chỉ thêm một bóng bầu dục mềm dưới chân (giống nhau cho mọi con). Điểm chân trên ảnh 1920: ba con của lượt đứng ở (220, 668), (1250, 815), (1600, 600).

| File | Nội dung |
|---|---|
| `tren-canh-1920.png`, `tren-canh-960.png` | ba con của lượt trên cảnh |
| `nhan-dang.png` | ảnh nhận dạng cạnh ảnh mới, nền xám |
| `cung-bo.png` | ba con mới đặt cạnh ba con đã duyệt, cùng cỡ hiển thị tương đối, trên nền đất của cảnh |
| `canh-bui-cay.png` | **mỗi con đặt sát một bụi cây** (ảnh `chang-2/asset/bui_a.png` hoặc `bui_b.png`, cao khoảng 1,3 ô), phóng 200% và cả cỡ 960 |
| `den-trang-960.png`, `bong-den.png`, `alpha.png` | độ đọc, bóng đen, alpha trên nền tối và đỏ |

Đo tông (chạy từ gốc dự án, **chỉ đo**, không ghi đè ảnh), chép nguyên kết quả vào báo cáo:

`py scripts/art/map2d/tone.py --style forest --ground art_inbox/.codex/map-2d/nen-lien/chon/nen-3072.png --assets art_inbox/.codex/map-2d/quai-map-2/chon --only quai/<id1>_map.png,quai/<id2>_map.png,quai/<id3>_map.png`

Số **trước** dấu `->` là ảnh của bạn (độ sáng giữa, mảng sáng, độ bão hòa). Mục tiêu so với dòng `ground`: độ sáng giữa ≤ 1,0 lần, mảng sáng ≤ 1,08 lần, bão hòa ≤ 1,6 lần. Vượt **hơn 5%** so với giới hạn mới vẽ lại cho trầm hơn (trong 3 lần). Vượt từ 5% trở xuống thì **tính là ĐẠT** (game có bước chỉnh tông), ghi số trong báo cáo, không tốn thêm lần vẽ. Nếu chỉ vượt vì phần là nhận dạng (đuôi lửa, túi cổ ếch) thì giữ và ghi rõ trong báo cáo.

## Tự chấm từng con: ĐẠT / CHƯA ĐẠT, kèm chỗ cụ thể
1. Nhìn như cùng một bộ với ba con đã duyệt và với cảnh.
2. Nhận ra ngay là đúng loài; giữ vẻ dữ.
3. Góc 3/4, quay phải, chân đứng trên cùng một mặt đất.
4. Mặt sáng và mặt tối đúng hướng.
5. Ở 960 × 540 đọc được đầu, mắt, dáng; **không lẫn vào bụi cây, đất hay nước**.
6. Không bóng đổ, đế, quầng, hạt; alpha sạch; số đo tông đạt hoặc có lý do.
7. Không gợi tới nhận diện của bên thứ ba.

Tự chấm không phải chủ dự án duyệt.

## Báo cáo `quai-map-2/bao-cao-luot-<n>.md`
Nhúng `tren-canh-1920.png`, `cung-bo.png`, `nhan-dang.png`, `canh-bui-cay.png`; bảng tự chấm; kết quả đo tông; số lần tạo và cỡ ảnh gốc; chỗ còn yếu (ghi thẳng). **DỪNG** sau mỗi lượt. Không vẽ quái ngoài danh sách, không vẽ tư thế khác.
