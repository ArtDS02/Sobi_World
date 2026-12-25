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
import objects_report,light,contextlib
def correct(k):
 m=areas[k];root=D9/k;path=art/'scenes'/(k+'.json')
 objects.MAPS=ref(D9/'drafts.json') if k in marks else 'content/adventure/maps.json'
 data=read(path);obj=make(k,m)
 if obj==data['objects']:return
 data['objects']=obj
 write(path,json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
 scene=profiles.Scene(path);pack=read(root/'pack/scene.json')
 for o in pack['objects']:
  if o['kind']!='gate' and not (k.startswith('map_sleepless_') and o['kind']=='exit'):continue
  v=next(t for t in m['gates']+m['exits'] if t['id']==o['id'])
  parts=obj['looks'][o['id']]['states'][o['state']]
  img,anchor=objects.picture(scene,parts,obj['contact'])
  foot=objects.inside_frame(img.size,anchor,((2*v['x']+v['w'])*40,(v['y']+v['h'])*80),scene.size)
  rgb=light.lift_at(img.convert('RGB'),(foot[0]-anchor[0],foot[1]-anchor[1]),scene.size,data['light']['grade'],True).convert('RGBA')
  rgb.putalpha(img.getchannel('A'))
  small=rgb.resize((max(1,round(img.width/2)),max(1,round(img.height/2))),Image.Resampling.LANCZOS)
  small.save(root/'pack'/pack['files'][o['file']])
  o.update(chan=[a/2 for a in foot],ax=anchor[0]/2,ay=anchor[1]/2,w=small.width,h=small.height)
 write(root/'pack/scene.json',json.dumps(pack))
 with (root/'objects-final.txt').open('w',encoding='utf8') as f,contextlib.redirect_stdout(f):
  assert objects_report.table(scene,pack)==0
  objects_report.contact_sheet(root/'pack',pack,root)
 profiles.Scene.ground.fget.cache_clear();profiles.Scene.toned.cache_clear();profiles.Scene.ground_tone.fget.cache_clear()
 print(k,flush=True)
if __name__=='__main__':
 for k in sys.argv[1:]:correct(k)
