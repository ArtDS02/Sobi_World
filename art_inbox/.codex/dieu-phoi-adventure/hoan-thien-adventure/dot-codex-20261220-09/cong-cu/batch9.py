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
import concurrent.futures,subprocess
def run(k):
 root=D9/k
 with (root/'build.txt').open('wb') as f:
  code=subprocess.run([sys.executable,'-B','-X','utf8',D9/'cong-cu/pack9.py',k],stdout=f,stderr=subprocess.STDOUT).returncode
 print(k,code,(root/'build.txt').read_text('utf8')[-300:],flush=True)
 return code
if __name__=='__main__':
 configure()
 names=sys.argv[1:] or [k for k in sorted(areas,key=lambda a:list(dict.fromkeys(t.split("_")[1] for t in areas)).index(a.split("_")[1])) if k!='map_forest_deep' and not (D9/k/'stats.json').exists()]
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
  codes=list(pool.map(run,names))
 print('Lỗi',[(k,c) for k,c in zip(names,codes) if c])