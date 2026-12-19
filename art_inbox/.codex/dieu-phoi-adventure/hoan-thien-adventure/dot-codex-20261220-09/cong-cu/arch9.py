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
from fix9 import *
k='map_forest_edge'
path=art/'scenes'/(k+'.json')
a=read(path)
cut=rect(56*40,23*40,40,4*40)
if cut in a['walk']['cuts']:a['walk']['cuts'].remove(cut)
cut=dict(poly=cut,label='cover_f1_a')
if cut not in a['walk']['cuts']:a['walk']['cuts'].append(cut)
write(path,json.dumps(a,ensure_ascii=False,separators=(',',':'))+'\n')
fix(k)
import subprocess
subprocess.run(['node','node_modules/tsx/dist/cli.mjs',D9/'cong-cu/walk9.ts',k],check=True)
from web9 import convert
convert(k)
apply(k,'game')
subprocess.run(['node','node_modules/tsx/dist/cli.mjs','scripts/maps/atlasCheck.ts'],check=True)
