# Bộ cảnh quan khu Núi Đá Vọng

Vẽ theo `CHUAN-CHUNG.md` §6. **Chuẩn màu:** tranh nền đã vẽ của map ghi trong cột Ghi chú, nếu không ghi thì `ket-qua/map/map_mountain_foot/chon/` (vẽ map đó trước). Lưu `ket-qua/canh-quan/nui/` kèm `ho-so.json`. Mỗi biến thể (`a..c`) là một dáng khác thật, không lật hay đổi màu của nhau.

## Vật rời

| File (`<loại>__<tên>.png`) | Lớp | Cỡ (ô) | Ghi chú |
|---|---|---|---|
| stone__da_tang_a..c | 2 | 1,5–3 | đá xám tím góc cạnh, vân phiến |
| stone__cot_da_a, stone__cot_da_b | 2 | cao 4–5 | cột đá đứng, tháp đá chồng |
| stone__vach_doan_a..c, stone__vach_dau_trai, stone__vach_dau_phai | 2 | đoạn 4 × 2,5 | vách đá ghép thành vách dài (chỉ đặt nơi nền chưa vẽ vách) |
| sapling__thong_kho_a, sapling__thong_kho_b | 2 | cao 3,5–4 | cây thông còi, lá thưa, xanh xám |
| foliage__bui_kho_a..c | 2 | 1–1,4 | bụi khô gió thổi, ngả vàng xám |
| stone__soi_nui_a, stone__soi_nui_b | 1 | 1 × 0,6 | sỏi, đá vụn |
| magic__tinh_the_quang_a..c | 2 | 0,8–1,6 | cụm tinh thể quặng ấm (không phải tha hóa: màu hổ phách, không magenta) |
| wood__ray_mo_ngang, wood__ray_mo_doc, wood__xe_gooong | 1 / 2 | đoạn 4 × 1 · 1,5 | đường ray và xe goòng (Mỏ Quặng) |
| wood__khung_chong_ham | 2 | 4 × 3 | khung gỗ chống trong hầm (Mỏ, Đường Hầm) |
| stone__lo_ren_bo_hoang | 2 | 3 × 2,5 | lò rèn đá nguội (Đường Hầm Cổ) |
| stone__cau_da_mat, stone__cau_da_lan_can_sau, stone__cau_da_lan_can_truoc | 1 / 2 | 6 × 4 · 6 × 1,5 | cầu đá qua dung nham (Đỉnh Dung Nham, Mỏ, Đèo Gió) |
| wood__cau_go_nui | 1 | 4,5 × 3 | cầu gỗ ván hẹp qua rạch dung nham nhỏ |

## Vật mốc (mỗi map một cái, đặt tay)

| Map | Vật mốc | Chỗ trên map (ô) | Cỡ chiếm chân (ô) | File |
|---|---|---|---|---|
| Chân Núi | Lán thợ mỏ | 27, 14 | 3 × 3 | `wood__vat_moc_m1.png` |
| Mỏ Quặng Bỏ Hoang | Tháp nâng mỏ | 24, 20 | 3 × 3 | `wood__vat_moc_m2.png` |
| Đỉnh Dung Nham | Sọ rồng cổ | 27, 8 | 3 × 2 | `stone__vat_moc_m3.png` |
| Đèo Gió | Tượng cổ | 17, 11 | 3 × 3 | `stone__vat_moc_n4.png` |
| Đường Hầm Cổ | Cửa đá phong ấn | 51, 21 | 3 × 3 | `stone__vat_moc_n5.png` |

Vật mốc cao từ 3 ô trở lên (≥ 1/8 khung 900 px), dáng nhận ra ngay khi thu nhỏ, chân khớp đúng ô chiếm. Vòng đá rêu của Rừng Sâu hiện là ảnh tạm: vẽ lại theo chuẩn này (đá không đều, không viền đậm).

## Lớp phủ khu ẩn (lớp 4, mỗi khu ẩn một ảnh vừa đúng ô của nó)

| Map | Khu ẩn | Kiểu | Cỡ (ô) | File |
|---|---|---|---|---|
| Chân Núi | `cover_m1_a` | mái đá nhô, vòm hang | 8 × 6 | `stone__phu_m1_a.png` |
| Mỏ Quặng Bỏ Hoang | `cover_m2_a` | mái đá nhô, vòm hang | 8 × 6 | `stone__phu_m2_a.png` |
| Đỉnh Dung Nham | `cover_m3_a` | mái đá nhô, vòm hang | 7 × 5 | `stone__phu_m3_a.png` |
| Đèo Gió | `cover_n4_a` | mái đá nhô, vòm hang | 9 × 6 | `stone__phu_n4_a.png` |
| Đường Hầm Cổ | `cover_n5_a` | mái đá nhô, vòm hang | 14 × 11 | `stone__phu_n5_a.png` |

Lớp phủ che kín hẳn phần bên trong, mép tự nhiên (không hình chữ nhật), cỡ đúng số ô × 80 px. Mẫu đã duyệt: `tham-chieu/vat-mau/phu_khu_an.png`.

## Ảnh kiểm của bộ

Theo `CHUAN-CHUNG.md` §6, dựng trên tranh nền của Núi Đá Vọng. Thêm một ảnh `tong-ket.png`: mọi vật của bộ xếp hàng trên cùng nền, cùng tỷ lệ, cạnh một heo 1,55 ô và nhân vật 2,45 ô.
