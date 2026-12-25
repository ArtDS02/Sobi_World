# Lỗi sập khi thử map 2D (chưa rõ nguyên nhân)

Trạng thái: **đang mở**, tạm dừng 2026-12-25, làm tiếp buổi khuya. **Chưa đóng bản phát hành khi lỗi này chưa rõ** (chủ dự án, 2026-12-25).

## Hiện tượng
Chrome ngầm báo `Target crashed` / `Page crashed`, trang mất. Thấy 5 lần, đều khi bật "Tranh vẽ":
- 3 lần khi 3 lượt đi map chạy song song, mỗi lượt sập ở map cuối: `map_forest_marsh`, `map_mountain_tunnels`, `map_coast_reef`.
- 2 lần với `_tmpExitCrash.ts` (một trình duyệt), theo các bước dưới.

## Các bước đã làm sập (2 / 2 lần)
1. Save thử: `art_inbox/sao-luu-save/2026-12-25/save-thu-nghiem.json`, chép vào `<S>/m2/saves/save.json` (`<S>` là một thư mục trong thư mục tạm,
   có sẵn `<S>/shots`).
2. Máy chủ thử: `SOBIWORLD_SANDBOX=<S>/m2 PORT=5202 node scripts/dev/sandbox.mjs`.
3. `timeout 60 npx tsx scripts/maps/_tmpExitCrash.ts <S>`: vào Bìa Rừng, qua cổng Bắc sang `map_forest_hollow`, bấm nút menu trên
   HUD, bấm "Cài đặt / Lưu", rồi chờ dòng "Kiểu bản đồ". Dòng đó chưa có trên màn hình (còn phải bấm "Cài đặt" thêm lần nữa), nên kịch bản
   chờ đến khi báo sập.

## Đã thử, không sập
- Cùng đường đi, ngồi ở menu 15 giây và 45 giây, cả "Tranh vẽ" lẫn "2D cổ điển" (`_tmpCrash.ts <S> painted|classic walk`).
- Mở đúng bảng Cài đặt, đổi đủ ba kiểu bản đồ trong map (`_tmpExit.ts`).
- Qua lại hai map 24 lượt trong 38 giây (`_tmpHops.ts`).
- Đi 18/18 map, mỗi map một trình duyệt.

## Đã loại trừ hoặc ít khả năng
- **Rò rỉ JS / DOM**: sau khi ép dọn, số nút (~4.800) và heap (~45 MB) không tăng qua 24 lượt đổi map. Trước khi dọn, số nút tăng đều ở cả hai kiểu.
- **Map mới ngốn bộ nhớ hơn hẳn**: trang 903 MB so với 848 MB, GPU 1.681 MB so với 1.638 MB (`_tmpMem.ts`).
- **Hết ổ đĩa**: C còn 131 GB, E còn 290 GB.
- **Nhật ký Windows** 4 giờ gần nhất: không có mục nào của Chrome hay trình điều khiển đồ họa.

## Nghi vấn, chưa chứng minh
1. **Lệnh thử hết giờ, tự tắt trình duyệt.** Hợp với việc sập ở map cuối của mỗi lượt và ở bước chờ lâu. Chưa chắc: thử với trang trống và
   giới hạn 8 giây thì lệnh dừng mà không in dòng "crashed".
2. **Thiếu bộ nhớ máy.** Lúc đó có game khác chạy (~4,8 GB), bộ nhớ còn cấp được khoảng 4–8 GB. Hai lượt chạy song song sau này còn báo
   `ERR_CACHE_WRITE_FAILURE` ở `map_mountain_pass` (Chrome không ghi được bộ đệm).
3. Hai lần sập ở các bước trên xảy ra sau khi có `shaderPrecompile.ts`; ba lần đầu xảy ra trước đó, nên file này không phải nguyên nhân chung.

4. **Manh mối mới (2026-12-25, khoảng 22:15), nghiêng về nghi vấn 2.** Khi mở 23 map mới: chạy **hai lượt cùng lúc** lúc máy còn khoảng
   3,5 GB bộ nhớ (có game khác, thêm một phiên Claude cũng mở Chrome ngầm) thì 8/8 map sập, ở mọi bước (chờ Sảnh, dựng map, chụp ảnh).
   Ngay sau đó, vẫn mức bộ nhớ ấy nhưng chạy **một lượt**, giới hạn 150 giây: chính các map vừa sập đều đạt. Không phải do nội dung map.
   Nhiều lần sập xảy ra trước khi hết giờ rất lâu, nên nghi vấn 1 không giải thích được các lần này.
   Sau khi chủ dự án tắt game khác, hai lượt cùng lúc lại chạy hết (5 map, 6 lượt vào trận trùm và trại), không sập lần nào.

## Hướng thử tiếp
1. Chạy `_tmpExitCrash.ts` **không có `timeout`**, ghi giờ lúc trang sập: vẫn sập thì loại nghi vấn 1; hết 30 giây chờ mà chỉ báo quá giờ thì
   nghi vấn 1 gần như chắc.
2. Lặp lại 5 lần với "2D cổ điển" (đổi `view: 'm2d'` thành `'classic'` và bỏ các chỗ đọc `window.map2dGame`) để biết lỗi có từ trước không.
3. Chạy khi đã tắt game khác, rồi so với khi máy ít bộ nhớ.
4. Bật nhật ký Chrome (`--enable-logging --v=1`) và thư mục crash dump để có mã thoát thật.
5. Rõ rồi mới thử bản Electron, vì bản cài dùng Electron chứ không dùng Chrome.

## Lưu ý khi đo
- Các file `scripts/maps/_tmp*.ts` chỉ nằm trên máy, không commit. Chúng dùng cổng 5202.
- Đi nhiều map trong một lượt đôi khi mở lại map trước (báo thiếu rương, cổng): `mapId` trong báo cáo là của map trước. Chạy riêng từng map thì đạt.
