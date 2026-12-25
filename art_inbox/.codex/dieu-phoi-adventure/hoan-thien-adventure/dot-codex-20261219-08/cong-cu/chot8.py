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
V=R;R=H/'dot-codex-20261219-08';G=R/'kiem/cong-kiem.json';sys.path.insert(0,str(R/'cong-cu'))
I=R/'danh-muc.json';P8=d/'PROMPT-CODEX-HOAN-THIEN-TOAN-BO.txt'
from so8 import *
def close(group):
 verify();cat=read(I);st=read(S);log=read(L);g=read(G)
 p=R/'kiem'/('cat-'+group.replace('/','-')+'.json')
 data=read(p)
 for k,v in data.items():
  assert sha(Path(v['file']))==v['sha'] and cat[k]['file']
  assert sha(Path(cat[k]['file']))==cat[k]['sha']
  if 'xuat' in cat[k]:continue
  cat[k]['xuat']=v['file'];cat[k]['xem']=' · '.join(v['xem'])
  if k in st:st[k]['toan_bo']='đã xuất, chờ duyệt admin'
  g.append(gate(k,v['file'],'A2' if k[0]!='A' else 'A3','dat' if v['ti_le']<=1 and max(v['bien'])<4 else 'truot',dict(khung=v['khung'],bien=v['bien'],xem=v['xem']),'PNG RGBA, lề 8, không phóng, không cụt',[ref(p),ref(p.with_suffix('.jpg'))]))
 for k,v in cat.items():
  if v.get('nguon')=='nhóm tách' and all(cat[c].get('xuat') for c in v['nhom']):
   a=cat[v['nhom'][0]];v.update(nguon='nhóm mới',file=a['file'],sha=a['sha'])
   st[k]['toan_bo']='đã xuất '+str(len(v['nhom']))+' tệp con'
 save(G,g);mark(group+' · '+str(len(data))+' ảnh xuất, đã kiểm trên đỏ/tối. Ghi chú trong '+p.name+'.',st,log,cat)
if __name__=='__main__':close(sys.argv[1])