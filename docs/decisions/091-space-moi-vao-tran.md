# 091 — Adventure: đến sát quái, bấm Space mới vào trận

2026-11-28. Chủ dự án yêu cầu. Thay phần "chạm mới đánh" trước đây.

- Đi vào vùng chạm của nhóm quái **không còn tự vào trận**. Khi đội ở trong vùng đó, dòng gợi ý hiện "Giao chiến: <tên quái>"; bấm Space (hoặc phím "tương tác") mới vào trận.
- Vùng chạm giữ nguyên (`logic/touch.ts`): quái ngủ vẫn phải đến gần hơn, quái lớn tính từ mép thân. Nhiều nhóm cùng trong tầm: chọn nhóm gần nhất. Vừa có quái vừa có vật trong tầm: quái được ưu tiên.
- Rương Giả còn đội lốt rương hiện gợi ý "Mở rương báu"; bấm Space là vào trận.
- Quái không chặn đường, nên người chơi có thể đi ngang qua mọi nhóm mà không đánh. Lối ra khóa theo kẻ canh vẫn phải hạ kẻ canh mới mở.
- Không đổi save, luật trận, thời gian ân hạn (`explore.graceMs`: trong lúc đó chưa đánh được).
