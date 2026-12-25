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
from nanbien import *
from moc7 import validate
validate()
D=M/'sat';D.mkdir(exist_ok=True)
mask=trial(seed(part),0 if W==64 else 2)
if W==64:mask[9,34]=False;mask[1,2]=False
assert not np.any(mask&(part<=.5))
assert rp.components(mask)==rp.components(orig)
regions,count=nd.label(raw=='~')
wet=[[int(((regions==i)&~mask).sum()),int((regions==i).sum())] for i in range(1,count+1)]
assert all(a>=.6*b for a,b in wet)
target=dict(m,terrain=lines(mask));a=read(M/'b3b/atlas-maps.json')
save(D/'atlas-maps.json',a)
a['maps']=[target if t['id']==k else t for t in a['maps']]
save(D/'thu.json',a);save(D/'thu-m1.json',target)
im2=im.copy();dr=ImageDraw.Draw(im2)
for y,x in zip(*np.nonzero(orig!=mask)):
 dr.rectangle((x*im.width/W,y*im.height/Y,(x+1)*im.width/W,(y+1)*im.height/Y),outline='lime' if mask[y,x] else 'red',width=2)
im2.save(D/'sau.png')
li=[(int(x),int(y),float(part[y,x]),float(part2[y,x])) for y,x in zip(*np.nonzero((part>.5)&~mask))]
stats=dict(doi=int((orig!=mask).sum()),nuoc=wet,lech=li,so_phan=rp.components(mask),giu_mep=bool((orig[edge]==mask[edge]).all()),luoi=sha(D/'thu-m1.json'))
if W==72:
 from itertools import combinations
 opts=[(46,23),(49,24),(46,25),(47,25),(48,25)]
 res=[]
 for size in range(5):
  for group in combinations(opts,size):
   v=mask.copy()
   for x,y in opts:v[y,x]=(x,y) in group
   if rp.components(v)!=rp.components(orig):continue
   bad=[z for z in widths(v,None) if z[4]<z[3]]
   res.append((len(bad),min((z[4] for z in bad),default=999),group))
 stats.update(thu=res)
 print('thử',len(res),sorted(res)[:2],max(z[1] for z in res))
else:
 print('ô chặn',raw[9,34],part[9,34],part2[9,34])
 im.crop((790,174,1009,335)).save(D/'co.png')
save(D/'do.json',stats)
print(wet,stats['doi'])