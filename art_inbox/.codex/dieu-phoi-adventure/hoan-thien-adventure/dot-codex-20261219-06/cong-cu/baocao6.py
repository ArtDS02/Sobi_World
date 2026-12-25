import sys
from pathlib import Path
R=Path('art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261219-06').resolve()
sys.path.insert(0,str(R/'cong-cu'))
sys.path.insert(1,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *
P=H/'dot-codex-20261219-04'
G=R/'kiem/cong-kiem.json'
T=H/'TRANG-THAI.md'
AUTH='chủ ủy quyền 2026-12-19 (dựa trên kết quả kiểm của Codex)'
R=H/'dot-codex-20261219-06';B=H/'dot-codex-20261219-05';G=R/'kiem/cong-kiem.json'
from moc6 import validate,update
from collections import Counter
validate()
start=json.loads(git('show','953696d6:'+rel(S,Path.cwd())))
end=read(S);assert start.keys()==end.keys()
cols=['đã tích hợp','khóa theo lệnh chủ','dừng, chờ chủ','đã duyệt','đạt kỹ thuật']
table=['|Nhóm|ID|Tích hợp|Khóa|Dừng|Đã duyệt|Đạt kỹ thuật|','|---|---:|---:|---:|---:|---:|---:|']
for group in [*'ABCDEFGHIJKLMN','Tổng']:
 ids=[k for k in start if group=='Tổng' or k.startswith(group+'/')]
 a,b=[Counter(m[k]['trang_thai'] for k in ids) for m in (start,end)]
 assert set(a)<=set(cols) and set(b)<=set(cols[:3])
 table.append('|'+group+'|'+str(len(ids))+'|'+'|'.join(str(a[x])+' → '+str(b[x]) for x in cols)+'|')
print(table[-1])
body="""# Adventure · Đợt 06 · 19/12/2026

## ✅ Đã làm

**Chưa hoàn thiện toàn bộ Adventure.** Đã kiểm 81 bộ, 962 hành động, 3.848 khung và 1.312 điểm phát. Cả 33 mã địch có gameplay đã nối. Chân Núi U9-3 qua cổng tranh, trượt cổng lưới. Dừng nhánh map theo B4. Dung lượng chỉ đo trên bản sao. Không push.

|TABLE|

Trước ở 953696d6 → cuối đợt. Các trạng thái khác đều bằng 0. 66 ID là 33 bộ F và 33 hồ sơ H. 21 khóa gồm 11 khóa kế thừa, 8 nhận diện D02–D09, mẫu Rừng Sâu và Đỉnh Giông Trôi. 854 dừng gồm cả phụ thuộc. Có 145 mục đã duyệt được giữ kết luận trước khi dừng, gồm 96 ID F/H thiếu đối tượng chơi, 8 nền chưa có khu, 32 vật mẫu và 9 dáng chờ nền. 13 hồ sơ M–N đã kiểm kỹ thuật, giữ riêng cho tới khi có đủ cơ sở nghiệm thu và bàn giao cuối. Không tính hồ sơ là tranh trong game.

- `5895d1f2` chỉnh cỡ, bảng máu, khung chờ và điểm phát trận thật cho 32 loài.
- `bc108884` nhận 8 khung, 2 hồ sơ và 3 điểm phát đã sửa. Đóng 5 hành động cuối.
- `abcd02ba` nối Thầy Tế Bóng Tối, kiểm riêng Lư Xích và Gương Méo. Gói này thêm 128 khung.
- Commit chứa báo cáo này ghi QĐ3, QĐ6 và kết quả kiểm cuối trên nhánh ui-popup-standard.

## 📁 File thay đổi chính

[Trận thật, 37 pha](tran/TRAN.html) · [111 ảnh mới và 37 ảnh cũ, SHA từng ảnh](tran/do.json) · [8 bản sửa và sao lưu](tran/sua4/ke-hoach.json) · [sân thử ba bộ](tran/bo4/san.jpg) · [M5 và lưới](map/M5.md) · [dung lượng và ảnh so](nen/QD6.md).

[Sổ 941 ID](../so-trang-thai.json) · [lý do và trạng thái từng ID](kiem/phu-thuoc.json) · [trạng thái và mốc](../TRANG-THAI.md) · [lượt](../so-luot.json) · [cổng](kiem/cong-kiem.json) · [quyết định 098](../../../../../docs/decisions/098-adventure-kiem-tranh-va-tran.md) · [bài học §6](../../../../../docs/maps/MAP_2D_LESSONS.md).

## 🧪 Đã kiểm tra

- [Mốc](kiem/moc.md) 119/119 SHA và U8.2 bc1730b4 sạch. [Check](kiem/check-g8.log) 2.899 bài trong 235 tệp, [assets:release](kiem/release.log) đạt, [build](kiem/build-bo4.log) và [E2E Adventure](kiem/e2e-bo4.log) qua 2/2. Kiểm SHA đủ 3.848 tệp phát hành. Không nhận 356 tệp ngoài hồ sơ.
- QĐ5 dùng Electron dev 1920 × 1080, dữ liệu tạm, một địch và heo tăng HP trong RAM, chọn lượt và gọi logic trận thật. FPS lúc ra lệnh tới tung chiêu trên máy thử 132,89–144,09, trung vị 141,45. Không có lần quay lại rối cũ sau khi khung sẵn sàng trong mẫu đo. Sai số điểm phát < 0,000069 px. Hiệu ứng trúng đích vẫn bám mục tiêu. Có lúc đầu cánh Ưng Vách Đá đi sau thanh lượt khi bổ nhào. Không suy rộng FPS ra máy yếu.
- QĐ4 kiểm 26 mốc dương của thuật toán neo, không đổi thuật toán. Sửa tay theo danh sách trên bản sao, không gắn nhãn A. Lư Xích cast 3 bỏ chấm mờ tách thân từ y452, alpha tối đa 44, dịch xuống 43 px và dời điểm phát. Thầy Tế cast 3 dịch phải 10 px theo chân thật vì rìa áo rộng, hurt 1/4 và ultimate 4 dịch 44/45/45 px. Gương Méo hurt 1/3/4 dịch 56/43/61 px. Ghi [dải hai nền](tran/sua4/shadow_priest/cast.jpg), [dải phát](tran/sua4/timeline.jpg) và [nhật ký phát](tran/sua4/t9.json) ba vòng 8 và 4 fps. Đối chiếu PIL và NumPy. T9 đủ 962/962 tính cả kết quả đợt 05.
- QĐ3 kiểm 19 tranh, không dùng lượt. [M5](map/M5.md) 0/3. [Đi thử logic](map/b3b/di.json) không có đích thiếu sau khi xét ô kề, 4.122 tình huống vị trí cũ hợp lệ sau xử lý. Bản sao atlas không có lỗi mới. Không ghi vào maps.json, không thay save.
- QĐ6 đo đủ 3.720 ảnh ở mốc đầu. Từ 944,29 MiB còn 918,13 MiB với PNG tối ưu, 835,66 MiB với giảm cỡ có chọn lọc, 210,61 MiB với WebP 90. Tách 31,84 MiB của gói mới. [Ảnh so](nen/game6/so.png) và [timing](nen/game6/timing.json) trên 168 ảnh của 3 loài.
- [Rà nhận diện](kiem/ip.json) 425 tệp hoặc phần liên quan, 941 tên, 81 bộ prompt, ảnh đã kiểm và phần sửa. Không thấy nghi vấn mới trong phạm vi Adventure. Không thêm âm thanh, font hoặc thư viện phát hành. Chưa xác nhận IP toàn dự án vì không rà lại vùng cấm.

## ⚠️ Vấn đề và quyết định

1. **Chặn G6–G7.** Mép tây và nam không đủ 4,5 ô ngay ở cận trên. C20, C21 và C24 trượt. Không lấy bản vẽ thay cho phép đo lưới. Chưa nghiệm thu N1–N16 trong game, lớp và tông vật trên cảnh đích. Bản game hiện có lối ra khác atlas, thay riêng terrain gây 3 lỗi lối ra.
2. **Chưa có gameplay.** 48 loài chỉ chạy BattleScene cô lập, 8 nền trận mới kiểm tĩnh. Không thêm nội dung chơi để hợp thức hóa tranh.
3. **Đã sửa trong trận.** Cỡ trùm, nguồn 3D, đợi tải và bảng máu đã kiểm lại. Không sửa hành vi kỹ năng hoặc save. QĐ6 chưa đổi định dạng hay kích thước trong game.
4. **Lượt đợt 06 bằng 0 cho mọi ID.** Không đổi prompt. Từ Bổ sung 1 có 4 lượt gồm Chân Núi U9 3/3 và Kỵ Sĩ thêm 1, tổng 2/3 đã nhận. Bãi và Vịnh còn 3 mỗi ca chưa mở. Giữ 10 lượt U8.2 cũ, 13 ngoại lệ đóng. Không có lượt nào đủ điều kiện dùng ngay.

## 👉 Chủ dự án cần kiểm tra

- [QĐ6](nen/QD6.md), khoảng 3 phút. Đề xuất C để tiết kiệm 77,70% dung lượng, giữ PNG nguồn. Trung vị nạp tăng 46,9 → 55,0 ms. Cần chủ quyết định định dạng và cách xử lý lịch sử Git. Chưa push.
- [B3b](map/M5.md), khoảng 2 phút. Đề xuất thêm 1 lượt Chân Núi để nới vào trong ở hai cổ hẹp, giữ biên atlas. Chưa cần thêm lượt hai ca biển. Chưa có đối tượng chơi cho 48 loài và 8 nền. Không cần gửi phiếu JSON.

Khi chơi thử, ưu tiên Thầy Tế lúc tung chiêu, cánh Ưng Vách Đá, chuyển pha Cổ Thụ, Sói Đêm ở hạng đặc biệt, và thoát rồi vào lại trận khi bật giảm chuyển động.

## ➡️ Bước tiếp theo

Giữ PNG, dừng B4 và chưa mở lô map. Khi có quyết định mới, kiểm lại mốc và tiếp tục đúng nhánh được mở. Đợt này chưa đủ điều kiện hoàn tất §0.
"""
if '--ghi' in sys.argv:
 assert '2899 passed' in (R/'kiem/check-g8.log').read_text('utf8') and 'assets:release OK' in (R/'kiem/release.log').read_text('utf8')
 write(R/'BAO-CAO.md',body.replace('|TABLE|','\n'.join(table)))
 update('G8 đã kiểm, chưa xong §0. Báo cáo dot-codex-20261219-06/BAO-CAO.md. Chờ QĐ6, B4 hết lượt Chân Núi và chưa có gameplay cho 48 loài, 8 nền. Không push.',[R/'BAO-CAO.md',R/'kiem/check-g8.log',R/'kiem/release.log'])