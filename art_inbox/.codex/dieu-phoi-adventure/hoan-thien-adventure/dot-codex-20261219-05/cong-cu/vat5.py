import sys
from pathlib import Path
R=Path('art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261219-05').resolve()
sys.path.insert(0,str(R/'cong-cu'))
sys.path.insert(1,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *
P=H/'dot-codex-20261219-04'
G=R/'kiem/cong-kiem.json'
T=H/'TRANG-THAI.md'
AUTH='chủ ủy quyền 2026-12-19 (dựa trên kết quả kiểm của Codex)'
import numpy as np
from functools import lru_cache
from decimal import Decimal as D
sys.path.insert(0,str(Path('scripts/art/map2d').resolve()))
import tone
from PIL import ImageDraw
vat=read(o/'M0/kiem-vat.json')['anh']
check=R/'vat';check.mkdir(exist_ok=True)
@lru_cache(None)
def ground(k):
 p=Path(l[k]['ket_qua']);assert sha(p)==l[k]['sha256']
 return tone.measure(Image.open(p))
def one(k):
 v=l[k];p=Path(v['ket_qua']);assert p.is_file() and sha(p)==v['sha256']
 ref=v['can'].split(' + ')[0]
 if ref=='nen-rung-sau':ref='B/map_forest_deep'
 if ref.startswith('map_'):ref='B/'+ref
 if ref.startswith('khoa/'):ref='C/'+ref[5:]
 im=Image.open(p);m=im.convert('RGBA').getchannel('A')
 solid=np.asarray(m)>200;yy,xx=np.nonzero(np.array(m));bb=[int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1)]
 assert bb==list(m.getbbox())
 q=vat.get('quai/'+p.stem if k.startswith('G/') else k[2:],{});pr=q.get('ho_so') or {}
 if not pr and Path(v['kiem']).suffix=='.json' and Path(v['kiem']).is_file():
  rows=read(Path(v['kiem']))
  if isinstance(rows,list):pr=next((r for r in rows if Path(r.get('file','')).name==p.name),{})
 style=tone.load_style('forest' if k.startswith('D/mau/') else 'kit')
 try:kind=tone.kind_of(style,'quai/'+p.name if k[0]=='G' else p.name)
 except KeyError:kind=None
 target=[round(z*80)+16 for z in pr['co_o']] if pr.get('co_o') else None
 if k[0]=='G':target=1024 if frames(k[2:])[0]['chan'][0]==512 else 640
 groundstat=ground(ref) if l.get(ref,{}).get('ket_qua') else None
 stats=tone.measure(im)
 lum=np.asarray(im.convert('L'))[solid];sat=np.asarray(im.convert('HSV'))[:,:,1][solid]
 def rank(x,n):
  i=(len(x)*n-1)//100;return int(np.partition(x,i)[i])
 assert stats==(rank(lum,50),rank(lum,90),rank(sat,50))
 limits=[];over=[]
 if kind and groundstat:
  rule=style['kinds'][kind]
  limits=[str(D(b)*D(str(rule[z]))*D('1.05')) for b,z in zip(groundstat,['median_max','p90_max','sat_max'])]
  over=[i for i,lim in enumerate(limits) if D(stats[i])>D(lim)]
 return dict(id=k,tep=p.as_posix(),sha=sha(p),mode=im.mode,co=im.size,hop=bb,le=[bb[0],bb[1],im.width-bb[2],im.height-bb[3]],ho_so=pr,dich=target,nen=ref,nen_do=groundstat,loai=kind,do=stats,tran=limits,vuot=over)
def audit(keys,stem):
 rows={};cards=[]
 for j,k in enumerate(keys):
  v=one(k);rows[k]=v
  v['anh']='vat/'+stem+'-'+str(j//24)+'.jpg';v['o']=j%24+1
  cards.append((str(j)+' '+Path(v['tep']).stem[:16],Image.open(v['tep'])))
  if len(cards)==24 or j==len(keys)-1:
   panel(cards,min(6,len(cards)),R/v['anh'],174,('#aa1f42','#fff8d2'))
   cards=[]
 save(check/(stem+'.json'),rows)
 print(len(rows),collections.Counter(v['nen'] for v in rows.values()),sum(bool(v['vuot']) for v in rows.values()),sum(not v['ho_so'] for v in rows.values()))
if __name__=='__main__':
 a=[k for k,v in l.items() if k[0] in 'DEG' and v.get('ket_qua')]
 audit(a if '--du' in sys.argv else ['E/chung/wood__ruong_go'],'du' if '--du' in sys.argv else 'mau')