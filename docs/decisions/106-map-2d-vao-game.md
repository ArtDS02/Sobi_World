# 106 — Map 2D nhiều lớp là kiểu bản đồ mặc định (18 map đã phát hành)

Ngày: 2026-12-25. Chủ dự án: "Đưa vào game".

## Quyết định
1. 18 map của Rừng, Núi, Tàn Tích, Bờ Biển vẽ bằng gói 2D nhiều lớp trong bản game thật, không cần cờ dev.
2. Cài đặt → Kiểu bản đồ: "Tranh vẽ (mới)" (mặc định), "Mô hình nổi (khu Rừng)", "2D cổ điển". Giá trị cũ `diorama` trong cài đặt đã lưu
   được đọc thành mặc định mới, vì trước đây nó là mặc định chứ không phải lựa chọn riêng. Save người chơi không đổi.
3. Gói nằm ở `public/assets/maps2d/<id>/` (`scene.json` + `pictures.bin`), tổng khoảng 57 MB, tạo bằng
   `npx tsx scripts/maps/shipMap2d.ts` từ bản duyệt trong `art_inbox`. Không sửa tay. Gói hỏng hoặc thiếu ảnh thì map đó vẽ kiểu cổ điển.
4. 23 map còn lại (4 khu mới và 3 nhánh phụ) **vẫn ẩn** theo decision 101: mở chúng cần duyệt riêng, kiểm cân bằng và tương thích save.
   **Đã mở ở decision 107**: nay cả 41 map vẽ bằng tranh, tổng 108 MB.

## Khựng khi vào map
Lần đầu dựng map, trình điều khiển đồ họa biên dịch shader làm đứng game 2,3–5,8 giây. `shaderPrecompile.ts` biên dịch trước ở nền từ
lúc ở Sảnh (`warmPaintedMaps`). Sau khi sửa: dựng map khoảng 0,1 giây. Vào map trước khi biên dịch xong thì thấy nền tối vài giây.

## Chưa kiểm
Máy có card đồ họa yếu, bản cài Electron. Lỗi sập khi thử còn mở (`docs/maps/LOI_SAP_MAP_2D.md`): chưa đóng bản phát hành khi chưa rõ.
