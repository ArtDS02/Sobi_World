# Adventure · Đợt 07 · 19/12/2026

## ✅ Đã làm

Chuyển định dạng cả 81 bộ. Không thêm gameplay cho 48 bộ dự phòng. Giữ PNG gốc trong art_inbox. Dừng map sau 7 lượt. Chưa hoàn thiện toàn gói.

|Nhóm|Tích hợp|Khóa theo lệnh chủ|Dừng chờ chủ|
|---|---:|---:|---:|
|A|0 → 0|6 → 6|35 → 35|
|B|0 → 0|5 → 5|36 → 36|
|C|0 → 0|1 → 1|8 → 8|
|D|0 → 0|0 → 0|415 → 415|
|E|0 → 0|1 → 1|112 → 112|
|F|33 → 33|8 → 56|48 → 0|
|G|0 → 0|0 → 0|81 → 81|
|H|33 → 33|0 → 48|48 → 0|
|I|0 → 0|0 → 0|10 → 10|
|J|0 → 0|0 → 0|30 → 30|
|K|0 → 0|0 → 0|2 → 2|
|L|0 → 0|0 → 0|16 → 16|
|M|0 → 0|0 → 0|10 → 10|
|N|0 → 0|0 → 0|3 → 3|
|Tổng|66 → 66|21 → 117|854 → 758|

96 ID chuyển từ chờ sang khóa gồm 48 cặp F/H. Khóa phần thêm vào gameplay theo quyết định 4. [Từng ID](kiem/phu-thuoc.json) · [Quyết định](QUYET-DINH.txt).

## 📁 File thay đổi chính

- [So PNG và WebP trước khi thay](nen/vien/SO.md) · [Trận sau khi thay](nen/sau/soi.jpg) · [SHA PNG](nen/nguon.json) · [SHA WebP](nen/goi.json).
- public/assets/props/combat/adventure và manifest. Hai bộ kiểm tra ở src/core/assets/manifestSchema.ts và scripts/assets/check.ts chỉ mở WebP cho khung trận Adventure. Không sửa dữ liệu chơi, save hay map thật.
- [M5 và từng prompt nguyên văn](map/M5.md) · [Sổ cổng](kiem/cong-kiem.json) · [Mốc](../TRANG-THAI.md). Mốc cha ea5d1fa8 trên ui-popup-standard, U8.2 chỉ đọc bc1730b4. Commit đợt này tra bằng git log -1 -- đường dẫn báo cáo.

## 🧪 Đã kiểm tra

- 3.848 tệp, từ 1.023.544.926 xuống 228.397.132 byte, giảm 795.147.794 byte, khoảng 77,7%. Không tính dung lượng lịch sử Git và bản sao. [Đối chiếu](nen/doi-chieu.json).
- Trước khi thay, sáu loài ở 1920 × 1080 trên cùng khung nghỉ. Không thấy lỗi viền hay mất chi tiết rõ ở cỡ chơi. Màu vàng của Rêu Con dịu nhẹ. Sau thay, kiểm nghỉ, tung chiêu, trúng đòn và [điểm phát](nen/sau/ket-qua-6.json). Kế thừa 37 pha cho 33 địch ở đợt 06. Không suy rộng 6 mẫu sang mọi tư thế của 81 loài.
- [Check](kiem/check-g8.log) 235 tệp, 2.899 bài đạt. [Release](kiem/release.log) đạt. [E2E Adventure](kiem/e2e-schema.log) 2/2. [Rà nhận diện](kiem/ip.json) không phát hiện nghi vấn mới trong phạm vi Adventure. Không thêm nguồn ngoài.
- Dùng 7 lượt đợt 07, Chân Núi 1, Bãi 3, Vịnh 3. Từ Bổ sung 1 là 11 lượt, gồm 10 U9 và 1 Kỵ Sĩ. Giữ lịch sử 10 U8.2 và 13 ngoại lệ đã đóng. Không còn lượt đủ điều kiện dùng ngay. Các ID sau G6 chưa mở.

## ⚠️ Vấn đề / quyết định đã tự đưa ra

1. M5 0/3. Không duyệt Vịnh vì người chơi có thể đâm vào ô cát trống cạnh NPC. Bãi thiếu rộng cạnh vũng nhỏ. Chân Núi thiếu rộng gần nham và đầu cầu. Không ghi lưới thử vào maps.json.
2. Đã sửa lỗi kiểm định dạng và lỗi nạp manifest sau đổi WebP. Giới hạn thay đổi vào các khung trận. Lưu PNG gốc ở kho nguồn và giữ bản sao cục bộ ngoài commit.
3. Chưa nghiệm thu G6–G7, cảnh đích, lớp vật, FPS map và tám nền chưa có khu chơi. Không mở lại các mục đã khóa. Không đụng -1.json, không đẩy lên máy chủ, không viết lại lịch sử.

## 👉 Chủ dự án cần kiểm tra

[M5](map/M5.md) khoảng 3 phút. Đề xuất thêm 1 lượt cho từng ca, ưu tiên Vịnh và Chân Núi. Không cần xuất phiếu JSON.

## ➡️ Bước tiếp theo

Chờ quyết định cấp lượt. Mỗi lượt phải qua cổng và ghi sổ trước. Chỉ mở lô từ 2/3 ca đạt.
