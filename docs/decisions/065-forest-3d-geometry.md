# 065 — Map Rừng dựng bằng hình học 3D code (thay vật dạng thẻ của diorama)

Ngày: 2026-11-20 · Trạng thái: **Đã duyệt** — chủ dự án duyệt pilot khung A Bìa Rừng (review 8,0) và decision này ở cổng G1, 2026-11-23; các tạm quyết `design.md` §F' coi như được duyệt; vùng ẩn biến thể A.
Thiết kế: `docs/agent-loop/forest-3d/design.md`. Nghiên cứu: `docs/agent-loop/forest-3d/research.md`.

## Bối cảnh
- Diorama 064 đạt 9,0 ở Bìa Rừng nhưng cây, bụi, đá, nấm, sen là **tranh đứng** (thẻ phẳng nghiêng 26°): nhìn gần vẫn như ảnh dán, bóng lấy từ khối ẩn, phải khoét vòng nhìn xuyên để thấy đội, thiếu ảnh thì ô chặn trống vật.
- Chủ dự án yêu cầu (2026-11-20) dựng lại bằng khối 3D thật, hình ảnh theo tranh Gemini, vị trí theo lưới gameplay.

## Yêu cầu chủ dự án (A–H)
- **A** Dựng toàn bộ map bằng code 3D, dùng lại địa hình diorama.
- **B** Lưới gameplay quyết vị trí; ảnh Gemini quyết hình ảnh. Không đổi luật / save / content gameplay.
- **C** Một nguồn ô chặn (`blockerPlan`); test mặt nạ ↔ vật hai chiều; phím debug lưới ô chặn.
- **D** Vật = khối 3D thật, toon + viền, một nguồn sáng, bóng theo hình, gốc bám đất, gió hình học. Guard cấm môi trường tải PNG / tấm phẳng mang ảnh (trừ nhân vật, quái, VFX).
- **E** Lớp che (covers, decision 045) là lớp phủ 3D đặc 100 %; chỉ khi chân trưởng nhóm vào vùng (đệm 1 ô) mới mờ trong 0,4–0,6 s; hai biến thể (ẩn hẳn / ~15 % + bóng lá); lối vào có gợi ý.
- **F** Đường thường không có gì trong suốt: bỏ `see: true`; luật đặt vật theo camera 52°; test che khuất; giữ bóng viền nhân vật (`xrayMaterial`).
- **G** Heo / quái / nhân vật vẫn 2D: sửa viền (bleed màu, mòn alpha 1 px), bóng đổ thật, chiếu sáng theo cảnh.
- **H** Không xóa asset cũ; 2D cổ điển là đường lùi máy yếu.

## Quyết định (đề xuất)
1. Vật môi trường của map Rừng sinh bằng hình học thủ tục trong `src/areas/adventure/scene/diorama/geo/` (toon 3 bậc + viền vỏ đảo mặt, InstancedMesh, biến thể theo seed ô). Không tải ảnh cho môi trường; guard `forbidden` cho thư mục `geo/`.
2. Vị trí vật chỉ từ `blockerPlan` / `placeFeet` / `marginTrees` (một nguồn); geo luôn dựng được nên không còn ô chặn trống vật.
3. Màu lấy từ đặc tả cảnh đo trên tranh Gemini bằng script (`scripts/art/forest3d/scene_spec.py` → `geo/palette.ts`), không chép tranh vào cảnh.
4. Thấy đội bằng **luật trần chiều cao theo hàng** (vật trước ô đi được 1/2/3 hàng: ≤ 0,7 / 1,9 / 3,2) + test che khuất (≥ 85 % pixel trưởng nhóm) + bóng viền xray; bỏ vòng nhìn xuyên.
5. Lớp che 3D đặc, mờ theo ô chân trưởng nhóm (đệm 1 ô, 0,5 s); **biến thể A (ẩn hẳn, thôi đổ bóng) — chủ dự án chọn 2026-11-23**; biến thể B (~15 % + bóng lá) không dùng. Luật khu ẩn (`findCover`, `coverAt`, `foundSecrets`) giữ nguyên.
6. Sprite đội / quái / rương giữ 2D, sửa viền và đổ bóng theo hình.
7. Đi sau cờ `ViewOpts.geo` (lab trước); bật trong game chỉ sau khi Bìa Rừng hoàn chỉnh được duyệt.

## Quan hệ với decision khác
- **064**: thay phần "cây / đạo cụ là tranh đứng" và luật vòng nhìn xuyên (MAP_SCENE_STANDARD §6.1); **giữ** địa hình, renderer chạy trong game, va chạm theo ô, 2 cài đặt, đường lùi 2D, chuẩn §1, §4, §5, §7, §8 (thêm tiêu chí Khối).
- **017**: ngoại lệ art trước GĐ14 như 064 (chỉ đạo trực tiếp của chủ dự án; hình vẽ bằng code, không art mới từ ngoài).
- **045 / 046**: covers và khu ẩn giữ luật; 046 "lớp che alpha 0 khi đội vào" ứng với biến thể A.
- **048**: mọi hình dáng gốc, không theo nhân vật / thương hiệu bên thứ ba.

## Hệ quả
- Save không đổi, không migration; content không đổi; không dependency mới; không mạng.
- MAP_SCENE_STANDARD cần v1.1 (§3 cột nguồn cây/bụi/đá, §6.1, §8 tiêu chí Khối) — sửa sau khi duyệt.
- Asset tranh cây / bụi / đá cũ giữ cho 2D cổ điển (H); chỉ lưu trữ sau khi cả 6 map + chế độ Nhẹ được duyệt.

## Còn chờ chủ dự án
Xem `design.md` mục F: sửa §6.1; bảng màu tranh vs §3; biến thể vùng ẩn; rương / cổng / vật mốc / thác 3D hay thẻ; nền dùng texture kit; hàng nam bãi trống thành bụi thấp; quái dưới cover; đèn đêm là nguồn sáng thứ hai.
