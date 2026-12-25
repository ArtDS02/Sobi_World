# 066 — Style layout mềm, không đế (duyệt ở Garden)

Ngày: 2026-11-26. Chủ dự án duyệt trên bản chạy thử Garden (nhánh `garden-style-trial`).

## Bối cảnh
Công trình và đồ trong cảnh trông cắt ghép trên nền: viền nâu đậm, đế cỏ / đất vẽ liền, gỗ sẫm hơn nền, bóng bầu dục
không khớp hình.

## Quyết định
Áp dụng cho công trình, môi trường và các thành phần trong layout (thay phần "viền nâu đậm theo Sobi Farm" của
decision 022 cho nhóm này). Heo, cá, nhân vật, quái, icon, UI, hiệu ứng chưa đổi.

- Viền mảnh, mềm, bằng bản sẫm của màu vật thể; màu sáng, ấm, ánh sáng từ trên bên trái, khớp nền.
- Không đế cỏ / đất / mây vẽ liền dưới vật.
- Bóng làm bằng code, bám theo đường chân của vật (`src/ui/world/contactShadow.ts`).
- Cây trồng: ảnh chỉ có cây, đất do ô cung cấp; đặt theo điểm gốc (`src/ui/world/plantFoot.ts`). Giữ màu rõ để đọc được
  trạng thái.
- Garden: ô lớn hơn 25% (`plotScale` 1), lưới `x 446, y 274, bước 174 × 88`. Cây chỉ đung đưa, không phóng to thu nhỏ.
- Cách làm ảnh: Codex **sửa từ ảnh đã duyệt**, lưu ở `art_inbox/.codex/`; brief mẫu trong `style-pilot/`.

- Bóng của cây (chủ dự án chốt): luôn nằm ở **tâm lòng đất** của ô, dẹt 2:1, chỉ đổi bề rộng theo cây và không chạm viền;
  cây đứng trên tâm bóng. Không đặt bóng chạy theo chân cây.

## Còn phải làm
- Vòi tưới cấp 2–5 đã theo chuẩn này. Vị trí lùi 40 px so với tâm cũ để tránh nút Garden và điểm phun lấy theo đầu vòi riêng của mỗi cấp.
- Ô khóa đã cùng kích thước khuôn thường, dùng màu đất xanh be và cỏ dại để nhận ra.
- Garden đã đồng bộ chín khuôn và tám bộ công trình theo mẫu. Tâm lòng đất đo riêng trên từng khuôn. Tinh Tú dùng công trình thường với tint đêm.
- Cảnh Garden theo bậc đang tắt. Gà kem và vịt đã vào cảnh, hai ID gà nâu/trắng cần xác định cảnh dùng.
- Cloud, Aquarium và Sảnh đã có các đợt áp dụng trong nhật ký `docs/PROGRESS.md`. Các bộ mới cần chủ dự án duyệt.
- Cập nhật `asset/GAME_ART_DIRECTION.md` và các prompt batch cũ còn yêu cầu viền đậm / đế.
