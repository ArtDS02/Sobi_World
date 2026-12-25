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
V=R;R=H/'dot-codex-20261219-08';G=R/'kiem/cong-kiem.json';sys.path.insert(0,str(R/'cong-cu'))
I=R/'danh-muc.json';P8=d/'PROMPT-CODEX-HOAN-THIEN-TOAN-BO.txt'
from so8 import *
D9=H/'dot-codex-20261220-09'
sys.path.insert(0,str(D9/'cong-cu'))
from lot import world,marks,rp
import numpy as np
sys.path.insert(0,str(Path('scripts/art/map2d').resolve()))
for module9 in ('profiles','tone','shadows','dress','shade','light'):
 if 'worktrees' in str(getattr(sys.modules.get(module9),'__file__','')):sys.modules.pop(module9)
import profiles
assert profiles.ROOT.resolve()==Path.cwd().resolve()
from thietke import *
from scipy import ndimage as nd
import terrain,walk
def rect(x,y,w,h):
 return [[x,y],[x+w-1,y],[x+w-1,y+h-1],[x,y+h-1]]
def polys(grid,px=40):
 out=[];active={}
 for y,row in enumerate(grid):
  keep={}
  for i,j in np.flatnonzero(np.diff(np.r_[False,row,False])).reshape((-1,2)).tolist():
   q=active.get((i,j))
   if q is None:q=rect(i*px,px*y,(j-i)*px,px);out.append(q)
   else:q[2][1]=q[3][1]=(y+1)*px-1
   keep[i,j]=q
  active=keep
 return out
def cells(a):
 return np.array([list(x) for x in a['terrain']])
def region_mask(m,t):
 out=np.zeros((m['rows'],m['cols']),bool)
 for b in t:out[b['y']:b['y']+b.get('h',1),b['x']:b['x']+b.get('w',1)]=True
 return out
def hit(go,m):
 s=m['spawn'];cc=nd.label(go)[0];i=cc[s['y'],s['x']]
 return (cc==i)&go
def classify(k,m,file):
 raw=cells(world[k]);w,h=m['cols'],m['rows']
 im=Image.open(file).convert('RGB').resize((w*4,h*4),Image.Resampling.BOX)
 # Learn three material distributions from the interiors of the regional diagram.
 rgb=np.array(im,dtype=float)
 features=np.dstack([rgb.mean(2),rgb[:,:,0]-rgb[:,:,1],rgb[:,:,2]-rgb[:,:,0]])
 scores=[]
 for lab in [np.isin(raw,list(rp.WALK))&(raw!='='),raw=='~',~np.isin(raw,list(rp.WALK)+['~'])]:
  inside=nd.binary_erosion(lab)
  if inside.sum()<max(15,.12*lab.sum()):inside=lab
  if not inside.any():scores.append(np.full(features.shape[:2],1.e4));continue
  sample=features[rp.expand(inside,4)]
  mean=np.median(sample,0);std=np.maximum(np.median(np.abs(sample-mean),0)*1.48,[9,6,7])
  score=np.sum(((features-mean)/std)**2,2)+2*np.log(std).sum()
  # A weak spatial prior separates overlapping materials at a softly painted rim.
  prior=nd.distance_transform_edt(~lab) if lab.any() else np.ones(lab.shape)
  scores.append(score+rp.expand(np.minimum(10,1.55*prior),4))
 winner=np.argmin(scores,axis=0)
 water=nd.binary_closing(winner==1,border_value=0) if (raw=='~').any() else np.zeros_like(winner,bool)
 water|=winner==1
 land=winner==0
 return land,water
def tune(m,land):
 raw=cells(m);orig=np.isin(raw,list(rp.WALK));w=m['cols'];h=m['rows']
 gate=region_mask(m,m['gates']);prop=region_mask(m,[landmark(m['id'],m)])
 locks=region_mask(m,[m['spawn'],m['portal'],*m.get('spawns',[])]+[v for a in ('chests','nodes','exits','lore','groups','puzzles','npcs','springs','gates') for v in m[a]])
 solid=region_mask(m,[dict(ob,w=2,h=2) for ob in [m['portal'],m.get('shrine')] if ob]+[v for a in ('chests','nodes','lore','puzzles','npcs','springs') for v in m[a]])
 locks|=prop|(raw=='=')|gate|solid
 locks=nd.binary_dilation(locks,iterations=1)
 locks[[0,-1]]=True;locks[:,[0,-1]]=True
 shares=land.reshape(h,4,w,4).sum((1,3))
 # Retain the connectivity on both sides of every closed gate.
 opened=orig&~prop;closed=opened&~gate
 scenarios=[(prop,hit(opened,m)),(prop|gate,hit(closed,m))]
 for b in m['gates']:
  block=prop|region_mask(m,[b]);scenarios.append((block,hit(orig&~block,m)))
 for block,_ in scenarios[:]:
  scenarios.append((block|solid,hit(orig&~(block|solid),m)))
 test=orig.copy()
 def valid(a):
  for block,old in scenarios:
   new=hit(a&~block,m);mask=orig&a&~block
   if np.any((new!=old)&mask):return False
  return True
 wall=~nd.binary_erosion(orig)&orig
 for y,x in np.argwhere(wall&~locks&(shares<8)):
  test[y,x]=False
  local=test[max(0,y-1):y+2,max(0,x-1):x+2]
  if not valid(test) or np.any((nd.convolve(test.astype('i'),np.array([[0,1,0],[1,0,1],[0,1,0]]),mode='constant')<2)&test):test[y,x]=True
 grow=(~orig)&(shares>=12)&~locks&nd.binary_dilation(test)&(raw!='~')
 for y,x in np.argwhere(grow):
  if test[y-1:y+2,x-1:x+2].sum()<4:continue
  test[y,x]=True
  if not valid(test) or not hit(test&~(prop|solid),m)[y,x]:test[y,x]=False
 return test,orig,shares
def build(k,m,ground):
 root=D9/k;raw=cells(m);land,wet=classify(k,m,ground);go,orig,shares=tune(m,land)
 deck=raw=='=';pos=m['spawn']
 start=[pos[t]*40+20 for t in ('x','y')]
 gates=[dict(id=b['id'],band=[b['x']*40,b['y']*40,(b['x']+b['w'])*40,(b['y']+b['h'])*40]) for b in m['gates']]
 closed=hit(orig&~region_mask(m,m['gates']),m)
 checks=[];seen=set()
 for n in ('groups','gates','exits','npcs','chests','springs','puzzles','nodes','lore','covers','portal','shrine','spawns'):
  for b in ([m[n]] if n in ('portal','shrine') and m.get(n) else [] if n in ('portal','shrine') else m.get(n,[])):
   x=b['x']+b.get('w',1)//2;y=b['y']+b.get('h',1)//2
   if not orig[y,x]:
    ys,xs=np.where(orig);j=np.argmin((ys-y)**2+(xs-x)**2);x,y=int(xs[j]),int(ys[j])
   if (x,y) in seen:continue
   seen.add((x,y))
   checks.append(dict(label=b.get('id',n),at=[x*40+20,y*40+20],closed=bool(closed[y,x]),open=True))
 info=spec(k);segments=[]
 if k=='map_forest_falls':segments=[dict(note='Thác',poly=rect(1370,0,242,780),dir=[0,1],speed=2,blend=90)]
 if k=='map_coast_whirl':
  for i,(x,y,di) in enumerate([(0,0,[1,-1]),(1440,0,[1,1]),(1440,800,[-1,1]),(0,800,[-1,-1])]):
   segments.append(dict(note='Xoáy '+str(i+1),poly=rect(x,y,1440,800),dir=di,speed=1.1,blend=120))
 mask=wet&~rp.expand(deck,4)
 walkspec=dict(start=start,cell=10,checks=checks,gates=gates,water=polys(mask,10),bridges=polys(deck),areas=polys(go&~deck),water_flow=dict(guide=info['direction'],segments=segments),earth_red_over_green=6,water_blue_over_red=8,roads=[],moves=[],cuts=[],review_crops=[])
 q=int((go&~deck&(shares<8)).sum())
 save(root/'grid.json',dict(doi=int((go!=orig).sum()),lech=q,nuoc=int(mask.sum()),dien_tich=int(go.sum()),lech_o=np.argwhere(go&~deck&(shares<8))[:,::-1].tolist()))
 np.savez_compressed(root/'mask.npz',land=land,wet=wet,go=go,shares=shares)
 return walkspec
if __name__=='__main__':
 cat=read(I)
 for k,m in areas.items():
  if k=='map_forest_deep':continue
  w=build(k,m,cat['B/'+k]['file'])
  z=read(D9/k/'grid.json')
  print(k,z['doi'],z['lech'],z['nuoc'],flush=True)
