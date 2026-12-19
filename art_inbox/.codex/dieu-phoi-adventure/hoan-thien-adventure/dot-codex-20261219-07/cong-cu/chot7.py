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
from collections import Counter
validate()
assert git('rev-parse','--short=8','HEAD')=='ea5d1fa8'
old=json.loads(git('show','ea5d1fa8:'+rel(S,Path.cwd())))
st=read(S);gs=read(G);log=read(L)
assert len(st)==len(old)==941 and not (R/'BAO-CAO.md').exists()
assert '2899 passed' in (R/'kiem/check-g8.log').read_text('utf-8-sig')
assert '2 passed' in (R/'kiem/e2e-schema.log').read_text('utf-8-sig')
assert 'assets:release OK' in (R/'kiem/release.log').read_text('utf-8-sig')
ip=read(R/'kiem/ip.json')
assert not ip['nhan_dien'] and not any(q['co'] for q in ip['tep'].values())
proof=read(R/'nen/doi-chieu.json')
assert proof['png']==proof['webp']==3848 and len(proof['bo'])==81
aft=read(R/'nen/sau/ket-qua-6.json');assert len(aft)==6
for item in aft:
 for shot in item['tep'].values():assert sha(R/shot['path'])==shot['sha']
targets=['map_mountain_foot','map_coast_cove','map_coast_beach']
dates=read(Q/'kiem/phu-thuoc.json')
for key in targets:
 code='B/'+key;attempt=log[code]['U9']
 assert len(attempt)==(4 if key==targets[0] else 3) and attempt[-1]['ket_qua']=='truot'
 for e in attempt:
  if R.name in e['brief']:
   assert sha(H/e['tep'])==e['sha'] and sha(H/e['prompt'])==e['prompt_sha']
   assert {'M1','M2','M3','M4','P3','B3a'}<={q['cong'] for q in gs if q['id']==code and '/U9-'+str(e['lan'])+'/' in q['tep']}
 gs.append(gate(code,'map/M5.md','M5','truot',dict(so=0,ly_do=st[code]['ly_do_dung']),'≥2/3 B3a và B3b',['map/M5.md',rel(H/attempt[-1]['bang_chung'],R)]))
for name,count in proof['bo'].items():
 q=gate('F/'+name,'nen/goi.json','WebP90','dat',dict(khung=count,alpha='khớp',sha='khớp'),'PNG gốc đã kiểm SHA, WebP alpha nguyên, kích thước cũ, mẫu 6 trận',['nen/vien/SO.md','nen/nguon.json','nen/doi-chieu.json','nen/sau/ket-qua-6.json'])
 q['nguon_duyet']='Quyết định 1 và xác nhận 81 bộ · QUYET-DINH.txt';gs.append(q)
dep={};reserved=0
for k,v in st.items():
 group,_,name=k.partition('/');why=v.get('ly_do_dung') or dates[k]['ly_do']
 if group in ['F','H'] and name in proof['bo']:
  v['bang_chung'].append(R.name+'/nen/doi-chieu.json#'+name)
  if old[k]['trang_thai']=='dừng, chờ chủ':
   reserved+=1;why='Quyết định 4 và xác nhận phạm vi 81 bộ · QUYET-DINH.txt. Giữ hình, chỉ đổi định dạng, không thêm gameplay.'
   v.update(trang_thai='khóa theo lệnh chủ',lenh_khoa=why);v.pop('ly_do_dung',None)
 if k in ['M/khung','M/nhom']:why='Kiểm 81 bộ, 33 dùng thật. 48 bộ giữ dự phòng theo quyết định 4. B4 chặn chốt toàn gói.'
 if group in ['A','B'] and name in targets:
  why=st['B/'+name]['ly_do_dung']
  if not why.startswith('M5'):why='M5 · '+why
 elif 'B4 · Chân Núi trượt' in why:why='M5 0/3 · Chưa mở G6. '+why.split('chưa mở lô. ')[-1]
 if v['trang_thai']=='dừng, chờ chủ':v['ly_do_dung']=why
 dep[k]=dict(truoc=old[k]['trang_thai'],sau=v['trang_thai'],ly_do=why)
 if dep[k]!=dates[k]:v['bang_chung'].append(R.name+'/kiem/phu-thuoc.json#'+k)
assert reserved==96
labels=['đã tích hợp','khóa theo lệnh chủ','dừng, chờ chủ']
rows=[]
for group in list('ABCDEFGHIJKLMN')+['']:
 counts=[Counter(v['trang_thai'] for k,v in z.items() if k.startswith(group)) for z in (old,st)]
 rows.append('|'+(group or 'Tổng')+'|'+'|'.join(str(counts[0][t])+' → '+str(counts[1][t]) for t in labels)+'|')
print(*rows,sep='\n')
gs.append(gate('N/so','kiem/phu-thuoc.json','G8-07','dat',dict(so=941,webp=3848,giu=96,ip=len(ip['tep'])),'Đối chiếu sổ, SHA, IP và kiểm kỹ thuật. M5 riêng.',['kiem/phu-thuoc.json','kiem/ip.json','kiem/check-g8.log','kiem/release.log','kiem/e2e-schema.log']))
report="""# Adventure · Đợt 07 · 19/12/2026

## ✅ Đã làm

Chuyển định dạng cả 81 bộ. Không thêm gameplay cho 48 bộ dự phòng. Giữ PNG gốc trong art_inbox. Dừng map sau 7 lượt. Chưa hoàn thiện toàn gói.

|Nhóm|Tích hợp|Khóa theo lệnh chủ|Dừng chờ chủ|
|---|---:|---:|---:|
"""+'\n'.join(rows)+"""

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
"""
save(R/'kiem/phu-thuoc.json',dep);save(S,st);save(G,gs);write(R/'BAO-CAO.md',report)
update('M5 0/3. Chờ cấp thêm 1 lượt mỗi ca, lý do trong map/M5.md. G6–7 chưa mở. 81 bộ WebP, 33 dùng thật, 48 dự phòng. Xem dot-codex-20261219-07/BAO-CAO.md.',[R/'BAO-CAO.md',R/'kiem/phu-thuoc.json',R/'kiem/ip.json',R/'kiem/check-g8.log',R/'kiem/e2e-schema.log',R/'kiem/release.log',R/'nen/doi-chieu.json',R/'nen/sau/ket-qua-6.json',R/'nen/nguon.json',Path('scripts/assets/check.ts'),Path('src/core/assets/manifestSchema.ts')],'7 lượt. Chân Núi U9-4, Bãi U9-1..3, Vịnh U9-1..3. Tổng từ Bổ sung 1 là 11 gồm 10 U9 và 1 Kỵ Sĩ. Hết lượt cả 3 ca, lô chưa mở.')