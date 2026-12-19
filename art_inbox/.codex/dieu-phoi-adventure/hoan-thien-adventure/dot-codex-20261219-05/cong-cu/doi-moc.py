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
import hashlib
v=read(Path(l['N/zip']['kiem']));p=Path(v['file']);assert p.stat().st_size==v['bytes']
digest=hashlib.sha256()
with p.open('rb') as f:
 while block:=f.read(8*1024*1024):digest.update(block)
assert digest.hexdigest()==v['sha256']
out={}
for k,z in l.items():
 if k[0] not in 'MN':continue
 p=Path(z['kiem']);assert p.exists()
 out[k]={'tep':str(p),'sha':sha(p),'doi_chieu':z['sha256'],'ket_qua':z['ket_qua']}
for z in out.values():
 if z['doi_chieu']:
  assert sha(Path(z['ket_qua']))==z['doi_chieu']
  z['sha_ket_qua']=z['doi_chieu']
out['N/zip']['ban_sao']=v
save(R/'kiem/mn.json',out)
print(len(out),[k for k,z in out.items() if z.get('sha_ket_qua')!=z['doi_chieu']])