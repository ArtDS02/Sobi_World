# 111 — 122 kỹ năng V6 vào game

2026-12-26. Chủ dự án giao gom kỹ năng và hiệu ứng ở nhánh `v6-r4` về bản hiện tại, tự quyết chỗ xung đột và chỗ chưa đẹp.

## Đã làm
- 122 kỹ năng mới dùng được trong trận: 24 riêng, 12 theo lớp, 14 Tuyệt kỹ, 72 của quái. Đối tượng nào mang kỹ năng nào: `content/adventure/{lineages,classes,enemies}.json`.
- Kỹ năng riêng và Tuyệt kỹ đi theo loài (cột `unique` / `ultimate` của loài hoặc cá), ô 1 của dòng giữ nguyên. Mọi kỹ năng cũ vẫn còn ít nhất một loài dùng (`tests/unit/v6Content.test.ts`).
- Cây lớp thêm một nút giữa ở tầng 3 (6 SP) và hai nút ở tầng 4 (8 SP), mỗi nút tối đa cấp 3.
- "Gọi Bạn Trở Về" hồi sinh đồng đội: khi ngắm, dấu ⊗ chỉ hiện trên bạn đã gục; chưa ai gục thì thẻ khóa kèm lý do.
- Dòng `battle_fx.json` của 122 kỹ năng do `scripts/animation/v6Content.ts` sinh từ thẻ V6 (`content/schemas/adventure/v6.ts`) và lớp dàn dựng (`v6Stage.ts`). Đổi thẻ hoặc dàn dựng thì chạy lại, không sửa tay.
- Tuyệt kỹ hỗ trợ của V6 nhận cú dừng `ultimate` và rung 6 như 12 Tuyệt kỹ đã duyệt (ANIM-110, ANIM-129).
- Hiệu ứng bản R3 được phóng 1,25 lần (nhỏ quá: 1,5), cú trúng mạnh hơn và có sóng lan trên đất, lớp tối nền nhẹ đi; Luống Gai Ngầm và Lưới Điện Rò vẽ lại.

## Không dùng
- Khóa 123–133 là bản vẽ khác của 11 kỹ năng đã duyệt: giữ bản đã duyệt, bản mới chỉ có trong Battle Lab.
- Khóa `_plus`, `_tell`, `_proc` chưa gắn vào luật trận, chỉ có trong Battle Lab.

## Cân bằng
Quái có thêm lựa chọn thì tự mạnh lên (ít phải đánh thường), nên đòn mới của quái nhẹ hơn thiết kế gốc: lực × 0,67 (chiêu lớn × 0,78), tỉ lệ gây trạng thái × 0,65, máu hồi và khiên × 0,6, chiêu hỗ trợ hồi chiêu thêm 2 lượt.

`npm run sim:adventure`, đường đi hợp lý, cả chuyến thắng %. "Trước" 40 chuyến, "nay" 25 chuyến, nên lệch vài điểm là nhiễu. Mô phỏng chỉ dùng kỹ năng của dòng, không tính kỹ năng theo loài, nên phần mạnh thêm của người chơi chưa vào bảng.

| Khu, đội | Trước | Nay |
|---|---|---|
| Rừng cấp 6, đỡ + đánh + hỗ trợ | 97,5 | 100 |
| Rừng cấp 6, bộ ba khởi đầu | 100 | 100 |
| Thành Đèn Tắt cấp 30, đỡ + đánh + hỗ trợ | 47,5 | 80 |
| Thành Đèn Tắt cấp 30, bộ ba khởi đầu | 100 | 80 |
| Thành Đèn Tắt cấp 28, bộ ba khởi đầu | 97,5 | 84 |

Quét sạch mọi bầy ở khu cuối khó hơn rõ: bộ ba khởi đầu cấp 30 từ 97,5 xuống 16. Muốn nhẹ lại thì hạ hệ số lực trên trong `skills.json`.
