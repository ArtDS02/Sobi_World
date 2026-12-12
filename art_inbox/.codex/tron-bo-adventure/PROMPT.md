# Prompt cho Codex: trọn bộ art Adventure (một lượt)

Bạn là người vẽ art cho Sobi World. Trước khi vẽ bất cứ thứ gì, đọc hết các tài liệu sau (đường dẫn tính từ gốc dự án `E:/AI_Project/Sobi_World/Sobi_World/`):

1. `art_inbox/.codex/tron-bo-adventure/DANH-SACH.md`: mục lục, số lượng.
2. `art_inbox/.codex/tron-bo-adventure/CHUAN-CHUNG.md`: cách vẽ mọi ảnh (map, cảnh quan, dáng map của quái).
3. **Chuẩn map 2D (mẫu Rừng Sâu):** `docs/maps/MAP_2D_STANDARD.md` và `docs/maps/MAP_2D_LESSONS.md`. Map mới không được kém Rừng Sâu; các map phải nối khớp nhau trên `A-map/atlas.png` (luật 12).
4. **Chuẩn chuyển động trận và vòng phép:** `art_inbox/.codex/tron-bo-adventure/C-quai/CHUAN-CHUYEN-DONG.md`, cùng demo và tài liệu gốc mà file đó dẫn tới: `art_inbox/.codex/combat-clip-demo/` (11 hành động × 4 khung, mẫu Tê Tê, vòng phép 9 hệ do game vẽ).
5. Phần quái chiến đấu: `art_inbox/.codex/sobi-monsters/PROMPT.md` và file gói tương ứng (số hành động theo mục 4, không theo bảng 8 tư thế cũ).

Sau đó làm lần lượt các giai đoạn dưới đây.

## Cập nhật 2026-12-06: sơ đồ mới, làm lại ảnh BỊ CHẶN
Lượt trước nhiều tranh nền bị chặn vì sơ đồ có lối ra 2 ô, hầm hẹp, nước ở mép chung lệch nhau. Claude đã sửa bố cục mọi map
(trừ Rừng Sâu): lối ra rộng khoảng 5 ô, đường ≥ 4 ô, nước khớp qua mép chung, và thêm bố cục 23 map mới. `A-map/so-do/`,
`A-map/so-do-kiem/`, `A-map/atlas.png` và mọi `A-map/<map>.md` đã sinh lại.
- Mọi dòng `BỊ CHẶN` / `CHƯA ĐẠT` của giai đoạn 1 trong `TIEN-DO.md`: làm lại từ đầu theo sơ đồ mới (được thêm 3 lần thử
  mới). Ảnh cũ giữ để đối chiếu, không dùng làm nền. Ghi dòng mới, không xóa dòng cũ.
- Ảnh cảnh quan đã ĐẠT (rương, vật mốc Rừng Sâu, phủ khu ẩn Rừng Sâu) giữ nguyên.

## Chỗ được ghi
- `art_inbox/.codex/tron-bo-adventure/ket-qua/` và `TIEN-DO.md` của thư mục này.
- Phần trận đấu ghi theo đường dẫn trong `sobi-monsters/PROMPT.md`.
- Không ghi ở chỗ nào khác, không sửa code, không sửa file mô tả.

## Cách chạy một lượt
- Không dừng chờ chủ dự án duyệt. Tự chấm theo `CHUAN-CHUNG.md`; không bao giờ ghi "đã duyệt".
- Mỗi ảnh thử tối đa 3 lần. Vẫn chưa đạt thì ghi `BỊ CHẶN: <lý do>` vào `TIEN-DO.md` rồi làm ảnh tiếp theo.
- Xong mỗi ảnh thì cập nhật `TIEN-DO.md` ngay. Khi được bảo "tiếp tục", đọc `TIEN-DO.md` và làm tiếp từ ảnh chưa xong, không làm lại ảnh đã xong.
- Bản quyền: mọi hình dáng, tên gọi và chi tiết phải là thiết kế gốc. Không giống nhân vật, sinh vật, sản phẩm hay thương hiệu của bên thứ ba.

## Giai đoạn
1. **Tranh nền map cũ** (`A-map/<map_id>.md`, luôn kèm sơ đồ trong `A-map/so-do/`). Rừng Sâu đã chốt, không vẽ lại. Các lối đi phải khớp với map bên cạnh như trong `A-map/atlas.png`.
   - Thứ tự: falls, edge, heart, hollow, marsh, foot, pass, beach, peak, reef, cove, gate, hall, sanctum.
   - Sau đó đến các map dưới đất: mine, tunnels, crypt.
2. **Cảnh quan**: các file `B-canh-quan/RUNG.md`, `NUI.md`, `TAN-TICH.md`, `BIEN.md`, rồi `CHUNG.md`. Mỗi bộ dùng tranh nền đã vẽ của khu làm chuẩn màu. Ngay sau đó: tranh khóa phong cách và bộ cảnh quan của Thành Chìm, Hang Xoáy Nước, Xưởng Tượng (`D-khu-moi/KHU-MOI.md` §1–§2).
3. **Dáng map của quái khu cũ** đã có MASTER: `C-quai/QUAI.md` §2, theo `CHUAN-CHUNG.md` §8.
4. **Bộ trận**: `C-quai/QUAI.md` §1a cho bốn con khu cũ, rồi §1b (bổ sung khung cho con đã có 8 tư thế). Mọi bộ trận theo `C-quai/CHUAN-CHUYEN-DONG.md`: 11 hành động × 4 khung, không vẽ vòng phép vào ảnh.
5. **Khu mới**: `D-khu-moi/KHU-MOI.md` §4, từng khu: tranh khóa phong cách → nền trận gói E → bộ trận các con của khu → dáng map → bộ cảnh quan.
6. **Tranh nền 23 map mới** (`A-map/<map>.md` có ghi "Map mới, bố cục nháp"): sau khi tranh khóa phong cách của khu đó
   đạt (giai đoạn 5). Thứ tự: Thành Chìm, Hang Xoáy Nước, Xưởng Tượng; rồi từng khu Đảo Mai Rùa → Đỉnh Giông Trôi →
   Thung Lũng Không Ngủ → Thành Đèn Tắt, mỗi khu theo thứ tự map đầu → giữa → trùm → bí mật → thử thách. Khớp mép theo
   map hàng xóm đã vẽ như giai đoạn 1.
7. **Hồi cuối**: Khoảng Lặng, The Hollow, nền trận gói F, chimera (gói 09), cận vệ và trùm cuối (gói 10), dáng map của chúng.

Mục lục, số lượng: `DANH-SACH.md`.

## Báo cáo cuối
Ghi vào `ket-qua/BAO-CAO.md`:
- danh sách ảnh đã xong, kèm điểm tự chấm;
- danh sách ảnh bị chặn, kèm lý do;
- chỗ nào lối đi trên tranh lệch khỏi sơ đồ.
