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
import copy_objects,export
k='map_forest_deep';root=D9/k;dest=root/'source';dest.mkdir(exist_ok=True,parents=True)
cat=read(I)
# Local reconstruction of the approved scene, no change to the tracked scene, painting or terrain.
base['sources']=dict(ground=cat['B/'+k]['xuat'],assets=ref(dest))
for p in base['monsters']:
 p.update(picture=cat['G/'+p['species']]['file'],record=ref(src/'ho-so-quai.json'))
for name in {p['file'] for p in base['pieces']+base['decks']}:
 source=b/'tron-bo-adventure/tham-chieu/vat-mau'/name
 if name.startswith('adv_'):source=copy_objects.manifest_path(read(Path('public/assets/manifest/assets.json'))['props'],Path(name).stem)
 if not (dest/name).exists():shutil.copyfile(source,dest/name)
 assert sha(source)==sha(dest/name)
scene=root/'forest_deep.json';save(scene,base)
sys.argv=['copy_objects.py','--scene',str(scene)]
assert copy_objects.main()==0
sys.argv=['export.py','--scene',str(scene),'--out',str(root/'pack')]
assert export.main()==0
