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
import numpy as np,ast,neo
from fractions import Fraction as F
from scipy import ndimage as ndi
ndimage=ndi
from PIL import ImageDraw
sys.path.insert(0,str(H/'dot-codex-20261219-03/cong-cu'))
from xuat_tran import finish
from t9 import diff
for path,names in [(o/'M0/cat_tran.py',['getmask','split','separate']),(c/'cong-cu/kiem_tran.py',['flat_regions'])]:
 tree=ast.parse(path.read_text('utf-8-sig'));tree.body=[x for x in tree.body if isinstance(x,ast.FunctionDef) and x.name in names]
 assert len(tree.body)==len(names)
 exec(compile(tree,str(path),'exec'))
def run(k,act,lan):
 id='F/'+k;rec=next(q for q in read(L)[id]['moi'] if q['sheet']=='corr_'+act+'_sheet' and q['lan']==lan)
 src=H/rec['tep'];dest=src.parent
 assert all(sha(Path(x))==v for x,v in rec['nguon'].items())
 parts=separate(Image.open(src),True)
 assert len(parts)==4
 ref=pic(k,k+'_corr_idle_1.png');refpose=neo.pose(ref)
 scale=min(1,(ref.getbbox()[3]-ref.getbbox()[1])/np.median([p[0].height for p in parts]),472/max(max(p[0].size) for p in parts))
 entries=sorted([e.copy() for e in frames(k) if e['hanh_dong']==act],key=lambda e:e['o'])
 images=[];measure=[]
 def height(i):
  bb=i.getchannel('A').point([0]*17+[255]*239).getbbox()
  return bb[3]-bb[1]-1
 for j,((part,bb,le),e) in enumerate(zip(parts,entries)):
  im=Image.new('RGBA',(512,512))
  tile=part.resize(tuple(round(x*scale) for x in part.size),Image.Resampling.LANCZOS)
  x=(512-tile.width)//2;y=492-tile.height
  im.alpha_composite(tile,(x,y))
  if k=='dark_lamp_knight':
   # Match the identical rear boot relative to idle, using opaque pixels on the sole, before the final neo export.
   def heel(sprite):
    al=np.asarray(sprite)[:,:,3]
    return int(np.where((al[481:492]>128).sum(axis=0)>=4)[0].min())
   x+=heel(ref)-heel(im)
   assert x>=4 and x+tile.width<=508
   im=Image.new('RGBA',(512,512));im.alpha_composite(tile,(x,y))
   pts={2:[(311,299),(949,270),(314,947),(941,938)]}[lan]
   px,py=pts[j];e['diem_phat']=[x+round((px-bb[0])*scale),y+round((py-bb[1])*scale)]
  im,e,dx=finish(k,im,e,refpose);entries[j]=e
  images.append(im)
  ar=np.asarray(im);al=ar[:,:,3];u,t,r,b=im.getbbox();yy,xx=np.nonzero(al>128)
  z=neo.position(im,e,refpose);foot=int(yy.max());m=min(u,t,512-r,512-b)
  flat=flat_regions(ar,512**2//2500)
  sm=F(int(((al>16)&(al<240)).sum()),int((al>16).sum()))
  dist=None
  if 'diem_phat' in e:
   px,py=e['diem_phat'];dist=int(((xx-px)**2+(yy-py)**2).min())
  assert (u,t,r,b)==(np.nonzero(al)[1].min(),np.nonzero(al)[0].min(),np.nonzero(al)[1].max()+1,np.nonzero(al)[0].max()+1)
  measure.append(dict(id=id,tep=e['file'],o=e['o'],sheet=bb,le=le,scale=float(scale),xy=[u,t,r,b],dx=dx,neo=z,foot=foot,margin=m,ratio=str(F(height(im),height(ref))),flat=flat,semi=str(sm),dist2=dist,diem=e.get('diem_phat')))
 steps=[neo.diff(a,b) for a,b in zip(images,images[1:])]
 assert steps==[diff(a,b) for a,b in zip(images,images[1:])]
 for v in measure:
  v['steps']=list(map(str,steps));pt=v['diem']
  v['T']=[True,v['margin']>=4,not v['neo']['hit'],abs(v['foot']-492)<=6,F(72,100)<=F(v['ratio'])<=F(135,100),min(steps)>=1,not pt or min(pt)>=0 and max(pt)<512 and v['dist2']*10000<=(6*512)**2,not v['flat'] and F(v['semi'])<=F(12,100)]
  print(v['o'],v['neo']['rear'],v['foot'],v['diem'],[j+1 for j,x in enumerate(v['T']) if not x])
 if '--ghi' not in sys.argv:
  save(dest/'kho.json',measure);return
 assert read(dest/'kho.json')==measure
 (dest/'cat').mkdir()
 for im,row,v in zip(images,entries,measure):
  path=dest/'cat'/row['file']
  im.save(path);assert im.tobytes()==Image.open(path).tobytes();v['sha']=sha(path)
 save(dest/'do.json',measure);save(dest/'ho-so-khung.json',entries)
 panel([(str(i+1),im) for i,im in enumerate(images)]+[('1+3',Image.blend(images[0],images[2],.5))],5,dest/'soi.png',245,('#ac1837','#fff7ea'))
if __name__=='__main__':run(sys.argv[1],sys.argv[2],int(sys.argv[3]))