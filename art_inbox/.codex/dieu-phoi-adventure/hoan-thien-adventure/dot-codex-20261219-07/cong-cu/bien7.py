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
"""B1. Vùng vật liệu để định hướng, không phải art tích hợp."""
from lot import *
M=H/"dot-codex-20261219-07/map"
from scipy import ndimage as nd
import ast
def longest(a):
 # Cạnh chung hai vùng khác nhau, đo cả vệt dọc và ngang
 def runs(mask):
  data=np.pad(mask,((0,0),(1,1))).ravel().astype(np.int8)
  change=np.diff(data);x=np.flatnonzero(change==1);y=np.flatnonzero(change==-1)
  i=np.argmax(y-x)
  return [int(y[i]-x[i]),int(x[i]%(mask.shape[1]+2)),int(x[i]//(mask.shape[1]+2))]
 return [runs(v[1:]!=v[:-1]) for v in [a,a.T]]
def checklink(one,two):
 u,n1=nd.label(one);v,n2=nd.label(two)
 return n1==n2 and all(len(set(v[u==i]))==1 for i in range(1,n1+1)) and rp.components(one)==rp.components(two)
def prep(k,seed):
 m=model(k);p=32;root=M/k;root.mkdir(exist_ok=True)
 src=a/'so-do'/(k+'.png')
 assert not metric[k]['frozen'] and m['terrain']==world[k]['terrain']
 old=N/'map'/k
 guide=Image.open(old/'sau.png').convert('RGB')
 gl=read(old/'do.json')
 assert gl['w_sha']==sha(src) and sha(old/'sau.png')==gl['sau'] and all(gl['checks'])
 mat=read(old/'vat-lieu.json')
 real=np.asarray(guide);grid=rp.tilegrid(m);deck=rp.expand(grid=='=',p)
 floor=surface(k,guide);wet=np.isin(rp.decode(m,guide),[B.ORDER.index(i) for i in WET])
 assert np.array_equal(floor[16::32,16::32],np.isin(grid,list(rp.WALK)))
 palette={tuple(x):ast.literal_eval(c) for c,x in reversed(list(mat['giai_ma'].items()))}
 rgb=np.zeros_like(real)
 for col,clr in palette.items():rgb[(real==col).all(2)]=clr
 assert rgb.min()>0
 Image.fromarray(rgb).save(root/'truoc.png')
 rng=np.random.default_rng(seed)
 def noise(f):
  y,x=floor.shape;z=nd.zoom(rng.normal(size=(round(y/f),round(x/f))),[y/round(y/f),x/round(x/f)],order=3)
  return z/z.std()
 boundary=nd.distance_transform_edt(np.pad(np.ones_like(floor),1))[1:-1,1:-1]-1
 bend=np.minimum(1,boundary/18)
 dist,idx=nd.distance_transform_edt(~floor,return_indices=True)
 walked=nd.distance_transform_edt(floor)
 fuzz=.155*noise(27)+.095*noise(13)+.028*noise(6)
 margin=(float(sys.argv[3])+np.clip(fuzz,-.31,.31))*p*bend
 demand=(dist<=margin)&~floor
 # Keep a continuous water core and narrow contacts, and preserve all material centres.
 demand[wet & (nd.distance_transform_edt(wet)>15)]=False
 demand[wet & (dist>11+np.clip(fuzz*23,-7,7))]=False
 oc,ncomp=nd.label(~np.pad(floor,1),np.ones((3,3)))
 for j in range(2,ncomp+1):
  small=oc[1:-1,1:-1]==j
  if small.sum()<1024:demand[small]=False
 # Protect the gaps between touching islands, keep a ribbon inside thin barriers.
 lab,num=nd.label(floor)
 near=lab[tuple(idx)]
 conflict=(nd.maximum_filter(near,5)!=nd.minimum_filter(near,5))
 demand[conflict]=False
 # Calibrate nominal 0.4 cells for raster rounding and protected edges. 
 if k.endswith('foot'):
  # Lower bank may move a few pixels into the broad lateral lava channel.
  shift=np.rint(3+1.8*np.sin(np.arange(139)/11)+np.cos(np.arange(139)/5)).astype(int)
  for x,th in enumerate(shift,753):demand[409-th:409,x]=wet[409-th:409,x]&~conflict[409-th:409,x]
 target=floor|demand
 lbl,n1=nd.label(target)
 demand&=np.isin(lbl,np.unique(lbl[floor]))
 target=floor|demand
 # Repair topology where a closing creates isolated holes in unwalkable terrain.
 for i in range(20):
  waterline,nq=nd.label(~np.pad(target,1),np.ones((3,3)))
  labels=waterline[1:-1,1:-1];counts=np.bincount(labels.ravel())
  oldlabels,oldcount=nd.label(~np.pad(floor,1),np.ones((3,3)))
  keep=[0,1]+[int(np.bincount(labels[oldlabels[1:-1,1:-1]==j])[1:].argmax()+1) for j in range(2,oldcount+1)]
  holes=~np.isin(labels,keep)
  if not holes.any():break
  demand[nd.binary_dilation(holes,iterations=20)]=False
  target=floor|demand
 lbl,n1=nd.label(target)
 demand&=np.isin(lbl,np.unique(lbl[floor]))
 target=floor|demand
 # Move internal material edges freely, without moving old walkable pixels across their boundary.
 Y,X=np.indices(floor.shape)
 srcY=np.clip((Y+bend*(noise(20)*6+noise(7)*1.5)).round().astype(int),0,Y.shape[0]-1)
 srcX=np.clip((X+bend*(noise(18)*6+noise(6)*1.5)).round().astype(int),0,X.shape[1]-1)
 warp=(floor[srcY,srcX]==floor)&(wet[srcY,srcX]==wet)&~deck
 rgb[warp]=rgb[srcY[warp],srcX[warp]]
 rgb[demand]=rgb[idx[0,demand],idx[1,demand]]
 # Remove tiny label colour distinctions, keeping every material distinct.
 for hi in (203,211):
  sel=rgb[:,:,0]==hi
  if sel.any() and len(set(rgb[sel,2].tolist()))>1:rgb[sel,2]=int(rgb[sel,2].min())
 
 # Keep the thin molten ribbons at future deck positions, wavering within the same cell.
 for x,y in ([(39,6),(26,23)] if k.endswith('foot') else []):
  sl=np.s_[y*p:(y+5)*p,x*p:(x+1)*p]
  offsets=np.arange(160)
  left=np.rint(3+2*np.sin(offsets/9)+np.cos(offsets/6)).astype(int)
  right=np.rint(29+1.6*np.sin(offsets/8)+np.cos(offsets/15)).astype(int)
  rgb[sl][(X[sl]%32<left[:,None])|(X[sl]%32>=right[:,None])]=[156,111,100]
  rgb[sl][(X[sl]%32>=left[:,None])&(X[sl]%32<right[:,None])]=[204,67,25]
 if k.endswith('foot'):
  # Both shades of the same path material have a one-blue-level difference.
  rgb[(rgb==[156,111,101]).all(2)]=[156,111,100]
  assert rp.components(rgb[:,:,0]==204)==rp.components(wet)
 if k.endswith('beach'):
  # Break two straight tangents with a small low-tide scallop, within the beach guide only.
  bump=((X-2156)/23)**2+((Y-582)/6)**2<1
  ledge=((X-207)/6)**2+((Y-177)/22)**2<1
  rgb[bump&(rgb[:,:,0]==71)]=[203,149,105]
  rgb[ledge&(rgb[:,:,0]==203)]=[219,161,113]
  demand|=bump&~floor
  target=floor|demand
 dest=root/'so-do.png'
 Image.fromarray(rgb).save(dest)
 back=np.asarray(Image.open(dest));reverse=np.zeros_like(real)
 for col,clr in palette.items():reverse[(back==clr).all(2)]=col
 assert reverse.min()>0
 check=surface(k,Image.fromarray(reverse))
 assert np.array_equal(check,target)
 assert not (floor&~check).any()
 assert np.array_equal(check[16::32,16::32][floor[16::32,16::32]],np.ones(np.count_nonzero(floor[16::32,16::32]),bool))
 assert not (demand&(boundary==0)).any()
 cuts,lims=rp.routes(m)
 if k.endswith("cove"):cuts.append((1.25,10.5,90));lims.append(4)
 width=rp.widths(check,32,cuts)
 long=longest(back[:,:,0].astype(int)*65536+back[:,:,1].astype(int)*256+back[:,:,2])
 checks=dict(source=src.as_posix(),sha=sha(src),material=sha(old/'vat-lieu.json'),seed=seed,guide=sha(dest),palette=str(palette),du_yeu_cau=.4,du_tb=float(demand.sum()/(nd.binary_dilation(floor)&~floor).sum()/32),them_px=int(demand.sum()),mat_px=int((floor&~check).sum()),doi_mep=int((demand&(boundary==0)).sum()),topo=[rp.components(floor),rp.components(check)],lien_thong=checklink(floor,check),thang=long,vat={x:world[k].get(x) for x in ['exits','chests','gates','npcs','portal','covers']},min_main=float(min(width[np.array(lims)>4])),min_side=float(min(width[np.array(lims)==4],default=99.)),thieu=[[*pt,float(v),th] for pt,v,th in zip(cuts,width,lims) if v<th+.3])
 checks['ok']=checks['lien_thong'] and max(x[0] for x in long)<=96 and checks['min_main']>=4.8
 print(k,rp.components(wet&~demand),rp.components(wet),{x:v for x,v in checks.items() if x in ("du_tb","min_main","min_side","thang","topo","ok")},len(checks['thieu']),checks['thieu'][:3])
 save(root/'b1.json',checks)
if __name__=='__main__':prep(sys.argv[1],int(sys.argv[2]))