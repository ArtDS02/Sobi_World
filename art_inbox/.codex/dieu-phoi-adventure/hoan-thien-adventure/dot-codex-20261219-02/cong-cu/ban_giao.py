from chung import *
from fractions import Fraction as F
import csv
assert len(read(N/'kiem/trang.json'))==4
z=read(L);st=read(S);g=read(K)
with (N/'tran/phan-loai.tsv').open(encoding='utf-8-sig') as fp:
 rows=list(csv.DictReader(fp,delimiter='\t'))
 assert len(rows)==161 and all((N/v['bang_chung']).is_file() for v in rows)
 assert collections.Counter(v['loai'] for v in rows)=={'B':143,'C':4,'D':1,'chưa phân xử':13}
assert sum(x['cong']=='T9' and x['ket_qua']=='chua_kiem' for x in g)==3852
assert not any(x['nguoi_kiem']=='chủ dự án' and x['cong']=='T9' for x in g)
for key,rule,meas,ev in [('G1','đủ đường dẫn và 2 tốc độ, không điền kết luận',[962,3852,356],'kiem/trang.json'),('G2','đối chiếu diff bằng NumPy và hộp alpha','4/4, 0 dịch','tran/soot_cat/do.json'),('G4','kiểm tâm 2×2, cầu, nước, mép bản chấp nhận','13 bản giữ, 2 loại','kiem/u6.json')]:
 g.append(gate(key,ev,'P3','dat',meas,rule,[ev]))
g.append(gate('G2','tran/soot_cat/ho-so-khung.json','P4','dat','chỉ bản sao','chưa nhận, chưa tích hợp',['kiem/trang.json']))
save(K,g)
log='''# Phiên 19/12 · Chờ chủ · chưa đủ §0

✅ **Đã làm**
Kiểm G0, phân xử G1, thử G2, G4 và G5, chuẩn bị sáu tranh cũ của G6. Mốc đầu 98a687a7. Commit db6cc55a gồm mốc và phân xử. Commit kế tiếp trên ui-popup-standard có tiêu đề “art(adventure): lập gói duyệt bộ trận và kiểm ba ca bản đồ”. Tra hash bằng git log, không push. Không thay dữ liệu game.

|Nhóm|Tổng|Tích hợp trước → sau|Khóa trước → sau|Dừng trước → sau|Chờ duyệt hiện tại|
|---|---:|---:|---:|---:|---:|
'''
for key in 'ABCDEFGHIJKLMN':
 v=[x for k,x in st.items() if k.startswith(key+'/')]
 count=lambda field,val:sum(x[field]==val for x in v)
 pair=lambda val:str(count('ban_dau',val))+' → '+str(count('trang_thai',val))
 log+=f"|{key}|{len(v)}|{pair('đã tích hợp')}|{pair('khóa theo lệnh chủ')}|{pair('dừng, chờ chủ')}|{count('trang_thai','chờ duyệt')}|\n"
log+='''|Tổng|941|0 → 0|11 → 11|2 → 7|100|

Trước là sổ G0 quy đổi sang trạng thái mới, sau là cuối phiên. 51 dòng đã duyệt từ sổ cũ giữ phạm vi cũ, gồm nhận diện. 772 dòng chưa làm theo bộ cổng mới vẫn lưu kết quả cũ. 923 dòng chưa cuối. Không tính sản phẩm mẫu cũ là tích hợp theo §0 nếu thiếu chứng cứ.

📁 **File thay đổi chính**
[Sổ](../so-trang-thai.json) · [Lượt](../so-luot.json) · [Trạng thái](../TRANG-THAI.md) · [Cổng](kiem/cong-kiem.json) · [Phân xử](tran/phan-loai.tsv) · [Xem sửa](XEM-SUA.html) · [Hình học](map/phan-loai.tsv). Trường dot_nguon làm gốc cho bằng chứng kế thừa, trường soi mới tính từ thư mục phiên. Lịch sử SHA và các ca lỗi cũ giữ riêng.

|ID|Lượt trong phiên|Lũy kế|Còn|Ảnh gốc · prompt tích hợp imagegen|
|---|---:|---:|---:|---|
'''
for k,item in z.items():
 if not item['moi']:continue
 a=item['moi'][0];path=rel(H/a['tep']);d0=Path(path).parent.parent
 log+=f"|{k} {'idle' if k.startswith('F/') else ''}|1|{a['lan']}/3|{3-a['lan']}|[PNG]({path}) · [prompt]({d0.as_posix()}/{'prompt.txt' if k.startswith('F/') else 'prompt.json'})|\n"
log+='''Bốn lượt tích hợp imagegen. Chỉ Mèo Muội còn cần T9 cho bản mới, 0 lượt idle còn lại. Sơ đồ vật liệu giải mã về từng lớp sai 0 pixel. Thay câu tô đè theo xác nhận chủ trong phiên. Chân Núi còn 1, M4 buộc giữ khi trượt. Bãi và Vịnh đều 0. Lô còn đóng, không dùng lại 13 lượt ngoại lệ. Lượt khác theo từng sheet trong sổ, không cộng dồn lượt nhóm với lượt từng ảnh.

🧪 **Đã kiểm tra**
- 941 ID, 81 hồ sơ, 3.848 khung, 1.312 điểm phát, 356 tệp cách ly và 167 SHA đợt trước. [P1](kiem/p1.json) tái hiện 26/26 bằng pixel RGBA và biên trái, không đổi 1.587 đối chứng. Không chạy xuất đè.
- A 0, A2 0, B 143, C 4, D 0, chưa phân xử 13 trên 160. Ngoài bảng là D cho chain_censer cast ô 3, chân đặc y448 và alpha mờ y491. Không miễn T4. Từng hàng ghi tọa độ, nền đỏ và sáng, chồng idle cùng pha và hai ô kề. Biên chân và tỷ lệ không cùng khớp ở các ca lệch. Không thấy đủ bốn ô sai cùng tỷ lệ hai chiều để xuất lại. Không có bản sửa A/A2 phải tái kiểm.
- [Mèo Muội](BRIEF.md) cờ T6 cả bốn ô do ô 4. [Bản mới](tran/soot_cat/soi.png) T1–8 không còn cờ, T7 miễn do không điểm phát, tỷ số bước 4→1 khoảng 0,564. Chủ kết luận T9 bên phải. Bản cũ giữ nguyên.
- [Kiểm trang](kiem/trang.json) phát đầu, cuối, cặp Mèo Muội và xuất JSON rỗng. Không đánh dấu thay chủ.
- G4 quét 41 map. 13 bản sao đủ C20–24, thin5 chính, atlasCheck và kiểm tia độc lập. [Nước và cầu](kiem/u6.json) giữ nguyên lưới. 0 ô terrain đổi. Không sửa U8.2. Bãi dùng bản phụ đã có. Giữ các map khóa và coi sáu map có cửa tới Bìa Rừng, Đầm Sương, Cổng Tàn Tích hoặc Đỉnh Dung Nham là phụ thuộc khi chưa có xác nhận khác. Bãi là ca thử chỉ định rõ. Giữ nhóm Đỉnh Giông Trôi.
- npm run check xanh, 235 tệp, 2.899 bài. Chưa làm assets:release, e2e, ảnh game, nghiệm thu runtime hoặc rà IP toàn game. Cổng N đánh dấu chua_kiem cho phần chưa chứng minh trong game. Ảnh xám có biên là đối chiếu sơ đồ, chưa phải ảnh va chạm trong game.

⚠️ **Vấn đề / quyết định đã tự đưa ra**
1. M5 0/3. [Chân Núi](map/map_mountain_foot/sau-luot.json) cận dưới cửa nam 4,329694976 < 4,5. Cả hai rạch thông, chênh bắc 20,67. [Vịnh](map/map_coast_cove/sau-luot.json) túi phụ 3,407819976 < 4. Hõm x310–361 y867–900 nằm trên vách dưới điểm kích hoạt, chờ xác nhận. [Bãi](map/map_coast_beach/sau-luot.json) 421 lát chuẩn, 104 lát ao và 72 lát cửa qua bề rộng, vân xiên lặp. Áp nguyên văn ngưỡng cam §5 cho cả hai nền biển bắt cả cát ấm, Bãi 98,86%, Vịnh 85,90%. Không bỏ cổng hoặc tự duyệt. Khoảng lệch màu thô có thể bắt nhầm đốm sáng. Không coi các cực trị đó là sai va chạm đã xác minh.
2. Giữ lại bản a Thành Chìm để đối chứng lỗi C21, bản b đổi bờ đã qua. Loại bản Quảng Trường Đài Cạn vì mặt cầu 4 ô thiếu 0,3, còn chạm vùng tâm 2×2 tại (1167,368). Không đổi cầu. Thác Rêu 3/3 từ sổ cũ, giữ chờ chủ.
3. T9 còn chờ, 13 khung chưa phân xử và T4 riêng vẫn chặn việc nhận dù đã xem. Không chép vào bộ chính khi thiếu cổng.

👉 **Chủ dự án cần kiểm tra**
- [T9](../duyet/DUYET-T9.html) mục 1–139 khoảng 16–22 phút, cả bộ 110–145 phút. Mục 138 là Mèo Muội. Đợi ba vòng mỗi tốc độ rồi chọn 1/2/3. [Cách ly](../duyet/DUYET-CACH-LY.html) 3–5 phút, Đạt là xác nhận giữ 356 tệp ngoài game.
- [CP3](../duyet/DUYET-CP3.html) 12–18 phút, [CP4](../duyet/DUYET-CP4.html) 6–10 phút. Không có ảnh game trước tích hợp. Mục hình học và tranh xét riêng.
- Bấm Xuất kết quả trên mỗi trang, đặt duyet-*.json vào thư mục duyet, gửi “tiếp tục”. Có thể gửi từng phần.

➡️ **Bước tiếp theo**
Kiểm mốc và SHA, chạy khô rồi nhập từng phiếu bằng [nhap_t9.py](cong-cu/nhap_t9.py) từ gốc dự án với đường dẫn phiếu và --nhap. T9 chỉ nhập dòng chủ đã bấm đúng phiên bản, Mèo Muội chỉ ghi bản mới. Duyệt thiếu giữ chờ. Chọn một loài đủ điều kiện trước G3. Giữ G6–G7 đến khi đủ M5 và CP3.
'''
write(N/'BAO-CAO.md',log)
state('CP1–CP4 · chờ chủ','Đọc BAO-CAO.md, kiểm Git/SHA, nhập phiếu. G3 chỉ thử một loài khi đủ cổng. M5 0/3, không mở lô.','T9 và cách ly, CP3 gồm hình học và hõm, CP4 sáu tranh. Xác nhận phạm vi phụ thuộc và ngưỡng cam cho nền cát. Chân Núi còn 1 lượt giữ theo M4.')
with (H/'TRANG-THAI.md').open('a',encoding='utf8') as fp:
 fp.write('\n## Mốc bổ sung\n')
 for p in [N/'BAO-CAO.md',Path('docs/maps/MAP_2D_LESSONS.md'),N/'kiem/u6.json',N/'kiem/trang.json',N/'tran/phan-loai.tsv',*sorted(N.glob('kiem/*-goi.json'))]:
  fp.write(sha(p)+'  '+rel(p,H)+'\n')
