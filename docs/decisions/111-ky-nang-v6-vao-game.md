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

## Vẽ lại lần hai
- 36 chiêu điểm 6,5 được vẽ lại hoặc làm mạnh hơn: `vfx3d/v6/refined*.ts`, `r4/cometOrbit.ts`. Điểm mới: `docs/animation/vfx3d/SCORES.md`.
- Khối nổ cam và lớp hồng phủ màn hình nằm ở hai màn dùng chung `crit` và `heavy` trong `battle_fx.json`: thay bằng vòng tia, mảnh sáng và viền tối nhẹ.
- Lớp phủ màu và viền tối phủ quá mép màn hình, để camera rung không lộ mép.
- Cá Ngựa Bờm Chớp: màu xanh vàng cùng dấu tia chớp dễ gợi sinh vật của bên thứ ba. Đổi sang thân hồng san hô, mào và bụng ngà, bỏ dấu tia chớp. Dáng, tên và id giữ nguyên.

## Cân bằng
Bản đầu của quyết định này đổ lỗi cho kỹ năng quái là sai. Nguyên nhân chính là người chơi mô phỏng (`autoTree`) dồn điểm vào ba nút mới và bỏ nâng kỹ năng cũ. Nay nó nâng xong tầng 1–3 rồi mới mở tầng 4.

Kỹ năng mới của quái khu cuối cũng nhẹ đi: lực thêm × 0,6–0,86, hồi chiêu thêm 1–4 lượt, tỉ lệ gây trạng thái × 0,6, máu hồi và khiên × 0,4–0,6. Chúng vẫn chiếm 11–27 % lượt đánh của quái theo khu.

`simulateTrips`, 80 chuyến, đồ hiếm, thắng %: đường hợp lý / đánh hết. Lệch khoảng 5–10 điểm là nhiễu. Mô phỏng không tính kỹ năng theo loài của người chơi.

| Khu, cấp, đội | Trước V6 | Nay |
|---|---|---|
| Đèn Tắt 28, khởi đầu | 93,8 / 85 | 95 / 81,3 |
| Đèn Tắt 30, khởi đầu | 96,3 / 97,5 | 95 / 96,3 |
| Đèn Tắt 30, đỡ + đánh + hỗ trợ | 52,5 / 38,8 | 56,3 / 27,5 |
| Mất Ngủ 28, khởi đầu | 37,5 / 36,3 | 42,5 / 32,5 |
| Mất Ngủ 30, khởi đầu | 37,5 / 35 | 36,3 / 41,3 |
| Mất Ngủ 30, đỡ + đánh + hỗ trợ | 80 / 61 | 65 / 61,3 |
| Đảo Rùa 22, khởi đầu | 100 / 100 | 93,8 / 96,3 |
| Đảo Rùa 22, đỡ + đánh + hỗ trợ | 35 / 22,5 | 17,5 / 7,5 |
| Đảo Rùa 28, khởi đầu | 100 / 100 | 100 / 100 |

Đội đỡ + đánh + hỗ trợ vẫn khó hơn trước ở Đảo Rùa 22, Mất Ngủ 30 (đường hợp lý) và Đèn Tắt 30 (đánh hết).
