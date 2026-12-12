# Map 2D Rừng Sâu: vẽ lớp nền là MỘT TRANH ĐỊA HÌNH LIỀN

Bạn là họa sĩ vẽ map cho **Sobi World**. Map 2D được xây theo lớp: dưới cùng là **một tranh mặt đất liền**, cây và công trình là ảnh riêng đặt lên trên. Lượt này **chỉ vẽ tranh mặt đất**. Xong thì **DỪNG** chờ chủ dự án duyệt.

File này **thay cho `PROMPT.md`**. Cách làm cũ (ô nền lặp, đoạn viền, script dựng đường và sông) **đã bỏ** vì mặt đất trông chắp vá. Không dùng lại ô nền, đoạn viền, `chang-2/game/nen.png` hay `chang-2/cong-cu/dung-goc-thu.py`, kể cả làm tham chiếu.

**PHẠM VI GHI:** chỉ ghi vào `art_inbox/.codex/map-2d/nen-lien/`. Không sửa gì trong `chang-1/`, `chang-2/`, `tham-chieu/`. Không sửa code, content, manifest, `public/`. Không commit. Trả lời và ghi tài liệu bằng tiếng Việt.

**Chống mất việc:** cập nhật `nen-lien/TIEN-DO.md` sau mỗi ảnh. Khi được bảo "tiếp tục": đọc file đó, chỉ làm phần thiếu. Giữ mọi lần tạo trong `nen-lien/goc/` kèm nguyên văn prompt, không ghi đè.

## Luật quan trọng nhất

1. **Cả tấm nền được tạo trong một lần vẽ ảnh.** Không ghép từ nhiều ảnh, không lát texture, không đắp viền, không dùng script để vẽ hay tô địa hình, không dán thêm đá, cỏ, hoa bằng code.
2. Script chỉ được dùng cho: đổi cỡ, làm nét nhẹ, và dựng các ảnh kiểm.
3. Một lần chưa đạt thì **vẽ lại cả tấm**. Tối đa **3 lần**. Không vá từng vùng.
4. **Vẽ mới**, không xóa vật khỏi tranh B rồi lấp chỗ trống.

## Tham chiếu (đính kèm khi vẽ)

| File | Dùng để làm gì | KHÔNG dùng để làm gì |
|---|---|---|
| `tham-chieu/so-do-nen.png` | **Bố cục bắt buộc:** hình và vị trí của từng loại địa hình | không lấy màu phẳng; không chép đường lượn đều đặn từng pixel |
| `chang-1/chon/tranh-chuan-B.png` | **Phong cách:** bảng màu, nét vẽ, ánh sáng, độ chi tiết, cách mép đất chuyển sang cỏ, bờ sông | không vẽ cây, bụi, cổng, rào, rương, vách đá, cầu có trong đó; không lấy vị trí khi nó khác sơ đồ |
| `public/assets/environment/bg_battle_forest.png` | Không khí và tông màu mốc | không lấy góc nhìn |

**Màu trong sơ đồ chỉ là ký hiệu:**

| Màu | Là gì | Đội đi được? |
|---|---|---|
| Vàng nhạt | đất nện: đường, sân canh, nền kho | được |
| Nâu vàng sẫm hơn | **nền rừng**: đất mùn, lá mục, rêu, cỏ lưa thưa (lùm cây, khu ẩn và lối vào) | được |
| Xanh lá tối | cỏ dày, thảm cây thấp sát đất | không |
| Xanh dương | sông | không |
| Nâu đậm | gờ đất thấp có cỏ, rễ, đá nhỏ lẫn trong đất | không |

## Bố cục (tọa độ tính theo lưới 48 × 27 ô, ảnh rộng 48 ô)

| Vùng | Vị trí (ô) | Yêu cầu |
|---|---|---|
| Đường chính | ngang cả ảnh, hàng 18–22 | rộng **ít nhất 4 ô** suốt chiều dài |
| Sông | từ mép trên xuống mép dưới, khoảng cột 13–20 | uốn tự nhiên, **chảy liền, không bị đường cắt ngang** |
| Hai đầu cầu | cột 12–21, hàng 17,5–22,5 | cầu là ảnh riêng đặt lên sau: **không vẽ cầu**. Hai bờ ở đây phẳng, đường đi tới sát nước, không đá nhô, không lau sậy |
| Nhánh đi lên | cột 22,5–26,5, hàng 9–18 | rộng 4 ô. Quanh hàng 14–16, đất hai bên đường phẳng và trống (sau này đặt chân cổng vòm) |
| Đoạn rẽ vào sân | cột 26,5–30, hàng 9–13 | nối thông vào sân |
| Sân canh | cột 29,5–46,5, hàng 6,5–16,5 | đất phẳng, thoáng, gần như không có chi tiết ở giữa |
| Nền kho | cột 33,5–45,5, hàng 1–6,5 | đất, nối liền với sân. **Không vẽ tường kho, rào hay rương** |
| Gờ chặn | các dải nâu đậm | gờ **cao tối đa khoảng 1 ô**, liền khối với đất. Đường chính và sân chỉ thông nhau qua nhánh đi lên |
| Lùm cây | cột 1–12, hàng 9–18 | nền rừng, **chưa có cây**, nối thông xuống đường chính |
| Khu ẩn | cột 1–11,5, hàng 1–7, lối vào cột 7–9 | nền rừng, vẽ đầy đủ dù sau này bị tán phủ che |

## Được và không được vẽ

**Được vẽ (nằm sát đất):** đất, cỏ thấp, rêu, lá rụng, sỏi, đá nhỏ nằm chìm trong đất hoặc trong bờ (dưới 0,5 ô), hoa li ti thưa, gờ đất thấp, bờ sông, mặt nước, bọt nước ven bờ.

**Không được vẽ** (đều là ảnh riêng đặt sau): cây, thân, gốc, rễ lớn, bụi, nấm, lau sậy, lá sen, hoa cao, đá tảng, cầu, cổng vòm, cột, vách đá xây, tường, rào, phong ấn, rương, bia, nhân vật, sinh vật, đốm sáng, sương, tha hóa (đá đen nhọn, vết nứt magenta, sương tím).

Không vẽ **bóng đổ của vật chưa có** (không có bóng cây trên đường). Không chữ, không lưới, không khung, không watermark.

## Quy cách

- **Góc nhìn 3/4 nhìn từ trên xuống:** mặt đất nhìn từ trên, gờ và bờ thấy mặt đứng quay về phía người xem. Không isometric, không đường chân trời.
- **Sáng từ trên bên trái.**
- **Tỷ lệ:** ảnh rộng 48 ô, cao 27 ô. Nhân vật cao 2,45 ô, heo 1,55 ô. Hạt sỏi, lá, ngọn cỏ phải nhỏ tương ứng.
- **Chuyển tiếp mềm và không đều:** mép đường có chỗ cỏ lấn vào, chỗ đất loang ra, sỏi rải thưa dần. Không đường cắt sắc, không mảng đa giác, không viền chạy đều suốt chiều dài, không lượn nhịp nhàng như hình sin.
- **Không lặp hoa văn:** các mảng cỏ và đất lớn có biến đổi chậm về sắc độ và mật độ. Không nhóm đá hay khóm cỏ giống hệt nhau xuất hiện nhiều lần.
- **Nước:** tĩnh và êm, vệt sáng thưa, không đều. Chuyển động do game làm.
- **Độ đọc:** chỗ đi được sáng hơn chỗ chặn, nhìn bản đen trắng thu nhỏ vẫn phân biệt được. Nền kém tương phản và kém bão hòa hơn đội và quái.
- **Màu và không khí:** như tranh B; mốc đất `#866a68` `#655052` `#967876`. Rừng đang bị đe dọa, không phải đồng cỏ nắng vui, cũng không phải đêm.
- Vẽ tay mềm. Không ảnh chụp, không 3D bóng, không pixel art.
- **Bản quyền:** thiết kế gốc, không bắt chước game, phim, họa sĩ hay thương hiệu nào.

## Xuất ảnh

1. Tạo ảnh tỷ lệ 16:9, cỡ lớn nhất công cụ cho phép. Ghi lại cỡ gốc thật nhận được. Nếu ảnh trả về không đúng 16:9, cắt bớt viền cho đúng tỷ lệ, không kéo méo.
2. Chọn lần tốt nhất, lưu bản gốc: `nen-lien/chon/nen-goc.png`.
3. Phóng bản đã chọn lên **3072 × 1728** (64 px mỗi ô) bằng Lanczos, làm nét nhẹ (unsharp bán kính 1,2, cường độ 40%): `nen-lien/chon/nen-3072.png`. Ghi rõ đây là ảnh phóng.

## Ảnh kiểm (lưu `nen-lien/kiem/`)

| File | Nội dung |
|---|---|
| `luoi-so-do.png` | nền 1920 × 1080, chồng lưới 48 × 27 và **đường biên của các vùng trong sơ đồ** để thấy chỗ lệch |
| `ty-le-1920.png`, `ty-le-960.png` | nền kèm **ảnh có sẵn, không vẽ lại**: 3 heo từ `public/assets/props/` cao 1,55 ô và nhân vật tạm cao 2,45 ô trên đường chính; Cổ Thụ `art_inbox/.codex/monsters/ket-qua/00/old_treant/cat-b3-lan-2/old_treant_corr_p1_idle.png` cỡ 7,5 ô (căn bậc hai của rộng × cao phần nhìn thấy) trong sân canh. Nếu không thấy file, ghi vào báo cáo và dùng ảnh cùng quái trong `public/assets/` |
| `den-trang-960.png` | bản đen trắng 960 × 540 |
| `can-canh.png` | 4 vùng của `nen-3072.png` cắt đúng 100%: mép đường gặp cỏ, bờ sông, gờ đất, giữa sân |
| `so-sanh.png` | nền mới đặt cạnh tranh B và `tham-chieu/rung-sau-hien-tai.png` |

Các ảnh kiểm chỉ để xem. Không đưa chi tiết nào từ chúng vào tranh nền.

## Tự chấm: ĐẠT / CHƯA ĐẠT, kèm chỗ cụ thể

1. Nhìn như **một bức tranh liền**: không đường nối, không mảng đa giác, không hoa văn lặp, không mép cắt dán.
2. Không có vật nào trong danh sách cấm.
3. Đúng bố cục, lệch tối đa khoảng 1 ô. Đường chính và nhánh rộng ít nhất 4 ô; sân trống ít nhất 17 × 10 ô.
4. Chỉ vào sân được qua nhánh đi lên; không có chỗ nào trông đi được mà sơ đồ chặn, và ngược lại.
5. Sông liền; hai đầu cầu phẳng và thẳng hàng với đường.
6. Đúng góc nhìn 3/4 và hướng sáng; gờ đất có khối nhưng không cao quá 1 ô.
7. Đội và quái nổi rõ trên nền, cả ở 960 × 540.
8. Chất vẽ và không khí gần tranh B.

Tự chấm không phải chủ dự án duyệt; đừng ghi "đã duyệt".

## Báo cáo `nen-lien/bao-cao.md`

Nhúng `so-sanh.png`, `ty-le-1920.png`, `luoi-so-do.png`, `can-canh.png`; bảng tự chấm; số lần tạo và lý do chọn; cỡ ảnh gốc thật; những chỗ còn **kém tranh B** và chỗ lệch sơ đồ (ghi thẳng, kể cả khi bạn chấm đạt).

**DỪNG.** Không vẽ cầu, cây hay bất kỳ lớp nào khác. Không ghép thử asset của chặng 2. Không làm mặt nạ đi được và tọa độ.
