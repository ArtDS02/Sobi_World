# 094 — Map Adventure chuyển sang 2D nhiều lớp (làm Rừng Sâu trước)

> Từ 2026-12-25 map 2D nhiều lớp là mặc định trong game: xem decision 106.

Ngày: 2026-11-28 · Trạng thái: **hướng đã duyệt** — chủ dự án đi thử góc Rừng Sâu trên `tools/map2d/trial.html`, trả lời
"Đủ tốt, làm tiếp" cho câu hỏi viết decision và đưa vào map thật. Phạm vi từng bước ở mục "Còn chờ".

## Bối cảnh
- 064 / 065 đưa 6 map Rừng sang diorama 2.5D. `ADVENTURE_STORY_MAP_PROPOSAL.md` §6, §9 đề xuất map 2D nhiều lớp và đòi
  một bài thử; chủ dự án đánh giá bản ghép đẹp hơn 2.5D, rồi duyệt bản đi thử.
- Bài thử đã kiểm: đi lại (`stepCharacter`), sắp theo chân, vật che đội mờ đi, khu ẩn, phong ấn; 144 FPS (trần màn) trong
  Chrome ngầm, AMD Radeon tích hợp. **Chưa kiểm:** Electron, bản đóng gói, gặp quái, rương, dữ liệu map thật.

## Quyết định
1. Hướng đi của map Adventure là **2D nhiều lớp**, thay hướng 2.5D của 064 / 065 **khi từng map đã được chấp nhận**.
2. **Mặt đất là một tranh liền**; cấm ghép từ ô ảnh đất hay đoạn viền (chủ dự án chốt). Vật sát đất, vật đứng, trên đầu,
   lớp phủ khu ẩn là ảnh riêng. Cách làm và danh sách kiểm: `docs/maps/MAP_2D_LESSONS.md`.
3. Mọi asset đặt lên map qua bước đồng bộ tông (`scripts/art/map2d/tone.py`). Quái có dáng riêng cho map.
4. Thứ tự theo proposal §9.1: làm trọn **Rừng Sâu** (`map_forest_deep`), đo hiệu năng, độ lặp và công dựng, rồi mới làm
   map khác.
5. **Trong lúc làm, 2.5D và 2D cổ điển vẫn chạy.** Không xóa renderer, asset hay cài đặt cũ cho tới khi chủ dự án chấp
   nhận map 2D tương ứng.
6. Gameplay và save không đổi vì bộ vẽ: giữ id map và đối tượng, số lượng, loại, hành vi (định hướng map §11).
   Nếu bố cục mới cần xử lý save (sương mù khám phá, vị trí đang đứng) thì có test với bản sao save, không đụng save thật.

## Quan hệ với decision khác
- **064 / 065:** vẫn đang hiệu lực cho các map chưa có bản 2D được chấp nhận.
- **093:** quy cách chỗ đứng và phong ấn giữ nguyên; luật canh giữ là việc gameplay riêng, chưa nằm trong decision này.
- **046:** nền tranh liền (`map.scene`) và camera hiện tại là chỗ nối dự kiến, chưa kiểm là đủ.
- **048:** mọi thiết kế gốc; art mới phải rà bản quyền trước khi vào bản ship (bộ thử mới soát bằng mắt).

## Đã chốt thêm (2026-11-28)
- Đưa vào game thật bằng cách **làm trọn Rừng Sâu** (64 × 36), không đưa riêng góc thử.

## Còn chờ chủ dự án
- Phong cách heo đội và nhân vật chính (còn lệch với map); quái quay hai hướng.
