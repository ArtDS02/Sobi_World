from pathlib import Path
import sys
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *

from nhap_t9 import validate,apply
from collections import defaultdict
start=read(R/'kiem/moc.json')
G=R/'kiem/cong-kiem.json'
def collect():
 inputs={}
 for p in sorted(J.glob('*.json')):
  if not p.name.startswith('duyet-'):continue
  data=read(p);spec,result=validate(data);name=data['pack']
  if name in inputs:raise RuntimeError('Có hai phiếu cùng gói, cần đối chiếu '+name)
  inputs[name]=(p,data)
 return inputs
def action_index(g):
 rows=defaultdict(dict)
 for x in g:
  if x['id'].startswith('F/') and x['cong'] in {'T'+str(i) for i in range(1,10)}:rows[x['tep']][x['cong']]=x
 by=defaultdict(list)
 records={e['file']:e for k in db for e in frames(k)}
 for item in read(N/'kiem/t9-goi.json')['items']:
  k,hd=item['id'].split('/')
  targets=item.get('alt',item['frames']);names=[rel(J/u,N) if 'alt' in item else Path(u).name for u in targets]
  trouble={};open9=0
  for name in names:
   checks=rows[name]
   if name in records:
    src=records[name]
    skip={'T7':'Hồ sơ không có điểm phát'} if not src.get('diem_phat') else {}
    if 'tam_than' in src:skip.update(T3='Neo tâm thân, không có chân trụ',T4='Con bay theo tâm thân')
    for tag,why in skip.items():
     if tag in checks:continue
     proof=gate('F/'+k,name,tag,'mien',src,why,[rel(folder(k)/'ho-so-khung.json',R),rel(n/'tran/neo.json',R)])
     checks[tag]=proof;g.append(proof)
   assert len(checks)==9 and all(val['id']=='F/'+k for val in checks.values())
   for c,x in checks.items():
    if c=='T9':
     if x['ket_qua']!='dat' or x['nguoi_kiem']!='chủ dự án':open9+=1
    elif x['ket_qua'] not in ('dat','mien'):trouble.setdefault(name,[]).append(c)
  by[k].append(dict(hd=hd,t9_thieu=open9,can_soi=trouble))
 assert len(by)==81 and sum(map(len,by.values()))==962
 save(R/'tran/cho-t9.json',by)
 print('Chờ T9',sum(any(v['t9_thieu'] for v in ls) for ls in by.values()),'Còn lỗi riêng',sum(any(v['can_soi'] for v in ls) for ls in by.values()))
 return by
def maps(g,inputs):
 decisions=inputs.get('cp3',(None,{}))[1].get('results',{})
 out={}
 for k in ['map_mountain_foot','map_coast_beach','map_coast_cove']:
  item='B/'+k;rec=read(L)[item]['moi'][-1];root=N/'map'/k
  measurements=read(root/'sau-luot.json')
  assert rec['sha']==sha(H/rec['tep'])==measurements['sha']
  row=next(x for x in g if x['cong']=='M4' and x['id']==item and not x.get('dot_nguon'))
  soil=k=='map_mountain_foot'
  cp=decisions.get(item,{});color=cp.get('value') or 'chua_kiem'
  raw,total,_=measurements['cam']
  tests=measurements['lat'];bad=[q for q in tests if min(q['widths'])-2/min(measurements['scale'])<q['limit']]
  assert len(bad)==measurements['truot']
  confirmed=[]
  for q in row['lab']['khong_dat']:
   hit=next(z for z in bad if z['at']==q['at'])
   assert q['duoi']<q['nguong']==hit['limit']
   confirmed.append(dict(at=hit['at'],px=hit['px'],mau=hit['lower'],lab=q['duoi'],nguong=hit['limit']))
  status='truot' if confirmed or (soil and 100*raw>total) or color=='Lỗi' else 'chua_kiem'
  proof=[rel(root/name,R) for name in ['sau-luot.json','kiem-lab-lat.json','soi-toi.jpg','soi-sang.jpg','va-cham.png']]
  if cp:proof.append(rel(inputs['cp3'][0],R))
  check=dict(id=item,nguon=rec['sha'],mau='đất đá ≤1%' if soil else 'cát · kết luận chủ CP3',cp3=cp or None,so_lat=len(tests),co_mau_be_rong=len(bad),loi_hai_phep=confirmed,M4=status,con=read(L)[item]['con'])
  if soil:check.update(cam=[raw,total])
  else:
   g.append(gate(item,rel(H/rec['tep'],R),'M4.3','mien','cát biển, dùng kết luận màu CP3','chủ dự án 19/12, không áp trần cam',['map/M5.md']+proof))
  row.update(ket_qua=status,so_do=check,nguong='§5 màu đất đá, cát theo phiếu CP3. Giữ các tiêu chí khác.',bang_chung=proof,tep=rel(H/rec['tep'],R))
  out[item]=check
 upper=sum(v['M4']!='truot' for v in out.values());assert upper<2
 m5=next(x for x in g if x['cong']=='M5' and 'dot_nguon' not in x)
 m5.update(ket_qua='truot',so_do=dict(da_xac_nhan=sum(v['M4']=='dat' for v in out.values()),toi_da=upper,can=2,co_phieu='cp3' in inputs),bang_chung=['map/m5.json','map/M5.md'])
 save(R/'map/m5.json',dict(ca=out,M5=m5['so_do']))
 print(m5['so_do'])
 return out
def run():
 g=read(K);inputs=collect();summ={}
 for key,(p,doc) in inputs.items():
  count=apply(doc,rel(p,R),g);summ[key]=dict(tep=p.name,sha=sha(p),dong=count)
 for x in g:
  if x['cong'] in ('CP3','CP4','CACH-LY'):continue
  if 'dot_nguon' not in x:x['dot_nguon']=rel(N,R)
  else:x['dot_nguon']=rel(N/x['dot_nguon'],R)
 for x in g:
  if x['cong'] in ('M4','M5') and x.get('dot_nguon')==rel(N,R):del x['dot_nguon']
 action_index(g);m=maps(g,inputs)
 a=read(R/'kiem/thu-xuat.json');assert len(a['duong'])==26 and all(x[2]==0 for x in a['duong'])
 for tag,obs,req in [('P1',[26,0,a['am']],'26 khung khớp từng pixel, đối chứng âm không đổi'),('P2','shadow_priest · 44 khung · 16 điểm','thử một loài trước'),('P3',[81,3848,1312],'RGBA, mép trái alpha, điểm phát và hồ sơ so với chuẩn độc lập'),('P4','chạy khô','không ghi nguồn và không tích hợp')]:
  g.append(gate('G3','cong-cu/xuat_tran.py',tag,'dat',obs,req,['kiem/thu-mot.json','kiem/thu-xuat.json']))
 save(G,g);save(R/'kiem/phieu.json',summ)
 print('Đã nhập',summ)
if __name__=='__main__':run()