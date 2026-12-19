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
from moc7 import validate
import re
assert git('rev-parse','HEAD')=='ea5d1fa8ee67405fd2ae6676d224bfe34148a827'
rows=validate()
F=R/'nen'
moved={v[0] for v in read(F/'nguon.json')['png'].values()}
dest={str(Path(p).with_suffix('.webp').as_posix()) for p in moved}
assert len(dest)==len(moved)==3848
assert all(re.fullmatch('public/assets/props/combat/adventure/[a-z0-9_]+/adv_enemy_[a-z0-9_]+_[1-4]\\.png',x) for x in moved)
paths={Path(p) for p in moved|dest}
for d in [R/'map',R/'cong-cu',F/'sau',F/'vien']:
 for f in d.rglob('*'):
  if f.is_file():
   assert f.suffix in ['.png','.jpg','.md','.json','.py','.js','.ts','.mjs','.txt']
   paths.add(f)
paths.update([S,T,L,G,R/'BAO-CAO.md',R/'QUYET-DINH.txt',*(F/x for x in ['nguon.json','goi.json','ket.json','mau.json','doi-chieu.json']),*(R/'kiem'/x for x in ['ip.json','phu-thuoc.json','check-g8.log','build-schema.log','e2e-schema.log','release.log'])])
paths.update(Path(f) for f in ['public/assets/manifest/assets.json','scripts/assets/check.ts','src/core/assets/manifestSchema.ts','docs/maps/MAP_2D_LESSONS.md','docs/decisions/099-adventure-webp-va-luoi.md','docs/PROGRESS.md','docs/ASSET_TODO.md'])
names=sorted({rel(Path(x).resolve(),Path.cwd()) for x in paths})
assert all((Path(x).is_file() or x in moved) and '..' not in x and x!='-1.json' for x in names)
assert all(rel(H/q,Path.cwd()) in names for h,q in rows if R.name in q)
data=('\0'.join(names)+'\0').encode()
def run(*args):
 v=subprocess.run(['git','--literal-pathspecs',*args,'--pathspec-from-file=-','--pathspec-file-nul'],input=data,capture_output=True)
 if v.returncode:raise RuntimeError(v.stderr.decode('utf8','replace')[-1500:])
 return v.stdout.decode('utf8')
dry=run('add','--dry-run','-f')
files=[x.split("'",2)[1] for x in dry.splitlines()]
assert set(files)==set(names),(set(names)-set(files)).__str__()[:400]
assert {x.split("'")[1] for x in dry.splitlines() if x.startswith('remove ')}==moved
print('Đúng danh sách',len(files),'tệp, xóa bản đóng gói PNG',len(moved),'thêm WebP',len(dest),flush=True)
other=[x for x in files if x not in dest|moved]
print([x for x in other if R.name not in x])
print(collections.Counter('/'.join(x.split(R.name+'/')[1].split('/')[:2]) if 'cong-cu/' not in x else 'cong-cu' for x in other if R.name in x))
print([x for x in files if x in dest][:2],[x for x in files if x in moved][-2:],flush=True)
snap=R/'kiem/dry-run-07.txt'
if '--ghi' not in sys.argv:
 snap.write_bytes(dry.encode());sys.exit()
assert snap.read_bytes()==dry.encode()
validate()
run('add','-f')
staged=git('diff','--cached','--no-renames','--name-only').splitlines()
assert sorted(files)==sorted(staged)
print('Staged',len(staged),flush=True)
print(run('commit','--only','-m','art(adventure): chuyển 81 bộ trận sang WebP 90 và chốt ba ca U9').splitlines()[:2])