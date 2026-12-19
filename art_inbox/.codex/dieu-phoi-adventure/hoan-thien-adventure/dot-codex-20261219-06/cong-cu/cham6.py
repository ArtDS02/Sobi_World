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
from van6 import *
validate()
docs=Path('docs/maps/MAP_2D_LESSONS.md')
raw=docs.read_bytes();nl=b'\r\n' if b'\r\n' in raw else b'\n';sep=nl*2+b'## 6b.'
line=(M/'lesson.txt').read_bytes()
assert sep in raw and line not in raw and not git('status','--short','--',docs.as_posix())
gs=read(G)
rows=read(M/'so.json')
assert len(rows)==20 and [z['i'] for z in rows if z['dat_so']]==[0,2,3]
notes=['Mẫu chuẩn','Vân đậm hơn mẫu trên đất ở cả hai cỡ. Túi tây còn bo.','Vân mờ hơn mẫu. Loại vì túi tây x14–175 y320–482 vuông bo, đáy gần ngang.','Vân mịn tương đương mẫu ở 960 và 1920. Có vệt sáng rộng cục bộ, không thấy đường vạch đều lặp nổi hơn mẫu. Túi tây x17–170 y326–470 có bờ xói xiên và chân hẹp. Hai mạch nham đỏ liền, mép lượn. Đường sáng trên nền đá, không ký hiệu, vật đứng hay chữ.']
for i,(p,z) in enumerate(zip(pics,rows)):
 assert z['sha']==sha(p)
 if i==0:continue
 key='B/map_mountain_foot' if i<=3 else ('B/'+old[i-4]['ten'] if i<19 else 'C/thung_khong_ngu')
 z['nhan_xet']=notes[i] if i<4 else old[i-4]['nhan_xet']+' Vân vượt ngưỡng QĐ3. So ảnh cắt 960 và 1920.'
 z['id']=key;z['B3a']='dat' if i==3 else 'truot'
 proof=['map/so.json','map/soi'+('0' if i<10 else '10')+'.jpg','map/cham.json','../'+B.name+'/map/'+('map_mountain_foot/U9-'+str(i)+'/soi.md' if i<4 else 'cham-cu.json')]
 if i<4:
  z['cam']=read(p.parent/'so.json')['cam'];assert z['cam'][0]*100<=z['cam'][1]
 else:z['px']=old[i-4]['px']
 for tag,ok in [('QĐ3',z['dat_so']),('P3',z['mau_fft']>0),('B3a',i==3)]:
  q=gate(key,z['tep'],tag,'dat' if ok else 'truot',z,'Sobel ≤0,538 và ≤16,32 chưa làm tròn. P3 đối chiếu năng lượng phổ FFT trên cửa sổ 24 px. B3a gồm soi hai cỡ và các điều kiện Bổ sung 1. Cát xét bằng mắt.',proof)
  if i==3:q['nguon_duyet']=AUTH
  gs.append(q)
save(M/'cham.json',rows);save(G,gs)
docs.write_bytes(raw.replace(sep,nl+line+nl+b'## 6b.'))
update('QĐ3 chấm lại 19. Chân Núi U9-3 đạt B3a, chuyển sang lưới B3b. 16 tranh cũ trượt vân. Không dùng lượt mới.',[docs,M/'so.json',M/'cham.json'])