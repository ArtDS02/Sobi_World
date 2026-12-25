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
import time,subprocess
while not (D9/'turtle-xuat.done').exists() and list(D9.glob('*-xuat.lock')):time.sleep(5)
k='map_ruins_crypt'
path=art/'scenes'/(k+'.json')
v=read(path);cut=dict(poly=rect(21*40,30*40,40,40),label='g_n6_boss')
# One-tile shoulder east of the chest is a spur itself. It preserves the occupied tile in terrain.py's single pruning pass.
pad=rect(22*40,31*40,40,40)
if pad not in v['walk']['areas']:v['walk']['areas'].append(pad)
if cut not in v['walk']['cuts']:v['walk']['cuts'].append(cut)
write(path,json.dumps(v,ensure_ascii=False,separators=(',',':'))+'\n')
fix(k)
assert not read(D9/k/'stats.json')['walk']
subprocess.run(['node','node_modules/tsx/dist/cli.mjs',D9/'cong-cu/walk9.ts',k],check=True)
from web9 import convert
convert(k)
print('crypt done',flush=True)
while True:
 test=read(R/'git/B-ruins-check.json') if (R/'git/B-ruins-check.json').exists() else {}
 if test.get('exit')==1:break
 time.sleep(8)
assert not any(read(p)['walk'] for p in D9.glob('map_ruins*/stats.json'))
time.sleep(6)
subprocess.run([sys.executable,'-B','-X','utf8',D9/'cong-cu/regions9.py','ruins','coast','darklamp','sleepless','storm','turtle'],check=True)
