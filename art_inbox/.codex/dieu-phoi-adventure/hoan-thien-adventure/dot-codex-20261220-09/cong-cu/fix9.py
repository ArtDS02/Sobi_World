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
from terrain9 import *
import terrain_grid,contextlib
def fix(k):
 root=D9/k;path=art/'scenes'/(k+'.json');data=read(path);m=next(v for v in read(D9/'original.json')['maps'] if v['id']==k)
 if k in marks:objects.MAPS=ref(D9/'drafts.json')
 else:objects.MAPS='content/adventure/maps.json'
 scene=profiles.Scene(path);size=tuple(x//2 for x in scene.size)
 go=np.asarray(walk.walk_image(scene,size,[],True).resize((m['cols'],m['rows']),Image.Resampling.BOX))>128
 before=go.copy()
 neigh=np.array([[0,1,0],[1,0,1],[0,1,0]])
 def count():return nd.convolve(go.astype('i'),neigh,mode='constant')
 # Add a supported shoulder next to each occupied dead-end so terrain.py keeps the object.
 targets=region_mask(m,[dict(x=x,y=y,w=w,h=h) for _,_,(x,y,w,h) in objects.things_of(m)]+m['groups']+m.get('spawns',[])+[m['spawn']])
 q=np.load(root/'mask.npz')['shares']
 for y,x in np.argwhere(go&(count()<2)&targets):
  while count()[y,x]<2:
   ways=[(yy,xx) for yy,xx in ((y-1,x),(y+1,x),(y,x+1),(y,x-1)) if 0<yy<m['rows']-1 and 0<xx<m['cols']-1 and not go[yy,xx]]
   if not ways:break
   a,b=max(ways,key=lambda c:(count()[c]>=2,q[c],count()[c]))
   go[a,b]=True
 for y,x in np.argwhere(go&~before):
  data['walk']['areas'].append(rect(int(x)*40,int(y)*40,40,40))
  print('bờ',k,x,y)
 if (go!=before).any():
  write(path,json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
  scene=profiles.Scene(path)
 packpath=root/'pack/scene.json';pack=read(packpath);stats=read(root/'stats.json')
 for label,opened in [('walk',False),('walkOpen',True)]:
  pack[label]=walk.grid(walk.walk_image(scene,size,[],opened),10)
 with (root/'check.txt').open('w',encoding='utf8') as f,contextlib.redirect_stdout(f):stats['walk']=walk.check_pack(pack,data['walk']['checks'])
 save(root/'stats.json',stats)
 if stats['walk']:print(k,'trượt walk',stats['walk']);return
 write(packpath,json.dumps(pack))
 cand=read(D9/'candidate.json');cand['maps']=[m if item['id']==k else item for item in cand['maps']];save(D9/'candidate.json',cand)
 with (root/'trial-terrain.log').open('w',encoding='utf8') as f,contextlib.redirect_stdout(f):apply(k,'trial')
 profiles.Scene.ground.fget.cache_clear();profiles.Scene.toned.cache_clear();profiles.Scene.ground_tone.fget.cache_clear()
if __name__=='__main__':
 for k in sys.argv[1:]:fix(k)
