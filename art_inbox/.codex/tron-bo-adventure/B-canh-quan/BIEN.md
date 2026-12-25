# Bộ cảnh quan khu Bờ Biển Muối

Vẽ theo `CHUAN-CHUNG.md` §6. **Chuẩn màu:** tranh nền đã vẽ của map ghi trong cột Ghi chú, nếu không ghi thì `ket-qua/map/map_coast_beach/chon/` (vẽ map đó trước). Lưu `ket-qua/canh-quan/bien/` kèm `ho-so.json`. Mỗi biến thể (`a..c`) là một dáng khác thật, không lật hay đổi màu của nhau.

## Vật rời

| File (`<loại>__<tên>.png`) | Lớp | Cỡ (ô) | Ghi chú |
|---|---|---|---|
| bark__co_than_a, foliage__co_tan_a, bark__co_than_b, foliage__co_tan_b | 2 / 3 | cao 6–7 | cây cọ thân cong, tán xòe (tách thân, tán) |
| foliage__bui_bien_a..c | 2 | 1–1,5 | bụi cây bờ biển lá dày |
| stone__da_bo_a..c | 2 | 1,5–3 | đá bờ ướt chân, mặt trên khô sáng |
| stone__da_ha_a, stone__da_ha_b | 2 | 1–2 | đá bám hà, vỏ sò |
| accent__san_ho_a..c | 2 | 1–1,5 | san hô cạn (Rạn San Hô), màu dịu |
| accent__vo_so_a, accent__vo_so_b, accent__rong_kho_a | 1 | 0,5–1 | vỏ sò, rong khô trên cát |
| wood__go_troi_a, wood__go_troi_b | 2 | 2 × 1 | khúc gỗ trôi dạt |
| wood__cau_van_ngang, wood__cau_van_doc, wood__cau_van_goc | 1 | đoạn 4 × 3 | cầu ván ghép nối cho đường ván dài ở Rạn San Hô; mặt ván đi được |
| wood__coc_cau_van | 2 | 0,6 × 1,5 | cọc gỗ hai bên cầu ván (game đặt dọc mép) |
| wood__neo, wood__phao, wood__thung_hang | 2 | 1–1,5 | neo gỉ, phao, thùng hàng (Vịnh Đắm Tàu, Bãi Vỏ Sò) |
| wood__choi_ca | 2 | 4 × 3,5 | chòi người đánh cá (Bãi Vỏ Sò) |

## Vật mốc (mỗi map một cái, đặt tay)

| Map | Vật mốc | Chỗ trên map (ô) | Cỡ chiếm chân (ô) | File |
|---|---|---|---|---|
| Bãi Vỏ Sò | Hải đăng cũ | 13, 3 | 3 × 4 | `stone__vat_moc_c1.png` |
| Rạn San Hô | Vòm mai rùa | 39, 20 | 3 × 3 | `stone__vat_moc_c2.png` |
| Vịnh Đắm Tàu | Xác tàu đắm | 42, 21 | 4 × 3 | `wood__vat_moc_c3.png` |

Vật mốc cao từ 3 ô trở lên (≥ 1/8 khung 900 px), dáng nhận ra ngay khi thu nhỏ, chân khớp đúng ô chiếm. Vòng đá rêu của Rừng Sâu hiện là ảnh tạm: vẽ lại theo chuẩn này (đá không đều, không viền đậm).

## Lớp phủ khu ẩn (lớp 4, mỗi khu ẩn một ảnh vừa đúng ô của nó)

| Map | Khu ẩn | Kiểu | Cỡ (ô) | File |
|---|---|---|---|---|
| Bãi Vỏ Sò | `cover_c1_a` | tán lá kín | 12 × 8 | `foliage__phu_c1_a.png` |
| Rạn San Hô | `cover_c2_a` | mái đá nhô, vòm hang | 12 × 10 | `stone__phu_c2_a.png` |
| Vịnh Đắm Tàu | `cover_c3_a` | mái đá nhô, vòm hang | 7 × 6 | `stone__phu_c3_a.png` |

Lớp phủ che kín hẳn phần bên trong, mép tự nhiên (không hình chữ nhật), cỡ đúng số ô × 80 px. Mẫu đã duyệt: `tham-chieu/vat-mau/phu_khu_an.png`.

## Ảnh kiểm của bộ

Theo `CHUAN-CHUNG.md` §6, dựng trên tranh nền của Bờ Biển Muối. Thêm một ảnh `tong-ket.png`: mọi vật của bộ xếp hàng trên cùng nền, cùng tỷ lệ, cạnh một heo 1,55 ô và nhân vật 2,45 ô.
