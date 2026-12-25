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
def retry(k,reason,change):
 verify();st=read(S);log=read(L);cat=read(I);v=cat[k]
 assert len(log[k]['toan_bo'])==1 and v['nguon']=='mới' and not v.get('dang') and not v.get('xuat')
 assert reason in ('cụt','cỡ','alpha','sai chủ đề','chữ','bản quyền')
 root=R/'anh'/k;z=read(root/'prompt.json')
 z['prompt']=change+'\n'+z['prompt']
 p=root/'prompt-2.json';assert not p.exists()
 save(p,z)
 log[k]['toan_bo'][0]['loi']=reason
 v.update(file='',sha='',nguon='thiếu',thu_lai=2,ban_cu=v['file'])
 group=k.rsplit('/',1)[0]
 src=R/'kiem'/('cat-'+group.replace('/','-')+'.json')
 if src.is_file():
  data=read(src)
  if k in data:
   save(root/'xuat-1.json',data.pop(k));save(src,data)
 mark('A · '+k+' lỗi kỹ thuật ('+reason+'), giữ bản 1. Vẽ lại một lần theo §1.',st,log,cat)
if __name__=='__main__':retry(*sys.argv[1:])