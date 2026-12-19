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
import math,io,concurrent.futures
from moc6 import validate
F=R/'nen';src=Path('public/assets/props/combat/adventure')
sample=['mossling','forest_wolf','old_treant']
def compress(job):
 path,box=job;k=path.parent.name
 raw=path.read_bytes();img=Image.open(io.BytesIO(raw));assert img.mode=='RGBA' and img.height==img.width
 side=img.width;limit=min(side,math.ceil(2*max(box))) if box else side
 def enc(i,kind,**opts):
  file=io.BytesIO();i.save(file,kind,**opts);return file.getvalue()
 a=enc(img,'PNG',optimize=True,compress_level=9)
 assert Image.open(io.BytesIO(a)).tobytes()==img.tobytes()
 if len(a)>len(raw):a=raw
 b=enc(img.resize((limit,limit),Image.Resampling.LANCZOS),'PNG',compress_level=6) if limit<side else raw
 c=enc(img,'WEBP',quality=90,method=4,exact=True)
 assert Image.open(io.BytesIO(c)).getchannel('A').tobytes()==img.getchannel('A').tobytes()
 if k in sample:
  for label,data in [('a',a),('b',b),('c',c)]:
   dest=F/label/(path.stem+('.webp' if label=='c' else '.png'))
   if not dest.exists():dest.write_bytes(data)
   assert dest.read_bytes()==data
 return dict(tep=path.name,k=k,sha=sha(path),u=box,side=side,limit=limit,bytes=[len(p) for p in (raw,a,b,c)])
if __name__=='__main__':
 validate()
 for key in 'abc':(F/key).mkdir(exist_ok=True,parents=True)
 active=read(R/'tran/do.json')
 baseline=git('ls-tree','-r','--name-only','953696d6','--',src.as_posix()).splitlines()
 assert len(baseline)==3720 and not git('diff','--name-only','953696d6','--',*[str(src/k) for k in {Path(t).parent.name for t in baseline}])
 jobs=[(Path(t),active.get('enemy_'+Path(t).parent.name,{}).get('co')) for t in baseline]
 jobs.sort(key=lambda v:(v[0].parent.name not in sample,v[0].name))
 groups=[('mau',jobs[:168]),('khac',jobs[168:])]
 with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
  for label,group in groups:
   tgt=F/(label+'.json')
   if not tgt.exists():
    result=[]
    for z in pool.map(compress,group):
     result.append(z)
     if len(result)%300==0:print(len(result),flush=True)
    save(tgt,result)
   print(label,len(read(tgt)),flush=True)
 z=read(F/'mau.json')+read(F/'khac.json');print(len(z),sum(bool(v['u']) for v in z),[sum(v['bytes'][j] for v in z) for j in range(4)])