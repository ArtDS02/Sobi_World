# Bộ cảnh quan khu Rừng Thì Thầm

Vẽ theo `CHUAN-CHUNG.md` §6. **Chuẩn màu:** tranh nền đã vẽ của map ghi trong cột Ghi chú, nếu không ghi thì `ket-qua/map/map_forest_edge/chon/` (vẽ map đó trước). Lưu `ket-qua/canh-quan/rung/` kèm `ho-so.json`. Mỗi biến thể (`a..c`) là một dáng khác thật, không lật hay đổi màu của nhau.

## Vật rời

| File (`<loại>__<tên>.png`) | Lớp | Cỡ (ô) | Ghi chú |
|---|---|---|---|
| dùng lại `tham-chieu/vat-mau/`: cây lớn a / b (thân + tán), cây nhỏ a / b, bụi a–c, đá a–c, sỏi, hoa thấp, lá sen, lau sậy, cầu (mặt + lan can), cổng vòm, vách kho, phủ khu ẩn |  |  | đã duyệt: không vẽ lại; chỉ vẽ phần thêm dưới đây |
| bark__cay_lon_c_than / foliage__cay_lon_c_tan | 2 / 3 | cao 7 | dáng thứ ba khác hẳn a và b: thân nghiêng, tán lệch |
| bark__cay_chet_a, bark__cay_chet_b | 2 | cao 5–6 | Lõi Rừng: cây khô trơ cành, vỏ xám, không lá |
| bark__re_troi_a, bark__re_troi_b | 2 | 3 × 1,2 | rễ lớn trồi trên mặt đất (Lõi Rừng), đội không đi qua |
| accent__nam_phat_sang_a..c | 2 | 0,6–1,2 | Thung Nấm: cụm nấm nhỏ, mũ sáng dịu xanh ngọc |
| sapling__nam_cao_a, sapling__nam_cao_b | 2 | cao 3 | Thung Nấm: nấm cao bằng cây nhỏ |
| stone__da_reu_uot_a..c | 2 | 1–2,5 | Thác Rêu: đá ướt phủ rêu dày quanh ao thác |
| foliage__co_dam_a..c | 2 | 1,5 × 1,2 | Đầm Sương: cỏ nước, cói cao |
| bark__cay_ngap_a, bark__cay_ngap_b | 2 | cao 5 | Đầm Sương: cây đứng trong nước nông, rễ chống |
| wood__cau_ngan | 1 | 4,5 × 2 | mặt cầu gỗ ngắn cho suối hẹp (Bìa Rừng, Thung Nấm) |
| stone__bac_da_thac | 1 | 2 × 3 | bậc đá cạnh thác (Thác Rêu), đặt lên chỗ dốc của sơ đồ |

## Vật mốc (mỗi map một cái, đặt tay)

| Map | Vật mốc | Chỗ trên map (ô) | Cỡ chiếm chân (ô) | File |
|---|---|---|---|---|
| Bìa Rừng | Sồi cổ thụ | 46, 6 | 3 × 3 | `bark__vat_moc_f1.png` |
| Rừng Sâu | Vòng đá rêu | 10, 3 | 3 × 2 | `stone__vat_moc_f2.png` |
| Lõi Rừng | Cây khô khổng lồ | 21, 12 | 4 × 4 | `bark__vat_moc_f3.png` |
| Thung Nấm | Nấm khổng lồ | 38, 18 | 3 × 3 | `sapling__vat_moc_n1.png` |
| Thác Rêu | Gốc cây cổ | 26, 31 | 3 × 3 | `bark__vat_moc_n2.png` |
| Đầm Sương | Chòi đổ nát | 51, 39 | 3 × 3 | `wood__vat_moc_n3.png` |

Vật mốc cao từ 3 ô trở lên (≥ 1/8 khung 900 px), dáng nhận ra ngay khi thu nhỏ, chân khớp đúng ô chiếm. Vòng đá rêu của Rừng Sâu hiện là ảnh tạm: vẽ lại theo chuẩn này (đá không đều, không viền đậm).

## Lớp phủ khu ẩn (lớp 4, mỗi khu ẩn một ảnh vừa đúng ô của nó)

| Map | Khu ẩn | Kiểu | Cỡ (ô) | File |
|---|---|---|---|---|
| Bìa Rừng | `cover_f1_a` | tán lá kín | 10 × 8 | `foliage__phu_f1_a.png` |
| Rừng Sâu | `cover_f2_a` | tán lá kín | 10 × 8 | `foliage__phu_f2_a.png` |
| Lõi Rừng | `cover_f3_a` | tán lá kín | 9 × 6 | `foliage__phu_f3_a.png` |
| Thung Nấm | `cover_n1_a` | tán lá kín | 14 × 9 | `foliage__phu_n1_a.png` |
| Thác Rêu | `cover_n2_a` | tán lá kín | 13 × 4 | `foliage__phu_n2_a.png` |
| Đầm Sương | `cover_n3_a` | tán lá kín | 8 × 7 | `foliage__phu_n3_a.png` |

Lớp phủ che kín hẳn phần bên trong, mép tự nhiên (không hình chữ nhật), cỡ đúng số ô × 80 px. Mẫu đã duyệt: `tham-chieu/vat-mau/phu_khu_an.png`.

## Ảnh kiểm của bộ

Theo `CHUAN-CHUNG.md` §6, dựng trên tranh nền của Rừng Thì Thầm. Thêm một ảnh `tong-ket.png`: mọi vật của bộ xếp hàng trên cùng nền, cùng tỷ lệ, cạnh một heo 1,55 ô và nhân vật 2,45 ô.
