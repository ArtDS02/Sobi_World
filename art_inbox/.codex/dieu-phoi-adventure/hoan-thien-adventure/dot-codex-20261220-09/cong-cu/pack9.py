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
import export,objects_report,place,contextlib,traceback,time,terrain_grid,water
from PIL import ImageChops
def assemble(k):
 area=areas[k];root=D9/k;out=root/'pack'
 if k in marks:objects.MAPS=ref(D9/'drafts.json')
 path=write_scene(k);scene=profiles.Scene(path)
 # Keep velocity inside the painted material. Use the traced masks for lava, cloud and indigo channels.
 if k.startswith(('map_mountain','map_storm','map_sleepless','map_turtle')):
  mask=terrain_grid.polygon_mask((area['cols']*40,area['rows']*40),scene.data['walk']['water'])
  def regionmask(ground,threshold):return mask.resize(ground.size,Image.Resampling.BILINEAR).filter(ImageFilter.GaussianBlur(3))
  water.light.water_mask=regionmask
 with (root/'place.txt').open('w',encoding='utf8') as f:
  placed=[]
  for e,q,touch,foot in place.arrange(scene):
   dx=q[0]-e['chan'][0];dy=q[1]-e['chan'][1]
   placed.append(dict(id=e['file'],dx=dx,dy=dy,touch=touch,foot=foot))
   print(placed[-1],file=f)
 save(root/'place.json',placed)
 pack=export.export(scene,out)
 with (root/'objects.txt').open('w',encoding='utf8') as f,contextlib.redirect_stdout(f):
  missing=objects_report.table(scene,pack)
  objects_report.contact_sheet(out,pack,root)
  failed=walk.check_pack(pack,scene.data['walk']['checks'])
 summary=dict(walk=failed,checks=len(scene.data['walk']['checks']),missing=missing,monsters=len(pack['monsters']),pieces=len(pack['pieces']),objects=len(pack['objects']),water=len(pack.get('water',{}).get('cells',[])),place=sum(x['touch']>place.MAX_TOUCH or x['foot']<place.MIN_FOOTING or x['dx']**2+x['dy']**2>40**2 for x in placed))
 save(root/'stats.json',summary)
 print(k,summary,flush=True)
 if missing or failed:sys.exit(1)
if __name__=='__main__':
 k=sys.argv[1];start=time.time()
 try:assemble(k)
 except Exception:
  traceback.print_exc()
  sys.exit(2)
 print(round(time.time()-start,1),'s')
