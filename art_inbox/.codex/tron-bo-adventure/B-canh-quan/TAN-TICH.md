# Bộ cảnh quan khu Tàn Tích Cổ

Vẽ theo `CHUAN-CHUNG.md` §6. **Chuẩn màu:** tranh nền đã vẽ của map ghi trong cột Ghi chú, nếu không ghi thì `ket-qua/map/map_ruins_gate/chon/` (vẽ map đó trước). Lưu `ket-qua/canh-quan/tan-tich/` kèm `ho-so.json`. Mỗi biến thể (`a..c`) là một dáng khác thật, không lật hay đổi màu của nhau.

## Vật rời

| File (`<loại>__<tên>.png`) | Lớp | Cỡ (ô) | Ghi chú |
|---|---|---|---|
| stone__cot_dung_a, stone__cot_dung_b | 2 | cao 4–5 | cột sa thạch chạm khắc, đứng nguyên |
| stone__cot_gay_a..c | 2 | cao 1,5–3 | cột gãy, khúc cột nằm |
| stone__tuong_doan_a..c, stone__tuong_dau_trai, stone__tuong_dau_phai | 2 | đoạn 4 × 3 | tường đền đổ ghép nối, mặt đứng quay về người xem |
| stone__tuong_doc_a, stone__tuong_doc_b | 2 | 1,2 × 4 | đoạn tường chạy dọc (thấy từ bên cạnh) |
| stone__bac_da_a, stone__bac_da_b | 1 | 4,5 × 2 | bậc đá lên bệ (Điện Phong Ấn), đặt lên chỗ dốc của sơ đồ |
| stone__tuong_nho_a, stone__tuong_nho_b | 2 | cao 2–2,5 | tượng nhỏ canh đền, gốc tự thiết kế |
| stone__be_tho | 2 | 2 × 1,5 | bệ thờ thấp |
| magic__den_rune_a, magic__den_rune_b | 2 | cao 2 | trụ đèn đá có rune sáng dịu vàng |
| stone__da_lat_vo_a..c | 1 | 1–2 | mảnh đá lát vỡ, nằm sát đất |
| foliage__day_leo_tuong_a, foliage__day_leo_tuong_b | 2 | 2 × 2,5 | dây leo khô bám mép tường |
| foliage__bui_tan_tich_a..c | 2 | 1–1,3 | bụi cỏ khô mọc khe đá |

## Vật mốc (mỗi map một cái, đặt tay)

| Map | Vật mốc | Chỗ trên map (ô) | Cỡ chiếm chân (ô) | File |
|---|---|---|---|---|
| Cổng Tàn Tích | Tượng cổ | 34, 6 | 3 × 3 | `stone__vat_moc_r1.png` |
| Hành Lang Rune | Bức tường cổ | 50, 8 | 4 × 2 | `stone__vat_moc_r2.png` |
| Điện Phong Ấn | Đại phong ấn | 35, 11 | 4 × 3 | `magic__vat_moc_r3.png` |
| Hầm Mộ Rune | Bức tường cổ | 29, 19 | 4 × 3 | `stone__vat_moc_n6.png` |

Vật mốc cao từ 3 ô trở lên (≥ 1/8 khung 900 px), dáng nhận ra ngay khi thu nhỏ, chân khớp đúng ô chiếm. Vòng đá rêu của Rừng Sâu hiện là ảnh tạm: vẽ lại theo chuẩn này (đá không đều, không viền đậm).

## Lớp phủ khu ẩn (lớp 4, mỗi khu ẩn một ảnh vừa đúng ô của nó)

| Map | Khu ẩn | Kiểu | Cỡ (ô) | File |
|---|---|---|---|---|
| Cổng Tàn Tích | `cover_r1_a` | mái đền đổ, xà và ngói đá | 9 × 7 | `stone__phu_r1_a.png` |
| Hành Lang Rune | `cover_r2_a` | mái đền đổ, xà và ngói đá | 12 × 13 | `stone__phu_r2_a.png` |
| Điện Phong Ấn | `cover_r3_a` | mái đền đổ, xà và ngói đá | 6 × 5 | `stone__phu_r3_a.png` |
| Hầm Mộ Rune | `cover_n6_a` | mái đền đổ, xà và ngói đá | 13 × 11 | `stone__phu_n6_a.png` |

Lớp phủ che kín hẳn phần bên trong, mép tự nhiên (không hình chữ nhật), cỡ đúng số ô × 80 px. Mẫu đã duyệt: `tham-chieu/vat-mau/phu_khu_an.png`.

## Ảnh kiểm của bộ

Theo `CHUAN-CHUNG.md` §6, dựng trên tranh nền của Tàn Tích Cổ. Thêm một ảnh `tong-ket.png`: mọi vật của bộ xếp hàng trên cùng nền, cùng tỷ lệ, cạnh một heo 1,55 ô và nhân vật 2,45 ô.
