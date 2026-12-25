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
import subprocess,os
from stage9 import run
phase=sys.argv[1]
assert phase in ('C','D','E')
verify()
st=read(S);cat=read(I);log=read(L)
files=[S,T,L,R/'kiem/moc.json']
base=D9/'draft'/phase
if phase in ('C','D'):
 files.extend(p.relative_to(base) for p in base.rglob('*') if p.is_file())
if phase=='C':
 assert len(read(D9/'tran/audit.json'))==962
 files.extend([D9/'tran/audit.json',D9/'creatures.json'])
 for k in ['cast9.py','game.js','battle9.mjs']:files.append(D9/'cong-cu'/k)
 for m in read(D9/'creatures.json'):
  st['G/'+m['id'][6:]]['tran_09']=dict(gameplay=m['live'],he=m['element'],phan_hoi=m['notes'])
 label='C · 81 loài, 91 hồ sơ, 962 hành động, 3848 WebP. Chín ký hiệu và đồng hồ vòng phép. Giữ 3 bộ đã căn đợt 06. Kiểm trận thật trong tran/proof.'
 title='feat(adventure): đồng bộ dấu hệ và mốc chuyển động khi tung phép'
if phase=='D':
 files.extend([Path('src/areas/adventure/scene/AdventureScene.ts'),Path('src/areas/adventure/scene/rendererSwitch.ts'),D9/'grey.json',D9/'catalog.json',D9/'arenas.json',D9/'save-41.json',D9/'geometry.json'])
 files.extend((D9/'tran/arenas').glob('*.webp'))
 files.extend((D9/'tran/proof').glob('*.webp'))
 files.append(D9/'tran/real.json')
 for m in read(D9/'catalog.json')['maps']:
  k=m['id'];folder=D9/k;web=folder/'web'
  files.extend([folder/'measure.json',web/'scene.json'])
  if k in 'map_ruins_sanctum map_forest_hollow map_coast_reef map_storm_landing map_storm_isles map_storm_nest'.split():files.append(web/'toi-ria.webp')
  files.extend(web.glob('detail*.webp'))
  if k!='map_forest_deep':
   files.extend([Path('scripts/art/map2d/scenes')/(k+'.json'),D9/'nang'/k/'data.json'])
  pts=read(web/'points.json')
  shots=[web/'captures'/(str(i)+'.webp') for i in range(len(pts))]
  assert all(p.stat().st_size>2500 for p in shots),k
  files.extend(shots)
  st['B/'+k]['duyet_09']=dict(anh=len(pts),ghi_chu=m['notes'],duong_dan='#/adventure-review/maps/'+k)
 files.extend(p for p in (D9/'cong-cu').iterdir() if p.suffix in ('.py','.ts','.mjs','.js') and p.name not in ['types.mjs','lint9.mjs'])
 label='D · N12 đạt 107/107 sau khi chỉnh lớp tối ngoài đường 6 map. Báo vị trí lúc dừng m2d dev ngay. 41 map, 1347 ảnh điểm duyệt, 81 loài. Phiếu tại tools/admin/data/adventure-review, không kèm phiếu cá nhân trong Git. Đã kiểm lại 4122 vị trí giả lập.'
 title='feat(admin): duyệt Adventure theo map, điểm chụp và hành động từng pha'
if phase=='E':
 files.extend(D9/'cong-cu'/file for file in ['final9.py','browser9.mjs','water9.mjs'])
 files.extend([D9/'kiem/water-motion.json',D9/'catalog.json',D9/'maps-ui.jpg',D9/'actions-ui.jpg'])
 files.extend([Path('src/areas/adventure/scene/rendererSwitch.ts'),Path('src/areas/adventure/scene/map2d/map2dGate.ts')])
 files.extend([D9/'kiem/ket-qua.json',Path('docs/maps/MAP_2D_LESSONS.md'),D9/'cong-cu/milestone9.py'])
 label=read(D9/'kiem/ket-qua.json')['moc']
 title='test(adventure): ghi kết quả kiểm cuối và các điểm cần duyệt'
mark(label+' Mốc trước '+git('rev-parse','--short','HEAD')+'.',st,log,cat)
save(R/'git'/(phase+'.json'),dict(msg=title,files=sorted(set(ref(p.resolve()) for p in files)),base=git('rev-parse','HEAD')))
run('luu8',phase,'dry')
if 'check' in sys.argv:run('check8',phase)
if 'commit' in sys.argv:run('luu8',phase,'commit')
