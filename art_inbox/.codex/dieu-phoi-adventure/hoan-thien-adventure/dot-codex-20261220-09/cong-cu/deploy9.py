from pathlib import Path
import json,sys,re,os
D=Path(__file__).resolve().parents[1];H=D.parent; R=H/'dot-codex-20261219-08'
def read(p):return json.loads(Path(p).read_text('utf-8-sig'))
def save(p,s):p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes((json.dumps(s,ensure_ascii=False,indent=1)+'\n').encode())
from hashlib import sha256
import shutil
base=D/'before.json'
def files(phase):
 for p in (D/'draft'/phase).rglob('*'):
  if p.is_file():
   target=p.relative_to(D/'draft'/phase)
   assert target.parts[0] in ['tests','tools','src','scripts','public','content']
   assert not target.is_absolute() and '..' not in target.parts
   yield p,target
def digest(path):return sha256(path.read_bytes()).hexdigest() if path.exists() else ''
if sys.argv[1]=='base':
 assert not base.exists()
 save(base,{t.as_posix():digest(t) for tag in 'CD' for p,t in files(tag)}|{'tools/admin/README.md':digest(Path('tools/admin/README.md'))})
else:
 phase=sys.argv[1]
 assert phase in ('C','D')
 before=read(base)
 for p,t in files(phase):
  assert digest(t) in [before[t.as_posix()],digest(p)],t
 for p,t in files(phase):
  if digest(t)==digest(p):continue
  t.parent.mkdir(exist_ok=True,parents=True)
  print(t.as_posix())
  shutil.copyfile(p,t)
  assert digest(p)==digest(t)
