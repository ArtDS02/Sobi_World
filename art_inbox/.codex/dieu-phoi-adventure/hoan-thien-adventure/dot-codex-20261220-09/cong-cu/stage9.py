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
import subprocess
regions='forest mountain ruins coast darklamp sleepless storm turtle'.split()
def run(name,*args):
 subprocess.run([sys.executable,'-B','-X','utf8',R/'cong-cu'/(name+'.py'),*args],check=True)
def maps(z):return [k for k in world if k.split('_')[1]==z]
def stage(z):
 verify()
 assert z in regions
 files=[T,S,L,R/'kiem/moc.json']
 if z=='forest':
  files.extend([art/'assets/adventure.json',art/'styles/adventure.json',Path('docs/maps/MAP_2D_LESSONS.md')])
  files.extend([Path('src/areas/adventure/scene/map2d')/x for x in ['map2dGate.ts','packView.ts','map2dRenderer.ts']])
  files.extend((D9/'cong-cu').glob('*9.py'));files.append(D9/'cong-cu/walk9.ts')
 if z in regions[:4]:files.append(Path('content/adventure/maps.json'))
 st=read(S);cat=read(I)
 for k in maps(z):
  root=D9/k;web=root/'web';pack=read(web/'scene.json')
  assert pack['mapId']==k
  assert set(pack['files'].values())=={p.name for p in web.glob('*.webp') if p.stem not in ['overview','gray']}
  files.extend(web.glob('*.webp'))
  files.extend([web/(x+'.json') for x in ['scene','points','map']])
  if k=='map_forest_deep':continue
  files.append(art/'scenes'/(k+'.json'))
  files.extend(root/f for f in ['stats.json','design.md','contract.json','walk.json','grid.json','place.json','check.txt','objects.txt'])
  if (root/'objects-final.txt').exists():files.append(root/'objects-final.txt')
  report=read(root/'walk.json');stats=read(root/'stats.json')
  assert stats['walk']==stats['missing']==0 and not report['missing'] and not any(x['fail'] for x in report['stats'])
  assert len(pack['monsters'])==len(world[k]['groups'])
  assert not report['issues'],(k,report['issues'])
  if k in live:assert read(web/'map.json')['terrain']==live[k]['terrain']
  st['B/'+k]['goi_2d']=dict(duong_dan=ref(web),kiem=stats,luoi=read(root/'grid.json')['lech'],ban_nhap=k in marks)
 mark(f'B · {z} · {len(maps(z))} gói xem dev, đã kiểm gói, đối tượng, mô phỏng đi và atlas. Còn soát hình và cổng N trong admin. Mốc trước {git("rev-parse","--short","HEAD")}.',st,read(L),cat)
 phase='B-'+z
 save(R/'git'/(phase+'.json'),dict(msg='feat(adventure): gói bản đồ 2D và dữ liệu duyệt vùng '+z,base=git('rev-parse','HEAD'),files=sorted(set(ref(x) for x in files))))
 run('luu8',phase,'dry')
if __name__=='__main__':stage(sys.argv[1])
