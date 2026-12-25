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
Q=R;R=H/'dot-codex-20261219-07';G=R/'kiem/cong-kiem.json'
sys.path.insert(0,str(R/'cong-cu'))
from moc7 import validate,update
validate()
p=Path('docs/PROGRESS.md');a=Path('docs/ASSET_TODO.md');d=Path('docs/decisions/099-adventure-webp-va-luoi.md');assert not d.exists()
def change(f,start,s):
 b=f.read_bytes();row=next(t for t in b.splitlines() if t.startswith(start.encode()))
 assert b.count(row)==1
 new=b.replace(row,s.encode())
 with f.open('r+b') as stream:assert stream.read()==b;stream.seek(0);stream.write(new);stream.truncate()
change(p,'**Adventure · 19/12/2026**','**Adventure · 19/12/2026** Đã chuyển 3.848 khung của 81 bộ sang WebP 90, lưu PNG gốc trong art_inbox. Giữ 33 địch đang dùng và 48 bộ dự phòng. Ba ca map hết lượt, cả ba trượt lưới B3b. Giữ nguyên map trong game. Xem [quyết định 099](decisions/099-adventure-webp-va-luoi.md).')
change(a,'Đã kiểm 81/81 bộ, 962 hành động','Đã kiểm 81/81 bộ, 962 hành động, 3.848 khung WebP 90 và 1.312 điểm phát. Giữ 33 bộ đang dùng, 48 bộ không thêm gameplay, 8 nền mới duyệt tĩnh. M5 0/3, chưa mở lô map. Chờ xử lý bờ nham, vũng nước và ô chặn Vịnh trước khi kiểm lớp và tông trên nền đích. Xem [đợt 07](../art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261219-07/BAO-CAO.md).')
write(d,"""# 099 · Khung trận Adventure và lưới map · 19/12/2026

Chủ dự án chọn C cho cả 81 bộ, giữ 48 bộ chưa có địch dưới dạng dự phòng. Thay đuôi trong manifest, giữ mã, kích thước, alpha và cơ chế nạp ảnh. Chỉ khung trận tĩnh dưới `props/combat/adventure/` dùng WebP chất lượng 90. PNG gốc được giữ ở `art_inbox/.codex/sobi-monsters/ket-qua/`. Khi xuất lại từ nguồn, kiểm ID, SHA, kênh alpha, viền ở cỡ chơi và kích thước 512 hoặc 1024. Không chuyển ngược WebP sang PNG làm nguồn.

[Đối chiếu trước khi thay](../../art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261219-07/nen/vien/SO.md) gồm 6 loài. Dữ liệu khung đóng gói giảm từ 1.023.544.926 còn 228.397.132 byte. Git vẫn giữ lịch sử và nguồn.

Đã thử nắn trước lượt bổ sung Chân Núi và mở hai ca biển độc lập. Cả ba trượt B3b. Không sửa địa hình chạy thật và không mở G6 khi chưa đạt 2/3. [Số đo M5](../../art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261219-07/map/M5.md).
""")
m=R/'map/M5.md';log=read(L)
rows=[]
for k in ['map_mountain_foot','map_coast_beach','map_coast_cove']:
 key='B/'+k
 for e in log[key]['U9']:
  if R.name not in e['brief']:continue
  f=H/e['bang_chung'];z=read(f.parent/'qd3.json')
  rows.append(f"|[{l[key]['ten']} U9-{e['lan']}]({rel(f,m.parent)})|{z['huong']:.6f}|{z['bien_do']:.6f}|{e['cong']} trượt|[nguyên văn]({rel(H/e['prompt'],m.parent)})|")
write(m,"""# M5 · 0/3 qua cả B3a và B3b

Ghi trước từng lượt và kiểm M1–M3, P3. Các số dưới đây chỉ rút gọn để đọc, kết luận dùng số gốc. Trần cam chỉ áp cho Chân Núi. Tranh biển cũ đã xét lại theo QĐ3. Giữ nguyên 10 lượt U8.2.

|Ca|Nhất hướng|Biên độ|Dừng|Prompt|
|---|---:|---:|---|---|
"""+'\n'.join(rows)+"""

## Phần còn vướng và lượt đề xuất

- **Chân Núi, thêm 1**. [Nắn trước](nan.json) không đủ ở hai cổ hẹp. U9-4 xử lý được hai cổ cũ. [Kiểm lưới](map_mountain_foot/U9-4/b3b/ket.json) vẫn còn 4 lát dưới chuẩn ngay cả ở cận trên. Chỉ đổi khoảng lùi đá quanh nham x38 y17 và đầu cầu x26 y25.
- **Bãi, thêm 1**. U9-3 qua màu và vân. [Nắn](map_coast_beach/U9-3/nan/do.json) giữ tối thiểu 6/10 ô nước, 31 phương án đều còn cổ hẹp. [Đo giao tia](map_coast_beach/U9-3/nan/p3.json) 2,46726483846256 ô giữa mũi đá và vũng. Chỉ lùi mũi đá x45 y20 về phía bắc. Rương trong hốc chỉ tới được sau mở cổng san hô.
- **Vịnh, thêm 1**. Hõm x12–13 y31 theo A1. Bản nắn thứ nhất cho 4,5 ở độ phân giải 32 px/ô nhưng giao tia chỉ 4,488485. Giữ ô (2,1) như cũ cho [bản nắn cuối](map_coast_cove/U9-3/sat/ket.json), 94 ô đổi, 3 mép khớp, C20–C24 đạt. [Kiểm độc lập](map_coast_cove/U9-3/sat/p3.json) tối thiểu 4,762208517530368 ô. [Vùng sát NPC](map_coast_cove/U9-3/sat/co.png) còn ô (34,9) trên nền cát thông suốt, ngay cạnh dải đường và NPC (34,10). Hai mặt nạ cho 100% cát. Chặn gây va vào khoảng trống. Mở làm số lỗ chặn đổi từ 1 về 0. Chỉ nhấn một gờ đá chìm tại đây.

Đề nghị cấp từng lượt và kiểm lại, không bảo đảm trước kết quả. Ưu tiên Vịnh và Chân Núi, chỉ dùng tiếp khi cần. Các bản thử là lưới atlas tạm. Đặt riêng lưới mới vào dữ liệu cũ gây lỗi cửa, không dùng cách đó. Các báo cáo terrain thô có cảnh báo phân loại mặt đất và kiểm rương Rừng Sâu cố định. Đã kiểm thêm bằng luật map thật, atlasCheck, vị trí giả lập và diện tích hai mặt nạ. Không dùng save người chơi. Chưa có nghiệm thu trong game N1–N16 cho ba map.
""")
update('M5 0/3. Hết lượt cả ba, chờ chủ, không mở G6. WebP 81 bộ, 48 bộ dự phòng không thêm gameplay.',[a,d,p,m])