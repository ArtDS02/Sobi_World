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
from nanbien import *
from math import radians,cos,sin,floor
from itertools import product
mask=np.isin(rp.tilegrid(read(M/'sat/thu-m1.json')),list(rp.WALK))
def stop(grid,x,y,ang):
 u,v=cos(radians(ang)),sin(radians(ang));d=0
 for j in range(W+Y):
  a,b=floor(x+1e-9*u),floor(y+1e-9*v)
  if not(0<=a<W and 0<=b<Y and grid[b,a]):return d
  step=min(((a+(u>0))-x)/u if abs(u)>1e-8 else 1e9,((b+(v>0))-y)/v if abs(v)>1e-8 else 1e9)
  x+=step*u;y+=step*v;d+=step
def audit(grid):
 cuts,limits=rp.routes(dict(m,terrain=lines(grid)))
 r=sorted((stop(grid,x,y,a)+stop(grid,x,y,a+180),x,y,a,v) for (x,y,a),v in zip(cuts,limits))
 return dict(min=r[0],loi=[t for t in r if t[0]<t[-1]],so=len(r))
r=audit(mask);print(r['min'],len(r['loi']))
if W==64:
 variants=[]
 for cols in product([False,True],repeat=3):
  g=mask.copy();g[1:4,2]=cols;z=audit(g);variants.append([cols,z])
 print([(cols,z['min'][0]) for cols,z in variants])
 r.update(thu=variants,chan=[34,9,part[9,34],part2[9,34]],giu=rp.components(mask))
 mask[9,34]=True;r.update(mo=rp.components(mask))
else:
 r.update(doi_chieu=[[x,y,part[y,x],part2[y,x]] for x,y in [(45,20),(47,23),(48,23)]])
save(M/'sat/p3.json',r)