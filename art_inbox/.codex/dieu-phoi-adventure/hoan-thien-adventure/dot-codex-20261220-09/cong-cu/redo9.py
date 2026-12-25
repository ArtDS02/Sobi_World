from pathlib import Path
import json,sys,re,os
D=Path(__file__).resolve().parents[1];H=D.parent; R=H/'dot-codex-20261219-08'
def read(p):return json.loads(Path(p).read_text('utf-8-sig'))
def save(p,s):p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes((json.dumps(s,ensure_ascii=False,indent=1)+'\n').encode())
import subprocess,hashlib,shutil
def run(*a):
 subprocess.run([sys.executable,'-B','-X','utf8',D/'cong-cu'/(a[0]+'.py'),*a[1:]],check=True)
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
snap=read(R/'git/C-dry.json')
assert 'assetsCheck.test.ts' in (R/'git/C-check.txt').read_text('utf8')
for name in ['public/assets/manifest/assets.json','src/areas/adventure/ui/battleMotion.ts','tests/unit/adventureSpell.test.ts']:
 t=Path(name);src=D/'draft/C'/t
 assert digest(t) in [snap['files'][name].lower(),digest(src)]
 shutil.copyfile(src,t)
run('real9')
retry=read(D/'tran/retry.json')
if retry:
 with (D/'repeat.log').open('wb') as f:
  subprocess.run(['node',D/'cong-cu/battle9.mjs','repeat',*retry],stdout=f,stderr=subprocess.STDOUT,check=True)
run('real9')
assert read(D/'tran/retry.json')==[]
