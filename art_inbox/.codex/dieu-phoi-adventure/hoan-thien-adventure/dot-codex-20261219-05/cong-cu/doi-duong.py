import sys
from pathlib import Path
R=Path('art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261219-05').resolve()
sys.path.insert(0,str(R/'cong-cu'))
sys.path.insert(1,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *
P=H/'dot-codex-20261219-04'
G=R/'kiem/cong-kiem.json'
T=H/'TRANG-THAI.md'
AUTH='chủ ủy quyền 2026-12-19 (dựa trên kết quả kiểm của Codex)'
from goi import manifest,meta
import os
old='props/adventure/battle/'
new='props/combat/adventure/'
base=Path('public/assets').resolve()
a=(base/old).resolve();b=(base/new).resolve()
assert a==Path.cwd()/'public/assets/props/adventure/battle' and b==Path.cwd()/'public/assets/props/combat/adventure' and a.is_dir() and not b.exists()
dr=R/'tran/mo-rong'
result=read(dr/'nhan.json')
assert sha(manifest)==result['sha_manifest'] and sha(meta)==result['sha_data']
rows=[z for batch in ('mau','chinh','mo-rong') for z in read(R/f'tran/{batch}/plan.json')['files']]
assert len(rows)==3720 and set(a.rglob('*.png'))=={Path(x).resolve() for _,x,_ in rows}
assert all(p.is_dir() or (p.suffix=='.png' and p.name.startswith('adv_enemy_')) for p in a.rglob('*'))
assert all(sha(Path(x))==s for _,x,s in rows)
raw=manifest.read_bytes()
assert raw.count(old.encode())==len(rows)
assert not git('diff','--cached','--name-only')
assert len(git('ls-files','public/assets/props/adventure/battle').splitlines())==1536
print(a,b,len(rows))
if '--nhan' in sys.argv:
 assert not b.exists() and raw==manifest.read_bytes()
 a.rename(b)
 assert all(sha(Path(x.replace(old,new)))==s for _,x,s in rows)
 manifest.write_bytes(raw.replace(old.encode(),new.encode()))
 assert all((base/x['asset']).is_file() for x in read(manifest)['props'] if x['id'].startswith('adv_enemy_'))
 save(dr/'doi-duong.json',dict(cu=old,moi=new,truoc=result['sha_manifest'],sau=sha(manifest),so=len(rows),giu_sha=True))
 print(sha(manifest))