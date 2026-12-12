# CHUẨN CHUNG CHO MỌI ẢNH CỦA BỘ NÀY

Mẫu đã được chủ dự án duyệt là **Rừng Sâu 2D** (bố cục, phối cảnh, màu, nước, quái trên map). Mọi ảnh của bộ này
phải đạt bằng mẫu đó. Gốc của chuẩn: `docs/maps/MAP_2D_STANDARD.md`, `docs/maps/MAP_2D_LESSONS.md` (đọc cả hai), và
các prompt đã cho ra ảnh được duyệt trong `art_inbox/.codex/map-2d/` (`PROMPT-NEN-RUNG-SAU.md`, `PROMPT-QUAI-MAP.md`,
`PROMPT-QUAI-RUNG-2.md`) và `art_inbox/.codex/sobi-monsters/` (`PROMPT.md`, `PROMPT-NEN-TRAN.md`).
File riêng của từng hạng mục (`A-map/`, `B-canh-quan/`, `C-quai/`, `D-khu-moi/`) nói **cái gì**; file này nói **vẽ thế nào**.

## 0. Ảnh chuẩn (`tham-chieu/`)

| File | Dùng để | KHÔNG dùng để |
|---|---|---|
| `nen-rung-sau.png` | chất vẽ tranh nền đã duyệt: nét, chi tiết, chuyển mép đường ↔ cỏ, bờ nước, gờ đất | chép bố cục, chép mảng nào |
| `so-do-rung-sau.png` | thấy sơ đồ khối đã thành tranh thế nào (cùng map với `nen-rung-sau.png`) | lấy màu |
| `canh-chuan-1920.png`, `canh-chuan-lum-cay.png` | cảnh đã ghép vật rời: tỷ lệ, khối sáng tối, bóng, độ đọc | vẽ cảnh vào ảnh vật / quái |
| `vat-mau/` | vật rời đã duyệt (cây thân + tán, bụi, đá, cầu, cổng vòm, vách kho, phủ khu ẩn, hoa, lá sen, lau) | chép hình sang khu khác |
| `quai-map-mau/` | 9 dáng map quái đã duyệt: chất vẽ, độ chi tiết, độ dữ, độ chói tha hóa | chép dáng, màu riêng sang con khác |
| `quai-chuan/` | MASTER tha hóa chuẩn (Sói Đêm cho quái nhỏ, Cổ Thụ cho trùm / chimera / cận vệ) | |
| `nen-tran-<khu>.png`, `nen-tran-<khu>-trum.png` | bảng màu và không khí đã duyệt của từng khu cũ | góc nhìn (nền trận nhìn ngang) |

## 1. Phong cách chung (mọi ảnh dùng trên map)
- **Góc nhìn 3/4 từ trên xuống:** mặt đất nhìn từ trên; vật đứng thấy mặt trước và một phần mặt trên. Không isometric,
  không đường chân trời, không nhìn ngang. Mọi vật cùng một góc.
- **Nắng từ trên bên trái**, kể cả vật quay trái. Mặt trên / trái ấm sáng; mặt phải, dưới, khe là mặt tối ngả tím mát
  (không đen). Mỗi khối nhỏ (gai, nhánh, đá, chân) có mép sáng trên-trái, mép tối dưới-phải. Sát đất tối hơn.
- **Vẽ tay mềm**, mảng rõ, ít tầng; viền mảnh màu đậm hơn chính mảng đó. Không viền đen / nâu dày đều, không viền
  phát sáng, không ảnh chụp, không 3D bóng, không pixel art.
- **Độ đọc:** nền kém tương phản và kém bão hòa hơn đội và quái. Chỗ đi được sáng hơn chỗ chặn; bản đen trắng thu
  nhỏ vẫn thấy đường.
- **Tha hóa là lớp riêng của game** (thanh tẩy được): không vẽ đá đen, vết nứt magenta, sương tím vào nền và vật cảnh,
  trừ ảnh nào được ghi rõ là ảnh tha hóa.
- Không chữ, không ký hiệu, không khung, không watermark. Hợp mọi lứa tuổi: không máu, xương, xác.
- **Bản quyền (decision 048):** thiết kế gốc. Không bắt chước game, phim, truyện, họa sĩ, thương hiệu nào. Soi kỹ
  cây khổng lồ, cổng, tượng, phong ấn, quái. Thấy gợi tới thứ đã có thì vẽ lại và ghi vào báo cáo.

## 2. Tỷ lệ
- 1 ô = 40 px trong game = **80 px trên ảnh vật rời**. Tranh nền phóng về **64 px mỗi ô** (game tự đổi cỡ).
- Đội: nhân vật cao **2,45 ô**, heo **1,55 ô**. Mọi thứ khác so theo đó.
- Vật: hoa, sỏi 0,5–1 · bụi 1–1,5 · đá 1–3 · cây nhỏ 3–4 · cây lớn 6–8 (thân + tán) · cổng vòm 5–6 · mặt cầu rộng
  bằng đường (4–4,5 ô) · vật mốc cao ≥ 1/8 khung 900 px (khoảng 3 ô trở lên).
- Quái trên map, cỡ = √(rộng × cao phần nhìn thấy): Thường 2,2 · Tinh Anh 2,85 · Biến Dị 3,65 · Trùm Phụ 4,75 ·
  Trùm và Kỳ Dị 7,5 ô. Một loài vẽ một lần, game phóng theo bậc.
- Khung nhìn của người chơi: màn 1600 × 900 thấy **40 × 22,5 ô** (không lấy số khác từ tài liệu cũ).

## 3. Tranh nền (lớp 0): một tranh liền cho cả map
1. **Cả tấm vẽ trong một lần tạo ảnh.** Không ghép nhiều ảnh, không lát texture, không đắp viền, không dùng script vẽ
   hay tô địa hình, không dán đá / cỏ / hoa bằng code. Script chỉ để đổi cỡ, làm nét nhẹ, dựng ảnh kiểm.
2. Chưa đạt thì **vẽ lại cả tấm**, tối đa **3 lần**. Không vá từng vùng. Không dùng lại nền của map khác.
3. **Theo đúng sơ đồ** `A-map/so-do/<map>.png` (lệch tối đa 1 ô). Màu sơ đồ chỉ là ký hiệu; mép thật không đều, có
   chỗ cỏ lấn vào đường, chỗ đất loang ra; không mảng đa giác, không viền chạy đều, không lượn nhịp như hình sin.
4. **Được vẽ:** đất, cỏ thấp, rêu, lá rụng, cát, sỏi, đá nhỏ chìm trong đất (< 0,5 ô), hoa li ti thưa, gờ đất,
   vách và mép cao nguyên (mặt đứng cao tối đa 1,5 ô), dốc, bờ nước, mặt nước, thác, dung nham, miệng hang hòa vào vách.
5. **Không được vẽ** (đều là ảnh riêng): cây, thân, gốc, rễ lớn, bụi, nấm, lau sậy, lá sen, hoa cao, đá tảng, cột,
   tường, tượng, đền, nhà, cầu, cổng, rào, phong ấn, rương, bia, nhân vật, sinh vật, đốm sáng, sương, tha hóa, bóng đổ
   của vật chưa có.
6. Đường chính rộng **≥ 4,5 ô**, đường phụ ≥ 4 ô, cổ lối vào khu ẩn đọc được. Hai bờ chỗ đặt cầu phẳng, thẳng hàng
   với đường. Nước (và dung nham) vẽ tĩnh, vệt sáng thưa không đều: chuyển động do game làm.
7. Hạt đất nhẹ, giữa sân và giữa đường êm. Mảng cỏ lớn biến đổi chậm về sắc độ, không lặp khóm giống nhau.
8. **Mép map:** đúng mục "Mép map" trong file của map. Mép có hàng xóm đã vẽ thì đính kèm dải 6 ô sát mép của tranh
   hàng xóm và nối liền màu, đất, nước, đường. Mép ngoài đại bản đồ là khối chặn kín.
9. **Xuất:** tạo ảnh đúng tỷ lệ cột : hàng của map (cắt từ 16:9 nếu cần, không kéo méo), cỡ lớn nhất công cụ cho; ghi
   cỡ gốc thật. Lưu bản chọn `chon/nen-goc.png`. Phóng lên **(cột × 64) × (hàng × 64) px** bằng Lanczos, làm nét nhẹ (unsharp
   bán kính 1,2, 40 %): `chon/nen-<rộng>.png`; ghi hệ số phóng.

## 4. Ảnh kiểm của tranh nền (`kiem/`, dựng bằng script, không vẽ lại)

| File | Nội dung |
|---|---|
| `luoi-so-do.png` | nền thu về 1920 rộng, chồng lưới ô và đường biên các vùng của `A-map/so-do-kiem/<map>.png` |
| `man-choi.png` | cắt 40 × 22,5 ô quanh lối chính, thu về 1600 × 900; đặt 3 heo cao 1,55 ô và nhân vật tạm cao 2,45 ô (ảnh có sẵn trong `public/assets/props/`) |
| `den-trang-960.png` | bản đen trắng 960 rộng của cả map |
| `can-canh.png` | 4 vùng cắt 100 %: mép đường gặp chỗ chặn, bờ nước, vách / gờ, giữa sân |
| `so-sanh.png` | cạnh `tham-chieu/nen-rung-sau.png`, hai ảnh cùng cỡ một ô |
| `ghep-mep-<hàng xóm>.png` | hai tranh đặt sát nhau ở mép chung, 12 ô mỗi bên, cùng cỡ một ô: đường, nước, đất phải liền |

## 5. Tự chấm tranh nền (ĐẠT / CHƯA ĐẠT, chỉ chỗ cụ thể)
1. Một bức tranh liền: không đường nối, không mảng đa giác, không hoa văn lặp.
2. Không có vật nào trong danh sách cấm (§3.5).
3. Đúng sơ đồ, lệch ≤ 1 ô; đo bề rộng đường ở ≥ 6 lát cắt mỗi đường, ghi số.
4. Không chỗ nào trông đi được mà sơ đồ chặn, và ngược lại. Cổ lối khu ẩn, chỗ cầu, chỗ cổng đọc được.
5. Lối nối và nước ở mép đúng hàng / cột ghi trong file map; `ghep-mep` liền với hàng xóm đã vẽ.
6. Đúng góc 3/4 và hướng sáng; vách có khối nhưng không cao quá 1,5 ô.
7. Đội nổi rõ trong `man-choi.png`; đường đọc được ở bản đen trắng.
8. Chất vẽ gần `nen-rung-sau.png`. Nói thẳng chỗ nhòe, chỗ kém.

## 6. Vật rời (lớp 1 sát đất · 2 đứng, sắp theo chân · 3 trên đầu · 4 phủ khu ẩn)
- Vẽ **từng vật riêng**, đính kèm tranh nền đã vẽ của khu (ưu tiên map có vật đó) làm chuẩn màu và `vat-mau/` làm
  chuẩn chất vẽ. Không cắt vật từ tranh nền.
- PNG RGBA nền trong suốt. **Không đế đất, không bóng đổ** (game tạo bóng). Tách cả khe kín giữa cành, lá, nan rào,
  khe phong ấn. Kiểm trên nền tối và nền đỏ ở 400 %: không mảng xám kẹt, không viền sáng, mép khử răng cưa.
- **Tô khối ngay trên vật** theo §1 (thân tối dưới tán, tối dần về phải, chân tối). Vật đối xứng cũng không lật gương
  để làm biến thể: lật sẽ đảo nắng.
- Cỡ xuất = số ô × 80 px, cộng lề trong suốt 8 px. Tạo lớn rồi **thu nhỏ**; không phóng to ảnh nhỏ hơn cỡ đích.
- Cây lớn **tách thân và tán** (ghép lại khớp, ghi `lech_ghep`). Vật đi được phía sau (cổng vòm) tách cột và vòm.
- Đoạn ghép nối (vách, tường, rào, cổng nguyên tố): ghép thử 3 đoạn liền, không hở, không lệch chân.
- **Tên file = `<loại>__<tên>.png`**, loại là một trong: `bark` (thân, rễ, gỗ tối), `foliage` (tán, bụi, cỏ cao, phủ
  tán), `sapling` (cây nhỏ có cả lá và gỗ), `stone` (đá, vách, tường, cột, tượng), `wood` (gỗ đã làm: cầu, chòi,
  thùng), `magic` (vật có phần phát sáng), `accent` (hoa, nấm nhỏ, dấu gợi ý). Ví dụ `bark__cay_lon_a_than.png`.
- **Đo tông** (chạy từ gốc dự án, chỉ đo, không ghi đè), chép kết quả vào báo cáo:
  `py scripts/art/map2d/tone.py --style kit --ground <tranh nền của map, bản chon/nen-<rộng>.png> --assets <thư mục vật> --only <file,...>`.
  Số trước `->` là ảnh của bạn. Vượt giới hạn **quá 5 %** thì vẽ lại cho trầm hơn (trong 3 lần); vượt ≤ 5 % tính ĐẠT
  (game có bước chỉnh tông), ghi số.
- **Hồ sơ** `ho-so.json` của mỗi bộ: mỗi file một mục, px trên ảnh xuất:
  `{ "file", "lop", "co_o": [rộng, cao], "chan": [x, y], "o_chiem": [rộng, cao], "nhom_cao", "bong": "tron|dai|khong", "lay": true|false, "ghep_voi", "lech_ghep": [x, y], "trang_thai" }`
  (`o_chiem` = số ô phần chân chặn đường; vật đi xuyên được ghi [0, 0]; `trang_thai` chỉ có ở vật nhiều trạng thái).
- **Ảnh kiểm của bộ** (script ghép, dùng đúng `chan` và `lop`): ghép các vật lên một vùng 40 × 22,5 ô của tranh nền
  khu; ca đội đứng **sau** thân cây / cổng (bị che đúng) và đứng **trước** (che vật đúng); khu ẩn đóng và mở; mọi
  trạng thái của vật nhiều trạng thái. Chỗ nào kém `canh-chuan-1920.png` thì ghi rõ.

## 7. Vật nhiều trạng thái (rương, cổng nguyên tố, lối ra, cổng dịch chuyển, vật đố, điểm hái)
Mỗi trạng thái một ảnh riêng, **cùng khung, cùng điểm chân, cùng cỡ**; đặt chồng lên nhau phải khớp từng chân. Trạng
thái sau thường là chính vật đó đã đổi (nắp mở, dây leo rẽ, đá vỡ), không phải vật khác. Danh sách: `B-canh-quan/CHUNG.md`.

## 8. Dáng map của quái (theo mẫu đã duyệt `quai-map-mau/`)
- Đính kèm: ảnh nhận dạng của đúng con (MASTER tha hóa đã đạt trong `art_inbox/.codex/sobi-monsters/ket-qua/`),
  `canh-chuan-1920.png` hoặc tranh nền đã vẽ của **khu nơi con đó sống**, và 2–3 ảnh trong `quai-map-mau/`.
- Từ ảnh nhận dạng **chỉ lấy nhận dạng** (loài, dáng, đặc điểm, họ màu, chỗ đá mọc). Không lấy nét sắc, viền sáng,
  độ rực, góc nhìn ngang, tư thế đánh.
- Góc 3/4 từ trên: thấy lưng và đỉnh đầu; mọi chân đứng trên cùng một mặt đất, chân xa cao hơn chân gần. Con bay vẽ
  đang lượn thấp, thân song song mặt đất, có thể có hai chân buông.
- **Quay PHẢI.** Đứng canh, cảnh giác, đầu hướng sang phải; không lao, nhảy, gầm há to.
- **Giữ vẻ dữ**: chân mày, mắt, miệng, vuốt. Giảm độ chói không có nghĩa là làm hiền. Mắt magenta còn thấy ở 960 × 540;
  trùm: mắt và lõi tha hóa thấy ở 960.
- Tha hóa: cụm tinh thể đen **thô, cạnh không đều, mọc từ trong thân** (không phải viên ngọc cắt gắn ngoài); vài khe
  magenta lớn, liền. Chỉ mắt, khe, lõi phát sáng. Không sương, quầng, hạt bay.
- Chi tiết theo cỡ hiển thị nhỏ (90–300 px trên màn 1920): gom lông, lá, gai thành cụm lớn; tô đen vẫn nhận ra loài.
- Màu hợp tông khu nhưng con vật nổi khỏi cả đất lẫn bụi. Quái xanh lá phải tách rõ khỏi cỏ, bụi (khác sắc, viền
  đậm, mắt rõ). Quái màu lam tách khỏi nước.
- Không bóng đổ, không đế đất, cỏ, đá dưới chân.
- Xuất: PNG RGBA trong suốt, mỗi con một lần vẽ; cắt sát, lề 8 px; cạnh dài **640 px** (thường, mạnh, rương giả lộ
  mặt), **1024 px** (trùm, chimera, cận vệ, trùm cuối, Hư Không mạnh). Chỉ thu nhỏ. Tên `quai/<key>_map.png`.
- Hồ sơ `ho-so-quai.json`: `{ "id", "file", "huong": "phai", "chan": [x, y], "be_ngang_chan": n }`.
- Kiểm: đặt trên tranh nền khu đúng cỡ (thêm một bóng bầu dục mềm giống nhau cho mọi con), cạnh một bụi cây, cạnh
  ba con đã duyệt; bản 960; bóng đen; alpha. Đo tông với `--style kit` và tên `quai/<key>_map.png`: mục tiêu so với
  dòng `ground` là độ sáng giữa ≤ 1,0 lần, mảng sáng ≤ 1,08, bão hòa ≤ 1,6; dung sai 5 % như §6. Phần vượt chỉ vì
  là nhận dạng (đuôi lửa, túi cổ) thì giữ và ghi rõ.

## 9. Quái chiến đấu (đã có chuẩn riêng, decision 089)
Làm đúng `art_inbox/.codex/sobi-monsters/PROMPT.md` và đúng file gói trong `sobi-monsters/goi/`: thanh tẩy → MASTER
tha hóa → sheet hành động, nền #C8C8C8, quay phải, cắt khung 512 / 1024, cùng tỷ lệ thân mọi khung. **Số hành động và
số khung theo `C-quai/CHUAN-CHUYEN-DONG.md`** (11 hành động × 4 khung, vòng phép do game vẽ), thay bảng 8 tư thế ở §3
của file đó. Ảnh chuẩn đính kèm: `quai-chuan/`, và sheet cùng hành động của Tê Tê trong
`art_inbox/.codex/combat-clip-demo/void-pangolin/`. Bộ này **bỏ các cổng dừng chờ duyệt** của file đó (xem `PROMPT.md`
của bộ này), nhưng giữ nguyên cách tự chấm và cách lưu (`sobi-monsters/ket-qua/<gói>/<key>/`).

## 10. Nền trận
Làm đúng `art_inbox/.codex/sobi-monsters/PROMPT-NEN-TRAN.md`, gói E (bốn khu mới) và F (hồi cuối); đính kèm thêm hai
nền Rừng đã duyệt `tham-chieu/nen-tran-forest.png`, `nen-tran-forest-trum.png` làm chuẩn. Lưu `sobi-monsters/nen/`.

## 11. Lỗi đã gặp: không lặp lại
| Lỗi | Tránh |
|---|---|
| Nền thành mảng đa giác lát hoa văn | một tranh liền; không ô lặp, không đoạn viền |
| Vật lệch tông nhau (thân cây sáng, cầu, đá, cổng mỗi thứ một kiểu) | đo tông **mọi** vật với cùng một tranh nền |
| Bóng tách khỏi vật, bóng như dán dưới gốc | không vẽ bóng; game dựng bóng từ đế thật |
| Vật thiếu mặt tối | tô khối trên chính vật |
| Quái lạc phong cách (ảnh trận đưa thẳng lên map) | dáng map riêng theo §8 |
| Quái dáng map kém dữ, tha hóa mờ | giữ mặt dữ, mắt, lõi đọc được |
| Lõi tha hóa của trùm thành viên ngọc cắt đều | tả hình: cụm tinh thể thô mọc từ trong thân |
| Quái xanh lá chìm trong cỏ | khác sắc với cỏ, viền đậm, kiểm cạnh bụi |
| Khu ẩn mở ra thiếu rương | vẽ đủ mọi trạng thái của mọi vật |
| Mép map có dải tối cứng, cảnh bị kéo dãn | mép tranh vẽ đầy đủ đến tận viền; không để trống |
| Thác đứng yên vì tranh không có thác rõ | thác có đỉnh, mặt rơi, bọt chân thác liền ao |
| Mặt đất có đốm cam như vết bẩn | không đặt mảng nắng trên đất trống |
| Map ghép cạnh nhau không liền (chủ dự án chỉ ra 2026-12-05) | lối nối và nước đúng hàng / cột của đại bản đồ; `ghep-mep` |
