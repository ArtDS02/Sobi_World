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
from van7 import *
from lot import rp,world,model,neck,refs,atlas
from PIL import ImageDraw
from moc7 import validate
k='map_mountain_foot';m=world[k];raw=rp.tilegrid(m);orig=np.isin(raw,list(rp.WALK));deck=raw=='='
M=R/'map/map_mountain_foot/U9-4';p=M/'goc.png';im=Image.open(p).convert('RGB')
W=64;Y=36
def block(a,n):return a.reshape(Y,n,W,n).mean((1,3))
def masks(n=40):
 r,g,b=np.asarray(im.resize((W*n,Y*n),Image.Resampling.LANCZOS),dtype='float32').transpose(2,0,1)
 lava=(r-g>56)&(g<75)
 return (r>115)&(g>73)&(r-g>28)&~lava,lava,(r+g+b>264)&(r-g>27)&(r-g<68)
land,lava,test=masks()
part=block(land,40);part2=block(test,40)
edge=np.zeros_like(orig);edge[:,[0,-1]]=1;edge[[0,-1],:]=1
def seed(pct):
 ok=(pct>.5)|deck
 ok[(raw=='~')|edge&~orig]=False
 return ok
def lines(mask):
 tile=raw.copy();tile[mask&~orig]=',';tile[~mask&orig]='#'
 return [''.join(r) for r in tile]
def widths(mask,who):
 z=dict(m,terrain=lines(mask));cuts,lim=rp.routes(who or z)
 val=rp.widths(rp.expand(mask,32),32,cuts)
 return [(*cut,t,float(v)) for cut,t,v in zip(cuts,lim,val)]
def brief(mask):
 print('new/lost',int((mask&~orig).sum()),int((~mask&orig).sum()),'regions',nd.label(mask)[1],neck.c16_main(dict(m,terrain=lines(mask)),neck.core(lines(mask),5)))
 for choice in [m,None]:
  bad=[z for z in widths(mask,choice) if z[4]<z[3]]
  print('orig' if choice else 'new',len(bad),sorted(bad,key=lambda v:v[4])[:5])
if __name__=='__main__':
 validate()
 for mask in [seed(part),seed(part2),seed(np.maximum(part,part2))]:brief(mask)
 print('pockets',[(x,y,round(part[y,x],2)) for x,y in [(5,17),(17,8),(60,34)]])
