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
from biencanh import *
from lot import B as palette,A,edge_pairs,cell,OPP
from math import radians,cos,sin,floor
from moc7 import validate
D=M/'sat';validate();t=read(D/'thu-m1.json')
cur=rp.tilegrid(t);go=np.isin(cur,list(rp.WALK))
# Feed the route probe the final terrain, with the 32 px/tile sampling of U8.2.
def plate(grid):
 a=np.zeros((*grid.shape,3),dtype='uint8')
 for char in np.unique(grid):
  tag={'s':'stairs','^':'high','~':'water','=':'water','#':'blocked','F':'cliff',',':'floor','.':'path'}[char]
  a[grid==char]=palette.colour(tag,palette.zone_of(t))
 return Image.fromarray(a).resize((W*32,Y*32),Image.Resampling.NEAREST)
guide=plate(cur);guide.save(D/'luoi.png');plate(raw).save(D/'goc.png')
report=rp.measure(t,guide)
hist={name:[q for q in widths(go,dict(m,terrain=data[k]['terrain'])) if q[-1]<q[-2]] for name,data in refs.items()}
pairs=[]
for i,j,side,ts in edge_pairs(A):
 if k in [i,j]:
  z=side if k==i else OPP[side]
  pts=[cell(A[k],z,v,0) for v in ts]
  pairs.append([i,j,len(pts),[(x,y) for x,y in pts if raw[y,x]!=cur[y,x]]])
r=read(D/'di.json');a=D/'docs/maps/atlas';a.mkdir(parents=True,exist_ok=True)
draft=read(atlas/'maps_draft.json');draft[k]['terrain']=t['terrain']
save(a/'maps_draft.json',draft);save(a/'maps_new.json',read(atlas/'maps_new.json'))
run=subprocess.run([str(w/'node_modules/.bin/tsx.cmd'),str(w/'scripts/maps/atlasCheck.ts')],cwd=D,text=True,capture_output=True)
print(run.stdout,run.stderr[:300]);assert run.returncode in (0,1) and not run.stderr
print([s["missing"] for s in r["tests"]])
# A deliberately generous upper bound. Even allow replacing water and ignore feature extents, except along fixed atlas edges.
upper=deck|(np.maximum(part,part2)>.5)
upper[edge]=orig[edge]
def hit(x,y,a):
 # independent analytic intersection with first blocking square on each side
 u,v=cos(radians(a)),sin(radians(a))
 for _ in range(160):
  i,j=floor(x+.00000001*u),floor(y+.00000001*v)
  if not (0<=i<W and 0<=j<Y and upper[j,i]):return [x,y,i,j]
  step=min(((i+(u>0))-x)/u if abs(u)>1e-9 else 1e6,((j+(v>0))-y)/v if abs(v)>1e-9 else 1e6)
  x+=step*u;y+=step*v
bound=[]
for x,y,angle,limit,val in widths(upper,m):
 if val>=limit:continue
 ends=[hit(x,y,angle+b) for b in (0,180)]
 dist=float(np.hypot(ends[1][0]-ends[0][0],ends[1][1]-ends[0][1]))
 if dist>=limit:continue
 bound.append(dict(cut=[x,y,angle],grid=val,chord=dist,limit=limit,ends=[dict(x=i,y=j,atlas=bool(edge[j,i]),soil=part[j,i],p3=part2[j,i]) for _,_,i,j in ends]))
print('bound',bound[:1],bound[-1:])
thin=neck.c16_main(t,neck.core(t['terrain'],5))
bad=[q for q in widths(go,None) if q[-1]<q[-2]]
checks=[not bad,not report['land_changed'] and not report['water_changed'] and report['same_links'] and rp.components(orig)==rp.components(go),not report['stair_lost'] and all(f['samples'] and not f['lost_entries'] and f['worst']['png']>=f['worst']['limit'] for f in report['features']),all(not v[-1] for v in pairs),not any(hist.values())]
mismatch=np.argwhere(~deck & go & (part<=.5))[:,::-1].tolist()
conflict=np.argwhere(~go & (part>=.5))[:,::-1].tolist()
print(checks,len(bad),thin[1]['thin5_main'],len(mismatch),len(conflict),len(bound),pairs)
z=dict(checks=[bool(x) for x in checks],rapport=report,old=rp.components(orig),new=rp.components(go),thin=thin,lat=bad,history=hist,upper=bound,atlas=pairs,atlasCheck=run.stdout,lech_di=mismatch,lech_chan=conflict,sha={str(x):sha(x) for x in [p,w/'content/adventure/maps.json',atlas/'maps_draft.json',atlas/'maps_new.json',Path('content/adventure/maps.json')]})
save(D/'ket.json',json.loads(json.dumps(z,default=lambda x:x.item())))