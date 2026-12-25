# Gói 00 · Bước 3 · Cắt khung và sửa ba tư thế

[Ba tư thế trước và sau](00-b3-cat-lai-so.png) · [Toàn bộ khung trên cùng đường chân](00-b3-cat-lai-duong-chan.png) · [Soi Sói Đêm ở 200%](00-b3-cat-lai-nen-forest_wolf.png) · [Soi Cổ Thụ ở 125%](00-b3-cat-lai-nen-old_treant.png)

Bản cắt mới nằm trong `cat-b3-lan-2/` của từng con. Bộ cắt trước còn trong `cat/`. MASTER và ảnh gốc của các lượt trước vẫn ở vị trí cũ.

| Nhóm | PNG cắt lại |
|---|---|
| Sói Đêm tha hóa | [idle](../ket-qua/00/forest_wolf/cat-b3-lan-2/forest_wolf_corr_idle.png) · [attack](../ket-qua/00/forest_wolf/cat-b3-lan-2/forest_wolf_corr_attack.png) · [cast](../ket-qua/00/forest_wolf/cat-b3-lan-2/forest_wolf_corr_cast.png) · [hurt](../ket-qua/00/forest_wolf/cat-b3-lan-2/forest_wolf_corr_hurt.png) · [ko](../ket-qua/00/forest_wolf/cat-b3-lan-2/forest_wolf_corr_ko.png) · [victory](../ket-qua/00/forest_wolf/cat-b3-lan-2/forest_wolf_corr_victory.png) · [prowl](../ket-qua/00/forest_wolf/cat-b3-lan-2/forest_wolf_corr_prowl.png) · [sleep](../ket-qua/00/forest_wolf/cat-b3-lan-2/forest_wolf_corr_sleep.png) |
| Sói Đêm thanh tẩy | [calm_idle](../ket-qua/00/forest_wolf/cat-b3-lan-2/forest_wolf_pure_calm_idle.png) · [joyful](../ket-qua/00/forest_wolf/cat-b3-lan-2/forest_wolf_pure_joyful.png) · [resting](../ket-qua/00/forest_wolf/cat-b3-lan-2/forest_wolf_pure_resting.png) · [waking](../ket-qua/00/forest_wolf/cat-b3-lan-2/forest_wolf_pure_waking.png) |
| Cổ Thụ pha 1 | [idle](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_corr_p1_idle.png) · [intro](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_corr_p1_intro.png) · [attack](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_corr_p1_attack.png) · [cast](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_corr_p1_cast.png) · [hurt](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_corr_p1_hurt.png) · [ko](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_corr_p1_ko.png) · [map](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_corr_p1_map.png) |
| Cổ Thụ pha 2 | [transform](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_corr_p2_transform.png) · [idle](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_corr_p2_idle.png) · [attack](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_corr_p2_attack.png) · [cast](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_corr_p2_cast.png) · [hurt](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_corr_p2_hurt.png) |
| Cổ Thụ thanh tẩy | [calm_idle](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_pure_calm_idle.png) · [joyful](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_pure_joyful.png) · [resting](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_pure_resting.png) · [waking](../ket-qua/00/old_treant/cat-b3-lan-2/old_treant_pure_waking.png) |

## Căn tỷ lệ

- Sói Đêm dùng vai và hông để đối chiếu cỡ thân giữa sheet và ảnh đơn, rồi dùng một tỷ lệ cho cả 12 khung, với `corr_attack` là khung rộng nhất. Khung 512 × 512 và mép dưới của điểm chạm chân ở y = 492 px.
- Cổ Thụ đối chiếu theo gốc thân và kiểm chéo cỡ đầu. Cả 16 khung, gồm hai pha và thanh tẩy, dùng một tỷ lệ chung do `corr_p1_attack` quyết định. Khung 1024 × 1024, mốc rễ ở y = 960 px. Vuốt giáng của `corr_p2_attack` xuống thấp hơn mốc rễ 23 px và vẫn nằm trong lề an toàn.
- Cỡ nguồn được ước lượng trên lưới theo các mốc giải phẫu. Các tư thế hai dạng được dàn trên cùng đường chân để kiểm chênh lệch do góc vẽ. Cả bộ được kiểm tự động về kích thước, alpha và lề khoảng 4%.

## Vẽ lại và kiểm tra nền

| Tư thế | Lượt tạo | Cỡ gốc | Bản dùng |
|---|---|---|---|
| Sói Đêm `hurt` | 2 | 1536 × 1024 mỗi lượt | [Lượt 2](../ket-qua/00/forest_wolf/goc/forest_wolf_corr_hurt-ve-lai-2.png) |
| Cổ Thụ pha 2 `attack` | 1 | 1536 × 1024 | [Ảnh gốc mới](../ket-qua/00/old_treant/goc/old_treant_corr_p2_attack-ve-lai.png) |
| Cổ Thụ pha 2 `transform` | 1 | 1536 × 1024 | [Ảnh gốc mới](../ket-qua/00/old_treant/goc/old_treant_corr_p2_transform-ve-lai.png) |

Sói Đêm lượt 1 của `hurt` quay mõm sang trái nên dùng lượt 2. Hai dáng Cổ Thụ pha 2 vẫn tham chiếu MASTER đã duyệt, giữ chất vẽ và vân gỗ. Prompt được lưu trong nhật ký của [Sói Đêm](../ket-qua/00/forest_wolf/prompt-da-dung.txt) và [Cổ Thụ](../ket-qua/00/old_treant/prompt-da-dung.txt).

Đã tách từ ảnh gốc của toàn bộ 28 tư thế, rà vệt xám ở khe ngực, bụng, chân và rễ trên nền tối. Những điểm sót đã xác định ở `ko`, `prowl` và `pure_joyful` của Sói Đêm đã được kiểm lại ở 400%. Nền xám ở các ảnh gốc mới vẫn có sai lệch nhẹ so với `#C8C8C8`. PNG giao duyệt dùng nền trong suốt.

Dừng ở cổng duyệt gói 00, bước 3.
