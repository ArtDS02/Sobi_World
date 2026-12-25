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
from stage9 import *
import time
def process(z):
 keys=[k for k in maps(z) if k!='map_forest_deep']
 in_game=[k for k in keys if k in live]
 def call(tool,*args):
  subprocess.run([sys.executable,'-B','-X','utf8',D9/'cong-cu'/(tool+'.py'),*args],check=True)
 def ts(script,*args):
  subprocess.run(['node','node_modules/tsx/dist/cli.mjs',script,*args],check=True)
 for k in keys:
  while not (D9/k/'stats.json').exists():
   p=D9/k/'build.txt'
   if p.exists() and 'Traceback' in p.read_text('utf8'):raise ValueError(k)
   time.sleep(6)
 print(z,'checking',flush=True)
 import os
 lock=D9/(z+'-xuat.lock')
 done=D9/(z+'-xuat.done')
 while not done.exists():
  try:lock.mkdir()
  except FileExistsError:
   time.sleep(5);continue
  try:
   call('panel9',*keys)
   call('fix9',*keys)
   ts(D9/'cong-cu/walk9.ts',*keys)
   call('web9',*keys)
   write(done,'OK')
  finally:lock.rmdir()
 if os.environ.get('SOBI_EXPORT_ONLY')=='1':return
 os.environ['VITEST_MAX_WORKERS']='6'
 if in_game:call('terrain9','game',*in_game)
 ts('scripts/maps/atlasCheck.ts')
 call('stage9',z)
 phase='B-'+z
 files=list(read(R/'git'/(phase+'-dry.json'))['files'])
 for f in files:
  assert f==ref(T) or f==ref(S) or f=='content/adventure/maps.json' or f==ref(R/'kiem/moc.json') or any(f.startswith(ref(D9/k)+'/') or f==ref(art/'scenes'/(k+'.json')) for k in keys),f
 run('check8',phase)
 # Defer automatic repacking of the asset store to the next normal Git maintenance cycle.
 if 'GIT_CONFIG_COUNT' not in os.environ:os.environ.update(GIT_CONFIG_COUNT='1',GIT_CONFIG_KEY_0='maintenance.auto',GIT_CONFIG_VALUE_0='false')
 run('luu8',phase,'commit')
 print(z,'committed',flush=True)
if __name__=='__main__':
 for z in sys.argv[1:]:
  with (D9/(z+('-xuat.txt' if __import__('os').environ.get('SOBI_EXPORT_ONLY')=='1' else '-pipeline.txt'))).open('wb') as f:
   r0=subprocess.run([sys.executable,'-B','-X','utf8','-c',f"import sys;sys.path.insert(0,{str(D9/'cong-cu')!r});from regions9 import process;process({z!r})"],stdout=f,stderr=subprocess.STDOUT)
  print(z,r0.returncode,flush=True)
  if r0.returncode:sys.exit(1)
