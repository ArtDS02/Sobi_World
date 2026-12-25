# Vật nhiều trạng thái dùng chung cho mọi map

Vẽ theo `CHUAN-CHUNG.md` §6 và §7. Đính kèm `tham-chieu/canh-chuan-1920.png`, `tham-chieu/vat-mau/` và tranh nền
đã vẽ của khu ghi ở cột "Chuẩn màu". Vật dùng cho mọi khu thì lấy tranh nền Rừng (Bìa Rừng, hoặc `tham-chieu/nen-rung-sau.png`
nếu chưa có) và kiểm thêm trên một tranh nền của mỗi khu cũ. Lưu `ket-qua/canh-quan/chung/`.

Các ảnh này thay ảnh tạm đang dùng trong Rừng Sâu 2D (`docs/ASSET_TODO.md`, mục map-2d U5e): ảnh game cũ nhìn chính
diện, viền đậm, lạc phong cách.

**Hướng của vật ở mép map:** lối ra ở mép bắc / nam nhìn thẳng (đường đi lên / xuống, mặt cổng quay về người xem);
lối ra ở mép đông / tây nhìn nghiêng (đường đi ngang, thấy cổng từ bên cạnh). Hai hướng là **hai ảnh vẽ riêng**, không
xoay hay lật. Cổng nguyên tố cũng vậy: `ngang` chắn đường dọc, `doc` chắn đường ngang.

## 1. Rương (chung mọi khu) · chuẩn màu: Rừng
| File | Lớp | Cỡ (ô) | Trạng thái | Ghi chú |
|---|---|---|---|---|
| `wood__ruong_go`, `wood__ruong_go_mo` | 2 | 1,4 × 1,2 | đóng / mở | gỗ thường, đai sắt sẫm |
| `wood__ruong_bac`, `wood__ruong_bac_mo` | 2 | 1,4 × 1,25 | đóng / mở | viền bạc xanh lạnh |
| `wood__ruong_vang`, `wood__ruong_vang_mo` | 2 | 1,5 × 1,3 | đóng / mở | viền vàng, nặng hơn |
| `magic__ruong_an`, `magic__ruong_an_mo` | 2 | 1,4 × 1,25 | đóng / mở | rương bí mật: rêu và dây leo phủ, một khe sáng dịu |
| `wood__ruong_gia_nguy_trang` | 2 | 1,4 × 1,2 | rương giả còn nguỵ trang | trông như rương gỗ, có một dấu lạ nhỏ (răng lấp ló ở khe nắp); khi lộ mặt game dùng dáng map của rương giả từng khu |

Nắp mở: cùng thân, cùng chân; bên trong có ánh vật phẩm dịu, không tia sáng bay.

## 2. Cổng dịch chuyển · chuẩn màu: Rừng
| File | Lớp | Cỡ (ô) | Trạng thái |
|---|---|---|---|
| `stone__cong_dich_chuyen_tat`, `magic__cong_dich_chuyen_bat` | 2 | 2 × 2,5 | tắt / bật (vòng đá cổ, bật thì lòng vòng sáng xanh tím dịu) |

## 3. Cổng nguyên tố (chắn đường, mở bằng hệ tương ứng) · chuẩn màu: Rừng, kiểm trên cả 4 khu
Cổng có bề rộng 1–7 ô nên vẽ **đoạn 1 ô ghép nối**: mỗi hệ 4 ảnh: `doan_ngang` (1 × 2,5 ô, ghép liền theo chiều ngang),
`doan_doc` (đoạn nhìn nghiêng, 1 × 2,5 ô, ghép liền theo chiều dọc), `mo_ngang`, `mo_doc` (phần còn lại sau khi mở,
thấp, đi qua được). Ghép thử 1, 3, 6 đoạn liền.

| Hệ | Tên file (thêm hậu tố `_doan_ngang`, `_doan_doc`, `_mo_ngang`, `_mo_doc`) | Hình |
|---|---|---|
| Thiên nhiên | `sapling__cong_thien_nhien` | dây leo bện dày có gai; mở: dây rẽ sang hai bên, rủ thấp |
| Đất | `stone__cong_dat` | tường đá thô nứt; mở: đống đá vỡ thấp hai bên |
| Lửa | `foliage__cong_lua` | bụi gai khô dễ cháy; mở: gốc gai cháy sém thấp |
| Nước | `magic__cong_nuoc` | màn nước đứng trong khung đá thấp; mở: khung đá khô, vũng nhỏ |
| Bóng tối | `magic__cong_bong_toi` | màn bóng tím đen trong hai trụ đá; mở: hai trụ tắt |
| Ánh sáng | `magic__cong_anh_sang` | tấm chắn ánh vàng nhạt trong hai trụ sa thạch; mở: hai trụ tắt |
| Sấm | `magic__cong_sam` | hàng cọc kim loại có vệt điện vàng; mở: cọc gãy cụt |
| Kim loại | `stone__cong_kim_loai` | song sắt cổ có bánh răng; mở: song nâng lên, chỉ còn khung thấp |

## 4. Lối ra theo khu và loại (mỗi dòng 4 ảnh: `_mo_ngang`, `_mo_doc`, `_khoa_ngang`, `_khoa_doc`)
Cỡ khoảng 4,5 ô rộng (đúng bề rộng đường) × 3–4 ô cao. "Khóa" = chưa đi được (sau trùm, hoặc chưa mở khu); một ảnh khóa
cho mọi lý do. Chuẩn màu: tranh nền của khu.

| Khu | Loại | Tên gốc | Mở | Khóa |
|---|---|---|---|---|
| Rừng | đường mòn | `wood__loi_rung_duong` | vòm cành và cột gỗ thô hai bên đường | bụi gai bện kín vòm |
| Rừng | miệng hầm | `stone__loi_rung_ham` | miệng hang trong gờ đất có rễ, lòng tối | đá lấp miệng hang |
| Núi | đường mòn | `stone__loi_nui_duong` | hai cột đá chồng đánh dấu đèo, dây cờ vải bạc màu | tảng đá lăn chắn |
| Núi | miệng hầm | `wood__loi_nui_ham` | cửa hầm mỏ có khung gỗ chống | khung gỗ đổ, đá lấp |
| Tàn Tích | đường | `stone__loi_tan_tich_duong` | cổng sa thạch đổ một nửa | cổng có song đá hạ xuống |
| Tàn Tích | bậc xuống | `stone__loi_tan_tich_bac` | đầu bậc đá đi xuống bóng tối, hai trụ thấp | phiến đá đậy |
| Tàn Tích | miệng hầm | `stone__loi_tan_tich_ham` | cửa đá chạm rune vào hầm | cửa đá đóng |
| Biển | đường | `wood__loi_bien_duong` | cổng ván và cọc buộc dây | dây thừng chăng, ván gãy |
| Biển | bến bờ | `wood__loi_bien_ben` | cầu tàu ngắn ra mép nước | cầu tàu gãy giữa |

## 5. Suối hồi, bia, gợi ý lối ẩn (mỗi khu một bản) · chuẩn màu: tranh nền của khu
| File | Lớp | Cỡ (ô) | Hình |
|---|---|---|---|
| `magic__suoi_hoi_<khu>` | 2 | 2 × 1,8 | Rừng: vũng đá rêu nước trong; Núi: bể đá nóng hơi nước; Tàn Tích: bồn đá chạm khắc; Biển: hồ đá vỏ sò |
| `stone__bia_<khu>` | 2 | 1 × 1,6 | bia đá thấp có khắc hình (không chữ đọc được) theo chất liệu khu |
| `accent__goi_y_loi_an_<khu>` | 2 | 2 × 2 | dấu nhỏ gợi lối ẩn: lá hở, khe sáng, đá xếp khác thường |

`<khu>` = `rung`, `nui`, `tan_tich`, `bien`.

## 6. Vật đố (mỗi cái 2 trạng thái) · chuẩn màu: tranh nền của map ghi bên cạnh
| File | Map | Cỡ (ô) | Trạng thái |
|---|---|---|---|
| `magic__lo_lua_tat`, `magic__lo_lua_chay` | Thung Nấm | 1,2 × 1,6 | lò đá nguội / có lửa trong lòng (lửa bám lòng lò, không bay xa) |
| `wood__guong_nuoc_dung`, `wood__guong_nuoc_quay` | Đầm Sương | 2 × 2 | bánh xe nước gỗ đứng / có nước chảy qua (vệt nước bám bánh) |
| `magic__cot_thu_loi_tat`, `magic__cot_thu_loi_sang` | Đèo Gió | 1 × 3 | cột kim loại trên đế đá / đầu cột sáng vàng |
| `stone__banh_rang_dung`, `magic__banh_rang_chay` | Đường Hầm Cổ | 2 × 2 | bánh răng đá kim loại trên trục / khe rune sáng |
| `stone__phien_sang_tat`, `magic__phien_sang_bat` | Hầm Mộ Rune | 1,5 × 1 (lớp 1) | phiến đá lát có rune / rune sáng vàng |
| `stone__trai_dong`, `magic__trai_mo` | Rạn San Hô | 1,6 × 1,2 | trai đá khép / hé mở, ánh ngọc trong |

## 7. Điểm hái (2 trạng thái)
| File | Cỡ (ô) | Trạng thái |
|---|---|---|
| `foliage__diem_thao_moc`, `foliage__diem_thao_moc_het` | 1 × 1 | bụi thảo dược có hoa nhỏ / chỉ còn lá thấp |
| `stone__diem_quang`, `stone__diem_quang_het` | 1,2 × 1 | đá có vân quặng ánh hổ phách / đá đã đục, vân mờ |

## 8. Không vẽ trong bộ này
- NPC (người thảo dược, thợ mỏ, người canh đền, người đánh cá...): thuộc art nhân vật, làm riêng.
- Heo đội, nhân vật chính: dùng ảnh game.
- Hiệu ứng (lửa bay, tia điện, sương, đom đóm, lá bay): game vẽ.
