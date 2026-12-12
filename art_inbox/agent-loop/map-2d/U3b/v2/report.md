# U3b v2 — báo cáo coder (Chỉ đạo ghi từ hand-back)
HEAD bca752db trước và sau chụp. Lượt đầy đủ RTX 20/20 PASS. Tự kiểm tsc, eslint, guard, vitest 70/70 OK.
Sửa: devMap2d.ts (ẩn ví/cấp, thẻ đội, bảng phải; H bật lại; đóng thì gỡ; nút Ra Sảnh / Vật phẩm / Menu giữ nguyên); pilotScene (chỗ mở đủ đội); packView (nền phẳng ngoài chữ nhật gói); scripts map2dPilot{,Kit,Save,View}.ts; README. walker.ts không sửa.
Reviewer v1: #1 HUD ✅ (chưa thử mở panel khi pilot mở) · #2/#3 P1 đội + 3 heo trọn khung (mép trái nhất x=12, hộp gồm viền trong suốt), chỗ mở dời x=120 → 211 · #4 bỏ CSS của script · #5 P4 rương trọn, không heo đè (hộp heo trên vượt mép 3 px viền trong) · #6 P7 ngoài gói 0/1254 điểm khác màu nền · #7 C6 4045 request, 0 file pilot; diffCell 0.088/0.090 ≤ 0.125; diff trung bình khi F8 0.0061/0.0059 HƠI CAO hơn nhiễu 0.0030–0.0049 (mắt chỉ thấy hạt / chuyển động) · #8 RTX 5 lượt đảo thứ tự: pilot 144–144.4 fps, worst 7.5–7.8 ms, 0 khung > 25 ms; AMD 144.2 / 7.8. Khung chậm v1 không lặp lại, chưa rõ nguyên nhân.
C2–C5, C7–C9, C12 ✅. C10 ✅ theo tiêu chí mới (chỉ còn 2 URL FXAA; bỏ DEV thì thêm 2 chuỗi). C13 để checker. Electron không đo.

## reviewer
ĐIỂM: 7 / 10 — KHÔNG ĐẠT (cần > 7,5). TC1 1,5 · TC2 1,5 · TC3 1 (ảnh tĩnh, trần 1,5; nước, cây đứng yên) · TC4 1,5 · TC5 1,5. Sàn đạt (không tiêu chí < 1, TC2 >= 1,5), chỉ thiếu tổng.
Kiểm: B2#1 ✅ ảnh (3 heo trọn, HUD đi đường ẩn; riêng "không ẩn menu/panel" CHƯA có bằng chứng) | #2 ✅ | #3 ✅ | #4 ✅ rương thấy trọn | #5 ✅ | #6 ✅ | C1 ⚠ (mục panel) | C2–C13 ✅ (theo log; C13 theo checker 216/216 file, 2730 test; wc <= 300; C10 theo tiêu chí mới)
Lỗi v1: 1 ✅ · 2 ✅ · 3 ✅ (run_high 20/20) · 4 ✅ theo design mới · 5 ✅ (p5–p7 cùng trạng thái HUD với p1–p4) · 6 ✅ · 7 ✅ (p7 dải ngoài gói phẳng, 0/1254 điểm khác nền) · 8 ❌ còn (không chặn) · 9 ✅ không tái hiện (RTX run_high + 4 lượt đảo thứ tự worst 7,5–7,9; AMD 7,8); nguyên nhân v1 chưa rõ.
Không còn lỗi chặn việc chủ dự án xem map.
C6 (đo lại, 2 lượt): F8 không đổi khung. Đội nhịp 2 pha, ếch phập phồng; n6->n7 khác pha nên diff TB cao hơn nhiễu cặp liền kề. n7 vs n1 TB 0,0048/0,0051, trong khoảng nhiễu. Điểm ảnh của n7 khác MỌI khung trước F8: 1024/1159; cùng phép đo cho từng khung trước F8: 1162–2779 và 1127–2895.
Còn lại (không chặn xem map):
1. [giữ TC1, TC2 ở 1,5] p2_behind: trong 3 heo chỉ nhận ra khoảng 1 đầu heo + mảnh heo thứ hai, còn lại khuất sau tán/cây nhỏ không mờ; ảnh xám đội trưởng cũng nhạt. p3_front: heo giữa bị cây nhỏ che một phần. t2 cũng che. Sửa cho cả đội sẽ lệch B2#6 (faded bằng trang thử): cần designer quyết (mờ theo cả đội ở cả hai nơi, hoặc viền bóng ở U5).
2. [bằng chứng, C1] Chụp 1 ảnh mở Menu / Vật phẩm khi pilot đang mở: bảng phải hiện.
3. [TC3, TC5] Chưa có dải khung liên tiếp / ghi hình đi bộ: không chấm được chớp, không vượt mức TC3 hiện tại; nước, cây đứng yên (ngoài phạm vi U3).
4. [nhỏ] Nút Ra Sảnh/Vật phẩm/Menu + chuông (x 1356–1588, y 60–190) che rương khu phong ấn ở p3_front (p2 che một phần).
5. [nhỏ] Sói tím chìm nền, rõ nhất ở ảnh xám (tôi tự chuyển xám p7 và vùng p2; đường đi tách rõ khỏi cây/sông). t2/t3 cũng vậy.
6. [nhỏ, script] C6 diff TB nên so n7 với khung gần nhất trong n1..n6 (hoặc đếm điểm ảnh mới), không chỉ cặp n6->n7.
Trần điểm: TC3 giữ 1 thì cần TC1+TC2+TC4+TC5 >= 7, tức nâng 2 nấc nửa điểm từ hiện tại. Phụ thuộc lỗi 1 (design) và 3 (bằng chứng); sửa vặt không đủ.
Commit: cây làm việc còn file aquarium / tools/admin ngoài đơn vị, đừng commit chung.
