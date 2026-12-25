# Khu mới, map mới của khu cũ, hồi cuối

Nguồn thiết kế: `docs/ADVENTURE_STORY_MAP_PROPOSAL.md` §4–§5 (tên khu, trùm, khu phụ đã chốt; chuyện khu còn đề xuất).

## 0. Tranh nền map mới (cập nhật 2026-12-06)

Bố cục nháp của 23 map mới đã có: `A-map/<map>.md` + `A-map/so-do/` + `A-map/atlas.png`, vẽ ở giai đoạn 6 của
`PROMPT.md`, sau tranh khóa phong cách của khu. Phần dưới (viết trước khi có bố cục) vẫn đúng cho tranh khóa và cảnh quan.

### Ghi chú cũ

23 map mới **chưa có bố cục gameplay** (chưa có trong `content/adventure/maps.json`, chưa có trên đại bản đồ). Tranh nền
phải theo đúng sơ đồ và nối khớp hàng xóm, nên **không vẽ tranh nền map** cho các khu này. Lượt này chỉ vẽ những thứ
không phụ thuộc bố cục:

1. **Tranh khóa phong cách** của từng khu (1 ảnh): chốt chất đất, màu, cách vẽ chỗ đi / chỗ chặn / nước của khu.
2. **Bộ cảnh quan** của khu (vật rời, vật mốc, lớp phủ khu ẩn, suối hồi, bia, lối ra).
3. **Nền trận** gói E, F (`CHUAN-CHUNG.md` §10).
4. **Dáng map của quái** khu đó, sau khi MASTER của con đó đạt (`C-quai/QUAI.md` §2).

Khi bố cục và sơ đồ của các map này có, Claude sẽ thêm `A-map/<map>.md` như map cũ; tranh khóa phong cách là chuẩn màu.

## 1. Tranh khóa phong cách (giai đoạn 5, một ảnh mỗi khu)

- Theo đúng `CHUAN-CHUNG.md` §1–§5 như một tranh nền thật, chỉ khác là **một màn hình**: sơ đồ
  `so-do/<tên>.png` (40 × 23 ô, 48 px mỗi ô). Đính kèm sơ đồ, `tham-chieu/nen-rung-sau.png` (chuẩn chất lượng và độ
  đọc), `tham-chieu/canh-chuan-1920.png` (chuẩn mức chi tiết và độ tương phản với đội) và nền trận của khu nếu đã vẽ.
- Màu sơ đồ là ký hiệu (cùng bảng màu `A-map/`): vàng nhạt = đường, nâu = đất thường, xanh rêu nhạt = cao nguyên,
  cam = bậc lên, nâu đen = vách, xanh lam = "nước" của khu (nghĩa theo bảng dưới), xanh sẫm = khối chặn. Ô `=` trên
  nước là chỗ đặt cầu: hai bờ phẳng, thẳng hàng với đường; **không vẽ cầu**.
- Lưu `ket-qua/khu-moi/<khu>/khoa-phong-cach-goc.png` và bản 1920 × 1104 `khoa-phong-cach.png`; ảnh kiểm như §4
  (đặt đội, một bụi, một quái đã duyệt lên tranh), tự chấm như §5.
- Sau khi có tranh khóa: đo tông bằng `scripts/art/map2d/tone.py` (dòng `ground`) và ghi số vào `bao-cao.md`; bộ cảnh
  quan của khu dùng tranh này làm chuẩn màu.

| Khu (thư mục) | Sơ đồ | Đất, đường | Khối chặn, vách | "Nước" (ô xanh lam) | Không khí |
|---|---|---|---|---|---|
| Đảo Mai Rùa · Đất (`dao_mai_rua`) | `zone_dao_mai_rua` | đất đỏ son, đá phiến vảy lớn như mảng mai, cỏ thấp xanh ô liu | gờ mai đá sẫm, khe nứt sâu giữa các mảng vảy | biển nông xanh ngọc giữa các mảng đảo | nắng trưa ấm, bụi đá nhẹ |
| Đỉnh Giông Trôi · Sấm (`dinh_giong`) | `zone_dinh_giong` | đá granit xám xanh, cỏ gió ngả, sỏi bạc | vách mảnh núi, mép gãy lởm chởm | **biển mây** bên dưới (không đi được), sáng, mềm, thấy đáy mây xa | trời xám chì, ánh sét vàng nhạt rất thưa (không tia) |
| Thung Lũng Không Ngủ · Bóng tối (`thung_khong_ngu`) | `zone_thung_khong_ngu` | đất tím xám, rêu chàm, lá khô bạc | rừng rậm tối, rễ trồi, đá phủ rêu | suối tĩnh đen ánh tím, mặt nước như gương | chiều tà kéo dài, ánh hồng tím, **không tối đến mức mất đường** |
| Thành Đèn Tắt · Ánh sáng (`thanh_den_tat`) | `zone_thanh_den_tat` | đường lát đá cuội vàng xám, quảng trường lát phiến | khối nhà, tường thành (vẽ thành khối mái, tường nhìn 3/4) | kênh nước giữa phố, bờ kè đá | hoàng hôn tắt nắng, vài ô cửa còn ấm (game thắp thêm) |
| Thành Chìm · Biển, khu bí mật (`thanh_chim`) | `map_thanh_chim` | sàn đá lát phủ cát ướt, rong khô, vỏ sò | tường thành chìm phủ hà | vũng triều xanh ngọc giữa sân | triều rút, nắng xuyên lỗ trần, ẩm |
| Hang Xoáy Nước · Biển, khu thử thách (`hang_xoay_nuoc`) | `map_hang_xoay_nuoc` | đá bờ ướt đen lam, cát hang | vách hang đá vôi biển | hồ xoáy (vẽ tĩnh, game làm xoáy) | ánh xanh hắt từ mặt nước |
| Xưởng Tượng · Tàn Tích, khu thử thách (`xuong_tuong`) | `map_xuong_tuong` | sàn sa thạch, bụi đá trắng, mạt đá | khối đá thô chưa đẽo, tường xưởng đổ | kênh dẫn nước làm nguội đá | nắng gắt, bụi lơ lửng nhẹ |
| Khoảng Lặng · Hư Không (`khoang_lang`) | `map_khoang_lang` | đá xám không màu, nứt sạch, rất ít chi tiết | mép đảo vỡ | **khoảng trống** bên dưới: tối lam, sâu, không sao | tĩnh lặng, ánh lạnh đều; tách hẳn khỏi màu 8 hệ |
| The Hollow · Hồi cuối (`the_hollow`) | `map_the_hollow` | đất vỡ trôi, mảnh địa hình của 8 khu lẫn nhau | mép đất gãy | không gian biến dị: tối, có vệt 8 màu hệ rất mờ ở xa | nặng nề nhưng sân đi vẫn sáng, đọc rõ |

## 2. Bộ cảnh quan khu mới (giai đoạn 5)

Quy cách như `B-canh-quan/RUNG.md` (vật rời `<loại>__<tên>.png`, cỡ ô, ảnh kiểm `tong-ket.png`). Chuẩn màu: tranh khóa
phong cách của khu. Lưu `ket-qua/canh-quan/<khu>/`.

| Khu | Vật rời (mỗi dòng 2–3 dáng thật khác nhau) |
|---|---|
| Đảo Mai Rùa | đá vảy mai đứng 1,5–3 ô · cột đá phiến · cây bách lùn gió biển 4–5 ô · bụi cỏ đá · rễ đá trồi (rễ thường, không tha hóa) · mảnh vảy hóa thạch nằm · cầu đá phẳng qua khe nứt (mặt + lan can) |
| Đỉnh Giông Trôi | tảng granit · cột thu lôi đá cổ (cột đá có chóp kim loại cũ) · cây thông gió uốn 4–5 ô · bụi cỏ gió · cột cờ vải bạc màu · cầu dây ván qua biển mây (mặt + dây hai bên) · mảnh đá trôi nhỏ (vẽ như đá tảng, game cho bồng bềnh) |
| Thung Lũng Không Ngủ | cây lá tím bạc (thân + tán) 6–7 ô · cây con · bụi lá chàm · nấm đèn ngủ (tắt) · mạng chỉ bạc giăng giữa hai cành (lớp 3) · đá rêu chàm · lồng đèn mộng treo (tắt) · cầu gỗ đen |
| Thành Đèn Tắt | cột đèn đường gốc tự thiết kế (tắt, 2 dáng; còn sáng 1 dáng) · ghế đá · giếng · xe đẩy hàng · kệ hàng đổ · vòm cổng phố · bậc thềm · tượng nhỏ (gốc, không giống tượng có thật) · cầu đá cong qua kênh · khối nhà mái ngói ghép mép (đoạn 4 × 4 ô, đầu trái / phải) |
| Thành Chìm | cột chìm phủ hà · đoạn tường phủ rong · vòm cửa đổ · tượng chìm (gốc) · rương phủ hà (dùng `CHUNG.md` nếu đủ) |
| Hang Xoáy Nước | nhũ đá rủ (lớp 3) · măng đá · đá ướt bám sò · gờ đá trơn |
| Xưởng Tượng | tượng dang dở 3 mức (khối thô, nửa đẽo, gần xong) · giàn giáo gỗ · đục, búa lớn trên bệ · khối đá vuông chồng |

**Vật mốc**: mỗi map chính một vật mốc, tên tạm theo khu dưới đây; vẽ cao ≥ 3 ô, dáng gốc:

| Khu | Vật mốc map chính 1 / 2 / 3 | Khu bí mật | Khu thử thách |
|---|---|---|---|
| Đảo Mai Rùa | mảng mai nứt dựng đứng · đầu rùa đá ngủ (mõm và mắt nhắm, phần lớn chìm đất) · cây cổ mọc trên mai | Hốc Hóa Thạch: bộ xương đá vảy cổ (đá hóa thạch, không xương thật) | Vực Sạt Lở: cột mốc nghiêng sắp đổ |
| Đỉnh Giông Trôi | cột thu lôi khổng lồ · tảng núi trôi nhỏ neo xích · tượng chim đá gió | Tổ Mây: tổ cỏ lớn của heo mây | Cột Thu Lôi: vòng cột đồng |
| Thung Lũng Không Ngủ | gốc cây mộng rỗng · khung dệt đêm đứt chỉ · đá đồng hồ cát | Làng Mộng: chòi ngủ treo trên cây | Rừng Bóng: vòm cành khép |
| Thành Đèn Tắt | tháp đồng hồ tắt · đài phun nước cạn · cổng thành lớn | Thư Viện Chìm: cửa thư viện chạm khắc (hình, không chữ) | Tháp Hải Đăng: chân tháp đèn |
| Biển (map mới) | Thành Chìm: cổng thành chìm · Hang Xoáy Nước: vòm đá xoáy ốc | | |
| Tàn Tích (map mới) | Xưởng Tượng: tượng khổng lồ dang dở | | |

Thêm cho mỗi khu mới: `magic__suoi_hoi_<khu>`, `stone__bia_<khu>`, `accent__goi_y_loi_an_<khu>` và 4 ảnh lối ra
(`mo/khoa × ngang/doc`) như `B-canh-quan/CHUNG.md` §4–§5. Lớp phủ khu ẩn: một mẫu 8 × 6 ô mỗi khu (cỡ thật sẽ cắt theo
bố cục sau).

## 3. Nền trận gói E, F (giai đoạn 5–6)

Theo `sobi-monsters/PROMPT-NEN-TRAN.md` §5: `nen_turtle_*`, `nen_storm_*`, `nen_sleepless_*`, `nen_darklamp_*`
(thường + trùm), rồi `nen_hollow_canve.png`, `nen_hollow_trumcuoi.png`. Có tranh khóa phong cách của khu thì đính kèm
nó cùng nền Rừng đã duyệt, để nền trận cùng chất đất và màu với map.

## 4. Thứ tự trong giai đoạn 5–6

Mỗi khu: tranh khóa phong cách → nền trận → bộ trận các con của khu (`C-quai/QUAI.md` §1a) → dáng map các con → bộ
cảnh quan. Khu theo thứ tự: Đảo Mai Rùa, Đỉnh Giông Trôi, Thung Lũng Không Ngủ, Thành Đèn Tắt. Map mới khu cũ (Thành
Chìm, Hang Xoáy Nước, Xưởng Tượng) làm tranh khóa và bộ cảnh quan ngay sau giai đoạn 2. Cuối cùng: Khoảng Lặng, The
Hollow, nền trận F, chimera, cận vệ, trùm cuối.
