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
from scene9 import *
import terrain_report
def init():
 if not (D9/'original.json').exists():
  save(D9/'original.json',dict(maps=list(areas.values())))
  save(D9/'world.json',dict(maps=list(world.values())))
  shutil.copyfile(D9/'original.json',D9/'candidate.json')
def apply(k,target):
 if k in marks:objects.MAPS=ref(D9/'drafts.json')
 else:objects.MAPS='content/adventure/maps.json'
 path=art/'scenes'/(k+'.json')
 root=D9/k
 assert read(root/'stats.json')['walk']==0
 if target=='game':
  assert k in live
  a=read(root/'walk.json')
  assert not a['issues'] and not a['missing'] and not any(s['fail'] for s in a['stats'])
  livefile=Path('content/adventure/maps.json');prev=sha(livefile);dst=root/'next.json';shutil.copyfile(livefile,dst)
 else:dst=D9/'candidate.json'
 original=read(dst)
 # terrain_report's gate/chest example is specific to Deep Forest. Determine what each gate protected before the change.
 m=next(v for v in original['maps'] if v['id']==k)
 found=terrain_report.objects(m,original['maps'],props)
 area0={(x,y) for y,row in enumerate(m['terrain']) for x,t in enumerate(row) if t in rp.WALK}
 closed=terrain_report.flood(area0,found,set())
 terrain_report.BEHIND={}
 for g in m['gates']:
  reach=terrain_report.flood(area0,found,{g['id']})
  obj=[b.id for b in found if b.kind=='chest' and terrain_report.reached(b,reach) and not terrain_report.reached(b,closed)]
  if obj:terrain_report.BEHIND[g['id']]=obj[0]
 sys.argv=['terrain.py','--scene',str(path),'--maps',str(dst),'--map',k,'--out',str(root/target),'--write']
 assert terrain.main()==0
 result=read(dst)
 mm=next(v for v in result['maps'] if v['id']==k)
 m['terrain']=mm['terrain']
 assert original==result
 if target=='game':
  assert mm['terrain']==next(v['terrain'] for v in read(D9/'candidate.json')['maps'] if v['id']==k)
  assert prev==sha(livefile)
  import os
  os.replace(dst,livefile)
if __name__=='__main__':
 init()
 import contextlib
 target=sys.argv[1]
 for k in sys.argv[2:]:
  with (D9/k/(target+'-terrain.log')).open('w',encoding='utf8') as f,contextlib.redirect_stdout(f):apply(k,target)
  print(k,flush=True)
  profiles.Scene.ground.fget.cache_clear();profiles.Scene.toned.cache_clear();profiles.Scene.ground_tone.fget.cache_clear()
