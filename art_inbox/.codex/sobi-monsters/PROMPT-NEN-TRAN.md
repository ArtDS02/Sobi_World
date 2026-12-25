# NHIỆM VỤ: vẽ nền trận chiến Adventure trong vùng bị tha hóa

Bạn là họa sĩ vẽ nền cho **Sobi World**. **Chỉ tạo và tự chấm ảnh.** Không sửa code, content, manifest hay
`public/`, không commit. Chỉ ghi vào `art_inbox/.codex/monsters/nen/`. Trả lời và ghi tài liệu bằng tiếng Việt.

## 1. Vì sao làm
Quái mới đã dữ và tha hóa, nhưng nền trận hiện tại là đồng cỏ nắng đẹp nên không có cảm giác chiến trận.
Nền mới phải cho thấy **Umbraflux đang chiếm vùng đất này** và sắp có một trận đánh nguy hiểm.

## 2. Ảnh phải đính kèm mỗi lần vẽ
1. Nền hiện tại của khu (nếu có): `public/assets/environment/bg_adventure_<forest|mountain|coast|ruins>.png`.
   Giữ **địa danh, góc máy, độ cao đường chân trời và mặt sân phẳng**; đổi không khí và hiện trạng.
2. Ảnh bố cục trong game: `art_inbox/.codex/monsters/trial/anh/co-thu-pha1-tran.png`. Chỉ dùng để biết chỗ đứng
   của heo, quái và giao diện. **Không vẽ nhân vật, quái, thanh máu hay nút vào nền.**
3. Chuẩn chất vẽ tha hóa: `art_inbox/.codex/monsters/chuan/forest_wolf_corr_master.png` và
   `old_treant_corr_p1_master.png`.

## 3. Khung và bố cục (bắt buộc)
Ảnh ngang 16:9, giao đúng **1600x900**, phủ kín khung, không trong suốt. Công cụ trả tỷ lệ khác thì cắt về 16:9
rồi kiểm lại bố cục; không kéo méo, không phóng to ảnh nhỏ hơn.

| Vùng (px trên ảnh 1600x900) | Yêu cầu |
|---|---|
| y 0–110 | trời hoặc mảng tối đơn giản (thanh lượt đè lên) |
| y 380–430 | đường chân trời / mép sau của sân |
| x 250–750, y 420–680 | mặt đất phẳng, thoáng: chỗ đội heo đứng |
| x 780–1380, y 420–680 | mặt đất phẳng: chỗ quái đứng |
| x 780–1350, y 180–560 | **nền sau trùm**: sương sáng mờ, ít chi tiết, để bóng trùm tối nổi rõ |
| y 700–900 | tiền cảnh tối, ít chi tiết (bảng lệnh đè lên) |
| hai mép x 0–220 và 1420–1600 | khung cảnh: cây, đá, tàn tích; được rậm và tối |

## 4. Ngôn ngữ chiến trận bị tha hóa
- Trời nặng: mây xoáy, ánh hoàng hôn hoặc ánh bão, một nguồn sáng lạnh phía xa. Không phải đêm đen.
- Mạch nứt tím magenta chạy trong đất và vật cảnh; cụm đá đen nhọn mọc lệch, to dần ở xa và hai mép.
- Dấu vết giao chiến: đất cày xới, vết cào, rào / cầu / cột gãy, cây đổ, khói hoặc bụi, tàn hạt bay.
- Sinh khí cạn: lá úa, cỏ cháy xám, nước đục. Giữ vài mảng màu lành còn sót để người chơi nhận ra khu cũ.
- **Không** xác, máu, xương người, cờ hay biểu tượng, chữ. Hợp mọi lứa tuổi.
- Chất vẽ tay mềm như asset Sobi; không ảnh chụp, không 3D bóng, không pixel art. Thiết kế gốc.

### Độ đọc
- Nền phải **kém tương phản và kém bão hòa hơn quái và heo**. Magenta ở nền mờ và thưa hơn trên người quái.
- Mặt sân sáng vừa (không tối sầm): heo hồng, sói tím chàm và thân cây nâu đều phải tách khỏi nền.
- Không đặt vật cao, sáng chói hay chi tiết rối ngay sau hai hàng đứng.

## 5. Danh sách ảnh

Mỗi khu có 2 sân: **thường** (quái thường, quái mạnh) và **trùm** (hang ổ: tha hóa nặng gấp đôi, có một mốc lớn
ở xa là nguồn tha hóa, lệch về bên phải nhưng không nằm sau đầu trùm).

| Gói | File | Cảnh |
|---|---|---|
| A · Rừng | `nen_forest_thuong.png` | Từ nền Rừng: hàng rào gãy, thân cây đổ, hồ xa đục, gai đen lan |
| | `nen_forest_trum.png` | Lõi Rừng: tán cây chết khép vòng, rễ đen trồi như xương sống, hố tha hóa phát sáng ở xa |
| B · Núi | `nen_mountain_thuong.png` | Từ nền Núi: đường ray / giàn mỏ gãy, vách nứt, tro bay |
| | `nen_mountain_trum.png` | Miệng núi: dung nham pha magenta, cột đá đen, trời tro đỏ |
| C · Biển | `nen_coast_thuong.png` | Từ nền Biển: cầu gỗ sập, thuyền mắc cạn, sóng đục, trời bão |
| | `nen_coast_trum.png` | Vịnh đắm tàu: xác tàu và xích neo, xoáy nước đen ngoài xa, sét |
| D · Tàn Tích | `nen_ruins_thuong.png` | Từ nền Tàn Tích: cột đổ, rune nứt rỉ ánh tím, đá lơ lửng thấp |
| | `nen_ruins_trum.png` | Điện phong ấn vỡ: vòng phong ấn nứt trên cao, mảnh đá bị hút vào khe tối |
| E · Khu mới | `nen_turtle_{thuong,trum}.png` | Đảo Mai Rùa: nền đá hình vảy mai khổng lồ, đảo nứt, rễ đen |
| | `nen_storm_{thuong,trum}.png` | Đỉnh Giông Trôi: mảnh núi bay trên biển mây, bão, sét |
| | `nen_sleepless_{thuong,trum}.png` | Thung Lũng Không Ngủ: rừng chiều tím xám, lưới chỉ bạc đứt, đèn mộng chập chờn |
| | `nen_darklamp_{thuong,trum}.png` | Thành Đèn Tắt: phố cổ gốc tự thiết kế, cột đèn gãy, vài đốm sáng còn lại |
| F · Hồi cuối | `nen_hollow_canve.png` | Không gian biến dị: đất vỡ trôi, địa hình lộn ngược ở xa, vẫn có một mặt sân phẳng |
| | `nen_hollow_trumcuoi.png` | Trước vỏ chứa của Umbra: khe nứt khổng lồ, 8 vệt sáng nguyên tố mờ quanh rìa |

Khu mới chưa có nền cũ: đính kèm nền Rừng chỉ để giữ góc máy và đường chân trời.

## 6. Prompt khung (ghép thêm cột "Cảnh" của từng ảnh)

```text
Battle background for the 2D game Sobi World, 16:9, hand-painted digital illustration with soft painterly detail.
Side-on battle view with a wide, flat, open ground plane across the lower middle; horizon at about 45% of the height.
This land is being consumed by Umbraflux and is about to become a battlefield: heavy swirling sky with dramatic but
readable light, thin violet-magenta cracks in the ground, jagged black stone clusters growing mostly toward the edges
and distance, broken scenery and churned earth, drifting ash and motes, withered plants with a few healthy colour
patches left. Tense and dangerous, suitable for all ages: no blood, bodies or bones.
The area behind the right half is a soft hazy lighter backdrop with very little detail, so a huge dark boss stands out
clearly. The background has lower contrast and saturation than the characters that will stand on it. Top strip and
bottom strip are calm and simple (game UI covers them). Left and right edges frame the scene.
NO characters, NO creatures, NO UI, NO text, NO symbols, NO frame, NO watermark. Original design; do not imitate any
existing game, film, brand or artist.
Scene: <cảnh>
```

Với sân trùm thêm: `BOSS ARENA: corruption twice as strong, darker sky, one large corruption landmark in the far
right distance (not directly behind the boss's head), the arena feels like the creature's lair.`

## 7. Quy trình và cổng duyệt
1. **Chỉ làm gói A trước (2 ảnh).** Tối đa 3 lần tạo mỗi ảnh; lưu mọi lần trong `nen/goc/`, bản chọn trong `nen/chon/`.
2. Với mỗi ảnh, ghép thử lên đó heo (cắt ảnh heo có sẵn trong `public/assets/props/`), một Sói Đêm và Cổ Thụ
   (`ket-qua/00/.../cat-b3-lan-2/`) đúng chỗ và cỡ như ảnh bố cục, thêm khung mờ chỗ giao diện. Lưu `nen/bao-cao/`.
3. Tự chấm ĐẠT / CHƯA ĐẠT: (1) thấy ngay là chiến trường bị tha hóa; (2) vẫn nhận ra khu; (3) heo và quái nổi rõ
   trên ảnh ghép, kể cả thu nhỏ còn 640x360; (4) đúng bảng bố cục mục 3; (5) hợp chất vẽ quái; (6) sạch, không chữ,
   không sinh vật, không máu.
4. **Dừng, chờ chủ dự án duyệt gói A.** Duyệt rồi mới làm B → F, mỗi lượt một gói, lấy 2 ảnh Rừng đã duyệt làm
   chuẩn đính kèm thêm.
5. Cuối mỗi lượt báo: đường dẫn ảnh, ảnh ghép, cỡ gốc thật nhận được, số lần tạo, mục chưa đạt.
