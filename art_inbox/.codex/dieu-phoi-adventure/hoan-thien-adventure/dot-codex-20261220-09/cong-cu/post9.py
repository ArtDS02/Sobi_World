from pathlib import Path
import json,sys,re,os
D=Path(__file__).resolve().parents[1];H=D.parent; R=H/'dot-codex-20261219-08'
def read(p):return json.loads(Path(p).read_text('utf-8-sig'))
def save(p,s):p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes((json.dumps(s,ensure_ascii=False,indent=1)+'\n').encode())
import shutil,subprocess,time
tool=D/'cong-cu'
def cmd(name,*args):
 subprocess.run([sys.executable,'-B','-X','utf8',tool/(name+'.py'),*args],check=True)
def digest(path):
 import hashlib
 return hashlib.sha256(path.read_bytes()).hexdigest()
def apply(k):
 folder=D/k;web=folder/'web';extra=D/'nang'/k
 if k=='map_forest_deep':return
 if not (extra/'data.json').exists():cmd('finish9',k)
 r=read(extra/'data.json')
 if not r['extra'] and not r['changes']:return
 source=Path('scripts/art/map2d/scenes')/(k+'.json')
 for base,copy,start in [(source,extra/'source.json',r['source']),(web/'scene.json',extra/'scene.json',r['before'])]:
  assert digest(base) in (start.lower(),digest(copy)),base
 for asset in extra.glob('*.webp'):
  target=web/asset.name
  if not target.exists():shutil.copyfile(asset,target)
  assert digest(target)==digest(asset)
 for base,copy in [(source,extra/'source.json'),(web/'scene.json',extra/'scene.json')]:
  if digest(base)==digest(copy):continue
  tmp=extra/('temp-'+base.name);shutil.copyfile(copy,tmp);os.replace(tmp,base)
 print('N4',k,r['changes'],flush=True)
def phase(z):
 ks=[m['id'] for m in read(D/'world.json')['maps'] if m['id'].split('_')[1]==z]
 while not any(l.endswith('vùng '+z) for l in subprocess.check_output(['git','log','--format=%s','93111487..HEAD']).decode().splitlines()):time.sleep(18)
 for k in ks:apply(k)
 cmd('catalog9')
 with (D/(z+'-capture.log')).open('wb') as f:
  subprocess.run(['node',tool/'shots9.mjs',*ks],stdout=f,stderr=subprocess.STDOUT,check=True)
 for k in ks:
  web=D/k/'web'
  assert len(list((web/'captures').glob('*.webp')))==len(read(web/'points.json')),k
 print('captured',z,flush=True)
 cmd('catalog9')
for z in sys.argv[1:]:phase(z)
