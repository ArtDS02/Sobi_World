"""Bước xuất cuối sau khi co và đặt lên canvas RGBA. Không ghi vào thư mục nguồn."""
from pathlib import Path
import sys
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *

import neo
from copy import deepcopy
def phase(action):
 return action.rpartition('_')[0]
def finish(k,im,row,reference):
 assert im.mode=='RGBA' and im.size in ((512,512),(1024,1024))
 now=deepcopy(row)
 result=neo.position(im,now,reference,chest=k.startswith('mimic_'))
 dx=result['dx']
 if dx:
  x1,y1,x2,y2=im.getchannel('A').getbbox()
  assert min(x1+dx,im.width-x2-dx,y1,im.height-y2)>=4
  after=Image.new('RGBA',im.size);after.paste(im,(dx,0))
  if 'diem_phat' in row:now['diem_phat']=result['diem']
 else:after=im
 assert now['chan']==row['chan']
 if 'diem_phat' in row:
  x,y=row['diem_phat']
  assert now['diem_phat']==[x+dx,y] and 0<=x+dx<im.width and 0<=y<im.height
 return after,now,dx
def export(k,rows,load_canvas,*,dest=None):
 """load_canvas(file) trả ảnh đã đặt ở kích thước cuối. dest=None chạy khô."""
 rows=list(rows)
 assert k in db and rows and all(Path(x['file']).name==x['file'] and x['file'].startswith(k+'_corr_') for x in rows)
 assert len({x['file'] for x in rows})==len(rows)
 assert len({(x['hanh_dong'],x['o']) for x in rows})==len(rows)
 refs={phase(x['hanh_dong']):neo.pose(load_canvas(x['file'])) for x in rows if x['hanh_dong'].endswith('idle') and x['o']==1}
 assert all(phase(x['hanh_dong']) in refs for x in rows)
 if dest is not None:
  dest=Path(dest).resolve()
  assert (R/'tran').resolve() in dest.parents and not dest.exists()
  (dest/'cat').mkdir(parents=True,exist_ok=False)
 profiles=[];log=[]
 for row in rows:
  name=row['file'];im=load_canvas(name)
  after,now,dx=finish(k,im,row,refs[phase(row['hanh_dong'])])
  if row['hanh_dong'].endswith('idle') and row['o']==1:assert dx==0
  profiles.append(now)
  log.append(dict(file=name,dx=dx,diem=now.get('diem_phat'),xy=after.getchannel('A').getbbox()))
  if dest is not None:
   with (dest/'cat'/name).open('xb') as f:after.save(f,format='PNG',compress_level=2)
  yield after,now,dx
 if dest is not None:
  save(dest/'ho-so-khung.json',profiles);save(dest/'neo.json',log)
def test(pilot):
 canon=read(n/'tran/neo.json');back=read(c/'tran/nhan-neo.json')['ap_dung'];cases={t['id']:t for t in back}
 negatives=set(read(N/'kiem/p1.json')['am']);done=[];moved=[];stats={}
 for k in (['shadow_priest'] if pilot else list(db)):
  rows=frames(k);expected={e['file']:e for e in rows}
  prev={v['file']:v for v in cases.get(k,{}).get('khung',[])}
  src=c/'luu-tru-goc'/db[k]['goi']/k
  raw={e['file']:e for e in read(src/'ho-so-khung.json')} if prev else {}
  def load_canvas(name):
   p=folder(k)/'cat'/name
   if name in prev:p=src/'cat'/name
   assert sha(p)==(prev[name]['sha256_cu'] if name in prev else canon[k][name]['sha'])
   return Image.open(p)
  testrows=[raw[e['file']] if e['file'] in prev else e for e in rows]
  nframes=nemit=0
  for im,now,dx in export(k,testrows,load_canvas):
   name=now['file'];target=expected[name]
   assert now==target,(name,now,target)
   assert dx==prev.get(name,{}).get('dx',0),name
   if name in negatives:
    assert not dx;done.append(name)
   if name in prev:
    assert sha(folder(k)/'cat'/name)==prev[name]['sha256_moi']
    assert im.tobytes()==pic(k,name).tobytes()
    assert im.getchannel('A').getbbox()[0]-load_canvas(name).getchannel('A').getbbox()[0]==dx
    moved.append([name,dx,0,now.get('diem_phat')])
   nframes+=1;nemit+=int('diem_phat' in now)
  stats[k]=[nframes,nemit]
 if not pilot:assert len(moved)==26 and set(done)==negatives and sum(x[0] for x in stats.values())==3848 and sum(x[1] for x in stats.values())==1312
 print(len(moved),len(done),len(stats))
 save(R/'kiem'/('thu-mot.json' if pilot else 'thu-xuat.json'),dict(khung=stats,duong=moved,am=len(done),nguon_neo=sha(n/'cong-cu/neo.py')))
if __name__=='__main__':test('--du' not in sys.argv)