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
validate()
D=R/'nen'
manifest=Path('public/assets/manifest/assets.json');assert read(D/'ket.json')['sha']==sha(manifest)
a=read(D/'nguon.json');orig=a['png'];b=read(D/'goi.json')
prev=read(D/'manifest-truoc.json');assert sha(D/'manifest-truoc.json')==a['manifest']
from concurrent.futures import ThreadPoolExecutor
track=set(git('ls-files','art_inbox/.codex/sobi-monsters/ket-qua').splitlines())
for row in prev['props']:
 if row['id'] in orig:row['asset']=row['asset'][:-4]+'.webp'
assert prev==read(manifest)
def chk(t):
 uid=t['tep'][:-4];f,c,h=orig[uid];p=Path(f).with_suffix('.webp')
 assert not Path(f).exists() and c in track and sha(Path(c))==h==t['sha']
 assert sha(p)==t['webp'] and t['bytes']==[Path(c).stat().st_size,p.stat().st_size]
 return t['k']
with ThreadPoolExecutor(max_workers=6) as pool:counts=collections.Counter(pool.map(chk,b))
assert len(counts)==81 and len(b)==len(orig)==3848 and not git('diff','--name-only','--','content/adventure','src/areas/adventure')
save(D/'doi-chieu.json',dict(bo=counts,png=len(b),webp=len(b),manifest=sha(manifest),gameplay=0))
print(len(counts),len(b))