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
sys.path.append(str(B/'cong-cu'))
from commit5 import publish
from moc6 import validate
validate()
files=[T,S,G,R/'cong-cu/commit6.py']
def add(base,names):files.extend(R/base/x for x in names.split())
if sys.argv[1]=='q5':
 for f,h in read(R/'kiem/src5.json').items():
  assert sha(Path(f))==h,f
  files.append(Path(f))
 add('kiem','src5.json co.json mep.json moc.md check-mep.log build-mep.log e2e-mep.log')
 add('cong-cu','moc6.py game.js that.mjs soi5.py ket5.py so5.py')
 add('tran','TRAN.html do.json kiem-lai.md truoc/enemy_old_treant-old.png truoc/enemy_old_treant-idle.png thu/enemy_mossling-cast.png')
 for k,z in read(R/'tran/do.json').items():
  files.extend(R/x['path'] for x in z['tep'].values());files.append((R/z['tep']['idle']['path']).parent/(k+'.json'))
elif sys.argv[1]=='nhan':
 add('kiem','check-nhan.log')
 add('cong-cu','sua4.py nhan4.py t9.mjs')
 add('tran','thu-nhan.json master4.json')
 for r in read(R/'tran/sua4/ke-hoach.json'):
  assert sha(Path(r['dich']))==r['sau'] and sha(R/r['sao'])==r['truoc']
  files.extend([Path(r['dich']),R/r['sao']])
 files.extend(f for f in (R/'tran/sua4').rglob('*') if f.is_file() and f.suffix in ('.jpg','.png','.json'))
elif sys.argv[1]=='bo4':
 add('kiem','check-bo4.log build-bo4.log e2e-bo4.log')
 add('cong-cu','goi.py chup.mjs san.js thu4.mjs xac4.py ket5.py soi5.py that.mjs')
 add('tran','TRAN.html do.json')
 for group in ['bo4','te4']:
  files.extend(f for f in (R/'tran'/group).iterdir() if f.suffix in ('.json','.jpg') and 'error' not in f.name)
 for src,target,checksum in read(R/'tran/bo4/plan.json')['files']:
  assert sha(Path(target))==checksum
  files.append(Path(target))
 files.extend([Path('src/areas/adventure/ui/battleFrames.ts'),R/'tran/thu4.jpg',Path('src/areas/adventure/ui/battleDrawings.json'),Path('public/assets/manifest/assets.json')])
elif sys.argv[1]=='g8':
 files.extend([L,R/'BAO-CAO.md',*[Path('docs')/v for v in ['ASSET_TODO.md','PROGRESS.md','decisions/098-adventure-kiem-tranh-va-tran.md','maps/MAP_2D_LESSONS.md']]])
 add('cong-cu','canh6.py cham6.py chot6.py di6.ts dungluong.py ip6.py kiemluoi.py luoi6.py map6.py nen6.py ssim6.py thu6.mjs van6.py baocao6.py')
 add('kiem','check-g8.log release.log ip.json phu-thuoc.json')
 add('map','M5.md cham.json so.json soi0.jpg soi10.jpg lesson.txt x0.jpg x2.jpg x3.jpg')
 add('map/b3b','atlas.txt game.txt atlas.png game.png thu-m1.json ket.json di.json soi.png goc.png luoi.png scripts/art/map2d/scenes/map_mountain_foot.json')
 add('nen','QD6.md tong.json mau.json khac.json game6/shots.json game6/ssim.json game6/timing.json game6/so.png')
 for v in read(R/'nen/game6/ssim.json'):
  src=R/'nen/game6'/(v['k']+'-'+v['tag']+'.png')
  assert sha(src)==v['sha'];files.append(src)
else:raise ValueError()
print([str(p) for p in files if not p.is_file()][:4])
publish(files,sys.argv[2], '--go' in sys.argv)