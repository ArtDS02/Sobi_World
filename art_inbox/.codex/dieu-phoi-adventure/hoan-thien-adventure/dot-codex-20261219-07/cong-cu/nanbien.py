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
from bienluoi import *
def trial(mask,mode):
 labels,n=nd.label(orig);other=(labels>1)
 mask[edge]=orig[edge]
 if mode==0:
  # retain the atlas separators at island boundaries
  mask[nd.binary_dilation(other)&~orig]=False
 elif mode==1:
  mask[nd.binary_dilation(other)&nd.binary_dilation(labels==1)&~orig]=False
 elif mode==2:
  if W==64:
   mask[28,16:21]=False;mask[29:33,16]=False
  else:
   mask[9,44:50]=False;mask[7,56:64]=False
 if W==72:
  mask[23,46]=True;mask[24,49]=True
  mask[25,46]=True;mask[25,48]=True
 return mask
def test(mask):
 print('components',rp.components(mask), 'diff',np.count_nonzero(mask!=orig), 'wrong',np.count_nonzero(mask&(part<=.5)))
 for label,choice in [('old',m),('new',None)]+[(q,dict(m,terrain=v[k]['terrain'])) for q,v in refs.items()]:
  vals=widths(mask,choice);bad=[z for z in vals if z[4]<z[3]]
  print(label,len(bad),min(v[-1] for v in vals),sorted(bad,key=lambda v:v[-1])[:1])
if __name__=='__main__':
 for i in range(3):test(trial(seed(part),i))