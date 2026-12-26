# 094 · V6 R4: lớp dàn dựng chung và vẽ lại trên bộ phần đã duyệt

Ngày: 2026-12-18. Thay phần cách dựng của decision 093 (phạm vi và việc chưa gắn vào combat giữ nguyên).

**Bối cảnh.** Bản V6 R3 (Codex, 133 skill, 259 khóa) được chủ dự án chấm khoảng 5/10. Có hai nguyên nhân chung: Xưởng chỉ phát một act `vfx3d`, nên không có tư thế, tụ lực, rung, hit-stop hay đích giật; và hiệu ứng dùng hệ vẽ riêng (`v6/paint.ts`, `materials.ts`, `cue.ts`) thay cho bộ phần đã duyệt.

**Lựa chọn.**
1. Mọi khóa V6 nhận kịch bản từ `content/schemas/adventure/v6Stage.ts`. Bậc gồm T0, T2, T3, T4, T4s (tuyệt kỹ hỗ trợ) và tell. Mỗi khóa chỉ có một hit-stop, đặt ở cú trúng cuối, vì hit-stop đóng băng đồng hồ 3D. Bản thay của skill cũ (123–133) lấy act gốc rồi đổi mốc.
2. Hiệu ứng làm lại đặt ở `vfx3d/v6/r4/`, chỉ ghép từ bộ phần đã duyệt và phần chung, rồi đăng ký đè bằng `Object.assign(v6Effects, …)`. Khóa chưa làm lại vẫn chạy bản R3.
3. Nhịp `V6_TRACKS` giữ nguyên.
4. Ngưỡng mỗi khóa là max(7, điểm skill đã duyệt cùng hệ và cùng loại đòn). Tuyệt kỹ và phối hợp cần ≥ 7,5. Mọi khóa còn phải ≥ R3 + 2.

**Lý do.** Sáu skill mẫu (043, 126, 005, 120, 001, 037) đạt 7,0–9,0 theo §7. Chủ dự án duyệt hướng này ngày 2026-12-18 và yêu cầu làm tiếp 127 skill còn lại.

**Quy trình.** Dùng `docs/agent-loop/v6-r4/STATE.md`, mục "Kế hoạch lô".
