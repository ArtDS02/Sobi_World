import sys,subprocess,os
from pathlib import Path
D=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(D.parent/'dot-codex-20261219-08/cong-cu'))
from so8 import *
D=H/'dot-codex-20261220-15'
def run(*args):
 print(*args,flush=True);subprocess.run(args,check=True)
def phase(z):
 verify(); assert not git('diff','--cached','--name-only')
 assert subprocess.run(['git','merge-base','--is-ancestor','701bcfac','HEAD']).returncode==0
 name='map15-'+z
 target=D/z
 cfg=read(target/'paths.json');paths=cfg['files'];title=cfg['title'];label=cfg['note'];st=read(S)
 for k in st:
  if k.startswith('B/map_'):st[k]['kiem_15']=ref(D/('tool/fps15.mjs' if z!='report' else 'NGHIEM-THU.md'))
 forbidden=['-1.json','tools/admin/data/','src/areas/aquarium/','docs/PROGRESS','docs/THIRD_PARTY','docs/ASSET_TODO','docs/ADVENTURE_STORY','docs/decisions/100']
 assert all(not any(p.startswith(f) for f in forbidden) for p in paths)
 if label not in T.read_text('utf8'):mark(label+' Mốc trước '+git('rev-parse','--short','HEAD')+'.',st,read(L),read(I))
 files=paths+[ref(f) for f in [S,L,T,R/'kiem/moc.json']]
 save(R/'git'/(name+'.json'),dict(msg=title,files=sorted(set(files)),base=git('rev-parse','HEAD')))
 for script,opts in [('luu8',['dry']),('check8',[]),('luu8',['commit'])]:
  run(sys.executable,'-B','-X','utf8',str(D/'tool/ci10.py' if script=='check8' else R/'cong-cu'/(script+'.py')),name,*opts)
for x in sys.argv[1:]:phase(x)
