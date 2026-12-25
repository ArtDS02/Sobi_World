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
from sua4 import *
from moc6 import update
import shutil
def atomic(p,raw,data):
 assert raw==p.read_bytes()
 t=p.with_suffix('.tmp06')
 with t.open('xb') as f:f.write(data)
 assert raw==p.read_bytes()
 t.replace(p)

notes=['Xích quét ngang ở ô 3. Chân trụ tiếp đất, đầu quả chùy còn trong hình.','Ô 2 nhấc chân, ô 3 ép gương xuống, ô 4 trở lại. Viền kính tách được trên cả hai nền.','Móng vươn về trước, gót ô 3 bám sàn. Không cắt móng.','Lùi chân ở ô 2 rồi cúi, ô 4 dựng lại. Mép áo tách nền.','Tay đưa lên rồi vồ xuống, tay về sát người ở ô 4. Không giật gót.']
validate()
log=read(D/'t9.json');assert len(log['actions'])==5
for run in log['runs']:
 for i in range(5):assert len(set(f['checks'][i] for f in run['frames']))==4 and len(run['frames'])==12
old=read(B/'tran/thu-nhan.json');g=read(G);st=read(S);jobs=[];plan={'du_cong':[],'loai':{}};masters={}
assert not any(r['cong']=='T9' for r in g)
for k,x in changes.items():
 d=D/k;root=folder(k);m=old['loai'][k];p=root/'ho-so-khung.json'
 assert sha(p)==m['ho_so']
 changed=read(d/'do.json');known={r['tep']:r for r in changed}
 master=read(B/'tran/master-du.json')[k];assert sha(Path(master['master']))==master['sha']
 for action in m['hanh_dong']:
  if action['con_thieu']:assert action['id'] in log['actions'] and all(z[0] in known for z in action['con_thieu'])
  else:assert read(B/'tran/duyet.json')[action['id']]['ket_qua']=='dat'
  action['con_thieu']=[]
 new=d/p.name
 assert len(read(p))==len(read(new))
 for a,b in zip(read(p),read(new)):
  f=a['file'];assert {y:v for y,v in a.items() if y!='diem_phat'}=={y:v for y,v in b.items() if y!='diem_phat'}
  if f not in known:assert a==b;continue
  z=known[f];assert all(z['T']) and sha(root/'cat'/f)==z['truoc']
  dx,dy=z['dxdy'];im=pic(k,f)
  if 'sau' in z:
   u=d/'cat'/f;assert sha(u)==z['sau']
   arr=np.asarray(im);ar=np.asarray(Image.open(u))
   assert np.array_equal(ar[dy:dy+(452 if dy else len(arr)),dx:],arr[:452 if dy else len(arr),:len(arr)-dx])
   jobs.append((root/'cat'/f,u))
   m['thay'].append(dict(tep=f,nguon=rel(u,R),truoc=z['truoc'],sau=z['sau']))
  if 'diem_phat' in a:
   px,py=a['diem_phat'];assert b['diem_phat']==[px+dx,py+dy]==z['pt']
   master['diem'][f]=[*b['diem_phat'],z['dist2']]
  ref=[rel(d/'do.json',R),rel(d/(z['hanh_dong']+'.jpg'),R),'tran/sua4/t9.json']
  act=k+'/'+z['hanh_dong'];note=notes[log['actions'].index(act)]
  for i in range(1,10):
   q=gate('F/'+k,f,'T'+str(i),'dat',note if i==9 else z,'§8 T'+str(i),ref,'Codex (chủ ủy quyền)' if i==9 else 'Codex')
   q.update(nguon_duyet=AUTH);g.append(q)
 if sha(p)!=sha(new):jobs.append((p,new))
 master['du_cong']=True;masters[k]=master
 m.update(du_cong=True,ho_so=sha(new),giu_nguyen_json=sha(p)==sha(new));plan['du_cong'].append(k);plan['loai'][k]=m
 for key in ['F/'+k,'H/'+k]:
  s=st[key];assert s['trang_thai']=='dừng, chờ chủ'
  for field in ['truoc_khi_dung','ly_do_dung']:s.pop(field,None)
  s.update(trang_thai='đã duyệt',nguon_duyet=AUTH,nguoi_kiem='Codex')
  s['bang_chung'].append(R.name+'/tran/sua4/'+k+'/do.json · QĐ4 sửa bản sao, đủ cổng. T9 3 vòng × 2 tốc độ.')
  for gateid,so in [('P3','PIL và NumPy trùng từng pixel giữ lại, kiểm lại chân, điểm phát và ảnh phát thật trên canvas'),('G3-H' if key[0]=='H' else 'CP1',len(x))]:
   q=gate(key,k,gateid,'dat',so,'§8, QĐ4',ref+['tran/master4.json','tran/thu-nhan.json']);q.update(nguon_duyet=AUTH);g.append(q)
assert len(jobs)==10
records=[]
for p,t in jobs:
 bak=R/'tran/luu-tru-goc'/p.relative_to(folder('chain_censer').parent.parent)
 records.append(dict(dich=p.relative_to(Path.cwd()).as_posix(),nguon=rel(t,R),sao=rel(bak,R),truoc=sha(p),sau=sha(t)))
print(len(jobs),len(g))
if '--ghi' not in sys.argv:save(D/'ke-hoach.json',records);sys.exit()
assert records==read(D/'ke-hoach.json')
for r in records:
 p=Path(r['dich']);bak=R/r['sao'];bak.parent.mkdir(exist_ok=True,parents=True)
 if not bak.exists():shutil.copy2(p,bak)
 assert sha(bak)==sha(p)==r['truoc']
for r in records:
 p=Path(r['dich']);src=R/r['nguon'];assert sha(src)==r['sau'] and sha(p)==r['truoc']
 atomic(p,p.read_bytes(),src.read_bytes());assert sha(p)==r['sau']
save(R/'tran/thu-nhan.json',plan);save(R/'tran/master4.json',masters);save(G,g);save(S,st)
update('QĐ4 nhận 3 bộ, 8 khung, 2 hồ sơ và 3 điểm phát. T9 đạt 962/962. Tiếp G3 nối và chụp lại. QĐ5 5895d1f2.',[R/'tran/thu-nhan.json',R/'tran/master4.json',D/'ke-hoach.json',D/'t9.json',*[p for p,t in jobs]])