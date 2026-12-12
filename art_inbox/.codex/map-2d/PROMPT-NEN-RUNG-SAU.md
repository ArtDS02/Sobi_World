# Map 2D Rừng Sâu (cả map 64 × 36): vẽ lớp nền là MỘT TRANH ĐỊA HÌNH LIỀN

Bạn là họa sĩ vẽ map cho **Sobi World**. Map 2D được xây theo lớp: dưới cùng là **một tranh mặt đất liền**, cây, cầu và công trình là ảnh riêng đặt lên trên. Lượt này **chỉ vẽ tranh mặt đất của cả map Rừng Sâu**. Xong thì **DỪNG** chờ chủ dự án duyệt.

**PHẠM VI GHI:** chỉ ghi vào `art_inbox/.codex/map-2d/nen-rung-sau/`. Không sửa gì trong thư mục khác của `map-2d/`. Không sửa code, content, manifest, `public/`. Không commit. Trả lời và ghi tài liệu bằng tiếng Việt.

**Chống mất việc:** cập nhật `nen-rung-sau/TIEN-DO.md` sau mỗi ảnh. Khi được bảo "tiếp tục": đọc file đó, chỉ làm phần thiếu. Giữ mọi lần tạo trong `nen-rung-sau/goc/` kèm nguyên văn prompt, không ghi đè.

## Luật quan trọng nhất

1. **Cả tấm nền được tạo trong một lần vẽ ảnh.** Không ghép từ nhiều ảnh, không lát texture, không đắp viền, không dùng script để vẽ hay tô địa hình, không dán thêm đá, cỏ, hoa bằng code.
2. Script chỉ được dùng cho: đổi cỡ, làm nét nhẹ, và dựng các ảnh kiểm.
3. Một lần chưa đạt thì **vẽ lại cả tấm**. Tối đa **3 lần**. Không vá từng vùng.
4. Không dùng lại ô nền, đoạn viền hay ảnh nền trong `chang-2/`, kể cả làm tham chiếu.

## Tham chiếu (đính kèm khi vẽ)

| File | Dùng để làm gì | KHÔNG dùng để làm gì |
|---|---|---|
| `tham-chieu/so-do-rung-sau.png` | **Bố cục bắt buộc:** hình và vị trí của từng loại địa hình | không lấy màu phẳng; **không chép đường mép lượn sóng đều** (chỉ là ký hiệu, mép thật phải không đều) |
| `nen-lien/chon/nen-goc.png` | **Phong cách chính, nền góc thử đã đi tiếp:** bảng màu, nét vẽ, ánh sáng, mép đất chuyển sang cỏ, bờ sông, gờ đất | không lấy bố cục, không chép lại mảng nào |
| `chang-1/chon/tranh-chuan-B.png` | Không khí và nhiều tầng sắc độ của nền rừng | không vẽ cây, bụi, cổng, rào, rương, vách, cầu có trong đó |

Ảnh nền góc thử gần gấp rưỡi cỡ phóng so với tranh này. Map lần này **rộng hơn** (64 × 36 ô, góc thử là 48 × 27), nên hạt sỏi, lá, ngọn cỏ phải **nhỏ hơn khoảng một phần tư** so với trong ảnh đó khi nhìn trên cùng khung ảnh.

**Màu trong sơ đồ chỉ là ký hiệu:**

| Màu | Là gì | Đội đi được? |
|---|---|---|
| Vàng nhạt | đất nện: đường và sân canh | được |
| Nâu vàng sẫm hơn | **nền rừng**: đất mùn, lá mục, rêu, cỏ lưa thưa (bãi trống, túi bí mật, gò cổ) | được |
| Xanh lá tối | cỏ dày, thảm cây thấp sát đất | không |
| Xanh dương | suối và ao | không |
| Nâu đậm | gờ đất thấp có cỏ, rễ, đá nhỏ lẫn trong đất | không |

## Bố cục (tọa độ theo lưới 64 × 36 ô, ảnh rộng 64 ô; cột đếm từ trái, hàng đếm từ trên)

| Vùng | Vị trí (ô) | Yêu cầu |
|---|---|---|
| Đường chính | từ mép trái (hàng 21) sang phải, vượt suối, rồi lên đông bắc tới mép phải (hàng 7,5) | rộng **ít nhất 4,5 ô** suốt chiều dài. Vẽ rộng hơn một chút còn hơn hẹp |
| Đường bắc | tách ở cột 17, đi lên và sang đông, vượt suối ở đầu bắc, nhập đường chính ở góc đông bắc | rộng ít nhất 4 ô, mờ và ít mòn hơn đường chính một chút |
| Nhánh nam | tách quanh cột 41, đi xuống mép dưới (cột 43–47) | rộng ít nhất 4 ô, chạm mép dưới |
| Suối và ao | suối từ mép trên (cột 38–42), xuống **ao** giữa map (tâm cột 30,5 hàng 14,5), chảy tiếp về tây nam ra mép dưới (cột 20–24) | uốn tự nhiên, **chảy liền, không bị đường cắt ngang** |
| Hai chỗ đặt cầu | cầu lớn: cột 21,5–28, hàng 19–23,5. Cầu bắc: cột 36–41,5, hàng 7–10,5 | cầu là ảnh riêng: **không vẽ cầu**. Hai bờ ở đây phẳng, đường đi tới sát nước, không đá nhô, không lau sậy |
| Gò cổ | cột 8,5–23, hàng 1,5–7,5; một dốc đất đi lên ở cột 14,5–18 | nền rừng cũ, hơi cao hơn xung quanh. Mép nam là **gờ thấp** (hai dải nâu đậm), bị dốc chia đôi. Không vẽ vòng đá, đền hay bậc đá |
| Túi dây leo | cột 27–36, hàng 1–4,5, cổ lối cột 30–34 xuống đường bắc | nền rừng, cổ lối đọc được |
| Túi tảng đá | cột 5–14, hàng 30–34,5, cổ lối cột 6–12 lên bãi tây | nền rừng. **Không vẽ tảng đá chắn lối** |
| Khu ẩn | cột 51–61, hàng 25–32, cổ lối cột 54–57,5 lên bãi đông | nền rừng, vẽ đầy đủ dù sau này bị tán phủ che |
| Sân canh phía đông | cột 53,5–62,5, hàng 4,5–11 | đất phẳng, thoáng, gần như không có chi tiết ở giữa |
| Các bãi trống | các mảng nâu vàng sẫm còn lại dọc đường và quanh ao | nền rừng, thoáng, chưa có cây |

## Được và không được vẽ

**Được vẽ (nằm sát đất):** đất, cỏ thấp, rêu, lá rụng, sỏi, đá nhỏ nằm chìm trong đất hoặc trong bờ (dưới 0,5 ô), hoa li ti thưa, gờ đất thấp, bờ suối và ao, mặt nước, bọt nước ven bờ.

**Không được vẽ** (đều là ảnh riêng đặt sau): cây, thân, gốc, rễ lớn, bụi, nấm, lau sậy, lá sen, hoa cao, đá tảng, vòng đá cổ, đền, bia, cầu, cổng, cột, vách đá xây, tường, rào, phong ấn, rương, nhân vật, sinh vật, đốm sáng, sương, tha hóa (đá đen nhọn, vết nứt magenta, sương tím).

Không vẽ **bóng đổ của vật chưa có** (không có bóng cây trên đường). Không chữ, không lưới, không khung, không watermark.

## Quy cách

- **Góc nhìn 3/4 nhìn từ trên xuống:** mặt đất nhìn từ trên, gờ và bờ thấy mặt đứng quay về phía người xem. Không isometric, không đường chân trời.
- **Sáng từ trên bên trái.**
- **Tỷ lệ:** ảnh rộng 64 ô, cao 36 ô. Nhân vật cao 2,45 ô (chỉ khoảng 1/15 chiều cao ảnh), heo 1,55 ô. Chi tiết mặt đất phải nhỏ tương ứng.
- **Chuyển tiếp mềm và không đều:** mép đường có chỗ cỏ lấn vào, chỗ đất loang ra, sỏi rải thưa dần. Không đường cắt sắc, không mảng đa giác, không viền chạy đều suốt chiều dài, không lượn nhịp nhàng như hình sin.
- **Hạt đất nhẹ và không đều.** Ở bản góc thử, vân đất giữa sân đều và nổi quá: lần này giữa sân và giữa đường phải êm, biến đổi chậm.
- **Nền rừng nhiều tầng sắc độ** (mùn, lá mục, rêu loang), khác rõ với đất nện của đường.
- **Không lặp hoa văn:** các mảng cỏ lớn (gần nửa tấm là cỏ dày) phải có biến đổi chậm về sắc độ và mật độ. Không nhóm đá hay khóm cỏ giống hệt nhau xuất hiện nhiều lần.
- **Nước:** tĩnh và êm, vệt sáng thưa, không đều. Chuyển động do game làm.
- **Độ đọc:** chỗ đi được sáng hơn chỗ chặn, nhìn bản đen trắng thu nhỏ vẫn thấy đường và cổ lối. Nền kém tương phản và kém bão hòa hơn đội và quái.
- **Màu và không khí:** mốc đất `#866a68` `#655052` `#967876`. Rừng sâu đang bị đe dọa, không phải đồng cỏ nắng vui, cũng không phải đêm.
- Vẽ tay mềm. Không ảnh chụp, không 3D bóng, không pixel art.
- **Bản quyền:** thiết kế gốc, không bắt chước game, phim, họa sĩ hay thương hiệu nào.

## Xuất ảnh

1. Tạo ảnh tỷ lệ 16:9, **cỡ lớn nhất công cụ cho phép** (map này lớn, cỡ ảnh rất quan trọng). Ghi lại cỡ gốc thật nhận được. Nếu ảnh trả về không đúng 16:9, cắt bớt viền cho đúng tỷ lệ, không kéo méo.
2. Chọn lần tốt nhất, lưu bản gốc: `nen-rung-sau/chon/nen-goc.png`.
3. Phóng bản đã chọn lên **4096 × 2304** (64 px mỗi ô) bằng Lanczos, làm nét nhẹ (unsharp bán kính 1,2, cường độ 40%): `nen-rung-sau/chon/nen-4096.png`. Ghi rõ đây là ảnh phóng và hệ số phóng.

## Ảnh kiểm (lưu `nen-rung-sau/kiem/`)

| File | Nội dung |
|---|---|
| `luoi-so-do.png` | nền 1920 × 1080, chồng lưới 64 × 36 và **đường biên của các vùng trong sơ đồ** để thấy chỗ lệch |
| `man-choi.png` | cắt từ `nen-4096.png` một vùng **40 × 22,5 ô** quanh cầu lớn rồi thu về 1600 × 900 (đúng cỡ người chơi nhìn thấy), kèm 3 heo từ `public/assets/props/` cao 1,55 ô và nhân vật tạm cao 2,45 ô. Chỉ dùng ảnh có sẵn, không vẽ lại |
| `den-trang-960.png` | bản đen trắng 960 × 540 của cả map |
| `can-canh.png` | 4 vùng của `nen-4096.png` cắt đúng 100%: mép đường gặp cỏ, bờ ao, gờ đất của gò, giữa sân đông |
| `so-sanh.png` | nền mới đặt cạnh nền góc thử `nen-lien/chon/nen-goc.png`, hai ảnh thu về **cùng cỡ một ô** |

Các ảnh kiểm chỉ để xem. Không đưa chi tiết nào từ chúng vào tranh nền.

## Tự chấm: ĐẠT / CHƯA ĐẠT, kèm chỗ cụ thể

1. Nhìn như **một bức tranh liền**: không đường nối, không mảng đa giác, không hoa văn lặp, không mép cắt dán.
2. Không có vật nào trong danh sách cấm.
3. Đúng bố cục, lệch tối đa khoảng 1 ô. Đường chính rộng ít nhất 4,5 ô, đường bắc và nhánh nam ít nhất 4 ô: **đo ở ít nhất 6 lát cắt mỗi đường và ghi số**.
4. Không có chỗ nào trông đi được mà sơ đồ chặn, và ngược lại. Bốn cổ lối (túi dây leo, túi tảng đá, khu ẩn, dốc gò) đều đọc được.
5. Suối và ao liền một dòng; bốn đầu cầu phẳng và thẳng hàng với đường.
6. Đúng góc nhìn 3/4 và hướng sáng; gờ đất có khối nhưng không cao quá 1 ô.
7. Đội nổi rõ trên nền trong `man-choi.png`; đường đọc được ở bản đen trắng.
8. Chất vẽ gần nền góc thử; hạt đất êm hơn, nền rừng nhiều tầng hơn.
9. Độ nét trong `man-choi.png` còn chấp nhận được không (nói thẳng chỗ nhòe).

Tự chấm không phải chủ dự án duyệt; đừng ghi "đã duyệt".

## Báo cáo `nen-rung-sau/bao-cao.md`

Nhúng `luoi-so-do.png`, `man-choi.png`, `so-sanh.png`, `can-canh.png`; bảng tự chấm; số lần tạo và lý do chọn; **cỡ ảnh gốc thật và hệ số phóng**; những chỗ còn kém nền góc thử và chỗ lệch sơ đồ (ghi thẳng, kể cả khi bạn chấm đạt).

**DỪNG.** Không vẽ cầu, cây hay bất kỳ lớp nào khác. Không ghép thử asset. Không làm mặt nạ đi được và tọa độ.
